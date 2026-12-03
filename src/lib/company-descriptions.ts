import registry from '../data/company-descriptions-v01.json' with { type: 'json' };
import { resolveSource } from './source-registry';

export type CompanyDescription = typeof registry.companies[number];
const byId = new Map(registry.companies.map(company => [company.companyId, company]));

export const getCompanyDescription = (companyId: string) => byId.get(companyId);
export function descriptionReferences(description: CompanyDescription, ids: readonly string[]) {
  return ids.map(id => {
    const reference = description.references.find(item => item.id === id);
    if (!reference) throw new Error(`Unresolved description reference: ${description.companyId}:${id}`);
    const source = resolveSource(reference.sourceId);
    if (!source || source.companyId !== description.companyId) throw new Error(`Description Source company mismatch: ${description.companyId}:${reference.sourceId}`);
    return { ...reference, source };
  });
}

// Short product labels only. The full narrative stays in the company-specific
// page/asset, never in Compare's common selection payload.
export const companyDescriptionProductLabels = (companyId: string, fallback: string[]) =>
  getCompanyDescription(companyId)?.products.map(product => product.name) ?? fallback;
