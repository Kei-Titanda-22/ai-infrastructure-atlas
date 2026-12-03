import research from '../data/company-research-v01.json';
import { companyEvidence } from './company-evidence';
import { descriptionReferences, getCompanyDescription } from './company-descriptions';
import { resolveSource } from './source-registry';

export type ResearchCategory = 'business' | 'operations' | 'position' | 'comparison' | 'risk';
const byCompany = new Map(research.companies.map(row => [row.companyId, row]));
export const getCompanyResearch = (id: string) => byCompany.get(id);
export type CompanyResearchRecord = typeof research.companies[number];
type Claim = CompanyResearchRecord['claims'][number];
export const researchCheckedAt = research.checkedAt;

function documentReference(companyId: string, sourceId: string, location: string, page?: number | null) {
  const source = resolveSource(sourceId);
  if (!source || source.companyId !== companyId || !location.trim()) throw new Error('Invalid research reference ' + sourceId);
  const url = new URL(source.url);
  if (page === null) url.hash = '';
  if (page) url.hash = 'page=' + page;
  return { url: page !== undefined ? url.href : source.url, title: source.title, publisher: source.publisher, location };
}

function productSources(id: string) {
  const description = getCompanyDescription(id);
  if (description) {
    const ids = [...new Set(description.products.flatMap(product => product.referenceIds))];
    return descriptionReferences(description, ids).map(({ source, page, heading }) => ({
      url: source.url, title: source.title, publisher: source.publisher, location: heading + ' · ' + page,
    }));
  }
  const claims = companyEvidence.claims.filter(c => c.companyId === id && c.category === 'products' && c.verificationStatus !== 'needs-review');
  const refs = claims.flatMap(c => companyEvidence.evidence.filter(e => e.claimId === c.id && c.evidenceIds.includes(e.id) && e.support === 'supports')
    .map(e => documentReference(id, e.sourceId, Object.values(e.locator).filter(Boolean).join(' · '))));
  if (!refs.length) throw new Error('Missing product evidence for ' + id);
  return refs;
}

export function researchSources(row: CompanyResearchRecord, claim: Claim) {
  const risk = claim.category === 'risk';
  const exact = risk && claim.locations.length > 0;
  const references = exact ? [] : productSources(row.companyId);
  const premise = row.claims.find(item => item.category === 'business');
  const locations = claim.claimType === 'atlas-analysis' && !exact ? [...new Set([...(premise?.locations ?? []), ...claim.locations])] : claim.locations;
  for (const index of locations) {
    const ref = row.references[index];
    references.push(documentReference(row.companyId, ref.sourceId, ref.location, ref.pdfPage));
  }
  if (claim.category === 'comparison') references.push(...productSources(row.peerId));
  return references;
}
