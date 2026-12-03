export const legacyCompareMaxCompanies = 5;

// Legacy metrics cover the original cohort; Evidence owns the expanded financial assets.
export function legacyCompareCompanies<T extends { id: string }>(
  companies: readonly T[],
  legacyCompanyIds: Iterable<string>,
): T[] {
  const supported = new Set(legacyCompanyIds);
  return companies.filter(company => supported.has(company.id));
}

export function evidenceCompareEntrySearch(search: string): string {
  const params = new URLSearchParams(search);
  params.set('view', 'evidence');
  return '?' + params.toString();
}

export function resolveCompareEntry(
  search: string,
  legacyCompanyIds: Iterable<string>,
  availableCompanyIds: Iterable<string>,
): { mode: 'legacy' | 'evidence'; search: string } {
  const params = new URLSearchParams(search);
  const legacy = new Set(legacyCompanyIds);
  const available = new Set(availableCompanyIds);
  const expandedRequested = (params.get('ids') || '').split(',')
    .some(id => available.has(id) && !legacy.has(id));
  const evidence = params.get('view') === 'evidence' || expandedRequested;
  // Keep old URLs untouched, including five-company order. Evidence reports its own
  // four-company limit; do not silently trim IDs while upgrading an expanded URL.
  return evidence
    ? { mode: 'evidence', search: evidenceCompareEntrySearch(search) }
    : { mode: 'legacy', search };
}
