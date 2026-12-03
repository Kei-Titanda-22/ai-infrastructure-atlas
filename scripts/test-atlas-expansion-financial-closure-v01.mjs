import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const records=read('src/data/financial-history-v05-batch24.json');
const registry=read('src/data/atlas-expansion-v01.json');
const sources=read('src/data/document-sources-v05-batch24.json');
const sha=b=>createHash('sha256').update(b).digest('hex');
const thousands=r=>[r.metrics.revenue.value,r.metrics.operatingProfit.value].map(v=>Math.round(v*1000));
const quarters=id=>records.filter(r=>r.companyId===id&&r.periodType==='quarterly').sort((a,b)=>a.endDate.localeCompare(b.endDate));
const proof=r=>registry.financialProvenance.find(p=>p.recordId===r.id);
const nova=quarters('nova');assert.equal(nova.length,7);
assert.deepEqual(nova.map(thousands),[[213356,63232],[219989,65643],[224608,63860],[222624,60733],[235308,70836],[254958,76185],[287841,92833]]);
assert.deepEqual(nova.slice(-6).map(r=>r.periodLabel),['2025 Q2','2025 Q3','2025 Q4','2026 Q1','2026 Q2','2026 Q3']);
assert.ok(nova.every(r=>r.accountingBasis==='US GAAP, consolidated'&&proof(r).method==='standalone-three-month-column'));
for(const [length,rev,op] of [[4,880577,253468]]){
 assert.equal(nova.slice(0,length).reduce((s,r)=>s+thousands(r)[0],0),rev);
 assert.equal(nova.slice(0,length).reduce((s,r)=>s+thousands(r)[1],0),op);
}
assert.equal(nova.slice(4).reduce((s,r)=>s+thousands(r)[0],0),778107);
assert.equal(nova.slice(4).reduce((s,r)=>s+thousands(r)[1],0),239854);
assert.equal(sources.find(s=>s.id==='nova-expansion-v01-2026-q1-release-v30').publishedAt,'2026-05-14','issuer release date, not May13 filename');
for(const r of nova)assert.equal(proof(r).references[0].position.tableTitle,'CONDENSED CONSOLIDATED STATEMENTS OF OPERATIONS','exact native GAAP statement heading, not Income/non-GAAP reconciliation');
const aehr=quarters('aehr-test');assert.equal(aehr.length,9);
assert.deepEqual(aehr.map(thousands),[[13119,159],[13453,-1513],[18307,-1119],[14089,-3204],[10969,-4066],[9884,-4648],[10313,-4229],[18835,-1206],[33007,6047]]);
for(const [year,rev,op] of [['FY2025',58968,-5677],['FY2026',50001,-14149]]){
 const qs=aehr.filter(r=>r.periodLabel.startsWith(year));assert.equal(qs.length,4);
 assert.equal(qs.reduce((s,r)=>s+thousands(r)[0],0),rev);assert.equal(qs.reduce((s,r)=>s+thousands(r)[1],0),op);
 const annual=records.find(r=>r.companyId==='aehr-test'&&r.periodType==='annual'&&r.periodLabel===year);
 assert.deepEqual(thousands(annual),[rev,op]);
}
const old=aehr.find(r=>r.periodLabel==='FY2025 Q3');assert.equal(old.startDate,'2024-11-30');
const checkedContext=p=>{
 const c=p.fiscalCalendarBridge.explicitLaterComparison;
 assert.equal(c.RevenueFromContractWithCustomerExcludingAssessedTax.context.start,c.OperatingIncomeLoss.context.start);
 assert.equal(c.RevenueFromContractWithCustomerExcludingAssessedTax.context.accn,c.OperatingIncomeLoss.context.accn);
 assert.equal(c.OperatingIncomeLoss.context.start,'2024-11-30');
 assert.equal(c.OperatingIncomeLoss.context.filed,'2026-04-08');
};
checkedContext(proof(old));
const wrong=structuredClone(proof(old));wrong.fiscalCalendarBridge.explicitLaterComparison.OperatingIncomeLoss.context.start='2024-12-01';assert.throws(()=>checkedContext(wrong),'older conflicting start is not silently normalized');
const isQuarter=r=>r.periodType==='quarterly'&&(Date.parse(r.endDate)-Date.parse(r.startDate))/86400000>=80;
assert.ok(aehr.every(isQuarter));assert.equal(isQuarter({periodType:'quarterly',startDate:'2026-05-30',endDate:'2026-06-26'}),false,'transition is not a fabricated quarter');
for(const r of aehr.filter(r=>r.periodLabel.endsWith('Q4'))){
 const p=proof(r);assert.equal(p.references.length,3);
 for(const key of ['revenue','operatingProfit'])assert.equal(p.calculation[key].annual-p.calculation[key].nineMonth,p.calculation[key].result);
 assert.equal(p.calculation.sameFiscalYearBasisScope,true);
}
const allAehr=records.filter(r=>r.companyId==='aehr-test');assert.equal(allAehr.length,11);
assert.equal(records.filter(r=>r.companyId==='nova').length,9);
assert.equal(aehr.slice(-6).length,6);assert.ok(aehr.slice(-6).some((r,i,a)=>i>0&&Date.parse(r.startDate)-Date.parse(a[i-1].endDate)>86400000),'historical8 consecutive quarters do not erase latest-window transition gap');
assert.equal(records.filter(r=>r.companyId==='siemens').length,0,'parent HGB operating result and consolidated IFRS pretax/segment profit must not substitute');
if(process.env.ATLAS_EVIDENCE_ROOT){
 for(const r of [...nova,...aehr.filter(r=>proof(r).fiscalCalendarBridge)])for(const ref of proof(r).references){
  if(ref.originalPath)assert.equal(sha(readFileSync(resolve(process.env.ATLAS_EVIDENCE_ROOT,ref.originalPath))),ref.originalSha256);
  if(ref.statementImagePath)assert.equal(sha(readFileSync(resolve(process.env.ATLAS_EVIDENCE_ROOT,ref.statementImagePath))),ref.statementImageSha256);
 }
}
console.log('Financial closure:14 added quarters; Nova annual/YTD checks; Aehr later comparative calendar, losses, annual/9M checks, transition boundary; Siemens parent/segment substitution rejected.');
