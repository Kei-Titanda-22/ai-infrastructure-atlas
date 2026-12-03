import research from '../data/company-research-v01.json';
import { descriptionReferences, getCompanyDescription } from './company-descriptions';
import { resolveSource } from './source-registry';

export type ResearchCategory = 'business' | 'operations' | 'position' | 'comparison' | 'risk';
const byCompany = new Map(research.companies.map(row => [row.companyId, row]));
export const getCompanyResearch = (id: string) => byCompany.get(id);
export type CompanyResearchRecord = typeof research.companies[number];
export const researchCheckedAt = research.checkedAt;

function productSources(id: string) {
  const description = getCompanyDescription(id);
  if (!description) throw new Error('Missing product evidence for ' + id);
  const ids = [...new Set(description.products.flatMap(product => product.referenceIds))];
  return descriptionReferences(description, ids).map(({ source, page, heading }) => ({
    url: source.url, title: source.title, publisher: source.publisher, location: heading + ' · ' + page,
  }));
}

export function researchSources(row: CompanyResearchRecord, category: ResearchCategory) {
  const claim = row.claims.find(item => item.category === category);
  if (!claim) throw new Error('Missing research claim for ' + row.companyId + '/' + category);
  const references = productSources(row.companyId);
  const premise = row.claims.find(item => item.category === 'business');
  const locations = claim.claimType === 'atlas-analysis' ? [...new Set([...(premise?.locations ?? []), ...claim.locations])] : claim.locations;
  for (const index of locations) {
    const ref = row.references[index];
    const source = resolveSource(ref.sourceId);
    if (!source || source.companyId !== row.companyId) throw new Error('Invalid research source ' + ref.sourceId);
    references.push({ url: source.url, title: source.title, publisher: source.publisher, location: ref.location });
  }
  if (category === 'comparison') references.push(...productSources(row.peerId));
  return references;
}
