import { discoveryChanges, financeRefreshChanges } from './lib/discovery-presentation-contract.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { evidenceCompareSupportedCompanyIds, evidenceCompareSelectableCompanyIds, parseEvidenceCompareSearch } from '../src/lib/company-compare-evidence-ui.ts';
import { legacyCompareCompanies, legacyCompareMaxCompanies, evidenceCompareEntrySearch, resolveCompareEntry } from '../src/lib/company-compare-entry.ts';
import { rawSha, restoreCompareEntryDiagnostic } from './lib/company-compare-expansion-contract.mjs';
const ids=[...evidenceCompareSelectableCompanyIds], old=[...evidenceCompareSupportedCompanyIds];
const expanded=ids.filter(id=>!old.includes(id));
assert.equal(old.length,100);assert.equal(expanded.length,100);
assert.equal(legacyCompareMaxCompanies,5);
const oldUrl='?ids=nvidia,amd,broadcom,qualcomm,tsmc&detail=expanded&keep=old';
assert.deepEqual(resolveCompareEntry(oldUrl,old,ids),{mode:'legacy',search:oldUrl},'old five-company URL and unknown params remain untouched');
assert.deepEqual(resolveCompareEntry('',old,ids),{mode:'legacy',search:''});
for(const id of old) assert.deepEqual(resolveCompareEntry('?ids='+id,old,ids),{mode:'legacy',search:'?ids='+id});
assert.equal(resolveCompareEntry('?ids=not-registered,nvidia',old,ids).mode,'legacy','unknown company does not activate Evidence');
const companies=ids.map(id=>({id,financialRegistered:id!=='ibm'}));
assert.deepEqual(legacyCompareCompanies(companies,old).map(c=>c.id),old,'legacy free search receives original 100 only');
for(const id of expanded){
 const query='?ids=nvidia,'+id+'&detail=expanded&section=financial&keep=source';
 const entry=resolveCompareEntry(query,old,ids);
 assert.equal(entry.mode,'evidence',id);
 const p=new URLSearchParams(entry.search);
 assert.equal(p.get('view'),'evidence');assert.equal(p.get('ids'),'nvidia,'+id);
 assert.equal(p.get('detail'),'expanded');assert.equal(p.get('section'),'financial');assert.equal(p.get('keep'),'source');
 const parsed=parseEvidenceCompareSearch(entry.search,ids,ids);
 assert.deepEqual(parsed.selectedIds,['nvidia',id],id+': expanded URL order and asset route');
 assert.equal(parsed.enabled,true);
}
const five=resolveCompareEntry('?ids=nova,nvidia,aehr-test,amd,dell-technologies',old,ids);
assert.equal(new URLSearchParams(five.search).get('ids'),'nova,nvidia,aehr-test,amd,dell-technologies','entry upgrade never silently truncates');
const parsedFive=parseEvidenceCompareSearch(five.search,ids,ids);
assert.deepEqual(parsedFive.selectedIds,['nova','nvidia','aehr-test','amd']);
assert.ok(parsedFive.issues.some(x=>x.code==='limit'&&x.id==='dell-technologies'));
assert.equal(new URLSearchParams(evidenceCompareEntrySearch(oldUrl)).get('ids'),'nvidia,amd,broadcom,qualcomm,tsmc','explicit switch retains all requested IDs for visible limit explanation');
const page=readFileSync(new URL('../src/pages/compare.astro',import.meta.url),'utf8');
assert.match(page,/legacyCompanyIds: evidenceCompareSupportedCompanyIds/,'legacy cohort is explicitly declared, not guessed from missing financial values');
assert.match(page,/const companies = legacyCompareCompanies/);
assert.match(page,/const evidenceMode = entry\.mode === 'evidence'/);
assert.match(page,/history\.replaceState\(null, '', /);
assert.match(page,/\$\{entry\.search\}/);
assert.match(page,/id="compare-page-lead">旧100社から2～5社/);
assert.match(page,/id="compare-builder-meta">旧100社から2～5社/);
assert.match(page,/id="compare-evidence-entry"/);
assert.match(page,/if \(entryNote\) entryNote\.hidden = true/,'legacy-only guidance is removed from Evidence mode');
assert.doesNotMatch(page,/slice\(0,5\)|selectedIds\.length>=5|3〜5社を推奨/,'legacy cap comes from one constant');
if(process.argv.includes('--dist')){
 const html=readFileSync(new URL('../dist/compare/index.html',import.meta.url),'utf8');
 const fixture=JSON.parse(readFileSync(new URL('./fixtures/company-compare-entry-v01.json',import.meta.url)));
 const restored=restoreCompareEntryDiagnostic(html);
 assert.equal(Buffer.byteLength(html),discoveryChanges.compare.bytes + financeRefreshChanges.compare.changes.reduce((delta, [, current, previous]) => delta + Buffer.byteLength(current) - Buffer.byteLength(previous), 0));
 assert.equal(Buffer.byteLength(restored),fixture.previousDiagnostic.bytes);
 const data=JSON.parse(html.match(/<script id="compare-data" type="application\/json">([\s\S]*?)<\/script>/)[1]);
 assert.deepEqual(data.legacyCompanyIds,old);assert.deepEqual(new Set(data.companies.map(c=>c.id)),new Set(ids));
 const tests=[
  ['missing declared fragment',html.replace(fixture.transitions[0].after,'')],
  ['duplicate declared fragment',html.replace(fixture.transitions[0].after,fixture.transitions[0].after.repeat(2))],
  ['unrelated body',html.replace('企業横断比較','未承認の本文')],
  ['unrelated URL',html.replace('/ai-infrastructure-atlas/atlas/','/ai-infrastructure-atlas/other/')],
  ['unrelated attribute',html.replace('id="compare-builder-title"','id="changed-title"')],
  ['financial data',html.replace('"sourceMap":','"unapprovedSourceMap":')],
 ];
 for(const[name,broken]of tests){
  assert.notEqual(broken,html,name);
  assert.throws(()=>restoreCompareEntryDiagnostic(broken),undefined,name+': current raw gate');
  assert.throws(()=>restoreCompareEntryDiagnostic(broken,{...fixture,diagnosticCompare:{...fixture.diagnosticCompare,sha256:rawSha(broken)}}),undefined,name+': structural counts or whole-predecessor raw gate');
 }
 console.log('Compare entry generated HTML: exact successor and bounded whole-predecessor restoration; six negative cases PASS');
}
console.log('Compare entry: original 100 / legacy five; all 100 expanded IDs route to Evidence; 200 / Evidence four, order and explicit limit reasons PASS');
