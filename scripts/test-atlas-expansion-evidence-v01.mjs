import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
const read = path => JSON.parse(readFileSync(new URL('../'+path,import.meta.url),'utf8'));
const data=read('src/data/atlas-expansion-evidence-v01.json');
const expansion=read('src/data/atlas-expansion-v01.json');
const sources=read('src/data/source-registry-manifest.json').shards.flatMap(path=>read('src/data/'+path));
const bySource=new Map(sources.map(s=>[s.id,s]));
const ids=new Set();let facts=0,analysis=0;
assert.equal(data.researchCutoffJst,expansion.researchCutoffJst);
assert.equal(new Set(data.companies.map(c=>c.companyId)).size,data.companies.length);
for(const company of data.companies){
  assert.ok(expansion.registeredCompanyIds.includes(company.companyId));
  const profile=read('src/data/companies/'+company.companyId+'.json');
  assert.equal(company.registeredLegalName,profile.officialName);
  assert.equal(company.ticker,profile.ticker);assert.equal(company.exchange,profile.exchange);
  assert.equal(company.humanReviewStatus,'not-reviewed');
  assert.match(company.parentRelationshipStatus,/not-exhaustively-reviewed/);
  assert.ok(!('scores' in company) && !('relations' in company));
  assert.ok(company.claims.some(c=>c.claimType==='fact') && company.claims.some(c=>c.claimType==='atlas-analysis'));
  for(const claim of company.claims){
    assert.ok(!ids.has(claim.id));ids.add(claim.id);
    assert.equal(claim.verificationStatus,'source-linked');
    assert.equal(claim.humanReviewStatus,'not-reviewed');
    const source=bySource.get(claim.sourceId);assert.equal(source?.companyId,company.companyId);
    assert.ok(source.url.startsWith('https://'));
    assert.ok(claim.locator.page && claim.locator.heading && claim.locator.quotedLabel);
    assert.match(claim.originalSha256,/^[a-f0-9]{64}$/);
    const newNativePaths = new Set([
      'continuation-v01/cohort-22-remaining-finance/native-originals/nova/2026-q3-release-v30/original.pdf',
      'continuation-v01/cohort-22-remaining-finance/siemens-fy25-original.pdf',
    ]);
    assert.ok(claim.originalPath.startsWith('sources/') || newNativePaths.has(claim.originalPath));
    assert.ok(!claim.originalPath.split('/').some(part=>part==='..') && !claim.originalPath.startsWith('/'), 'private references stay within the evidence root');
    assert.ok(claim.asOf<=data.researchCutoffJst.slice(0,10));
    assert.ok(claim.checkedAt>=source.retrievedAt.slice(0,10));
    assert.ok(!/人間レビュー済|human-reviewed|調査完了/.test(claim.statement));
    if(source.publishedAt)assert.ok(source.publishedAt<=data.researchCutoffJst.slice(0,10));
    if(claim.claimType==='fact'){facts++;assert.equal(claim.dimensionId,'key-products');}
    else {analysis++;assert.equal(claim.claimType,'atlas-analysis');assert.equal(claim.dimensionId,'ai-role');assert.match(claim.statement,/整理する/);}
    if(process.env.ATLAS_EVIDENCE_ROOT){
      const raw=readFileSync(resolve(process.env.ATLAS_EVIDENCE_ROOT,claim.originalPath));
      assert.equal(createHash('sha256').update(raw).digest('hex'),claim.originalSha256);
    }
  }
}
assert.equal(facts,data.companies.length);assert.equal(analysis,data.companies.length);
console.log(`Prepared expansion Evidence: ${data.companies.length} companies / ${facts} source facts + ${analysis} Atlas analyses; human-reviewed0; prior scores/relations untouched.`);
