import './test-atlas-expansion-financial-closure-v01.mjs';
import './test-atlas-expansion-sec-xbrl-v01.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { loadFinancialModule } from './generate-financial-results-refresh-202611-v01.mjs';
import { evidenceCompareSupportedCompanyIds, evidenceCompareSelectableCompanyIds } from '../src/lib/company-compare-evidence-ui.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = async path => JSON.parse(await readFile(resolve(root, path), 'utf8'));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const contract = await read('src/data/atlas-expansion-v01.json');
const batch = await read('src/data/financial-history-v05-batch24.json');
const coverage = await read('src/data/financial-quarterly-coverage-v01.json');
const { financialHistory, getFinancialHistory, unitLabel } = await loadFinancialModule();
const sourceManifest = await read('src/data/source-registry-manifest.json');
const sources = (await Promise.all(sourceManifest.shards.map(s => read(`src/data/${s}`)))).flat();
const financialSourceById = new Map(sources.map(s => [s.id, s]));
const companies = (await readdir(resolve(root, 'src/data/companies'))).filter(p => p.endsWith('.json'));
assert.equal(Object.keys(contract.baselineCompanySha256).length, 100);
assert.equal(Object.keys(contract.baselineRecordCanonicalSha256).length, 797);
for (const [path, expected] of Object.entries(contract.baselineFinancialShardSha256)) {
  assert.equal(sha(await readFile(resolve(root, path))), expected, `${path}: original 797-record shard bytes`);
}
assert.equal(companies.length, 200);
assert.equal(batch.length, 713);
const decemberBatch = await read('src/data/financial-history-v05-batch25.json');
assert.equal(financialHistory.length, 1510 + decemberBatch.length);
assert.equal(new Set(financialHistory.map(r => r.companyId)).size, 191);
assert.equal(coverage.length, 200);
assert.deepEqual(new Set(coverage.map(r => r.companyId)), new Set([...Object.keys(contract.baselineCompanySha256), ...contract.registeredCompanyIds]));
assert.deepEqual([...new Set(batch.map(r => r.companyId))].sort(), contract.financiallyRegisteredCompanyIds);
assert.equal(contract.identityOnlyCompanyIds.length, 9);
assert.deepEqual(contract.compareEvidenceNewlySupportedCompanyIds, [], 'financial registration does not imply reviewed qualitative Compare Evidence');
assert.deepEqual(new Set(evidenceCompareSelectableCompanyIds), new Set([...evidenceCompareSupportedCompanyIds, ...contract.registeredCompanyIds]));
assert.deepEqual(new Set(evidenceCompareSupportedCompanyIds), new Set(Object.keys(contract.baselineCompanySha256)), 'Compare retains its reviewed original 100-company support set');
for (const file of ['src/pages/compare.astro', 'src/components/FinancialCompareBridge.astro']) {
  const source = await readFile(resolve(root, file), 'utf8');
  assert.match(source, /evidenceCompareSupportedCompanyIds/);
  assert.match(source, /\.filter\([^\n]+\.has\([^\n]+companyId|\.filter\([^\n]+\.has\(company\.id/);
}
for (const [id, expected] of Object.entries(contract.baselineCompanySha256)) {
  assert.equal(sha(await readFile(resolve(root, `src/data/companies/${id}.json`))), expected, `${id}: original company bytes`);
}
for (const id of contract.registeredCompanyIds) {
  const company = await read(`src/data/companies/${id}.json`);
  assert.equal(company.id, id);
  assert.ok(company.officialName && company.ticker && company.exchange && company.sourceIds.length);
  assert.ok(!('scores' in company), `${id}: no fabricated subjective scores`);
  const history = getFinancialHistory(id);
  if (contract.identityOnlyCompanyIds.includes(id)) {
    assert.equal(history.length, 0, `${id}: identity does not invent financial history`);
    assert.ok(Object.values(company.metrics).every(metric => metric.value === null));
    const status = coverage.find(r => r.companyId === id);
    assert.equal(status.coverageStatus, 'needs-review');
    assert.equal(status.actualQuarterCount, 0);
    const proof = contract.identityProvenance.find(p => p.companyId === id);
    assert.equal(proof.officialLegalName, company.officialName);
    assert.equal(proof.securityCode, company.ticker);
    if (proof.kind === 'issuer-primary-view-only') {
      assert.ok(['nova','novanta'].includes(id), 'only two explicitly reviewed issuer-primary-view-only profiles');
      assert.equal(proof.originalSha256,null, 'no native original SHA invented for a viewed document');
      assert.equal(proof.originalPath,null);
      assert.equal(proof.legalReference,null);
      assert.equal(proof.issuerView.rawOriginalSaved,false);
      assert.equal(proof.issuerView.identityAndTickerVerified,true);
      assert.equal(proof.issuerView.businessVerified,true);
      assert.equal(proof.registrationReference.issuerCik,id==='nova'?'1109345':'1076930');
      assert.ok(proof.confirmedIdentityEvents.some(e=>/name/.test(e.kind)));
      assert.ok(company.sourceIds.includes(proof.issuerView.sourceId));
      continue;
    }
    assert.match(proof.originalSha256, /^[a-f0-9]{64}$/);
    if (proof.kind === 'issuer-report-and-legal-reference') {
      assert.ok(['hitachi','emerson','nidec'].includes(id));
      assert.match(proof.legalReference.lei,/^[A-Z0-9]{20}$/);
      assert.match(proof.legalReference.sourceSha256,/^[a-f0-9]{64}$/);
      assert.ok(proof.legalReference.registeredAs && proof.position);
      assert.equal(proof.exchange,company.exchange);
      assert.ok(contract.quarterlyBlockerReasons[id]);
    } else if(proof.kind === 'legal-reference-with-issuer-view') {
      assert.ok(['oracle', 'ibm', 'hp-inc', 'jabil', 'celestica', 'formfactor', 'cohu', 'hubbell', 'alibaba', 'tencent', 'lenovo', 'mks-instruments', 'veeco', 'acm-research', 'comet', 'air-products', 'fabrinet', 'nokia', 'belden', 'bel-fuse', 'wesco', 'comfort-systems-usa', 'powell-industries', 'modine', 'aaon', 'iron-mountain', 'american-tower', 'rockwell-automation', 'honeywell', 'siemens'].includes(id));
      assert.match(proof.legalReference.lei,/^[A-Z0-9]{20}$/);
      assert.equal(proof.legalReference.sourceSha256,proof.originalSha256);
      assert.equal(proof.originalRole,'NativeGLEIFlegalreferencequery, not a financial original.');
      assert.equal(proof.issuerView.rawOriginalSaved,false,'viewedissuerbody is not a savedfinancialoriginal');
      assert.equal(proof.issuerView.identityAndTickerVerified,true);
      assert.equal(proof.issuerView.businessVerified,true);
      assert.ok(proof.issuerView.url && proof.issuerView.position && proof.issuerView.viewedAt);
      assert.equal(proof.securityCode,company.ticker);
      assert.equal(proof.exchange,company.exchange);
      assert.ok(contract.quarterlyBlockerReasons[id]);
      assert.equal(proof.formerNames,'not-yet-exhaustively-confirmed');
    } else {
      assert.equal(proof.unifiedBusinessNo.length, 8, 'existing14 Taiwan exchange identity contract retained');
    }
    continue;
  }
  assert.ok(history.length >= 2 || (id === 'formfactor' && history.length === 1 && history[0].periodLabel === '2026 Q3'), 'single verified FormFactor quarter is explicitly partial, not fabricated 2nd row');
  assert.equal(new Set(history.map(r => `${r.periodType}:${r.endDate}`)).size, history.length);
  const quarters = history.filter(r => r.periodType === 'quarterly');
  const status = coverage.find(r => r.companyId === id);
  assert.equal(status.actualQuarterCount, quarters.length);
  const chartQuarters = quarters.slice(-6);
  const contiguous = chartQuarters.length === 6 && chartQuarters.every((r,i) => i===0 || Date.parse(r.startDate)-Date.parse(chartQuarters[i-1].endDate)===86400000);
  assert.equal(status.coverageStatus, contiguous ? 'complete-six-quarters' : quarters.length ? 'partial-quarterly' : 'needs-review');
  for (let i = 1; i < chartQuarters.length; i++) {
    const gap = Date.parse(chartQuarters[i].startDate) - Date.parse(chartQuarters[i - 1].endDate);
    assert.ok(gap >= 86400000, `${id}: distinct non-overlapping quarters`);
    if (status.coverageStatus === 'complete-six-quarters') assert.equal(gap, 86400000, `${id}: a complete history must have six contiguous reporting periods`);
  }
}
assert.equal(contract.financialProvenance.length, batch.length);
for (const row of batch) {
  assert.ok(financialSourceById.get(row.sourceId)?.url.startsWith('https://'), `${row.id}: official source`);
  const proof = contract.financialProvenance.find(p => p.recordId === row.id);
  assert.ok(proof?.references.length);
  assert.ok(proof.scope === 'consolidated' || proof.scope === 'standalone');
  assert.ok(proof.references.every(r => /^[a-f0-9]{64}$/.test(r.originalSha256)));
  const divisor = proof.originalFormat === "sec-xbrl-companyfacts-json" ? 1000000 : /thousand/.test(proof.originalUnit) ? 1000 : /billion/.test(proof.originalUnit) ? 0.001 : 1;
  assert.equal(row.metrics.revenue.value, Number(proof.originalRevenue) / divisor);
  assert.equal(row.metrics.operatingProfit.value, Number(proof.originalOperatingIncome) / divisor);
  assert.equal(row.metrics.operatingMargin.value, Math.round(row.metrics.operatingProfit.value / row.metrics.revenue.value * 1000) / 10);
  assert.equal(row.metrics.freeCashFlow.value, null);
  assert.equal(row.metrics.capex.value, null);
  assert.ok(row.startDate <= row.endDate && row.endDate < contract.researchCutoffJst.slice(0, 10));
}
assert.ok(batch.some(r => r.metrics.operatingProfit.value < 0), 'reported losses remain');
assert.equal(batch.filter(r => r.companyId === 'hoya').length, 4, 'only restated IFRS 18 quarters, no old pretax substitution');
const ats = batch.filter(r => r.companyId === 'at-and-s');
assert.equal(ats.length, 8, 'six contiguous reported quarters and two annual columns');
const atsYear = ats.filter(r => r.periodType === 'quarterly' && r.periodLabel.startsWith('FY2025/26'));
assert.ok(Math.abs(atsYear.reduce((sum, r) => sum + r.metrics.revenue.value, 0) - 1790.776) < 1e-9);
assert.ok(Math.abs(atsYear.reduce((sum, r) => sum + r.metrics.operatingProfit.value, 0) - 65.641) < 1e-9);
const atsQ4Proof = contract.financialProvenance.find(p => p.recordId === 'at-and-s-quarterly-2026-03-31-expansion-v01');
assert.equal(atsQ4Proof.calculation.revenue.annual - atsQ4Proof.calculation.revenue.nineMonth, 476739);
assert.equal(atsQ4Proof.calculation.operatingProfit.annual - atsQ4Proof.calculation.operatingProfit.nineMonth, 31652);
assert.equal(atsQ4Proof.references.length, 2, 'both cumulative endpoints remain linked');
const ericsson = batch.filter(r => r.companyId === 'ericsson');
assert.equal(ericsson.length, 9);
const ericsson2025 = ericsson.filter(r => r.periodType === 'quarterly' && r.startDate.startsWith('2025'));
assert.equal(ericsson2025.length, 4);
assert.equal(ericsson2025.reduce((sum, r) => sum + r.metrics.revenue.value, 0), 236681);
assert.equal(ericsson2025.reduce((sum, r) => sum + r.metrics.operatingProfit.value, 0), 38634);
assert.equal(ericsson.find(r => r.periodLabel === '2025 Q3').metrics.operatingProfit.value, 15151, 'reported disposal gain retained, no adjusted EBITA substitution');
assert.ok(contract.financialProvenance.filter(p => p.recordId.startsWith('ericsson-')).every(p => financialSourceById.has(p.definitionBridgeSourceId)), 'all Ericsson periods retain the separate original accounting-definition bridge');
const hpe = batch.filter(r => r.companyId === 'hewlett-packard-enterprise');
assert.equal(hpe.length, 8);
const hpe2026 = hpe.filter(r => r.periodType === 'quarterly' && r.periodLabel.startsWith('FY2026'));
assert.equal(hpe2026.reduce((sum, r) => sum + r.metrics.revenue.value, 0), 46739);
assert.equal(hpe2026.reduce((sum, r) => sum + r.metrics.operatingProfit.value, 0), 4564);
assert.equal(hpe.find(r => r.periodLabel === 'FY2025 Q4').metrics.operatingProfit.value, -8);
assert.ok(contract.financialProvenance.filter(p => p.recordId.startsWith('hewlett-packard-enterprise-')).every(p => /Year Ended/.test(p.adoptedColumn) === p.recordId.includes('-annual-')), 'HPE annual and quarterly columns are distinct');
const cognex = batch.filter(r => r.companyId === 'cognex');
assert.equal(cognex.length, 9);
const cognex2025 = cognex.filter(r => r.periodType === 'quarterly' && r.periodLabel.startsWith('2025'));
assert.ok(Math.abs(cognex2025.reduce((sum, r) => sum + r.metrics.revenue.value, 0) - 994.359) < 1e-9);
assert.ok(Math.abs(cognex2025.reduce((sum, r) => sum + r.metrics.operatingProfit.value, 0) - 162.566) < 1e-9);
assert.equal(cognex.find(r => r.periodLabel === '2026 Q3').endDate, '2026-10-04', 'IR calendar label 9/30 is not the actual quarter endpoint');
const mitsui = batch.filter(r => r.companyId === 'mitsui-chemicals');
assert.equal(mitsui.length, 8);
assert.equal(mitsui.find(r => r.periodLabel === 'FY2026 Q2').metrics.operatingProfit.value, 93764 - 48432);
for (const proof of contract.financialProvenance.filter(p => p.recordId.startsWith('mitsui-chemicals-') && p.calculation)) {
  assert.equal(proof.calculation.revenue.upper - proof.calculation.revenue.lower, Number(proof.originalRevenue));
  assert.equal(proof.calculation.operatingProfit.upper - proof.calculation.operatingProfit.lower, Number(proof.originalOperatingIncome));
  assert.equal(proof.references.length, 2, 'both same-year cumulative original columns');
}
const sanmina = batch.filter(r => r.companyId === 'sanmina');
assert.equal(sanmina.length, 8);
assert.equal(sanmina.find(r => r.periodLabel === 'FY2026 Q4').endDate, '2026-10-03');
const onto = batch.filter(r => r.companyId === 'onto-innovation');
assert.equal(onto.length, 9);
assert.equal(onto.find(r => r.periodLabel === 'FY2026 Q1').startDate, '2026-01-04', 'prospective calendar transition follows actual FY2025 endpoint');
const mgc = batch.filter(r => r.companyId === 'mitsubishi-chemical-group');
assert.equal(mgc.length, 8);
const mgcYear = mgc.filter(r => r.periodType === 'quarterly' && r.periodLabel.startsWith('FY2025'));
assert.equal(mgcYear.reduce((sum, r) => sum + r.metrics.revenue.value, 0), 3703988);
assert.equal(mgcYear.reduce((sum, r) => sum + r.metrics.operatingProfit.value, 0), 30078);
assert.equal(mgc.find(r => r.periodLabel === 'FY2025 Q4').metrics.operatingProfit.value, -83244);
for (const proof of contract.financialProvenance.filter(p => p.recordId.startsWith('mitsubishi-chemical-group-'))) {
  assert.match(proof.businessScope, /excluding Mitsubishi Tanabe Pharma/);
  if (proof.calculation) {
    assert.equal(proof.calculation.revenue.upper - proof.calculation.revenue.lower, Number(proof.originalRevenue));
    assert.equal(proof.calculation.operatingProfit.upper - proof.calculation.operatingProfit.lower, Number(proof.originalOperatingIncome));
    assert.equal(proof.references.length, 2);
  }
}
const teradyne = batch.filter(r => r.companyId === 'teradyne');
assert.equal(teradyne.length, 9);
for (const row of teradyne) {
  const proof = contract.financialProvenance.find(p => p.recordId === row.id);
  const isTenQ = row.sourceId.endsWith('2026-q2-form10q-v2');
  assert.equal(proof.references[0].position.htmlTableIndex, isTenQ ? 7 : 1);
  assert.equal(proof.references[0].position.exactRows[0], isTenQ ? 'Total revenues' : 'Net revenues');
  assert.match(row.metrics.revenue.basis, new RegExp(`HTML table index ${isTenQ ? 7 : 1} \\(zero-based\\)`));
  if (row.periodType === 'annual') assert.match(proof.adoptedColumn, /^Year Ended/);
  else if (!proof.calculation) assert.match(proof.adoptedColumn, /^(Quarter Ended|Three Months Ended)/);
}
const teradyne2025 = teradyne.filter(r => r.periodType === 'quarterly' && r.periodLabel.startsWith('2025'));
assert.equal(teradyne2025.reduce((sum, r) => sum + Math.round(r.metrics.operatingProfit.value * 1000), 0), 650050);
assert.equal(teradyne.find(r => r.periodLabel === 'FY2025').metrics.operatingProfit.value, 650.051, 'reported annual and 1-thousand residual are preserved');
for (const [id, expected] of [
  ['dai-nippon-printing', [[366140,22978],[372561,23670],[389518,29680],[384352,24711],[372946,27876],[389854,27377]]],
  ['flex', [[6575,311],[6804,296],[7058,389],[7477,372],[7928,392],[8491,414]]],
  ['nlight', [[51668,-9610],[61735,-4236],[66742,-7299],[81185,-5405],[80181,-719],[82591,-3567],[73763,-9219]]],
]) {
  const divisor = id === 'nlight' ? 1000 : 1;
  const rows = batch.filter(r => r.companyId === id);
  const quarters = rows.filter(r => r.periodType === 'quarterly').sort((a,b) => a.endDate.localeCompare(b.endDate));
  assert.deepEqual(quarters.map(r => [Math.round(r.metrics.revenue.value * divisor), Math.round(r.metrics.operatingProfit.value * divisor)]), expected, id + ': precise unadjusted primary columns');
  assert.equal(rows.filter(r => r.periodType === 'annual').length, 2);
  for (const row of rows) {
    const proof = contract.financialProvenance.find(p => p.recordId === row.id);
    if (row.periodType === 'annual') assert.match(proof.adoptedColumn, /^(Year ended|Year Ended|Twelve-Month Periods Ended)/, id + ': annual column is distinct');
    if (proof.calculation) {
      assert.equal(proof.calculation.revenue.upper - proof.calculation.revenue.lower, Number(proof.originalRevenue));
      assert.equal(proof.calculation.operatingProfit.upper - proof.calculation.operatingProfit.lower, Number(proof.originalOperatingIncome));
      assert.equal(proof.references.length, 2);
    }
  }
}
for (const [id, prefix, annualLabel] of [['dai-nippon-printing','FY2025','FY2025'],['flex','FY2026','FY2026'],['nlight','2025','FY2025']]) {
  const rows = batch.filter(r => r.companyId === id);
  const divisor = id === 'nlight' ? 1000 : 1;
  const quarters = rows.filter(r => r.periodType === 'quarterly' && r.periodLabel.startsWith(prefix));
  const annual = rows.find(r => r.periodType === 'annual' && r.periodLabel === annualLabel);
  assert.equal(quarters.length, 4);
  for (const metric of ['revenue','operatingProfit']) assert.equal(quarters.reduce((sum,r) => sum + Math.round(r.metrics[metric].value * divisor),0), Math.round(annual.metrics[metric].value * divisor));
}
const flexTenQ = sources.find(s => s.id === 'flex-expansion-v01-fy2027-q2-form10q-v3');
assert.equal(flexTenQ.publishedAt, null, 'signature/report dates are not invented first publication dates');
const kantoRows = batch.filter(r => r.companyId === 'kanto-denka-kogyo');
assert.equal(kantoRows.length, 8);
const kantoQuarters = kantoRows.filter(r => r.periodType === 'quarterly').sort((a,b) => a.endDate.localeCompare(b.endDate));
assert.deepEqual(kantoQuarters.map(r => [r.metrics.revenue.value,r.metrics.operatingProfit.value]), [[15143,779],[15698,36],[15868,1793],[18691,2870],[19774,3979],[24631,5469]]);
for (const metric of ['revenue','operatingProfit']) assert.equal(kantoQuarters.slice(0,4).reduce((s,r)=>s+r.metrics[metric].value,0),kantoRows.find(r=>r.periodLabel==='FY2026').metrics[metric].value);
for (const row of kantoRows) {
  const p = contract.financialProvenance.find(p => p.recordId === row.id);
  assert.match(p.adoptedColumn, row.periodType==='annual' ? /連結会計年度/ : /累計期間|中間連結会計期間|連結会計年度/);
  if (p.calculation) {
    assert.equal(p.calculation.revenue.upper-p.calculation.revenue.lower,row.metrics.revenue.value);
    assert.equal(p.calculation.operatingProfit.upper-p.calculation.operatingProfit.lower,row.metrics.operatingProfit.value);
    assert.equal(p.references.length,2);
    assert.equal(p.calculation.sameYearBasisScopeUnit,true);
  }
}
const uctAnnual = batch.find(r=>r.companyId==='ultra-clean' && r.periodLabel==='FY2024');
assert.deepEqual([uctAnnual.startDate,uctAnnual.endDate,uctAnnual.metrics.revenue.value,uctAnnual.metrics.operatingProfit.value],['2023-12-30','2024-12-27',2097.6,91.2]);
assert.equal((Date.parse(uctAnnual.endDate)-Date.parse(uctAnnual.startDate))/86400000+1,364);
assert.equal(contract.financialProvenance.find(p=>p.recordId===uctAnnual.id).fiscalBoundary.days,364);
const copco = batch.filter(r=>r.companyId==='atlas-copco');
assert.equal(copco.length,9);
const copcoQ = copco.filter(r=>r.periodType==='quarterly').sort((a,b)=>a.endDate.localeCompare(b.endDate));
assert.deepEqual(copcoQ.map(r=>[r.metrics.revenue.value,r.metrics.operatingProfit.value]),[[42730,8605],[41210,8493],[41621,8546],[42782,8470],[40540,8261],[44974,9249],[47920,9950]]);
for(const key of ['revenue','operatingProfit'])assert.equal(copcoQ.slice(0,4).reduce((s,r)=>s+r.metrics[key].value,0),copco.find(r=>r.periodLabel==='2025'&&r.periodType==='annual').metrics[key].value);
const ifcn=batch.filter(r=>r.companyId==='inficon');assert.equal(ifcn.length,9);
assert.ok(ifcn.every(r=>r.accountingBasis==='Swiss GAAP FER, consolidated'),'USD does not imply USGAAP');
assert.deepEqual(ifcn.filter(r=>r.periodType==='quarterly').sort((a,b)=>a.endDate.localeCompare(b.endDate)).map(r=>[r.metrics.revenue.value,r.metrics.operatingProfit.value]),[[158.3,31.9],[167.4,25.3],[163.9,22.9],[184.2,32.2],[181,29.4],[198.1,42.3],[233.3,59.5]]);
for(const [key,annualValue,residual] of [['revenue',673.715,85],['operatingProfit',112.267,33]]){
 const qs=ifcn.filter(r=>r.periodType==='quarterly'&&r.startDate.startsWith('2025'));
 const totalThousand=qs.reduce((s,r)=>s+Math.round(r.metrics[key].value*1000),0);
 assert.equal(totalThousand-Math.round(annualValue*1000),residual,'published precision residual is retained');
 assert.ok(Math.abs(residual)<=200.5,'four0.1M quarter rounding and one0.001M annual rounding bound');
}
const vat=batch.filter(r=>r.companyId==='vat-group');assert.equal(vat.length,2);
assert.ok(vat.every(r=>r.periodType==='annual'&&r.currency==='CHF'&&r.accountingBasis==='IFRS consolidated'));
assert.deepEqual(vat.sort((a,b)=>a.endDate.localeCompare(b.endDate)).map(r=>[r.metrics.revenue.value,r.metrics.operatingProfit.value]),[[942.2,250.179],[1073.516,272.81]]);
assert.equal(unitLabel(vat[0]),'スイスフラン・百万');
assert.equal(coverage.find(r=>r.companyId==='vat-group').actualQuarterCount,0);
assert.equal(coverage.find(r=>r.companyId==='vat-group').coverageStatus,'needs-review');
assert.match(coverage.find(r=>r.companyId==='vat-group').blockerReason,/6か月|半期/);
const emcor=batch.filter(r=>r.companyId==='emcor');assert.equal(emcor.length,9);
const emcorQ=emcor.filter(r=>r.periodType==='quarterly').sort((a,b)=>a.endDate.localeCompare(b.endDate));
assert.deepEqual(emcorQ.map(r=>[r.metrics.revenue.value,r.metrics.operatingProfit.value]),[[3867.372,318.756],[4304.4,415.212],[4301.529,405.696],[4513.121,573.754],[4628.233,403.845],[5154.892,547.34],[5541.52,545.792]]);
for(const key of ['revenue','operatingProfit'])assert.equal(emcorQ.slice(0,4).reduce((s,r)=>s+Math.round(r.metrics[key].value*1000),0),Math.round(emcor.find(r=>r.periodType==='annual'&&r.periodLabel==='2025').metrics[key].value*1000));
for(const p of contract.financialProvenance.filter(p=>p.recordId.startsWith('emcor-')))assert.equal(p.businessScopeBridge.discontinuedOperations,false,'UKsale reported in continuing group, not adjusted out');
const stella=batch.filter(r=>r.companyId==='stella-chemifa');assert.equal(stella.length,8);
const stellaQ=stella.filter(r=>r.periodType==='quarterly').sort((a,b)=>a.endDate.localeCompare(b.endDate));
assert.deepEqual(stellaQ.map(r=>[r.metrics.revenue.value,r.metrics.operatingProfit.value]),[[8795,1222],[9362,1277],[8806,1078],[9836,1067],[9754,1242],[11086,1127]]);
for(const key of ['revenue','operatingProfit'])assert.equal(stellaQ.slice(0,4).reduce((s,r)=>s+r.metrics[key].value,0),stella.find(r=>r.periodLabel==='FY2026'&&r.periodType==='annual').metrics[key].value);
for(const p of contract.financialProvenance.filter(p=>/^(emcor|stella-chemifa)-/.test(p.recordId)&&p.calculation)){
 assert.equal(p.references.length,2,'both exact cumulative endpoints retained');
 for(const key of ['revenue','operatingProfit'])assert.equal(p.calculation[key].minuend-p.calculation[key].subtrahend,p.calculation[key].result);
 assert.equal(p.calculation.sameFiscalYearBasisScope,true);
 assert.notEqual(p.references[0].originalSha256,p.references[1].originalSha256);
}
const aehrAll=batch.filter(r=>r.companyId==='aehr-test');assert.equal(aehrAll.length,11);const aehr=aehrAll.filter(r=>r.periodType==='annual');assert.equal(aehr.length,2);
assert.ok(aehr.every(r=>r.periodType==='annual'&&r.accountingBasis==='US GAAP, consolidated'));
assert.deepEqual(aehr.sort((a,b)=>a.endDate.localeCompare(b.endDate)).map(r=>[r.metrics.revenue.value,r.metrics.operatingProfit.value]),[[58.968,-5.677],[50.001,-14.149]]);
assert.equal(coverage.find(r=>r.companyId==='aehr-test').coverageStatus,'partial-quarterly');
assert.equal(coverage.find(r=>r.companyId==='aehr-test').actualQuarterCount,9);
// Later comparative contexts explicitly reconcile the old start-date hold; the28-day transition remains outside quarterly coverage.
for(const r of aehr)assert.equal(contract.financialProvenance.find(p=>p.recordId===r.id).fiscalBoundary.days,364);
for(const id of ['teradyne','onto-innovation']){
 assert.equal((await read('src/data/companies/'+id+'.json')).country,'United States','actual issuer jurisdiction/location replaces copied Germany');
 const p=contract.profileMetadataCorrections.find(p=>p.companyId===id);
 assert.equal(p.before,'Germany');assert.equal(p.after,'United States');assert.equal(p.legalCountry,'US');
 assert.match(p.originalSha256,/^[a-f0-9]{64}$/);
}

const camt=batch.filter(r=>r.companyId==='camtek');assert.equal(camt.length,9);
const camtQ=camt.filter(r=>r.periodType==='quarterly').sort((a,b)=>a.endDate.localeCompare(b.endDate));
assert.deepEqual(camtQ.map(r=>[Math.round(r.metrics.revenue.value*1000),Math.round(r.metrics.operatingProfit.value*1000)]),[[118638,32700],[123317,31974],[125993,31845],[128124,31684],[121659,27266],[133243,27227],[161294,39836]]);
for(const metric of ['revenue','operatingProfit']){
 assert.equal(camtQ.slice(0,4).reduce((s,r)=>s+Math.round(r.metrics[metric].value*1000),0),Math.round(camt.find(r=>r.periodLabel==='FY2025').metrics[metric].value*1000));
}
assert.deepEqual(camtQ.slice(-6).map(r=>r.periodLabel),['2025 Q2','2025 Q3','2025 Q4','2026 Q1','2026 Q2','2026 Q3']);
assert.equal(camt.filter(r=>r.periodType==='annual').length,2,'FY2024 target values confirmed in complete current official comparative');
const camtAnnual=camt.find(r=>r.periodLabel==='FY2024');assert.deepEqual([camtAnnual.metrics.revenue.value,camtAnnual.metrics.operatingProfit.value],[429.234,108.069]);
const camtAnnualProof=contract.financialProvenance.find(p=>p.recordId===camtAnnual.id);
assert.equal(camtAnnualProof.references[0].position.printedPage,'F-7');
assert.equal(camtAnnualProof.currentOfficialComparison.rawOriginalSaved,false);
assert.deepEqual(camtAnnualProof.currentOfficialComparison.values,{revenue:429234,operatingProfit:108069});
const camtQ4=contract.financialProvenance.find(p=>p.recordId==='camtek-quarterly-2025-12-31-expansion-v01');
assert.equal(camtQ4.references.length,2);
assert.equal(camtQ4.references[0].sourceId,camtQ4.references[1].sourceId,'same2026Q3 original holds both2025 endpoints');
assert.deepEqual(camtQ4.references.map(r=>r.position.exactAdoptedColumn),['Year ended December 31, 2025','Nine months ended September 30, 2025']);
assert.equal(camtQ4.calculation.revenue.minuend-camtQ4.calculation.revenue.subtrahend,128124);
assert.equal(camtQ4.calculation.operatingProfit.minuend-camtQ4.calculation.operatingProfit.subtrahend,31684);
assert.ok(contract.heldAnnualPeriods.some(r=>r.companyId==='camtek'&&r.periodLabel==='FY2024'&&r.status==='resolved-for-target-revenue-and-operating-profit'&&r.originalReason),'original hold reason remains as resolved history');


const jae=batch.filter(r=>r.companyId==='japan-aviation-electronics');
assert.equal(jae.length,8);
const jaeQ=jae.filter(r=>r.periodType==='quarterly').sort((a,b)=>a.endDate.localeCompare(b.endDate));
assert.deepEqual(jaeQ.map(r=>[r.metrics.revenue.value,r.metrics.operatingProfit.value]),[[51605,1480],[58836,3280],[56346,1156],[61085,3021],[58250,327],[65314,2952]]);
assert.deepEqual(jaeQ.map(r=>r.periodLabel),['FY2026 Q1','FY2026 Q2','FY2026 Q3','FY2026 Q4','FY2027 Q1','FY2027 Q2']);
for(const k of ['revenue','operatingProfit']) assert.equal(jaeQ.slice(0,4).reduce((s,r)=>s+r.metrics[k].value,0),jae.find(r=>r.periodLabel==='FY2026').metrics[k].value);
for(const r of jaeQ) {
 const p=contract.financialProvenance.find(p=>p.recordId===r.id);
 if(p.calculation) {
  assert.equal(p.references.length,2);
  for(const k of ['revenue','operatingProfit']) assert.equal(p.calculation[k].minuend-p.calculation[k].subtrahend,r.metrics[k].value);
  assert.equal(p.references[0].position.exactAdoptedColumn.match(/自 (20[0-9]{2})年/)[1],p.references[1].position.exactAdoptedColumn.match(/自 (20[0-9]{2})年/)[1]);
 }
}
assert.equal(jae.find(r=>r.periodLabel==='FY2027 Q2').metrics.operatingProfit.value,2952,'reported estimate change retained, no adjusted earnings');
assert.equal(financialSourceById.get('japan-aviation-electronics-expansion-v01-fy2025-annual-ja-v11').publishedAt,'2025-04-23','cover date, not embedded filename');
assert.equal(financialSourceById.get('japan-aviation-electronics-expansion-v01-fy2026-h1-ja-v11').publishedAt,'2025-10-30','cover date, not embedded filename');


const chipbond=batch.filter(r=>r.companyId==='chipbond');assert.equal(chipbond.length,9);
const cbQ=chipbond.filter(r=>r.periodType==='quarterly').sort((a,b)=>a.endDate.localeCompare(b.endDate));
assert.deepEqual(cbQ.map(r=>[Math.round(r.metrics.revenue.value*1000),Math.round(r.metrics.operatingProfit.value*1000)]),[[5142537,706404],[5373172,586581],[5543065,595517],[5395330,511720],[5755687,787935],[6632376,1278020],[7580909,1657584]]);
for(const k of ['revenue','operatingProfit']) assert.equal(cbQ.slice(0,4).reduce((s,r)=>s+Math.round(r.metrics[k].value*1000),0),Math.round(chipbond.find(r=>r.periodLabel==='FY2025').metrics[k].value*1000));
for(const r of chipbond){
 assert.equal(r.accountingBasis,'IFRS as endorsed by Taiwan FSC, consolidated');
 const p=contract.financialProvenance.find(p=>p.recordId===r.id);
 assert.equal(financialSourceById.get(r.sourceId).publishedAt,null,'board approval does not invent PDF first posting date');
 assert.equal(p.dateSemantics.publicCurrentResultsAnnouncement,'2026-10-30T13:33:08+08:00');
 if(p.calculation)for(const k of ['revenue','operatingProfit']) assert.equal(p.calculation[k].minuend-p.calculation[k].subtrahend,p.calculation[k].result);
 else assert.match(p.adoptedColumn,r.periodType==='annual'?/^Year ended/:/^Three-month/);
}
const horiba=batch.filter(r=>r.companyId==='horiba');assert.equal(horiba.length,9);
const hbQ=horiba.filter(r=>r.periodType==='quarterly').sort((a,b)=>a.endDate.localeCompare(b.endDate));
assert.deepEqual(hbQ.map(r=>[r.metrics.revenue.value,r.metrics.operatingProfit.value]),[[71877,11755],[77066,10137],[81301,11622],[102835,19524],[84529,12480],[95323,18007],[101806,20185]]);
for(const k of ['revenue','operatingProfit']) assert.equal(horiba.find(r=>r.periodLabel==='FY2025').metrics[k].value-hbQ.slice(0,4).reduce((s,r)=>s+r.metrics[k].value,0),2,'direct truncated quarter columns kept, not forced to annual');
assert.ok(horiba.every(r=>contract.financialProvenance.find(p=>p.recordId===r.id).publicSourceLinkPolicy.startsWith('pending')),'local registration does not approve restricted public source links');
for(const id of ['sanyo-denki','hirose-electric','ferrotec','ushio','adeka','toppan','sumitomo-chemical']){
 const all=batch.filter(r=>r.companyId===id);const rs=all.filter(r=>r.periodType==='annual');assert.equal(rs.length,2);
 assert.equal(all.length,['hirose-electric','ushio'].includes(id)?8:2,'original annuals retained; independently verified Hirose and Ushio quarters added');
 assert.equal(coverage.find(r=>r.companyId===id).coverageStatus,['hirose-electric','ushio'].includes(id)?'complete-six-quarters':'needs-review');
 for(const r of rs) assert.match(contract.financialProvenance.find(p=>p.recordId===r.id).adoptedColumn,/連結会計年度/);
}
const tp=batch.find(r=>r.companyId==='toppan'&&r.periodLabel==='FY2025');assert.equal(tp.metrics.revenue.value,1719512);assert.equal(tp.metrics.operatingProfit.value,85066);
const tpProof=contract.financialProvenance.find(p=>p.recordId===tp.id);assert.equal(tpProof.restatement.oldReportedRevenue+1551,tp.metrics.revenue.value);assert.equal(tpProof.restatement.oldReportedOperatingProfit+980,tp.metrics.operatingProfit.value);
assert.equal((await read('src/data/companies/ferrotec.json')).officialName,'株式会社フェローテック','former holding name is not current issuer name');


const meta=batch.filter(r=>r.companyId==='meta-platforms');assert.equal(meta.length,9);
const metaQ=meta.filter(r=>r.periodType==='quarterly').sort((a,b)=>a.endDate.localeCompare(b.endDate));
assert.deepEqual(metaQ.map(r=>[r.metrics.revenue.value,r.metrics.operatingProfit.value]),[[42314,17555],[47516,20441],[51242,20535],[59893,24745],[56311,22872],[60801,18775],[64601,12988]]);
assert.equal(meta.find(r=>r.periodLabel==='FY2025').metrics.revenue.value-metaQ.slice(0,4).reduce((s,r)=>s+r.metrics.revenue.value,0),1,'reported directquarters retained without forcing one-million sales residual');
assert.equal(meta.find(r=>r.periodLabel==='FY2025').metrics.operatingProfit.value,metaQ.slice(0,4).reduce((s,r)=>s+r.metrics.operatingProfit.value,0));
for(const r of meta){const p=contract.financialProvenance.find(p=>p.recordId===r.id);assert.equal(p.sourceDirectoryAlias,'meta');assert.equal(r.accountingBasis,'US GAAP consolidated');assert.match(p.adoptedColumn,r.periodType==='annual'?/^Year Ended/:/^Three Months Ended/);}
const metaFY25=meta.find(r=>r.periodLabel==='FY2025');assert.equal(financialSourceById.get(metaFY25.sourceId).publishedAt,'2026-01-29','10K fiscalend is not publicationdate');
assert.equal(metaQ.at(-1).metrics.operatingProfit.value,12988,'9.89B legalcharge remains in GAAP; no ex-charge adjusted substitution');


const countryContract=await read('src/data/company-filter-contract.json');
assert.deepEqual(countryContract.canonicalCountries,['Austria','Canada','Cayman Islands','China','Finland','France','Germany','Ireland','Israel','Japan','Netherlands','Singapore','South Korea','Sweden','Switzerland','Taiwan','United Kingdom','United States'],'prior16countries preserved; actual Finland/Cayman issuers added');
assert.equal((await read('src/data/companies/celestica.json')).country,'Canada','CanadianissuerisnotrelabelledUS');


const ichor=batch.filter(r=>r.companyId==='ichor'); assert.equal(ichor.length,9);
const ichorQ=ichor.filter(r=>r.periodType==='quarterly').sort((a,b)=>a.endDate.localeCompare(b.endDate));
assert.deepEqual(ichorQ.map(r=>[Math.round(r.metrics.revenue.value*1000),Math.round(r.metrics.operatingProfit.value*1000)]),[[244465,-1172],[240285,-4840],[239296,-19425],[223606,-13835],[256068,2085],[294784,7195],[328699,22810]]);
assert.deepEqual(ichorQ.slice(-6).map(r=>r.periodLabel),['2025 Q2','2025 Q3','2025 Q4','2026 Q1','2026 Q2','2026 Q3']);
for(const k of ['revenue','operatingProfit'])assert.equal(ichorQ.slice(0,4).reduce((s,r)=>s+Math.round(r.metrics[k].value*1000),0),Math.round(ichor.find(r=>r.periodLabel==='FY2025').metrics[k].value*1000));
for(const r of ichor){const p=contract.financialProvenance.find(p=>p.recordId===r.id); assert.equal(r.accountingBasis,'US GAAP consolidated');assert.equal(p.originalUnit,'USD thousand');assert.ok(p.references.every(ref=>ref.position.operatingProfitRow==='Operating loss'||ref.position.operatingProfitRow==='Operating income (loss)'||ref.position.operatingProfitRow==='GAAP operating income (loss)'));assert.ok(!/Non-GAAP/.test(p.adoptedColumn));}
assert.equal(ichor.find(r=>r.periodLabel==='FY2025').metrics.operatingProfit.value,-39.272);
assert.equal(financialSourceById.get('ichor-expansion-v01-2026-q3-10q-official-pdf-v16').publishedAt,'2026-11-03');


const comfort=batch.filter(r=>r.companyId==='comfort-systems-usa'); assert.equal(comfort.length,10);
const comfortQ=comfort.filter(r=>r.periodType==='quarterly').sort((a,b)=>a.endDate.localeCompare(b.endDate));
assert.deepEqual(comfortQ.map(r=>[Math.round(r.metrics.revenue.value*1000),Math.round(r.metrics.operatingProfit.value*1000)]),[[1867804,226355],[1831286,209098],[2173319,299873],[2450969,378874],[2646067,426744],[2865332,485718],[3265656,557966],[3766302,624570]]);
assert.deepEqual(comfortQ.slice(-6).map(r=>r.periodLabel),['2025 Q2','2025 Q3','2025 Q4','2026 Q1','2026 Q2','2026 Q3']);
for(const key of ['revenue','operatingProfit']){
 const q25=comfortQ.filter(r=>r.startDate.startsWith('2025'));const annual=comfort.find(r=>r.periodLabel==='FY2025');
 assert.equal(q25.reduce((s,r)=>s+Math.round(r.metrics[key].value*1000),0),Math.round(annual.metrics[key].value*1000));
}
for(const r of comfort){const p=contract.financialProvenance.find(p=>p.recordId===r.id);assert.equal(r.accountingBasis,'US GAAP consolidated');assert.equal(p.originalUnit,'USD thousand');assert.equal(p.references[0].position.operatingProfitRow,'Operating income');assert.equal(p.references[0].position.pdfPhysicalPage,2);assert.equal(p.references[0].position.printedPage,null);assert.match(p.adoptedColumn,r.periodType==='annual'?/^Twelve Months Ended/:/^Three Months Ended/);assert.ok(!/Adjusted/.test(p.adoptedColumn));}
assert.equal(comfort.find(r=>r.periodLabel==='FY2024').metrics.revenue.value,7027.476);
assert.equal(comfort.find(r=>r.periodLabel==='FY2025').metrics.operatingProfit.value,1314.589);


const fnRows=batch.filter(r=>r.companyId==='fabrinet'&&!r.sourceId.endsWith('-sec-companyfacts-native-v29'));assert.equal(fnRows.length,5,'preserved native PDF cohort remains unchanged');
assert.deepEqual(fnRows.filter(r=>r.periodType==='quarterly').map(r=>[r.periodLabel,r.startDate,r.endDate,Math.round(r.metrics.revenue.value*1000),Math.round(r.metrics.operatingProfit.value*1000)]),[['Q1 FY2026','2025-06-28','2025-09-26',978128,94193],['Q1 FY2027','2026-06-27','2026-09-25',1474459,146005]]);
for(const r of fnRows){const p=contract.financialProvenance.find(p=>p.recordId===r.id);assert.match(p.adoptedColumn,r.periodType==='annual'?/^Years Ended/:/^Three Months Ended/);assert.equal(p.references[0].position.pdfPhysicalPage,r.periodLabel==='FY2026'?57:r.periodType==='annual'?56:4);assert.equal(p.references[0].position.printedPage,r.periodLabel==='FY2026'?55:r.periodType==='annual'?54:null);assert.equal(r.accountingBasis,'US GAAP consolidated');}
assert.equal(coverage.find(r=>r.companyId==='fabrinet').coverageStatus,'complete-six-quarters','four verified additions close the prior two-quarter gap');
const formRows=batch.filter(r=>r.companyId==='formfactor'&&r.periodLabel==='2026 Q3');assert.equal(formRows.length,1);assert.equal(formRows[0].startDate,'2026-06-28');assert.equal(formRows[0].endDate,'2026-09-26');assert.equal(formRows[0].metrics.revenue.value,280.547);assert.equal(formRows[0].metrics.operatingProfit.value,81.597);assert.equal(formRows[0].metrics.operatingMargin.value,29.1);assert.equal(coverage.find(r=>r.companyId==='formfactor').coverageStatus,'complete-six-quarters');
assert.equal(173798-26744-1049,146005);assert.equal(413349-87466-1436,324447);assert.equal(153396-71799,81597);


// Original statement columns for the multi-issuer fifteenth cohort, not values inferred from an adjusted KPI.
const fifteenthExpected={
 'lite-on':[[36416560,3675275],[40421376,3726646],[44890506,4682782],[44356417,4653099],[43407292,4099305],[52703454,8202550],[57403018,8655453]],
 compal:[[199097957,2706195],[180443179,2623574],[187119663,2672183],[190852231,2634498],[201303536,2644084],[238294676,2854754],[242777343,2247985]],
 aaon:[[322054,35111],[311567,23582],[384238,43595],[424217,43960],[492525,52263],[642127,81675],[707430,99980]]
};
for(const [id,expected] of Object.entries(fifteenthExpected)){
 const hist=batch.filter(r=>r.companyId===id);const qs=hist.filter(r=>r.periodType==='quarterly');assert.equal(hist.length,9);assert.equal(qs.length,7);
 assert.deepEqual(qs.map(r=>[Math.round(r.metrics.revenue.value*1000),Math.round(r.metrics.operatingProfit.value*1000)]),expected);
 assert.deepEqual(qs.slice(-6).map(r=>r.periodLabel),['2025 Q2','2025 Q3','2025 Q4','2026 Q1','2026 Q2','2026 Q3']);
 for(const k of ['revenue','operatingProfit'])assert.equal(qs.filter(r=>r.startDate.startsWith('2025')).reduce((s,r)=>s+Math.round(r.metrics[k].value*1000),0),Math.round(hist.find(r=>r.periodLabel==='FY2025').metrics[k].value*1000));
 const q4=contract.financialProvenance.find(p=>p.recordId===qs[3].id);assert.equal(q4.references.length,2);assert.equal(q4.calculation.annualRevenue-q4.calculation.nineMonthRevenue,expected[3][0]);assert.equal(q4.calculation.annualOperatingIncome-q4.calculation.nineMonthOperatingIncome,expected[3][1]);
 for(const r of hist){const p=contract.financialProvenance.find(p=>p.recordId===r.id);if(p.method==='direct-original-column')assert.match(p.references[0].position.exactAdoptedColumn,r.periodType==='annual'?/years? ended/i:/three months|7月1日/i);if(id!=='aaon')assert.equal(r.accountingBasis,'IFRS as endorsed by Taiwan FSC, consolidated');}
}
for(const r of batch.filter(r=>r.companyId==='aaon'&&['2026 Q1','2026 Q2'].includes(r.periodLabel))){const p=contract.financialProvenance.find(p=>p.recordId===r.id);assert.equal(p.method,'direct-official-restated-column');assert.equal(p.references[0].position.htmlTableIndex0,19);assert.match(p.adoptedColumn,/As Restated$/);assert.equal(p.restatement.oldReportedRevenue+p.restatement.revenueAdjustment,p.originalRevenue);assert.equal(p.restatement.oldReportedOperatingProfit+p.restatement.operatingProfitAdjustment,p.originalOperatingIncome);assert.notEqual(p.originalOperatingIncome,p.restatement.oldReportedOperatingProfit);assert.equal(r.accountingBasis,'US GAAP consolidated');}
const hubbellRows=batch.filter(r=>r.companyId==='hubbell'&&r.periodType==='annual');assert.equal(hubbellRows.length,2);assert.ok(hubbellRows.every(r=>r.periodType==='annual'));assert.deepEqual(hubbellRows.map(r=>[r.periodLabel,r.metrics.revenue.value,r.metrics.operatingProfit.value]),[['FY2024',5628.5,1093.1],['FY2025',5844.6,1208.8]]);
for(const r of hubbellRows){const p=contract.financialProvenance.find(p=>p.recordId===r.id);assert.equal(p.references[0].position.pdfPhysicalPage,41);assert.equal(p.references[0].position.printedPage,40);assert.match(p.annualReconciliation,/FIFO/);assert.ok(Math.abs(p.restatement.oldReportedOperatingProfit+p.restatement.operatingProfitAdjustment-p.originalOperatingIncome)<1e-9);}
assert.equal(coverage.find(r=>r.companyId==='hubbell').coverageStatus,'complete-six-quarters','six new same-series quarters accompany unchanged annuals');


// Sixteenth cohort: exact original columns, qualified/scope notes, losses and explicit rounded residuals.
const sixteenthExpected={
 kyec:[[7315490,1522695],[8361874,2176162],[9290530,2492089],[9965652,2811564],[10191943,2771958],[11141616,2827802],[12142259,3132686]],
 pegatron:[[272433483,2482789],[267335783,1471008],[257863123,3217919],[319527992,4436963],[244105400,2829288],[274447863,4197715],[389072846,8036410]],
 lenovo:[[16984,331],[18830,785],[20452,643],[22204,948],[21588,886],[26943,19],[30238,-117]],
 'hirose-electric':[[48972,9833],[53053,10628],[54524,12042],[54715,10492],[62085,13338],[66013,15387]]
};
for(const [id,expected] of Object.entries(sixteenthExpected)){
 const hist=batch.filter(r=>r.companyId===id);const qs=hist.filter(r=>r.periodType==='quarterly');const div=['kyec','pegatron'].includes(id)?1000:1;
 assert.equal(hist.length,id==='hirose-electric'?8:9);assert.equal(qs.length,expected.length);
 assert.deepEqual(qs.map(r=>[Math.round(r.metrics.revenue.value*div),Math.round(r.metrics.operatingProfit.value*div)]),expected);
 for(const r of qs){const p=contract.financialProvenance.find(p=>p.recordId===r.id);assert.ok(p.references[0].position.pdfPhysicalPage>0);assert.ok(p.references[0].position.exactAdoptedColumn);if(p.calculation){const c=p.calculation;assert.equal((c.annualRevenue??c.upperRevenue)-(c.nineMonthRevenue??c.lowerRevenue),p.originalRevenue);assert.equal((c.annualOperatingIncome??c.upperOperatingIncome)-(c.nineMonthOperatingIncome??c.lowerOperatingIncome),p.originalOperatingIncome);assert.equal(p.references.length,2);}}
 assert.equal(coverage.find(r=>r.companyId===id).coverageStatus,'complete-six-quarters');
}
const lenovoHistory=batch.filter(r=>r.companyId==='lenovo');const lenovoLatest=lenovoHistory.find(r=>r.periodLabel==='FY2026/27 Q2');assert.equal(lenovoLatest.metrics.operatingProfit.value,-117);assert.equal(lenovoLatest.metrics.operatingMargin.value,-0.4);assert.equal(lenovoLatest.accountingBasis,'HKFRS');
const lqs=lenovoHistory.filter(r=>r.periodLabel.startsWith('FY2025/26 Q'));const la=lenovoHistory.find(r=>r.periodLabel==='FY2025/26');assert.equal(lqs.reduce((a,r)=>a+r.metrics.revenue.value,0)-la.metrics.revenue.value,-1);assert.equal(lqs.reduce((a,r)=>a+r.metrics.operatingProfit.value,0),la.metrics.operatingProfit.value);
assert.match(contract.financialProvenance.find(p=>p.recordId===lenovoLatest.id).businessScope,/before other non-operating/);assert.match(contract.financialProvenance.find(p=>p.recordId===lenovoLatest.id).scopeNotes,/not copied/);
for(const id of ['kyec','pegatron']){const qs=batch.filter(r=>r.companyId===id&&r.periodType==='quarterly'&&r.startDate.startsWith('2025'));const a=batch.find(r=>r.companyId===id&&r.periodLabel==='FY2025');for(const metric of ['revenue','operatingProfit'])assert.equal(qs.reduce((v,r)=>v+Math.round(r.metrics[metric].value*1000),0),Math.round(a.metrics[metric].value*1000));}
assert.match(contract.financialProvenance.find(p=>p.recordId.startsWith('kyec-')).businessScope,/Excludes sold/);assert.match(contract.financialProvenance.find(p=>p.recordId.startsWith('pegatron-')).scopeNotes,/Qualified Conclusion/);
const hq=batch.filter(r=>r.companyId==='hirose-electric'&&r.periodLabel.startsWith('FY2026 Q'));const ha=batch.find(r=>r.companyId==='hirose-electric'&&r.periodLabel==='FY2026');for(const metric of ['revenue','operatingProfit'])assert.equal(hq.reduce((v,r)=>v+r.metrics[metric].value,0),ha.metrics[metric].value);

console.log(`Atlas expansion v01: baseline 100 companies/797 records preserved; ${contract.registeredCompanyIds.length} new profiles, ${contract.financiallyRegisteredCompanyIds.length} with ${batch.length} financial records, ${contract.identityOnlyCompanyIds.length} identity-only; Compare selectable 200; new qualitative Evidence remains unreviewed.`);

if (process.argv.includes('--dist')) {
  const directoryHtml=await readFile(resolve(root,'dist/companies/index.html'),'utf8');
  assert.match(directoryHtml, /<option value="Canada"[^>]*>カナダ<\/option>/,'newCanadianfilterhasJapaneseLabel');
  const celesticaHtml=await readFile(resolve(root,'dist/companies/celestica/index.html'),'utf8');
  assert.match(celesticaHtml, /country=Canada[^>]*>カナダ<\/a>/,'CanadianissuerdetailusesactualCanadaLabel');
  for (const [id,country,label] of [['nokia','Finland','フィンランド'],['fabrinet','Cayman Islands','ケイマン諸島']]) {
    assert.equal((await read('src/data/companies/'+id+'.json')).country,country);
    assert.ok(directoryHtml.includes('value="'+country+'"'),id+': canonical country filter exists');
    assert.ok(directoryHtml.includes(label),id+': Japanese country label exists');
    const companyHtml=await readFile(resolve(root,'dist/companies/'+id+'/index.html'),'utf8');
    assert.ok(companyHtml.includes(label),id+': actual company country label rendered');
  }
  const financialsHtml = await readFile(resolve(root, 'dist/financials/index.html'), 'utf8');
  const decode = value => value.replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
  const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const sections = financialsHtml.split('<section class="financial-company"').slice(1);
  let verifiedRows = 0;
  for (const id of contract.registeredCompanyIds) {
    const detail = await readFile(resolve(root, `dist/companies/${id}/index.html`), 'utf8');
    const history = getFinancialHistory(id);
    const seriesFromHtml = html => [...html.matchAll(/<div\b[^>]*data-financial-trend[^>]*>/g)].map(([tag]) => ({
      metricId: tag.match(/data-metric-id="([^"]+)"/)?.[1],
      points: JSON.parse(decode(tag.match(/data-series="([^"]+)"/)?.[1] ?? '[]')),
    }));
    if (!history.length) {
      assert.equal(seriesFromHtml(detail).length, 0, `${id}: identity-only profile has no fabricated graph`);
      continue;
    }
    const section = sections.find(html => html.startsWith(` data-financial-company="${id}"`));
    assert.ok(section, `${id}: financials section exists`);
    const table = section.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1];
    assert.ok(table, `${id}: complete-history table exists`);
    assert.equal((table.match(/<tr\b/g) ?? []).length, history.length, `${id}: every quarterly and annual record remains in the table`);
    for (const row of history) {
      assert.ok(table.includes(escape(row.periodLabel)), `${row.id}: actual period label remains`);
      assert.ok(table.includes(escape(financialSourceById.get(row.sourceId).url)), `${row.id}: source URL is retained`);
      assert.ok(table.includes(escape(row.accountingBasis)), `${row.id}: reported accounting basis remains`);
    }
    const quarters = history.filter(row => row.periodType === 'quarterly').slice(-6);
    for (const [surface, html] of [['financials', section], ['company detail', detail]]) {
      const series = seriesFromHtml(html);
      if (quarters.length === 0) {
        assert.equal(series.length, 0, id + '/' + surface + ': annual-only history does not fabricate quarterly plots');
        assert.ok(history.every(row => row.periodType === 'annual'));
        continue;
      }
      for (const metricId of ['revenue', 'operatingMargin']) {
        const points = series.find(item => item.metricId === metricId)?.points;
        assert.ok(points, `${id}/${surface}/${metricId}: quarterly series exists`);
        assert.deepEqual(points.map(p => [p.period, p.endDate, p.value]), quarters.map(row => [row.periodLabel, row.endDate, row.metrics[metricId].value]), `${id}/${surface}/${metricId}: same latest actual quarters, values and order; no annual mixing`);
        assert.ok(points.length <= 6);
      }
    }
    verifiedRows += history.length;
  }
  const expansionAdditions = decemberBatch.filter(row => contract.registeredCompanyIds.includes(row.companyId));
  assert.equal(verifiedRows, batch.length + expansionAdditions.length);
  console.log(`Expansion generated HTML: ${contract.financiallyRegisteredCompanyIds.length} financial companies / ${verifiedRows} history rows / both latest-quarter series; ${contract.identityOnlyCompanyIds.length} identity-only profiles without fabricated graphs PASS (machine check).`);
}

// The new issuer-supplied annual source confirms FY2026 and connects to unchanged FY2025/FY2024.
const fn2026 = batch.find(r=>r.id==='fabrinet-annual-2026-06-26-expansion-v01');
assert.deepEqual([fn2026.startDate,fn2026.endDate,fn2026.periodType,fn2026.metrics.revenue.value,fn2026.metrics.operatingProfit.value,fn2026.metrics.operatingMargin.value],['2025-06-28','2026-06-26','annual',4641.097,462.887,10]);
assert.equal(fn2026.sourceId,'fabrinet-expansion-v01-fy2026-official-sec-filing-original-v23');
assert.equal(fn2026.metrics.freeCashFlow.value,null);assert.equal(fn2026.metrics.capex.value,null);
assert.equal(556511-93507-117,462887);assert.equal(4641097-4084586,556511);
assert.equal(batch.filter(r=>r.companyId==='fabrinet'&&r.periodType==='quarterly').length,6);

const fnProof=contract.financialProvenance.find(p=>p.recordId===fn2026.id);assert.equal(fnProof.scopeReference.pdfPhysicalPage,61);assert.equal(fnProof.scopeReference.printedPage,59);assert.match(fnProof.calendarEvidence,/physical61\/printed59/);assert.ok(!fnProof.calendarEvidence.includes('FY2027'));assert.equal((Date.parse(fn2026.endDate)-Date.parse(fn2026.startDate))/86400000+1,364);
