import { restoreDiscoveryPresentation } from './discovery-presentation-contract.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
const contract = JSON.parse(readFileSync(new URL('../fixtures/company-compare-expansion-v01.json', import.meta.url)));
const financialGapContract = JSON.parse(readFileSync(new URL('../fixtures/company-compare-expansion-financial-gaps-v01.json', import.meta.url)));
export const rawSha = bytes => createHash('sha256').update(bytes).digest('hex');
const once = (html, before, after) => {
  assert.equal(html.split(before).length - 1, 1, 'exact registration fragment occurs once');
  return html.replace(before, after);
};
const entryContract = JSON.parse(readFileSync(new URL('../fixtures/company-compare-entry-v01.json', import.meta.url)));
export function restoreCompareEntryDiagnostic(html, contract = entryContract) {
  html = restoreDiscoveryPresentation('compare', Buffer.from(html)).toString();
  assert.equal(rawSha(html), contract.diagnosticCompare.sha256, 'entry successor raw SHA must match before bounded restoration');
  for (const transition of contract.transitions) {
    assert.equal(html.split(transition.after).length - 1, transition.count, transition.id + ': exact entry fragment count');
    html = html.replace(transition.after, transition.before);
  }
  assert.equal(rawSha(html), contract.previousDiagnostic.sha256, 'only recorded entry fragments restore the whole previous diagnostic');
  return html;
}
export function restoreLegacyCompareShell(html) {
  const match = html.match(/<script id="compare-evidence-ui-data" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(match);
  const data = JSON.parse(match[1]);
  assert.deepEqual(data.supportedCompanyIds, [...contract.legacyCompanyIds, ...contract.additionalCompanyIds]);
  const oldEntries = data.companyManifest.companies.slice(0, 100);
  assert.deepEqual(oldEntries.map(r => r.companyId), contract.legacyCompanyIds);
  const newEntries = contract.additionalCompanyIds.map(companyId => ({ companyId, assetPath: '../evidence-fragments/company-compare-evidence-v01/'+companyId+'/', schemaVersion: '0.1' }));
  assert.deepEqual(data.companyManifest.companies.slice(100), newEntries);
  let restored = once(html, '"supportedCompanyIds":'+JSON.stringify(data.supportedCompanyIds), '"supportedCompanyIds":'+JSON.stringify(contract.legacyCompanyIds));
  restored = once(restored, '"companies":'+JSON.stringify(data.companyManifest.companies), '"companies":'+JSON.stringify(oldEntries));
  assert.equal(rawSha(restored), contract.legacyShellSha256, 'only two exact registry-array insertions restore the entire legacy shell');
  return restored;
}
export function restoreLegacyDiagnosticCompare(html) {
  html = restoreCompareEntryDiagnostic(html);
  assert.equal(rawSha(html), financialGapContract.diagnosticCompare.sha256, 'current successor diagnostic raw SHA checked independently');
  const transition=financialGapContract.diagnosticFinancialRegistryTransition;
  assert.equal(transition.previousSha256,contract.diagnosticCompare.sha256);
  html=once(html,transition.afterHtml,transition.beforeHtml);
  assert.equal(rawSha(html), contract.diagnosticCompare.sha256, 'current diagnostic raw SHA checked independently');
  const match = html.match(/<script id="compare-data" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(match);
  const data = JSON.parse(match[1]);
  const extra = data.companies.filter(c => contract.additionalCompanyIds.includes(c.id));
  assert.deepEqual(new Set(extra.map(c=>c.id)), new Set(contract.additionalCompanyIds));
  for (const company of extra) assert.equal(rawSha(JSON.stringify(company)), contract.selectorTransition.entrySha256ById[company.id], 'exact new selector entry');
  const legacy = {...data, companies:data.companies.filter(c => !contract.additionalCompanyIds.includes(c.id))};
  let restored=once(html, match[0], '<script id="compare-data" type="application/json">'+JSON.stringify(legacy)+'</script>');
  restored=once(restored,contract.selectorTransition.afterLeadHtml,contract.selectorTransition.beforeLeadHtml);
  for(const pair of contract.selectorTransition.scriptUrlTransitions) restored=once(restored,pair.afterUrl,pair.beforeUrl);
  assert.equal(rawSha(restored), contract.legacyCompareSha256, 'exact selector additions, lead and one recorded script reference restore the whole prior diagnostic');
  return restored;
}
