import './test-company-research.mjs';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { financeRefreshChanges } from './lib/discovery-presentation-contract.mjs';
import { activeAssetShas, restoreDescriptionArtifact } from './lib/company-description-contract.mjs';
const root = new URL('../', import.meta.url);
const read = path => JSON.parse(readFileSync(new URL(path, root), 'utf8'));
const registry = read('src/data/company-descriptions-v01.json');
const companies = new Map(readdirSync(new URL('src/data/companies/', root)).filter(p => p.endsWith('.json')).map(p => [p.slice(0,-5), read('src/data/companies/'+p)]));
const sources = new Map(read('src/data/source-registry-manifest.json').shards.flatMap(s => read('src/data/'+s)).map(s => [s.id,s]));
const prepared = read('src/data/atlas-expansion-evidence-v01.json');
const claims = new Map(prepared.companies.flatMap(c => c.claims.map(claim => [claim.id,{...claim,companyId:c.companyId}])));
const expansion = read('src/data/atlas-expansion-v01.json').registeredCompanyIds;
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const financeOnly = /(?:四半期|年次|財務|原表|収録|完全対応|未登録)/;
export function validateDescriptions(value) {
  assert.deepEqual(value.companies.map(c=>c.companyId), [...expansion].sort(), 'exact new100 roster');
  const summaries = new Set();
  for (const c of value.companies) {
    assert.ok(companies.has(c.companyId));
    assert.equal(c.review.humanReviewStatus,'not-reviewed');
    assert.equal(c.review.contentReviewedBy,'AI');
    assert.equal(c.review.factualStatus,'source-linked');
    assert.ok(c.summary.split('。').filter(Boolean).length >= 2 && c.summary.split('。').filter(Boolean).length <= 4);
    assert.ok(!financeOnly.test(c.summary), c.companyId+': business overview, not collection status');
    const unnamed = c.summary.replaceAll(companies.get(c.companyId).name,'').replaceAll(companies.get(c.companyId).japaneseName ?? '', '').replaceAll(c.companyId,'');
    assert.ok(!summaries.has(unnamed), c.companyId+': no name-swapped overview'); summaries.add(unnamed);
    assert.ok(c.products.length > 0, c.companyId+': products are visible facts');
    const refs = new Map(c.references.map(r => [r.id,r]));
    const checkRefs = ids => {
      assert.ok(ids.length > 0);
      for(const id of ids) {
        const r=refs.get(id); assert.ok(r,'reference resolves');
        const s=sources.get(r.sourceId); assert.equal(s?.companyId,c.companyId,'Source belongs to company');
        assert.match(s.url,/^https:\/\//); assert.ok(r.heading.trim() && r.page.trim());
        assert.match(r.checkedAt,/^\d{4}-\d{2}-\d{2}$/);
        for(const id of r.inheritedClaimIds) { const claim=claims.get(id);assert.equal(claim?.companyId,c.companyId);assert.equal(claim.sourceId,r.sourceId); }
      }
    };
    checkRefs(c.summaryReferenceIds);
    checkRefs(c.references.map(reference=>reference.id));
    for(const p of c.products) {
      assert.ok(p.name.trim() && p.description.trim());
      assert.notEqual(p.name,p.description,'a name is not a functional description');
      assert.match(p.description,/(?:使|機器|装置|材料|機能|部品|基盤|処理|提供|サービス|支援|制御|構成|供給|製品|確認|工程|製造|設備|接続|システム|回転|部材|計算|運用)/,'product function/purpose required');
      checkRefs(p.referenceIds);
    }
    assert.equal(c.aiRole.claimType,'atlas-analysis');assert.ok(['direct','indirect'].includes(c.aiRole.involvement));checkRefs(c.aiRole.referenceIds);
    assert.ok(c.aiRole.statement !== c.summary, 'role is separately authored interpretation');
    assert.deepEqual(c.features,[],'unsupported competitive advantage not added');assert.deepEqual(c.risks,[],'unsupported risk assessment not added');
  }
}
validateDescriptions(registry);
const microsoft = registry.companies.find(c => c.companyId === 'microsoft');
const microsoftUseSources = [
  ['Azure', 'azure-use', 'https://azure.microsoft.com/en-us/resources/cloud-computing-dictionary/what-is-azure'],
  ['Microsoft 365クラウド', 'm365-use', 'https://www.microsoft.com/en-us/microsoft-365/business/microsoft-365-business-standard'],
];
assert.equal(microsoft.references.find(r => r.id === 'primary').heading, 'PRODUCT AND SERVICE OFFERINGS REVENUE');
for (const [product, referenceId, url] of microsoftUseSources) {
  assert.deepEqual(microsoft.products.find(p => p.name === product).referenceIds, ['primary', referenceId]);
  assert.equal(sources.get(microsoft.references.find(r => r.id === referenceId).sourceId).url, url);
}
const siemens = registry.companies.find(c => c.companyId === 'siemens');
assert.equal(siemens.references[0].heading, '1. Organisation des Siemens-Konzerns und Grundlagen der Berichterstattung');
assert.equal(siemens.references[0].page, 'PDF physical5 / management report printed3');
for (const company of registry.companies) {
  assert.doesNotMatch(company.aiRole.statement, /営業利益|部門利益|連結全体の財務値|財務再表示|未確認の利益定義/);
}
const broken = [v=>v.companies[0].products=[],v=>v.companies[0].summary='四半期を収録しました。年次も収録済みです。',v=>v.companies[1].summary=v.companies[0].summary,v=>v.companies[0].references[0].sourceId=registry.companies[1].references[0].sourceId,v=>v.companies[0].references[0].heading='',v=>v.companies[0].products[0].referenceIds=['absent'],v=>v.companies[0].review.humanReviewStatus='reviewed'];
for(const mutate of broken){const v=structuredClone(registry);mutate(v);assert.throws(()=>validateDescriptions(v));}
const allSummaryTemplates = new Set();
for(const [id,c] of companies) {
  const d=registry.companies.find(c=>c.companyId===id);
  assert.ok((d?.products ?? c.products).length,id+': all200 products');
  assert.ok(!financeOnly.test(d?.summary ?? c.summary),id+': all200 business overview');
  let summary=d?.summary ?? c.summary;
  for(const name of [c.name,c.japaneseName,c.officialName].filter(Boolean))summary=summary.replaceAll(name,'');
  assert.ok(!allSummaryTemplates.has(summary),id+': all200 name-stripped overview distinct');allSummaryTemplates.add(summary);
}
const policies=read('src/data/source-policies-company-descriptions-v01.json');
for(const s of read('src/data/sources-company-descriptions-v01.json')) {const p=policies.find(p=>p.sourceId===s.id);assert.equal(p.reviewStatus,'pending');assert.notEqual(p.automatedRetrieval,'allowed');}
if(process.argv.includes('--dist')) {
  const freeze=read('scripts/fixtures/company-descriptions-v01.json');
  const base='dist/evidence-fragments/company-compare-evidence-v01/';
  const cap=read('scripts/fixtures/company-compare-on-demand-size-v01.json');
  const sizes=[];
  for(const[path,expected]of Object.entries(activeAssetShas)) {
    const bytes=readFileSync(new URL(base+path,root));assert.equal(sha(bytes),financeRefreshChanges[path]?.sha256 ?? expected,path+': active exact SHA');
    if(path!=='index.html'){assert.ok(bytes.length<=cap.maximumCompanyAssetRawBytes,path);assert.ok(gzipSync(bytes).length<=cap.maximumCompanyAssetGzipBytes,path);sizes.push(bytes.length);}
    const id=path.split('/')[0]; const d=registry.companies.find(c=>c.companyId===id);
    if(!d)continue;
    const html=bytes.toString();const profile=readFileSync(new URL('dist/companies/'+id+'/index.html',root),'utf8');
    for(const part of ['summary','products','role']) {assert.ok(html.includes('data-description-part="'+part+'"'));assert.ok(profile.includes('data-description-part="'+part+'"'));}
    assert.ok(profile.includes(d.summary) && html.includes(d.summary));
    for(const product of d.products)assert.ok(profile.includes(product.name) && html.includes(product.name));
    assert.ok(profile.includes('data-description-research-status'));
    if (d.review.financialAuditNote) {
      const supplement = profile.match(/<details\b[^>]*data-description-research-status[^>]*>[\s\S]*?<\/details>/)?.[0];
      assert.ok(supplement?.includes(d.review.financialAuditNote), id + ': audit note belongs in the supplement');
      assert.ok(!html.includes(d.review.financialAuditNote), id + ': audit note stays out of the Compare role');
    }
    if (id === 'microsoft') {
      for (const [, , url] of microsoftUseSources) {
        assert.ok(profile.includes(url) && html.includes(url), 'Product use source present in profile and Compare');
      }
    }
  }
  const shell=readFileSync(new URL(base+'index.html',root));assert.ok(shell.length<=cap.maximumShellRawBytes);
  sizes.sort((a,b)=>b-a);const worst=shell.length+sizes.slice(0,4).reduce((a,b)=>a+b,0);assert.ok(worst<=cap.maximumColdLoadRawBytes);
  const common=shell.toString();for(const c of registry.companies)assert.ok(!common.includes(c.summary),'full narrative excluded from common shell');
  const directory=readFileSync(new URL('dist/companies/index.html',root),'utf8');
  for(const c of registry.companies)assert.ok(!directory.includes(c.summary),'full narrative not duplicated into the common directory search attributes');
  const path=registry.companies[0].companyId+'/index.html';
  const original=readFileSync(new URL(base+path,root),'utf8');
  const fragment=freeze.transitionsByPath[path].find(t=>t.id==='description-summary').after;
  const invalid=[original.replace(fragment,''),original.replace(fragment,fragment+fragment),original.replace('data-schema-version="0.1"','data-schema-version="bad"'),original.replace(/href="([^"]+)"/,(_,u)=>'href="'+u+'#unexpected"'),original+' '];
  for(const broken of invalid) {
    assert.notEqual(broken,original);assert.throws(()=>restoreDescriptionArtifact(path,broken));
    const changed=structuredClone(freeze);changed.sha256ByPath[path]=sha(broken);
    assert.throws(()=>restoreDescriptionArtifact(path,broken,changed),'whole predecessor still rejects unauthorized bytes even if current expected SHA changes');
  }
  console.log(JSON.stringify({descriptionCompanies:100,allCompanyProducts:200,exactArtifacts:Object.keys(freeze.sha256ByPath).length,worstFourColdRawBytes:worst,limitsPreserved:true}));
}
console.log('Company descriptions: 200 audited /100 source-linked; section provenance; fact/Atlas/human status; seven invalid data cases PASS');
