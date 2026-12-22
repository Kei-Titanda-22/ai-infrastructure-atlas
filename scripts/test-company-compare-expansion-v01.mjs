import { discoveryChanges, financeRefreshChanges } from './lib/discovery-presentation-contract.mjs';
import './test-atlas-expansion-evidence-v01.mjs';
import './test-company-descriptions.mjs';
import { restoreDescriptionArtifact } from './lib/company-description-contract.mjs';
import './test-company-compare-entry.mjs';
import { compareSelectionCountryLabel } from '../src/lib/company-compare-expansion.ts';
import assert from 'node:assert/strict';
import { readFile as readOriginalFile, readdir } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { createServer } from 'vite';
import { evidenceCompareSelectableCompanyIds, evidenceCompareSupportedCompanyIds, parseEvidenceCompareSearch, serializeEvidenceCompareSearch } from '../src/lib/company-compare-evidence-ui.ts';
import { validateCompanyCompareAssetManifest, resolveCompanyCompareAssetUrl } from '../src/lib/company-compare-evidence-assets.ts';
import { rawSha, restoreLegacyCompareShell } from './lib/company-compare-expansion-contract.mjs';
const read = async path => JSON.parse(await readFile(new URL('../'+path, import.meta.url), 'utf8'));
// The new gate checks the full current raw bytes and capacities. Historical
// regressions below run only after exact, whole-predecessor restoration; none
// of the old freezes, source labels, finances or negative cases are rewritten.
const artifactRoot = new URL('../dist/evidence-fragments/company-compare-evidence-v01/',import.meta.url);
const readFile = async (url, encoding) => {
  let bytes=await readOriginalFile(url);
  if(url instanceof URL && url.href.startsWith(artifactRoot.href)) bytes=restoreDescriptionArtifact(decodeURIComponent(url.href.slice(artifactRoot.href.length)),bytes);
  return encoding ? bytes.toString(encoding) : bytes;
};
const registry = await read('src/data/atlas-expansion-v01.json');
const previousFixture = await read('scripts/fixtures/company-compare-expansion-v01.json');
const previousEvidenceFixture = await read('scripts/fixtures/company-compare-expansion-evidence-v01.json');
const priorFinancialFixture = await read('scripts/fixtures/company-compare-expansion-financial-gaps-v01.json');
const fixture = await read('scripts/fixtures/company-compare-expansion-financial-closure-v01.json');
const entryFixture = await read('scripts/fixtures/company-compare-entry-v01.json');
const preparations = await read('src/data/atlas-expansion-evidence-v01.json');
const preparedById = new Map(preparations.companies.map(c => [c.companyId,c]));
assert.deepEqual(fixture.allowedChangedCompanyIds,[...new Set([...preparations.companies.map(c=>c.companyId),...fixture.financialGapSupplement.changedCompanyIds,...fixture.financialGapSupplement.holdReasonChangedCompanyIds])].sort(),'successor combines preserved preparation, numeric adoption and explicit hold-reason sets');
const size = await read('scripts/fixtures/company-compare-on-demand-size-v01.json');
assert.deepEqual(fixture.legacyCompanyIds, evidenceCompareSupportedCompanyIds);
assert.deepEqual(fixture.additionalCompanyIds, registry.registeredCompanyIds);
const ids = [...evidenceCompareSelectableCompanyIds];
assert.equal(compareSelectionCountryLabel({id:'fabrinet',country:'ケイマン諸島'}),'ケイマン諸島');
assert.throws(()=>compareSelectionCountryLabel({id:'nvidia',country:'unsupported-country'}),/mapping is missing/);
assert.equal(ids.length, 200); assert.equal(new Set(ids).size, 200);
const identities = await Promise.all(ids.map(async id => {
  const c = await read('src/data/companies/'+id+'.json');
  if (registry.registeredCompanyIds.includes(id)) {
    assert.equal(c.scores == null, true, id+': no invented scores');
    assert.ok(Object.values(c.metrics).every(metric => metric.value == null), id+': historical KPI metrics not fabricated');
  }
  return { id, href:'/companies/'+id+'/', name:c.name, officialName:c.officialName, ticker:c.ticker, country:c.country, primaryLayer:c.primaryLayer };
}));
const server = await createServer({configFile:false, server:{middlewareMode:true}, appType:'custom', logLevel:'error'});
let model;
try {
  const module = await server.ssrLoadModule('/src/lib/company-compare-evidence-read-model.ts');
  const legacy = module.buildCompanyCompareEvidenceReadModel(identities);
  model = module.buildCompanyCompareEvidenceReadModel(identities, true);
  assert.equal(legacy.companies.length, 100);
  assert.equal(model.companies.length, 200);
  for (const [id,number] of Object.entries(legacy.sourceNumberById)) assert.equal(model.sourceNumberById[id],number,'legacy numbered Claim sources unchanged');
  assert.deepEqual(model.companies.slice(0,100), legacy.companies, 'old 100 projections unchanged');
} finally { await server.close(); }
let periods = 0, financialCompanies = 0;
for (const id of registry.registeredCompanyIds) {
  const company = model.companies.find(c => c.identity.id === id);
  assert.ok(company.expansionRegistration);
  const prepared = preparedById.get(id);
  const claims = company.dimensions.flatMap(d=>d.claims);
  assert.deepEqual(new Set(claims.map(e=>e.claim.id)),new Set(prepared?.claims.map(c=>c.id) || []),id+': only audited prepared IDs');
  assert.ok(company.dimensions.every(d=>d.relations.length===0 && d.missingState==='not-collected'),id+': no inferred relation or complete coverage');
  for(const entry of claims){
    assert.equal(entry.claim.verificationStatus,'source-linked');
    assert.ok(entry.bindings.length && entry.sources.length);
    assert.equal(entry.bindings[0].support,entry.claim.claimType==='fact'?'supports':'context');
    assert.ok(model.sourceNumberById[entry.sources[0].id]);
  }
  assert.equal(company.evidenceTrace.companyEvidenceBindingIds.length, prepared?.claims.length || 0);
  assert.equal(company.evidenceTrace.relationEvidenceBindingIds.length, 0);
  if (company.expandedFinancial.length) {
    financialCompanies++; periods+=company.expandedFinancial.length;
    for (const row of company.expandedFinancial) {
      assert.ok(/^https:\/\//.test(row.source.url));
      assert.ok(row.metrics.some(m => m.metricId === 'revenue'));
      assert.ok(row.metrics.some(m => m.metricId === 'operatingProfit'));
    }
  } else assert.ok(company.financialMissingReason);
  const selection = [id, 'nvidia', 'microsoft', 'oracle'].filter((id, index, all) => all.indexOf(id) === index);
  const query = serializeEvidenceCompareSearch('',{selectedIds:selection,detail:'expanded',section:'financial'});
  assert.deepEqual(parseEvidenceCompareSearch(query, ids, ids).selectedIds, selection, id+': ordered mixed URL round trip');
  const over = parseEvidenceCompareSearch('?view=evidence&ids='+[...new Set([id,...ids])].slice(0,5).join(','),ids,ids);
  assert.equal(over.selectedIds.length,4); assert.ok(over.issues.some(issue=>issue.code==='limit'));
}
const decemberBatch = await read('src/data/financial-history-v05-batch25.json');
const expansionAdditions = decemberBatch.filter(row => registry.registeredCompanyIds.includes(row.companyId));
assert.equal(financialCompanies, 91);
assert.equal(periods, 713 + expansionAdditions.length);
if (process.argv.includes('--dist')) {
  const root = new URL('../dist/evidence-fragments/company-compare-evidence-v01/',import.meta.url);
  const html = await readFile(new URL('index.html',root),'utf8');
  const restored = restoreLegacyCompareShell(html);
  assert.equal(rawSha(restored),fixture.legacyShellSha256);
  const invalid = [
    html.replace('"supportedCompanyIds":','"unsupportedCompanyIds":'),
    html.replace('"companyId":"microsoft"','"companyId":"unknown"'),
    html.replace('企業の役割と違いを根拠から比較','企業の役割と違いを根拠から比較変更'),
    html.replace(/href="([^"]+)"/,(_,u)=>'href="'+u+'#unexpected"'),
    html.replace('data-detail="summary"','data-detail="expanded"'),
    html+' ',
  ];
  for(const value of invalid){ assert.notEqual(value,html); assert.throws(()=>restoreLegacyCompareShell(value)); }
  const payload = JSON.parse(html.match(/<script id="compare-evidence-ui-data" type="application\/json">([\s\S]*?)<\/script>/)[1]);
  const manifest = validateCompanyCompareAssetManifest(payload.companyManifest);
  assert.equal(manifest.companies.length,200);
  for(const entry of manifest.companies) {
    const url = resolveCompanyCompareAssetUrl(entry.assetPath,'https://example.test/ai-infrastructure-atlas/compare/?view=evidence');
    assert.equal(url,'https://example.test/ai-infrastructure-atlas/evidence-fragments/company-compare-evidence-v01/'+entry.companyId+'/');
  }
  assert.ok(Buffer.byteLength(html)<=size.maximumShellRawBytes,'same shell raw capacity');
  const paths=['index.html',...ids.map(id=>id+'/index.html')].sort();
  assert.deepEqual(Object.keys(fixture.sha256ByPath),paths,'successor freezes all 201 paths');
  assert.deepEqual((await readdir(root,{withFileTypes:true})).filter(e=>e.isDirectory()).map(e=>e.name).sort(),[...ids].sort());
  const changedFromPriorFinancial=[];
  const rawSizes=[];
  const changedComparedWithPrevious=[];
  const changedComparedWithPreviousEvidence=[];
  for (const path of paths) {
    const bytes=await readFile(new URL(path,root));
    assert.equal(rawSha(bytes),fixture.sha256ByPath[path],path+': full raw SHA');
    if(rawSha(bytes)!==priorFinancialFixture.sha256ByPath[path])changedFromPriorFinancial.push(path);
    if(rawSha(bytes)!==previousFixture.sha256ByPath[path])changedComparedWithPrevious.push(path);
    if(rawSha(bytes)!==previousEvidenceFixture.sha256ByPath[path])changedComparedWithPreviousEvidence.push(path);
    if(path==='index.html')continue;
    assert.ok(bytes.length<=size.maximumCompanyAssetRawBytes,path+': raw capacity');
    assert.ok(gzipSync(bytes).length<=size.maximumCompanyAssetGzipBytes,path+': gzip capacity');
    rawSizes.push({path,bytes:bytes.length});
    const id=path.split('/')[0];
    if(registry.registeredCompanyIds.includes(id)){
      const text=bytes.toString();
      assert.ok(text.includes(preparedById.has(id) ? '人間レビューは未実施' : '事業評価の根拠は未収録'));
      assert.equal((text.match(/data-company-compare-asset/g)||[]).length,1);
      const table=text.match(/<tbody>([\s\S]*?)<\/tbody>/);
      const company=model.companies.find(c=>c.identity.id===id);
      const additions = expansionAdditions.filter(row => row.companyId === id);
      assert.equal((table?.[1].match(/<tr\b/g)||[]).length,company.expandedFinancial.length - additions.length,id+': predecessor recorded periods');
      const currentHtml = await readOriginalFile(new URL(path, root), 'utf8');
      const currentTable = currentHtml.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1];
      assert.equal((currentTable?.match(/<tr\b/g) ?? []).length, company.expandedFinancial.length, id + ': current recorded periods');
      for (const row of additions) assert.ok(currentTable.includes(row.periodLabel), row.id + ': current Compare period');
      assert.ok(!/data-relation-id=/.test(text),id+': no invented relation');
      assert.deepEqual(new Set([...text.matchAll(/data-claim-id="([^"]+)"/g)].map(m=>m[1])),new Set(preparedById.get(id)?.claims.map(c=>c.id)||[]));
      if(preparedById.has(id))assert.ok(text.includes('一次資料をAIが確認・人間レビュー未実施'));
    }
  }
  assert.deepEqual(changedComparedWithPrevious.sort(), fixture.allowedChangedCompanyIds.map(id=>id+'/index.html').sort(), 'only prepared or financial-adoption assets change; shell and all other assets exact');
  assert.deepEqual(changedComparedWithPreviousEvidence.sort(),fixture.financialGapSupplement.exactChangedComparedWithEvidence.map(id=>id+'/index.html').sort(),'successor changes exactly adopted issuers, four content/locator corrections and the verified segment-profit hold reason');
  assert.deepEqual(changedFromPriorFinancial.sort(),[...fixture.financialClosure.changedContentCompanyIds,...fixture.financialClosure.citationRenumberings.map(r=>r.companyId)].map(id=>id+'/index.html').sort(),'content changes and explicitly bounded citation labels only');
  for(const transition of fixture.financialClosure.citationRenumberings){
    const bytes=await readFile(new URL(transition.companyId+'/index.html',root),'utf8');
    const restore=value=>{
      for(const f of transition.fragments){assert.equal(value.split(f.after).length-1,f.count);value=value.split(f.after).join(f.before);}
      assert.equal(rawSha(value),priorFinancialFixture.sha256ByPath[transition.companyId+'/index.html']);return value;
    };
    assert.equal(rawSha(bytes),transition.currentRawSha256);
    restore(bytes);
    for(const invalid of [bytes.replace(transition.fragments[0].after,''),bytes+transition.fragments[0].after,bytes+' ',bytes.replace('href="https://','href="https://changed.invalid/')]){
      assert.notEqual(invalid,bytes);assert.throws(()=>restore(invalid),'unrelated URL/body or missing/duplicated citation label must fail');
    }
  }
  const oldReasons={
    'rockwell-automation':'Download scope is for purchasers; copying generally requires written permission. 原形式の保存・同一系列の原表監査は未完了。非開示とは断定しない。',
    honeywell:'Robot/automatic-means restriction. 原形式の保存・同一系列の原表監査は未完了。非開示とは断定しない。',
    ibm:'公式サイトのrobot/manual-or-automatic取得制限を保持。決算閲覧と原形式保存・数値系列採用は別判定。',
  };
  assert.deepEqual(fixture.financialGapSupplement.holdReasonChangedCompanyIds,Object.keys(oldReasons).sort());
  for(const [id,oldReason] of Object.entries(oldReasons)){
    const held=await readFile(new URL(id+'/index.html',root),'utf8');
    const newReason=registry.quarterlyBlockerReasons[id];
    assert.equal(held.split(newReason).length-1,2);
    assert.equal(rawSha(held.split(newReason).join(oldReason)),previousEvidenceFixture.sha256ByPath[id+'/index.html'],id+': only the two financial hold explanations change');
  }
  // Positive byte sizes: the four largest assets bound EVERY 1-4 company subset,
  // including old/new mixed selections, without 64 million redundant iterations.
  rawSizes.sort((a,b)=>b.bytes-a.bytes);
  const worst=Buffer.byteLength(html)+rawSizes.slice(0,4).reduce((s,r)=>s+r.bytes,0);
  assert.ok(worst<=size.maximumColdLoadRawBytes,'all 200-company cold-load combinations bounded by four largest assets');
  const compare=await readFile(new URL('../dist/compare/index.html',import.meta.url));
  assert.ok(compare.length<=1_387_986,'existing diagnostic cap');
  assert.equal(compare.length,discoveryChanges.compare.bytes + financeRefreshChanges.compare.changes.reduce((delta, [, current, previous]) => delta + Buffer.byteLength(current) - Buffer.byteLength(previous), 0));
  assert.equal(rawSha(compare),financeRefreshChanges.compare.sha256);
  const data=JSON.parse(compare.toString().match(/<script id="compare-data" type="application\/json">([\s\S]*?)<\/script>/)[1]);
  assert.deepEqual(new Set(data.companies.map(c=>c.id)),new Set(ids));
  for(const company of data.companies) assert.doesNotThrow(()=>compareSelectionCountryLabel(company),company.id+': every selector country renders');
  console.log(JSON.stringify({compareSelectable:200,financialCompanies,periods,qualitativeEvidenceCompleteNew:0,assets:201,shellBytes:Buffer.byteLength(html),worstFour:worst,worstFourIds:rawSizes.slice(0,4).map(r=>r.path),diagnosticBytes:compare.length}));
}
console.log(`Compare expansion: 200 selectable; 91 new financial-source projections / 713 periods; 9 explicit financial gaps; ${preparations.companies.length} source-linked qualitative preparations, human-reviewed0; old registry and four-company boundary preserved.`);
