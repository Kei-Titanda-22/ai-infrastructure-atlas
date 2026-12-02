import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const read=async p=>JSON.parse(await readFile(new URL('../'+p,import.meta.url),'utf8'));
const batch=await read('src/data/financial-history-v05-batch24.json');
const registry=await read('src/data/atlas-expansion-v01.json');
const rows=batch.filter(r=>r.sourceId.endsWith('-sec-companyfacts-native-v29'));
assert.equal(rows.length,161);
assert.equal(new Set(rows.map(r=>r.companyId)).size,23);
assert.equal(rows.filter(r=>r.periodType==='quarterly').length,119);
assert.equal(rows.filter(r=>r.periodType==='annual').length,42);
for(const r of rows){
 const p=registry.financialProvenance.find(p=>p.recordId===r.id);
 assert.equal(p.originalFormat,'sec-xbrl-companyfacts-json');
 assert.equal(p.originalUnit,r.currency);assert.equal(p.conversionDivisor,1_000_000);
 assert.equal(p.scope,'consolidated');assert.equal(p.issuerIdentity.tickers.includes(r.companyId==='bel-fuse'?'BELFB':r.companyId==='alibaba'?'BABA':p.issuerIdentity.tickers[0]),true);
 const review=p.statementRowReview;
 assert.equal(review.companyId,r.companyId);
 assert.ok(review.urls.length>=1 && review.urls.every(u=>u.startsWith('https://www.sec.gov/Archives/edgar/data/')));
 assert.match(review.statement,/Consolidated/);
 assert.ok(isConsolidatedOperatingRow(review.operatingProfitRow),'standard taxonomy alone does not establish the issuer subtotal meaning');
 if(r.companyId==='modine'){
  assert.equal(p.identityContinuityReview.cik,67347);
  assert.equal(p.identityContinuityReview.effectiveDate,'2026-11-16');
  assert.equal(p.identityContinuityReview.ticker,'MOD');
 }
 assert.match(p.issuerIdentity.sourceOriginalSha256,/^[a-f0-9]{64}$/);
 for(const ref of p.references){
  assert.match(ref.originalSha256,/^[a-f0-9]{64}$/);
  assert.match(ref.position.revenueJsonPointer,/^\/facts\/(us-gaap|ifrs-full)\/[A-Za-z]+\/units\/(USD|CNY|EUR)\/\d+$/);
  assert.match(ref.position.operatingProfitJsonPointer,/\/(OperatingIncomeLoss|ProfitLossFromOperatingActivities)\/units\//,'unadjusted entity-level standard operating concept');
  assert.equal(ref.position.unit,r.currency);
  assert.ok(ref.position.filed<'2026-12-01','post-cutoff filings are excluded, even in a newer API snapshot');
  assert.ok(ref.position.accession && ['10-K','10-Q','20-F','6-K'].includes(ref.position.form));
  assert.equal(ref.position.pdfPhysicalPage,null,'JSON is not represented as an original PDF');
 }
 const days=(Date.parse(r.endDate)-Date.parse(r.startDate))/86400000+1;
 assert.ok(r.periodType==='annual'?days>=350&&days<=380:days>=80&&days<=100);
 assert.equal(r.periodLabel,(r.periodType==='quarterly'?'Q end ':'FY end ')+r.endDate,'do not infer comparative fiscal labels from fp');
 if(p.calculation){
  const c=p.calculation;assert.equal(p.references.length,2);
  assert.equal(c.sameFiscalYearBasisScopeUnit,true);
  for(const key of ['revenue','operatingProfit']){
   assert.equal(c[key].upper-c[key].lower,c[key].result);
   assert.equal(c.firstThreeQuarterCheck.length,3);
   const residual=c.firstThreeQuarterCheck.reduce((sum,q)=>sum+q[key],0)-c[key].lower;
   if(c.sourceRounding){
    assert.equal(r.endDate,({oracle:'2026-05-31','mks-instruments':'2025-12-31'})[r.companyId]);
    assert.equal(c.sourceRounding.issuerPublishedUnit,'USD million');
    assert.equal(c.sourceRounding.comparisonErrorBound,4*500_000);
    assert.equal(residual,c.sourceRounding.firstThreeMinusNineMonthResidual[key]);
    assert.ok(withinPublishedRounding(residual,3));
    assert.ok(c.firstThreeQuarterCheck.every(q=>q[key]%1_000_000===0));
    assert.equal(Math.abs(residual),1_000_000,'reported rounding residual retained, not adjusted');
   } else assert.equal(residual,0,'independent first-three-quarter sum agrees exactly with cumulative endpoint');
  }
  assert.equal(p.references[0].position.exactRows.join('|'),p.references[1].position.exactRows.join('|'));
  assert.equal(p.references[0].position.exactAdoptedColumn.split(' / ')[0],p.references[1].position.exactAdoptedColumn.split(' / ')[0]);
 }
 assert.equal(r.metrics.revenue.value,p.originalRevenue/1e6);
 assert.equal(r.metrics.operatingProfit.value,p.originalOperatingIncome/1e6);
 assert.equal(r.metrics.operatingMargin.value,Math.round(p.originalOperatingIncome/p.originalRevenue*1000)/10);
 assert.equal(r.metrics.freeCashFlow.value,null);assert.equal(r.metrics.capex.value,null);
}
const amt=rows.find(r=>r.companyId==='american-tower'&&r.endDate==='2026-09-30');
assert.deepEqual([amt.metrics.revenue.value,amt.metrics.operatingProfit.value],[2785.4,1269]);
assert.ok(registry.financialProvenance.find(p=>p.recordId===amt.id).references.every(r=>r.position.exactRows[0]==='us-gaap:Revenues'),'services-only revenue is not total');
const baba=rows.filter(r=>r.companyId==='alibaba');assert.equal(baba.length,2);assert.ok(baba.every(r=>r.currency==='CNY'));
assert.deepEqual(baba.map(r=>[r.metrics.revenue.value,r.metrics.operatingProfit.value]),[[996347,140905],[1023670,50150]]);
const nokia=rows.filter(r=>r.companyId==='nokia');assert.equal(nokia.length,2);assert.deepEqual(nokia.map(r=>[r.metrics.revenue.value,r.metrics.operatingProfit.value]),[[19220,1970],[19889,885]]);
for(const id of ['ibm','honeywell','rockwell-automation','emerson','hitachi','nidec'])assert.ok(registry.identityOnlyCompanyIds.includes(id),'definition/scope/date hold remains: '+id);
assert.ok(!rows.some(r=>r.companyId==='aehr-test'),'conflicting new period starts are held; old records are not overwritten');
console.log('SEC XBRL adoption: 23 issuers / 161 new periods; original contexts, same-year cumulative endpoints, bounded source-rounding residuals, total revenue and unadjusted operating profit PASS.');
function isConsolidatedOperatingRow(label){
 return !/segment|adjusted|ebitda|profit before tax/i.test(label) && /^(Operating income(?: \(loss\))?|Income(?: \(loss\))? from operations|Earnings from operations|Operating profit)$/i.test(label);
}
function withinPublishedRounding(residual,quarterCount){
 return Math.abs(residual)<=(quarterCount+1)*500_000;
}
assert.equal(withinPublishedRounding(2_000_000,3),true);
assert.equal(withinPublishedRounding(-2_000_000,3),true);
assert.equal(withinPublishedRounding(2_000_001,3),false);
assert.equal(withinPublishedRounding(-2_000_001,3),false);
for(const bad of ['Segment profit','Segment operating earnings','Adjusted operating income','EBITDA','Profit before tax']){
 assert.equal(isConsolidatedOperatingRow(bad),false,'do not adopt segment/non-GAAP/pre-tax figures even under OperatingIncomeLoss: '+bad);
}
