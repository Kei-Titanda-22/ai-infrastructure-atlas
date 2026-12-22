import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { evidenceCompareSupportedCompanyIds } from '../src/lib/company-compare-evidence-ui.ts';
import { normalizeCompareFinancialAccountingBasis, resolveCompareFinancialTablePresentation } from '../src/lib/company-compare-display.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dataDirectory = join(root, 'src', 'data');
const readJson = async path => JSON.parse(await readFile(path, 'utf8'));
// Retain the dated 100-company regression scope. The successor registration,
// original bytes, full loader and expanded coverage are independently checked
// by test-atlas-company-expansion-v01.mjs, imported below.
const expansion = await readJson(join(dataDirectory, 'atlas-expansion-v01.json'));
const baselineCompanyIds = new Set(Object.keys(expansion.baselineCompanySha256));
const companies = (await Promise.all((await readdir(join(dataDirectory, 'companies'))).filter(file => file.endsWith('.json')).sort().map(file => readJson(join(dataDirectory, 'companies', file))))).filter(row => baselineCompanyIds.has(row.id));
const currentCoverage = (await readJson(join(dataDirectory, 'financial-quarterly-coverage-v01.json'))).filter(row => baselineCompanyIds.has(row.companyId));
const historyFileNames = (await readdir(dataDirectory))
  .filter(file => file === 'financial-history.json' || /^financial-history-v0[45]-batch\d+\.json$/.test(file))
  .sort();
const allHistory = (await Promise.all(historyFileNames.map(file => readJson(join(dataDirectory, file)))))
  .flat().filter(row => baselineCompanyIds.has(row.companyId));
// Keep the explicitly dated v01-v19 regression snapshots against their retained
// records. Current-loader coverage and the maintenance additions are checked below
// and in test-financial-results-refresh-202611-v01.mjs.
const refreshBatch = await readJson(join(dataDirectory, 'financial-history-v05-batch23.json'));
const refreshIds = new Set(refreshBatch.map(record => record.id));
const refreshedCompanies = new Set(refreshBatch.map(record => record.companyId));
const decemberBatch = await readJson(join(dataDirectory, 'financial-history-v05-batch25.json'));
const decemberIds = new Set(decemberBatch.map(record => record.id));
const previousRows = await readJson(join(root, 'scripts/fixtures/financial-refresh-20261222-predecessor.json'));
const coverage = currentCoverage.map(row => previousRows.find(previous => previous.companyId === row.companyId) ?? row);
const history = allHistory.filter(record => !refreshIds.has(record.id) && !decemberIds.has(record.id));
assert.equal(allHistory.filter(record => !decemberIds.has(record.id)).length, 797, 'retain the November snapshot');

assert.equal(companies.length, 100, 'registry contains 100 companies');
assert.equal(coverage.length, 100, 'coverage contains 100 companies');
assert.deepEqual(new Set(coverage.map(row => row.companyId)), new Set(companies.map(company => company.id)), 'coverage company IDs exactly match registry');
assert.equal(new Set(coverage.map(row => row.companyId)).size, coverage.length, 'coverage company IDs are unique');
assert.equal(history.length, 715, 'v19 adds one sourced Omron quarter without changing the 714 existing periods');
assert.equal(coverage.filter(row => row.coverageStatus === 'complete-six-quarters').length, 95, 'v18 reaches 95 companies with at least six reported quarters');

const quarterlyByCompany = new Map(companies.map(company => [company.id, []]));
for (const record of history) if (record.periodType === 'quarterly') quarterlyByCompany.get(record.companyId)?.push(record);
for (const records of quarterlyByCompany.values()) records.sort((left, right) => left.endDate.localeCompare(right.endDate));

for (const row of currentCoverage) {
  const quarterly = allHistory.filter(record => record.companyId === row.companyId && record.periodType === 'quarterly').sort((a,b) => a.endDate.localeCompare(b.endDate));
  assert.equal(row.actualQuarterCount, quarterly.length, `${row.companyId}: actual count derives from records`);
  assert.equal(row.targetQuarterCount, 6, `${row.companyId}: target is six actual quarters`);
  assert.match(row.officialSourceUrl, /^https:\/\//, `${row.companyId}: official URL is recorded`);
  if (quarterly.length) {
    assert.equal(row.latestEndDate, quarterly.at(-1).endDate, `${row.companyId}: latest end date matches records`);
    assert.equal(row.latestPeriodLabel, quarterly.at(-1).periodLabel, `${row.companyId}: latest label matches records`);
  }
  if (row.coverageStatus === 'complete-six-quarters') assert.ok(quarterly.length >= 6, `${row.companyId}: complete status requires six actual quarters`);
}

const kioxia = coverage.find(row => row.companyId === 'kioxia');
assert.equal(kioxia.coverageStatus, 'complete-six-quarters', 'Kioxia FY2027 Q2 is a published actual quarter');
assert.equal(kioxia.actualQuarterCount, 6, 'Kioxia reaches six reported quarters');
assert.ok(history.some(record => record.companyId === 'kioxia' && record.periodLabel === 'FY2027 Q2'), 'published Kioxia FY2027 Q2 is collected');

const furukawa = quarterlyByCompany.get('furukawa-electric');
assert.equal(furukawa.length, 6, 'Furukawa Electric has six quarterly records');
assert.deepEqual(furukawa.map(record => record.endDate), ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30'], 'Furukawa periods are chronological single quarters');
assert.equal(coverage.find(row => row.companyId === 'furukawa-electric').coverageStatus, 'complete-six-quarters', 'Furukawa coverage is complete');

const phaseTwoEndDates = new Map([
  ['asml', ['2025-03-30', '2025-06-29', '2025-09-28', '2025-12-31', '2026-03-29', '2026-06-28', '2026-09-27']],
  ['tokyo-electron', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['tsmc', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30', '2026-09-30']],
  ['sk-hynix', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['broadcom', ['2025-05-04', '2025-08-03', '2025-11-02', '2026-02-01', '2026-05-03', '2026-08-02']],
  ['kla', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
]);
for (const [companyId, endDates] of phaseTwoEndDates) {
  assert.deepEqual(quarterlyByCompany.get(companyId).map(record => record.endDate), endDates, `${companyId}: six reported standalone quarters are chronological`);
  assert.equal(coverage.find(row => row.companyId === companyId).coverageStatus, 'complete-six-quarters', `${companyId}: coverage is complete`);
}

const phaseThreeEndDates = new Map([
  ['advantest', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['disco', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['arista', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['vertiv', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['entegris', ['2025-03-29', '2025-06-28', '2025-09-27', '2025-12-31', '2026-03-28', '2026-06-27']],
]);
for (const [companyId, endDates] of phaseThreeEndDates) {
  const quarterly = quarterlyByCompany.get(companyId);
  assert.deepEqual(quarterly.map(record => record.endDate), endDates, `${companyId}: six official standalone quarters are chronological`);
  assert.equal(coverage.find(row => row.companyId === companyId).coverageStatus, 'complete-six-quarters', `${companyId}: coverage is complete`);
}
const sixthBatchPeriods = new Map([
  ['sumitomo-electric', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['ciena', ['2025-05-03', '2025-08-02', '2025-11-01', '2026-01-31', '2026-05-02', '2026-08-01']],
  ['coherent', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['credo', ['2025-02-01', '2025-05-03', '2025-08-02', '2025-11-01', '2026-01-31', '2026-05-02', '2026-08-01']],
  ['lumentum', ['2025-03-29', '2025-06-28', '2025-09-27', '2025-12-27', '2026-03-28', '2026-06-27']],
  ['samsung-electronics', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
]);
for (const [companyId, endDates] of sixthBatchPeriods) {
  const quarterly = quarterlyByCompany.get(companyId);
  assert.deepEqual(quarterly.map(record => record.endDate), endDates, `${companyId}: six consecutive official standalone quarters`);
  assert.equal(coverage.find(row => row.companyId === companyId).coverageStatus, 'complete-six-quarters', `${companyId}: complete coverage`);
  assert.equal(coverage.find(row => row.companyId === companyId).checkedAt, refreshedCompanies.has(companyId) ? '2026-11-23' : companyId === 'credo' ? '2026-10-18' : '2026-09-25', `${companyId}: coverage check date follows its official source retrieval`);
  assert.equal(new Set(quarterly.map(record => record.currency)).size, 1, `${companyId}: stable currency`);
  assert.equal(new Set(quarterly.map(record => record.unit)).size, 1, `${companyId}: stable unit`);
  assert.equal(new Set(quarterly.map(record => record.accountingBasis)).size, 1, `${companyId}: stable accounting basis`);
}
const seventhBatchPeriods = new Map([
  ['besi', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['onsemi', ['2025-04-04', '2025-07-04', '2025-10-03', '2025-12-31', '2026-04-03', '2026-07-03']],
  ['cadence', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['monolithic-power', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['linde', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
]);
for (const [companyId, endDates] of seventhBatchPeriods) {
  const quarterly = quarterlyByCompany.get(companyId);
  assert.deepEqual(quarterly.slice(-6).map(record => record.endDate), endDates, `${companyId}: latest six standalone quarters are continuous`);
  assert.equal(coverage.find(row => row.companyId === companyId).coverageStatus, 'complete-six-quarters', `${companyId}: complete coverage`);
  assert.equal(new Set(quarterly.map(record => record.currency)).size, 1, `${companyId}: stable currency`);
  assert.equal(new Set(quarterly.map(record => record.unit)).size, 1, `${companyId}: stable unit`);
  assert.equal(new Set(quarterly.map(record => record.accountingBasis)).size, 1, `${companyId}: stable accounting basis`);
  assert.ok(quarterly.every(record => record.metrics.revenue.value != null && record.metrics.operatingProfit.value != null && record.metrics.operatingMargin.value != null), `${companyId}: actual quarterly revenue, operating income, and margin are present`);
}
assert.equal((await readJson(join(dataDirectory, 'financial-history-v05-batch10.json'))).length, 29, 'seventh batch contains 29 sourced standalone quarters');
const eighthBatch = await readJson(join(dataDirectory, 'financial-history-v05-batch11.json'));
assert.equal(eighthBatch.length, 50, 'eighth batch contains 50 official standalone quarters');
assert.equal(new Set(eighthBatch.map(record => record.id)).size, eighthBatch.length, 'eighth-batch record IDs are unique');
const eighthSources = await readJson(join(dataDirectory, 'document-sources-v05-batch11.json'));
const eighthPolicies = await readJson(join(dataDirectory, 'document-source-policies-v05-batch11.json'));
assert.equal(eighthSources.length, 39, 'eighth batch registers 39 official primary documents');
assert.equal(new Set(eighthSources.map(source => source.id)).size, eighthSources.length, 'eighth-batch source IDs are unique');
assert.deepEqual(new Set(eighthPolicies.map(policy => policy.sourceId)), new Set(eighthSources.map(source => source.id)), 'every new source has exactly one policy');
const sourceManifest = await readJson(join(dataDirectory, 'source-registry-manifest.json'));
const priorSourceIds = new Set((await Promise.all(sourceManifest.shards
  .filter(shard => shard !== 'document-sources-v05-batch11.json' && shard !== 'document-sources-v05-batch12.json' && shard !== 'document-sources-v05-batch13.json')
  .map(shard => readJson(join(dataDirectory, shard))))).flat().map(source => source.id));
assert.ok(eighthSources.every(source => !priorSourceIds.has(source.id)), 'new source IDs never collide with prior source registry entries');
assert.ok(eighthSources.every(source => /^https:\/\//.test(source.url) && source.publishedAt && source.retrievedAt), 'every new source has an official URL and dates');
assert.ok(eighthBatch.every(record => eighthSources.some(source => source.id === record.sourceId && source.companyId === record.companyId)), 'every new quarterly record resolves to its company official primary source');
const ninthBatch = await readJson(join(dataDirectory, 'financial-history-v05-batch12.json'));
const ninthSources = await readJson(join(dataDirectory, 'document-sources-v05-batch12.json'));
const ninthPolicies = await readJson(join(dataDirectory, 'document-source-policies-v05-batch12.json'));
assert.equal(ninthBatch.length, 45, 'ninth batch contains 45 sourced standalone quarters');
assert.equal(ninthSources.length, 31, 'ninth batch registers 31 official primary documents');
assert.equal(new Set(ninthBatch.map(record => record.id)).size, ninthBatch.length, 'ninth-batch record IDs are unique');
assert.equal(new Set(ninthSources.map(source => source.id)).size, ninthSources.length, 'ninth-batch source IDs are unique');
assert.deepEqual(new Set(ninthPolicies.map(policy => policy.sourceId)), new Set(ninthSources.map(source => source.id)), 'ninth-batch sources have one policy each');
assert.ok(ninthSources.every(source => !priorSourceIds.has(source.id) && !eighthSources.some(previous => previous.id === source.id)), 'ninth-batch source IDs do not collide');
assert.ok(ninthBatch.every(record => ninthSources.some(source => source.id === record.sourceId && source.companyId === record.companyId)), 'ninth-batch records resolve to official company sources');
assert.ok(ninthBatch.every(record => record.periodType === 'quarterly' && record.metrics.revenue.value != null && record.metrics.operatingProfit.value != null && record.metrics.operatingMargin.value != null), 'ninth-batch records contain sourced actual standalone sales and operating results');
const ninthBatchPeriods = new Map([
  ['tower-semiconductor', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['mediatek', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['asm-international', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['nan-ya-pcb', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['renesas', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['infineon', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['screen-holdings', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['eaton', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
]);
for (const [companyId, endDates] of ninthBatchPeriods) {
  const quarterly = quarterlyByCompany.get(companyId);
  assert.deepEqual(quarterly.slice(-6).map(record => record.endDate), endDates, `${companyId}: latest six official standalone quarters are continuous`);
  assert.equal(coverage.find(row => row.companyId === companyId).coverageStatus, 'complete-six-quarters', `${companyId}: complete coverage`);
  for (const field of ['currency', 'unit', 'accountingBasis']) assert.equal(new Set(quarterly.slice(-6).map(record => record[field])).size, 1, `${companyId}: stable ${field}`);
}
for (const [id, revenue, operatingProfit] of [
  ['nan-ya-pcb-q4-2025', (40172990 - 29008401) / 1000, (1982415 - 1019461) / 1000],
  ['screen-holdings-fy2025-q4', 625269 - 459964, 135683 - 100619],
  ['screen-holdings-fy2026-q2', 274299 - 135785, 46454 - 24386],
  ['screen-holdings-fy2026-q3', 425352 - 274299, 77439 - 46454],
  ['screen-holdings-fy2026-q4', 605748 - 425352, 122522 - 77439],
  ['eaton-q4-2025', 27448 - 20393, 5209 - 3823],
]) {
  const record = ninthBatch.find(item => item.id === id);
  assert.ok(record, `${id}: cumulative-difference record exists`);
  assert.equal(record.metrics.revenue.value, revenue, `${id}: revenue difference reproduces`);
  assert.equal(record.metrics.operatingProfit.value, operatingProfit, `${id}: operating-profit difference reproduces`);
}
const eighthById = new Map(eighthBatch.map(record => [record.id, record]));
for (const [id, revenue, operatingProfit] of [
  ['ge-vernova-q4-2025', 38068 - 27112, 1388 - 787],
  ['nvent-q4-2025', 3893.1 - 2826.4, 616.8 - 453],
  ['globalwafers-q4-2025', (60597938 - 46095865) / 1000, (8636332 - 6257154) / 1000],
  ['ibiden-q4-fy2024', 369436 - 270337, 47621 - 34857],
  ['ibiden-q2-fy2025', 195485 - 97464, 32573 - 17636],
  ['ibiden-q3-fy2025', 298621 - 195485, 44527 - 32573],
  ['ibiden-q4-fy2025', 416201 - 298621, 62027 - 44527],
  ['shin-etsu-chemical-q4-fy2024', 2561249 - 1929698, 742105 - 584439],
  ['shin-etsu-chemical-q2-fy2025', 1284522 - 628549, 333935 - 166803],
  ['shin-etsu-chemical-q3-fy2025', 1934000 - 1284522, 498026 - 333935],
  ['shin-etsu-chemical-q4-fy2025', 2573969 - 1934000, 635204 - 498026],
  ['corning-q4-2025', 15629 - 11414, 2279 - 1607],
  ['equinix-q4-2025', 9217 - 6797, 1848 - 1426],
  ['tesla-q4-2025', 94827 - 69926, 4355 - 2946],
  ['te-connectivity-q4-fy2025', 17262 - 12513, 3211 - 2295],
  ['arm-q4-fy2025', 4007 - 2766, 831 - 421],
  ['arm-q4-fy2026', 4920 - 3430, 900 - 462],
]) {
  const record = eighthById.get(id);
  assert.ok(record, `${id}: cumulative-difference record is present`);
  assert.ok(Math.abs(record.metrics.revenue.value - revenue) < 0.000001, `${id}: revenue arithmetic is exact`);
  assert.ok(Math.abs(record.metrics.operatingProfit.value - operatingProfit) < 0.000001, `${id}: operating profit arithmetic is exact`);
  assert.match(record.metrics.revenue.basis, /minus|差|−/, `${id}: source cumulative-difference formula is recorded`);
}
const eighthBatchPeriods = new Map([
  ['ge-vernova', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['globalwafers', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['ibiden', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['nvent', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['shin-etsu-chemical', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['corning', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['equinix', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['tesla', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['te-connectivity', ['2025-03-28', '2025-06-27', '2025-09-26', '2025-12-26', '2026-03-27', '2026-06-26']],
  ['arm', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
]);
for (const [companyId, endDates] of eighthBatchPeriods) {
  const quarterly = quarterlyByCompany.get(companyId);
  assert.deepEqual(quarterly.map(record => record.endDate), endDates, `${companyId}: exactly six continuous official standalone quarters`);
  assert.equal(coverage.find(row => row.companyId === companyId).coverageStatus, 'complete-six-quarters', `${companyId}: complete coverage`);
  for (const field of ['currency', 'unit', 'accountingBasis']) assert.equal(new Set(quarterly.map(record => record[field])).size, 1, `${companyId}: stable ${field}`);
  assert.ok(quarterly.every(record => record.metrics.revenue.value != null && record.metrics.operatingProfit.value != null && record.metrics.operatingMargin.value != null), `${companyId}: revenue and operating profit share six periods`);
}
assert.equal(new Set(history.map(record => record.id)).size, history.length, 'record IDs remain unique across all batches');
const tenthBatch = await readJson(join(dataDirectory, 'financial-history-v05-batch13.json'));
const tenthSources = await readJson(join(dataDirectory, 'document-sources-v05-batch13.json'));
const tenthPolicies = await readJson(join(dataDirectory, 'document-source-policies-v05-batch13.json'));
assert.equal(tenthBatch.length, 42, 'tenth batch contains 42 sourced actual standalone quarters');
assert.equal(new Set(tenthBatch.map(record => record.id)).size, tenthBatch.length, 'tenth-batch record IDs are unique');
assert.equal(new Set(tenthSources.map(source => source.id)).size, tenthSources.length, 'tenth-batch source IDs are unique');
assert.deepEqual(new Set(tenthPolicies.map(policy => policy.sourceId)), new Set(tenthSources.map(source => source.id)), 'tenth-batch sources each have one policy');
assert.ok(tenthSources.every(source => !priorSourceIds.has(source.id) && !eighthSources.some(previous => previous.id === source.id) && !ninthSources.some(previous => previous.id === source.id)), 'tenth-batch sources have no prior ID collision');
assert.ok(tenthSources.every(source => /^https:\/\//.test(source.url) && source.publishedAt && source.retrievedAt), 'tenth-batch sources retain official URLs and dates');
assert.ok(tenthBatch.every(record => tenthSources.some(source => source.id === record.sourceId && source.companyId === record.companyId)), 'every tenth-batch record resolves to its official company source');
for (const record of tenthBatch) {
  assert.equal(record.periodType, 'quarterly', `${record.id}: chart data is a standalone quarter`);
  assert.equal(record.metrics.operatingMargin.value, Math.round(record.metrics.operatingProfit.value / record.metrics.revenue.value * 1000) / 10, `${record.id}: margin uses the same quarter revenue and profit`);
  assert.equal(record.metrics.freeCashFlow.value, null, `${record.id}: unverified standalone cash flow is not invented`);
  assert.equal(record.metrics.capex.value, null, `${record.id}: unverified standalone capex is not invented`);
}
const tenthById = new Map(tenthBatch.map(record => [record.id, record]));
for (const [id, revenue, operatingProfit] of [
  ['fujikura-fy2025-q4', 979375 - 710987, 135519 - 96274],
  ['fujikura-fy2026-q2', 558994 - 267908, 90171 - 41086],
  ['fujikura-fy2026-q3', 854931 - 558994, 142196 - 90171],
  ['fujikura-fy2026-q4', 1182358 - 854931, 188707 - 142196],
  ['keyence-fy2024-q4', 1059145 - 775190, 549776 - 397034],
  ['keyence-fy2025-q2', 545301 - 261077, 272180 - 129301],
  ['keyence-fy2025-q3', 834605 - 545301, 416382 - 272180],
  ['keyence-fy2025-q4', 1169290 - 834605, 595759 - 416382],
  ['mitsubishi-electric-fy2025-q4', 5521711 - 4000351, 391850 - 303555],
  ['mitsubishi-electric-fy2026-q2', 2732504 - 1312896, 224366 - 111972],
  ['mitsubishi-electric-fy2026-q3', 4156010 - 2732504, 294757 - 224366],
  ['mitsubishi-electric-fy2026-q4', 5894747 - 4156010, 433095 - 294757],
  ['denso-fy2025-q4', (7161.8 - 5288.4) * 1000, (519 - 401.6) * 1000],
  ['denso-fy2026-q2', (3590.5 - 1754.1) * 1000, (211.4 - 107.2) * 1000],
  ['denso-fy2026-q3', (5495.5 - 3590.5) * 1000, (375.9 - 211.4) * 1000],
  ['denso-fy2026-q4', (7540 - 5495.5) * 1000, (552.5 - 375.9) * 1000],
]) {
  const record = tenthById.get(id);
  assert.ok(record, `${id}: derived standalone quarter exists`);
  assert.ok(Math.abs(record.metrics.revenue.value - revenue) < 0.000001, `${id}: revenue difference reproduces`);
  assert.ok(Math.abs(record.metrics.operatingProfit.value - operatingProfit) < 0.000001, `${id}: operating-profit difference reproduces`);
  assert.match(record.metrics.revenue.basis, /minus|差|−/, `${id}: calculation and source inputs are recorded`);
}
const sourceBillionValues = new Map([
  ['fanuc-fy2024-q4', [212.1, 48.4]],
  ['fanuc-fy2025-q1', [196.4, 42.4]],
  ['fanuc-fy2025-q2', [211.2, 43.5]],
  ['fanuc-fy2025-q3', [215.7, 41.7]],
  ['fanuc-fy2025-q4', [234.5, 56.1]],
  ['fanuc-fy2026-q1', [231.0, 53.5]],
  ['denso-fy2025-q4', [1873.4, 117.4]],
  ['denso-fy2026-q1', [1754.1, 107.2]],
  ['denso-fy2026-q2', [1836.4, 104.2]],
  ['denso-fy2026-q3', [1905.0, 164.5]],
  ['denso-fy2026-q4', [2044.5, 176.6]],
  ['denso-fy2027-q1', [1913.9, 84.2]],
]);
for (const [id, [sourceRevenue, sourceOperatingProfit]] of sourceBillionValues) {
  const record = tenthById.get(id);
  assert.equal(record.unit, 'million', `${id}: new quarter uses the existing annual JPY million display unit`);
  assert.equal(record.metrics.revenue.value, Math.round(sourceRevenue * 1000), `${id}: source revenue is converted exactly`);
  assert.equal(record.metrics.operatingProfit.value, Math.round(sourceOperatingProfit * 1000), `${id}: source operating profit is converted exactly`);
  assert.equal(record.metrics.operatingMargin.value, Math.round(sourceOperatingProfit / sourceRevenue * 1000) / 10, `${id}: margin is invariant under unit conversion`);
  for (const metricId of ['revenue', 'operatingProfit']) {
    assert.match(record.metrics[metricId].basis, /JPY billion × 1,000 = \d+ JPY million/, `${id}: original source unit and conversion are retained`);
    assert.match(record.metrics[metricId].basis, /source precision remains 0\.1 JPY billion \(100 JPY million\)/, `${id}: source rounding precision is retained`);
  }
}
for (const [companyId, fiscalYear] of [['fanuc', 'FY2025'], ['denso', 'FY2026']]) {
  const annual = history.find(record => record.companyId === companyId && record.periodType === 'annual' && record.periodLabel === fiscalYear);
  const quarters = tenthBatch.filter(record => record.companyId === companyId && record.periodLabel.startsWith(`${fiscalYear} Q`));
  assert.equal(quarters.length, 4, `${companyId}: four converted standalone quarters share ${fiscalYear}`);
  for (const metricId of ['revenue', 'operatingProfit']) {
    const roundedQuarterSum = quarters.reduce((sum, record) => sum + record.metrics[metricId].value, 0);
    assert.ok(Math.abs(roundedQuarterSum - annual.metrics[metricId].value) <= 200, `${companyId}: sum of 0.1-billion-rounded quarters remains within source precision of the existing million-unit annual figure`);
  }
}
const tenthPeriods = new Map([
  ['fujikura', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['kokusai-electric', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['fanuc', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['canon', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['keyence', ['2025-03-20', '2025-06-20', '2025-09-20', '2025-12-20', '2026-03-20', '2026-06-20']],
  ['mitsubishi-electric', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['denso', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
]);
for (const [companyId, endDates] of tenthPeriods) {
  const quarterly = quarterlyByCompany.get(companyId);
  assert.deepEqual(quarterly.slice(-6).map(record => record.endDate), endDates, `${companyId}: six consecutive actual standalone quarters`);
  assert.equal(coverage.find(row => row.companyId === companyId).coverageStatus, 'complete-six-quarters', `${companyId}: complete coverage`);
  for (const field of ['currency', 'unit', 'accountingBasis']) assert.equal(new Set(quarterly.slice(-6).map(record => record[field])).size, 1, `${companyId}: stable ${field}`);
  assert.ok(quarterly.slice(-6).every(record => record.metrics.revenue.value != null && record.metrics.operatingProfit.value != null && record.metrics.operatingMargin.value != null), `${companyId}: sales, operating profit and margin are nonempty`);
}
assert.equal(coverage.filter(row => row.coverageStatus === 'partial-quarterly').length, 1, 'Omron has one connected historical quarter and remains partial');
assert.equal(coverage.filter(row => row.coverageStatus === 'awaiting-next-quarter').length, 0, 'Kioxia actual Q2 publication closes the awaiting category');
assert.equal(coverage.filter(row => row.coverageStatus === 'needs-review').length, 4, 'four companies remain without collected quarterly actuals after Omron adoption');
assert.equal(coverage.find(row => row.companyId === 'nvidia').checkedAt, '2026-11-23', 'source retrieval date advances only on newly adopted records');
assert.equal(coverage.find(row => row.companyId === 'fujikura').coverageStatus, 'complete-six-quarters', 'Fujikura is complete from the comparable official series');

const phaseFourEndDates = new Map([
  ['western-digital', ['2025-03-28', '2025-06-27', '2025-10-03', '2026-01-02', '2026-04-03', '2026-07-03']],
  ['ase-technology', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['globalfoundries', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['umc', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['cisco', ['2025-04-26', '2025-07-26', '2025-10-25', '2026-01-24', '2026-04-25', '2026-07-25']],
]);
for (const [companyId, endDates] of phaseFourEndDates) {
  const quarterly = quarterlyByCompany.get(companyId);
  assert.deepEqual(quarterly.map(record => record.endDate), endDates, `${companyId}: six official standalone quarters are chronological`);
  assert.equal(coverage.find(row => row.companyId === companyId).coverageStatus, 'complete-six-quarters', `${companyId}: coverage is complete`);
}

const phaseFiveEndDates = new Map([
  ['nxp', ['2025-03-30', '2025-06-29', '2025-09-28', '2025-12-31', '2026-03-29', '2026-06-28']],
  ['seagate', ['2024-12-27', '2025-03-28', '2025-06-27', '2025-10-03', '2026-01-02', '2026-04-03', '2026-07-03']],
  ['carrier', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['trane-technologies', ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30']],
  ['marvell', ['2025-05-03', '2025-08-02', '2025-11-01', '2026-01-31', '2026-05-02', '2026-08-01']],
]);
for (const [companyId, endDates] of phaseFiveEndDates) {
  const quarterly = quarterlyByCompany.get(companyId);
  assert.deepEqual(quarterly.map(record => record.endDate), endDates, `${companyId}: reported standalone periods include a consecutive six-quarter window`);
  assert.deepEqual(quarterly.slice(-6).map(record => record.periodLabel),
    companyId === 'seagate'
      ? ['Q3 FY2025', 'Q4 FY2025', 'Q1 FY2026', 'Q2 FY2026', 'Q3 FY2026', 'Q4 FY2026']
      : companyId === 'marvell'
        ? ['Q1 FY2026', 'Q2 FY2026', 'Q3 FY2026', 'Q4 FY2026', 'Q1 FY2027', 'Q2 FY2027']
        : ['Q1 2025', 'Q2 2025', 'Q3 2025', 'Q4 2025', 'Q1 2026', 'Q2 2026'],
    `${companyId}: latest six chart points are uninterrupted fiscal/calendar quarters`);
  assert.equal(coverage.find(row => row.companyId === companyId).coverageStatus, 'complete-six-quarters', `${companyId}: coverage is complete`);
  assert.ok(quarterly.every(record => record.currency === 'USD' && record.unit === 'million' && record.accountingBasis === 'US GAAP'), `${companyId}: reporting unit and accounting basis stay continuous`);
}

const derivedQuarterChecks = new Map([
  ['disco-q4-fy2024', { revenue: 393313 - 272596, operatingProfit: 166834 - 115098 }],
  ['disco-q2-fy2025', { revenue: 194537 - 89914, operatingProfit: 78871 - 34480 }],
  ['disco-q3-fy2025', { revenue: 303828 - 194537, operatingProfit: 126212 - 78871 }],
  ['disco-q4-fy2025', { revenue: 436889 - 303828, operatingProfit: 184989 - 126212 }],
]);
for (const [recordId, expected] of derivedQuarterChecks) {
  const record = history.find(item => item.id === recordId);
  assert.ok(record, `${recordId}: derived quarter exists`);
  assert.equal(record.metrics.revenue.value, expected.revenue, `${recordId}: sales difference reproduces`);
  assert.equal(record.metrics.operatingProfit.value, expected.operatingProfit, `${recordId}: operating-profit difference reproduces`);
  assert.match(record.metrics.revenue.basis, /minus|−/, `${recordId}: source periods and formula are documented`);
}

const financialPage = await readFile(join(root, 'src', 'pages', 'financials.astro'), 'utf8');
assert.match(financialPage, /quarterlyChartRecords\s*=\s*quarterly\.slice\(-6\)/, 'quarterly chart is limited to the latest six records');
const financialLoader = await readFile(join(root, 'src', 'lib', 'financial-history.ts'), 'utf8');
const loaderImports = [...financialLoader.matchAll(/^import\s+(\w+)\s+from\s+'\.\.\/data\/(financial-history(?:-v0[45]-batch\d+)?\.json)';$/gm)];
const loaderAggregate = financialLoader.match(/export const financialHistory = \[([\s\S]*?)\]\.map\(record => \{/);
assert.ok(loaderAggregate, 'financial history loader has one explicit aggregate before overrides');
const loaderBindings = [...loaderAggregate[1].matchAll(/\.\.\.(\w+)/g)].map(match => match[1]).sort();
const importedBindings = loaderImports.map(match => match[1]).sort();
const importedFileNames = loaderImports.map(match => match[2]).sort();
assert.deepEqual(loaderBindings, importedBindings, 'financial loader spreads every imported history batch exactly once');
assert.deepEqual(importedFileNames, historyFileNames, 'Astro financial loader and direct JSON audit use exactly the same history batch set');
const loaderPathByBinding = new Map(loaderImports.map(match => [match[1], match[2]]));
const loaderInput = (await Promise.all([...loaderAggregate[1].matchAll(/\.\.\.(\w+)/g)]
  .map(match => readJson(join(dataDirectory, loaderPathByBinding.get(match[1])))))).flat();
const overrideById = new Map((await readJson(join(dataDirectory, 'financial-history-v04-cashflow-overrides.json'))).map(record => [record.id, record]));
const loadedHistory = loaderInput.map(record => {
  const override = overrideById.get(record.id);
  return override ? { ...record, ...override, metrics: { ...record.metrics, ...override.metrics } } : record;
}).filter(record => baselineCompanyIds.has(record.companyId));
assert.equal(loadedHistory.length, allHistory.length, 'actual loader order and overrides retain all records');
assert.deepEqual(new Set(loadedHistory.map(record => record.companyId)), new Set(companies.map(company => company.id)), 'actual loader covers all 100 companies');
const assertUniformFinancialDisplayUnits = records => {
  for (const company of companies) {
    const companyRecords = records.filter(record => record.companyId === company.id);
    resolveCompareFinancialTablePresentation(companyRecords);
  }
};
assert.doesNotThrow(() => assertUniformFinancialDisplayUnits(loadedHistory), 'the production Compare presentation accepts all 100 loaded company histories');
assert.throws(() => assertUniformFinancialDisplayUnits(loadedHistory.map(record => record.id === 'denso-fy2027-q1' ? { ...record, unit: 'billion' } : record)), /mixed currency or unit/, 'the production guard rejects the reported DENSO unit regression');
assert.throws(() => assertUniformFinancialDisplayUnits(loadedHistory.map(record => record.id === 'fanuc-fy2026-q1' ? { ...record, unit: 'billion' } : record)), /mixed currency or unit/, 'the production guard rejects the second FANUC unit regression');
const v11Batch = await readJson(join(dataDirectory, 'financial-history-v05-batch14.json'));
const v11Sources = await readJson(join(dataDirectory, 'document-sources-v05-batch14.json'));
const v11Policies = await readJson(join(dataDirectory, 'document-source-policies-v05-batch14.json'));
assert.equal(v11Batch.length, 8, 'v11 includes four latest-period updates and four Sandisk gap quarters');
assert.equal(new Set(v11Batch.map(record => record.id)).size, v11Batch.length, 'v11 record IDs are distinct');
assert.equal(new Set(v11Sources.map(source => source.id)).size, v11Sources.length, 'v11 source IDs are distinct');
assert.deepEqual(new Set(v11Policies.map(policy => policy.sourceId)), new Set(v11Sources.map(source => source.id)), 'v11 source policy coverage is exact');
assert.ok(v11Batch.every(record => record.periodType === 'quarterly' && record.startDate && record.endDate && record.endDate >= record.startDate), 'v11 records are dated standalone quarters');
assert.ok(v11Batch.every(record => v11Sources.some(source => source.id === record.sourceId && source.companyId === record.companyId && /^https:\/\//.test(source.url))), 'v11 records resolve to official company primary sources');
for (const record of v11Batch) {
  assert.equal(record.metrics.operatingMargin.value, Math.round(record.metrics.operatingProfit.value / record.metrics.revenue.value * 1000) / 10, `${record.id}: margin derives from same-period actual revenue and operating profit`);
  assert.equal(record.metrics.freeCashFlow.value, null, `${record.id}: cash flow is not inferred`);
  assert.equal(record.metrics.capex.value, null, `${record.id}: capex is not inferred`);
}
assert.deepEqual(quarterlyByCompany.get('sandisk').slice(-6).map(record => record.periodLabel), ['Q3 FY2025', 'Q4 FY2025', 'Q1 FY2026', 'Q2 FY2026', 'Q3 FY2026', 'Q4 FY2026'], 'Sandisk has a continuous six-quarter chart window');
assert.equal(coverage.find(row => row.companyId === 'sandisk').coverageStatus, 'complete-six-quarters', 'Sandisk becomes complete without forecasting FY2027 Q1');
assert.equal(coverage.find(row => row.companyId === 'sandisk').checkedAt, '2026-11-23', 'newly adopted Sandisk source advances its coverage retrieval date');
assert.ok(!history.some(record => record.companyId === 'sandisk' && record.periodLabel === 'Q1 FY2027'), 'Sandisk FY2027 Q1 is not treated as actual before its release');
const v12Batch = await readJson(join(dataDirectory, 'financial-history-v05-batch15.json'));
const v12Sources = await readJson(join(dataDirectory, 'document-sources-v05-batch15.json'));
const v12Policies = await readJson(join(dataDirectory, 'document-source-policies-v05-batch15.json'));
assert.equal(v12Batch.length, 18, 'v12 adds eighteen actual single-quarter records');
assert.equal(new Set(v12Batch.map(record => record.id)).size, v12Batch.length, 'v12 record IDs are unique');
assert.equal(new Set(v12Sources.map(source => source.id)).size, v12Sources.length, 'v12 source IDs are unique');
assert.deepEqual(new Set(v12Policies.map(policy => policy.sourceId)), new Set(v12Sources.map(source => source.id)), 'v12 source policies cover exactly the new sources');
assert.ok(v12Batch.every(record => record.periodType === 'quarterly' && record.startDate && record.endDate && record.startDate <= record.endDate), 'all v12 records have explicit standalone-quarter periods');
assert.ok(v12Batch.every(record => v12Sources.some(source => source.id === record.sourceId && source.companyId === record.companyId && /^https:\/\//.test(source.url))), 'v12 records resolve to company or exchange primary URLs');
for (const record of v12Batch) {
  assert.equal(record.metrics.operatingMargin.value, Math.round(record.metrics.operatingProfit.value / record.metrics.revenue.value * 1000) / 10, `${record.id}: margin uses same-period actual values`);
  assert.equal(record.metrics.freeCashFlow.value, null, `${record.id}: cumulative cash flow is not inferred`);
  assert.equal(record.metrics.capex.value, null, `${record.id}: cumulative capex is not inferred`);
}
assert.deepEqual(quarterlyByCompany.get('digital-realty').map(record => record.endDate), ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30'], 'Digital Realty has six consecutive GAAP quarters');
assert.equal(coverage.find(row => row.companyId === 'digital-realty').coverageStatus, 'complete-six-quarters', 'Digital Realty becomes complete');
const asmptQuarterly = quarterlyByCompany.get('asmpt');
assert.deepEqual(asmptQuarterly.map(record => record.endDate), ['2025-03-31', '2025-06-30', '2025-09-30', '2025-12-31', '2026-03-31', '2026-06-30'], 'ASMPT has six chronological standalone quarters on the restated continuing-operations basis');
assert.deepEqual(asmptQuarterly.map(record => record.metrics.revenue.value), [3004.968, 3244.331, 3527.972, 3958.972, 3966.8, 4935.8], 'ASMPT revenue uses official restated standalone HKFRS figures in HKD million');
assert.deepEqual(asmptQuarterly.map(record => record.metrics.operatingProfit.value), [187.326, 196.548, 80.589, 161.041, 385.177, 786.474], 'ASMPT uses reported rather than adjusted operating profit');
assert.ok(asmptQuarterly.every(record => record.currency === 'HKD' && record.unit === 'million' && record.accountingBasis === 'HKFRS'), 'ASMPT quarters match existing annual currency, unit and accounting basis');
assert.equal(coverage.find(row => row.companyId === 'asmpt').coverageStatus, 'complete-six-quarters', 'ASMPT moves to complete coverage');
assert.equal(v12Batch.find(record => record.id === 'resonac-holdings-q2-2026').metrics.revenue.value, 676852 - 307892, 'Resonac Q2 sales reproduce official same-year H1 minus Q1');
assert.equal(v12Batch.find(record => record.id === 'resonac-holdings-q2-2026').metrics.operatingProfit.value, 73310 - 22144, 'Resonac Q2 operating profit reproduces official same-year H1 minus Q1');
assert.deepEqual(quarterlyByCompany.get('mobileye').slice(-2).map(record => record.periodLabel), ['Q1 2026', 'Q2 2026'], 'the v12 Mobileye quarters remain unchanged');
assert.deepEqual(quarterlyByCompany.get('stmicroelectronics').slice(-2).map(record => record.periodLabel), ['Q1 2026', 'Q2 2026'], 'the v12 ST quarters remain unchanged');
const v13Batch = await readJson(join(dataDirectory, 'financial-history-v05-batch16.json'));
const v13Sources = await readJson(join(dataDirectory, 'document-sources-v05-batch16.json'));
const v13Policies = await readJson(join(dataDirectory, 'document-source-policies-v05-batch16.json'));
assert.equal(v13Batch.length, 43, 'v13 records 43 verified standalone quarters from original statements');
assert.equal(new Set(v13Batch.map(record => record.companyId)).size, 11, 'v13 has 11 adopted target companies');
assert.equal(new Set(v13Batch.map(record => record.id)).size, v13Batch.length, 'v13 record IDs are unique');
assert.equal(new Set(v13Sources.map(source => source.id)).size, v13Sources.length, 'v13 source IDs are unique');
assert.deepEqual(new Set(v13Policies.map(policy => policy.sourceId)), new Set(v13Sources.map(source => source.id)), 'v13 source policies exactly cover the new official sources');
assert.ok(v13Batch.every(record => record.periodType === 'quarterly' && record.startDate && record.endDate && record.startDate <= record.endDate), 'v13 records are dated standalone quarters');
assert.ok(v13Batch.every(record => v13Sources.some(source => source.id === record.sourceId && source.companyId === record.companyId && /^https:\/\//.test(source.url))), 'v13 records resolve to matching issuer or regulator primary sources');
for (const record of v13Batch) {
  assert.equal(record.metrics.operatingMargin.value, Math.round(record.metrics.operatingProfit.value / record.metrics.revenue.value * 1000) / 10, record.id + ': margin derives from same-quarter reported revenue and operating profit');
  assert.equal(record.metrics.freeCashFlow.value, null, record.id + ': no inferred FCF');
  assert.equal(record.metrics.capex.value, null, record.id + ': no inferred capex');
  assert.ok(record.metrics.revenue.basis && record.metrics.operatingProfit.basis, record.id + ': exact source rows or difference formula are retained');
}
for (const companyId of new Set(v13Batch.map(record => record.companyId))) {
  const records = history.filter(record => record.companyId === companyId);
  assert.equal(new Set(records.map(record => record.currency + ':' + record.unit)).size, 1, companyId + ': production table unit is uniform across annual and quarterly history');
  assert.equal(new Set(records.map(record => record.accountingBasis)).size, 1, companyId + ': reporting basis is uniform');
  const quarterly = quarterlyByCompany.get(companyId);
  assert.equal(new Set(quarterly.map(record => record.endDate)).size, quarterly.length, companyId + ': no duplicate quarterly period end');
}
for (const companyId of ['smc', 'nikon', 'jcet', 'lasertec', 'smic']) {
  const six = quarterlyByCompany.get(companyId).slice(-6);
  assert.equal(six.length, 6, companyId + ': complete latest six actual quarters');
  for (let index = 1; index < six.length; index++) {
    const previousEnd = new Date(six[index - 1].endDate + 'T00:00:00Z').getTime();
    const currentEnd = new Date(six[index].endDate + 'T00:00:00Z').getTime();
    assert.ok(currentEnd > previousEnd && currentEnd - previousEnd <= 100 * 24 * 60 * 60 * 1000, companyId + ': no quarter gap in latest six periods');
    assert.ok(six[index].startDate > six[index - 1].endDate, companyId + ': periods do not overlap');
  }
}
const smicFY2025 = quarterlyByCompany.get('smic').filter(record => record.endDate.startsWith('2025-'));
assert.equal(smicFY2025.length, 4, 'SMIC FY2025 has four original standalone quarter columns');
assert.equal(Number(smicFY2025.reduce((sum, record) => sum + record.metrics.revenue.value, 0).toFixed(3)), 9326.799, 'SMIC reported 2025 quarterly revenue reconciles to the existing IFRS annual record');
assert.equal(Number(smicFY2025.reduce((sum, record) => sum + record.metrics.operatingProfit.value, 0).toFixed(3)), 1109.937, 'SMIC reported 2025 quarterly operating profit reconciles to the existing IFRS annual record');
const v13Audit = await readJson(join(root, 'docs', 'financial-latest-period-audit-v13.json'));
assert.equal(v13Audit.targetCount, 23, 'v13 audit covers precisely the 23 inherited official-route-only targets');
assert.equal(v13Audit.counts.inherited, 77, 'other company latest-period judgments and dates remain inherited');
assert.equal(v13Audit.addedRecordCount, 43, 'audit record count matches data batch');
const v14Batch = await readJson(join(dataDirectory, 'financial-history-v05-batch17.json'));
const v14Sources = await readJson(join(dataDirectory, 'document-sources-v05-batch17.json'));
const v14Policies = await readJson(join(dataDirectory, 'document-source-policies-v05-batch17.json'));
assert.equal(v14Batch.length, 40, 'v14 adds forty actual standalone quarters');
assert.equal(new Set(v14Batch.map(record => record.companyId)).size, 10, 'v14 adopts ten target companies');
assert.equal(new Set(v14Batch.map(record => record.id)).size, v14Batch.length, 'v14 record IDs are unique');
assert.equal(new Set(v14Sources.map(source => source.id)).size, v14Sources.length, 'v14 source IDs are unique');
assert.deepEqual(new Set(v14Policies.map(policy => policy.sourceId)), new Set(v14Sources.map(source => source.id)), 'v14 source policies exactly cover the new official sources');
assert.ok(v14Batch.every(record => record.periodType === 'quarterly' && record.startDate && record.endDate && record.startDate <= record.endDate), 'v14 records are dated actual standalone quarters');
const allSources = (await Promise.all(sourceManifest.shards.map(file => readJson(join(dataDirectory, file))))).flat();
assert.ok(v14Batch.every(record => allSources.some(source => source.id === record.sourceId && source.companyId === record.companyId && /^https:\/\//.test(source.url))), 'v14 records resolve to matching issuer or regulator primary sources, including reused earlier filings');
for (const record of v14Batch) {
  assert.equal(record.metrics.operatingMargin.value, Math.round(record.metrics.operatingProfit.value / record.metrics.revenue.value * 1000) / 10, record.id + ': margin derives from the same reported quarter');
  assert.equal(record.metrics.freeCashFlow.value, null, record.id + ': no inferred FCF');
  assert.equal(record.metrics.capex.value, null, record.id + ': no inferred capex');
  assert.ok(record.metrics.revenue.basis && record.metrics.operatingProfit.basis, record.id + ': original rows or difference formula are documented');
}
for (const companyId of new Set(v14Batch.map(record => record.companyId))) {
  const records = history.filter(record => record.companyId === companyId);
  assert.equal(new Set(records.map(record => record.currency + ':' + record.unit)).size, 1, companyId + ': display unit is uniform across annual and quarterly history');
  assert.equal(new Set(records.map(record => record.accountingBasis)).size, 1, companyId + ': reporting basis is uniform');
  const quarters = quarterlyByCompany.get(companyId);
  assert.equal(quarters.length, 6, companyId + ': six actual quarters are collected');
  assert.equal(new Set(quarters.map(record => record.endDate)).size, 6, companyId + ': six period ends are distinct');
  for (let index = 1; index < quarters.length; index++) {
    const prior = Date.parse(quarters[index - 1].endDate + 'T00:00:00Z');
    const current = Date.parse(quarters[index].endDate + 'T00:00:00Z');
    assert.ok(current > prior && current - prior <= 100 * 86400000, companyId + ': latest six quarters have no period gap');
    if (quarters[index].startDate) assert.ok(quarters[index].startDate > quarters[index - 1].endDate, companyId + ': explicit quarter periods do not overlap');
  }
}
const v14Audit = await readJson(join(root, 'docs', 'financial-latest-period-audit-v14.json'));
assert.equal(v14Audit.targetCount, 17, 'v14 audit covers the exact target set');
assert.deepEqual(v14Audit.counts, {'numeric-statement':10,'publication-timing':1,'specific-blocker':6,inherited:83}, 'v14 distinguishes direct review from inherited status');
assert.equal(v14Audit.addedRecordCount, 40, 'v14 audit added-record count matches batch');
const v15Batch = await readJson(join(dataDirectory, 'financial-history-v05-batch18.json'));
const v15Sources = await readJson(join(dataDirectory, 'document-sources-v05-batch18.json'));
const v15Policies = await readJson(join(dataDirectory, 'document-source-policies-v05-batch18.json'));
assert.equal(v15Batch.length, 24, 'v15 adds twenty-four verified standalone quarters');
assert.deepEqual(new Set(v15Batch.map(record => record.companyId)), new Set(['kioxia','hanmi-semiconductor','sumco','kinsus','unimicron']), 'v15 adopts only five of the thirteen scoped companies');
assert.equal(new Set(v15Batch.map(record => record.id)).size, v15Batch.length, 'v15 record IDs are unique');
assert.equal(new Set(v15Sources.map(source => source.id)).size, v15Sources.length, 'v15 source IDs are unique');
assert.deepEqual(new Set(v15Policies.map(policy => policy.sourceId)), new Set(v15Sources.map(source => source.id)), 'v15 source policies cover exactly the added sources');
for (const record of v15Batch) {
  assert.equal(record.periodType, 'quarterly', record.id + ': standalone quarter only');
  assert.equal(record.metrics.operatingMargin.value, Math.round(record.metrics.operatingProfit.value / record.metrics.revenue.value * 1000) / 10, record.id + ': same-period operating margin');
  assert.equal(record.metrics.freeCashFlow.value, null, record.id + ': no estimated FCF');
  assert.equal(record.metrics.capex.value, null, record.id + ': no estimated capex');
  assert.ok(record.metrics.revenue.basis && record.metrics.operatingProfit.basis, record.id + ': original row and calculation are retained');
  assert.ok(allSources.some(source => source.id === record.sourceId && source.companyId === record.companyId && /^https:\/\//.test(source.url)), record.id + ': official issuer or regulator source resolves');
}
for (const companyId of new Set(v15Batch.map(record => record.companyId))) {
  const companyHistory = history.filter(record => record.companyId === companyId);
  assert.equal(new Set(companyHistory.map(record => record.currency + ':' + record.unit)).size, 1, companyId + ': annual and quarterly currencies and units are uniform');
  assert.equal(new Set(companyHistory.map(record => record.accountingBasis)).size, 1, companyId + ': annual and quarterly accounting basis is uniform');
  const quarters = quarterlyByCompany.get(companyId);
  assert.ok(quarters.length >= 6, companyId + ': at least six actual quarters');
  const latest = quarters.slice(-6);
  for (let index = 1; index < latest.length; index++) {
    const previousEnd = Date.parse(latest[index - 1].endDate + 'T00:00:00Z');
    const currentEnd = Date.parse(latest[index].endDate + 'T00:00:00Z');
    assert.ok(currentEnd > previousEnd && currentEnd - previousEnd <= 100 * 86400000, companyId + ': latest six quarters are consecutive');
    if (latest[index].startDate) assert.ok(latest[index].startDate > latest[index - 1].endDate, companyId + ': explicit periods do not overlap');
  }
}
assert.deepEqual(quarterlyByCompany.get('unimicron').slice(-6).map(record => record.endDate), ['2025-06-30','2025-09-30','2025-12-31','2026-03-31','2026-06-30','2026-09-30'], 'Unimicron graph uses the latest six of seven quarters');
assert.equal(v15Batch.find(record => record.id === 'hanmi-semiconductor-q4-2025').metrics.revenue.value, (576684619527 - 493670454672) / 1e6, 'Hanmi Q4 revenue derives from annual minus same-series nine months');
assert.equal(v15Batch.find(record => record.id === 'kinsus-q4-2025').metrics.operatingProfit.value, (2669813 - 1749080) / 1000, 'Kinsus Q4 operating profit derives from annual minus same-series nine months');
assert.equal(v15Batch.find(record => record.id === 'unimicron-q4-2025').metrics.revenue.value, (131240882 - 96549996) / 1000, 'Unimicron Q4 revenue derives from annual minus nine months');
assert.equal(v15Batch.find(record => record.id === 'kioxia-fy2027-q2').metrics.operatingProfit.value, 3264727 - 1270017, 'Kioxia three-month operating profit cross-checks against H1 minus Q1');
assert.equal(new Set(history.map(record => record.id)).size, history.length, 'all direct JSON financial record IDs are unique');
const compareCompaniesWithoutFinancialHistory = evidenceCompareSupportedCompanyIds
  .filter(companyId => !history.some(record => record.companyId === companyId));
assert.deepEqual(compareCompaniesWithoutFinancialHistory, [], 'all supported Compare Evidence companies have at least one history record through the same loader batch set');
const v16Batch = await readJson(join(dataDirectory, 'financial-history-v05-batch19.json'));
const v16Sources = await readJson(join(dataDirectory, 'document-sources-v05-batch19.json'));
const v16Policies = await readJson(join(dataDirectory, 'document-source-policies-v05-batch19.json'));
const v16Blockers = await readJson(join(dataDirectory, 'financial-quarterly-blockers-v16.json'));
assert.equal(v16Batch.length, 7, 'v16 has seven issuer-statement-based quarters');
assert.deepEqual(new Set(v16Batch.map(record => record.companyId)), new Set(['aptiv', 'shinko-electric']));
assert.deepEqual(new Set(v16Sources.map(source => source.id)), new Set(v16Policies.map(policy => policy.sourceId)), 'each v16 primary source has one policy');
assert.ok(v16Batch.every(record => v16Sources.some(source => source.id === record.sourceId && source.companyId === record.companyId)), 'v16 records resolve to their own issuer source');
assert.deepEqual(quarterlyByCompany.get('shinko-electric').map(record => record.endDate), ['2023-12-31','2024-03-31','2024-06-30','2024-09-30','2024-12-31','2025-03-31'], 'Shinko has six consecutive pre-delisting quarters');
assert.deepEqual(v16Batch.filter(record => record.companyId === 'aptiv').map(record => record.endDate), ['2025-09-30'], 'the v16 Aptiv batch retains its single pre-spin quarter');
for (const [id, revenue, profit] of [
  ['shinko-electric-fy2023-q3-v16',156638-105109,17996-11470],
  ['shinko-electric-fy2023-q4-v16',209972-156638,24810-17996],
  ['shinko-electric-fy2024-q1-v16',53358,7254],
  ['shinko-electric-fy2024-q2-v16',108330-53358,12724-7254],
  ['shinko-electric-fy2024-q3-v16',159891-108330,19121-12724],
  ['shinko-electric-fy2024-q4-v16',215022-159891,25354-19121],
  ['aptiv-q3-2025-v16',5212,-175],
]) {
  const record = v16Batch.find(item => item.id === id);
  assert.equal(record.metrics.revenue.value,revenue,`${id}: issuer revenue arithmetic`);
  assert.equal(record.metrics.operatingProfit.value,profit,`${id}: issuer operating-profit arithmetic`);
  assert.equal(record.metrics.operatingMargin.value,Math.round(profit/revenue*1000)/10,`${id}: same-period margin`);
}
assert.deepEqual(Object.keys(v16Blockers.reasons).sort(), ['air-liquide','ajinomoto-fine-techno','aptiv','bosch','hexagon','omron','schneider-electric','shinko-electric'], 'only eight v16 targets receive specific audit metadata');
for (const companyId of Object.keys(v16Blockers.reasons)) {
  assert.ok(v16Blockers.reasons[companyId], `${companyId}: historical v16 blocker is retained`);
}
const v17Batch = await readJson(join(dataDirectory, 'financial-history-v05-batch20.json'));
const v17Sources = await readJson(join(dataDirectory, 'document-sources-v05-batch20.json'));
const v17Policies = await readJson(join(dataDirectory, 'document-source-policies-v05-batch20.json'));
assert.equal(v17Batch.length, 6, 'v17 adds six Aptiv quarters');
assert.ok(v17Batch.every(record => record.companyId === 'aptiv' && record.currency === 'USD' && record.unit === 'million' && record.accountingBasis === 'US GAAP'));
assert.deepEqual(new Set(v17Sources.map(source => source.id)), new Set(v17Policies.map(policy => policy.sourceId)), 'all new source policies resolve');
assert.ok(v17Batch.every(record => [...v17Sources, ...v16Sources].some(source => source.id === record.sourceId && source.companyId === 'aptiv')));
const aptivQuarters = quarterlyByCompany.get('aptiv');
assert.deepEqual(aptivQuarters.map(record => record.endDate), ['2024-09-30','2024-12-31','2025-03-31','2025-06-30','2025-09-30','2025-12-31','2026-03-31']);
assert.deepEqual(aptivQuarters.slice(-6).map(record => record.periodLabel), ['Q4 2024','Q1 2025','Q2 2025','Q3 2025','Q4 2025','Q1 2026']);
assert.deepEqual(aptivQuarters.map(record => [record.metrics.revenue.value, record.metrics.operatingProfit.value]), [[4854,503],[4907,479],[4825,448],[5208,486],[5212,-175],[5153,425],[5086,378]]);
assert.equal(4901+5051+4854+4907,19713,'FY2024 pre-spin quarterly revenue reconciles to retained annual');
assert.equal(419+441+503+479,1842,'FY2024 pre-spin quarterly operating income reconciles to retained annual');
assert.equal(4825+5208+5212+5153,20398,'FY2025 pre-spin quarterly revenue reconciles to retained annual');
assert.equal(448+486-175+425,1184,'FY2025 pre-spin quarterly operating income reconciles to retained annual');
assert.ok(aptivQuarters.every(record => record.metrics.operatingMargin.value === Math.round(record.metrics.operatingProfit.value/record.metrics.revenue.value*1000)/10));
assert.equal(coverage.find(row => row.companyId === 'aptiv').coverageStatus, 'complete-six-quarters');
assert.equal(coverage.filter(row => row.coverageStatus === 'complete-six-quarters').length,95);
assert.equal(coverage.find(row=>row.companyId==='nvidia').checkedAt,'2026-11-23','non-target check date does not move');
const v18Batch = await readJson(join(dataDirectory, 'financial-history-v05-batch21.json'));
const v18Sources = await readJson(join(dataDirectory, 'document-sources-v05-batch21.json'));
const v18Policies = await readJson(join(dataDirectory, 'document-source-policies-v05-batch21.json'));
const v18Blockers = await readJson(join(dataDirectory, 'financial-quarterly-blockers-v18.json'));
assert.equal(v18Batch.length, 8, 'v18 adds exactly eight original-table Hexagon quarters');
assert.ok(v18Batch.every(record => record.companyId === 'hexagon' && record.periodType === 'quarterly'));
assert.deepEqual(new Set(v18Sources.map(source => source.id)), new Set(v18Policies.map(policy => policy.sourceId)));
assert.equal(v18Sources.length, 3, 'Q4 source already exists and is not duplicated');
assert.equal(new Set(history.map(record => record.id)).size, history.length, 'all 714 record IDs remain unique');
assert.deepEqual(v18Batch.map(record => [record.periodLabel,record.metrics.revenue.value,record.metrics.operatingProfit.value]), [
  ['Q1 2024',1299.9,335.9],['Q2 2024',1353.4,360.5],['Q3 2024',1299.8,334.4],['Q4 2024',1448.0,401.4],
  ['Q1 2025',1322.8,267.2],['Q2 2025',1369.9,313.2],['Q3 2025',1303.1,-12.9],['Q4 2025',1428.8,356.9],
]);
assert.deepEqual(v18Batch.map(record => record.sourceId), [
  'hexagon-q1-2025-results-v18','hexagon-q2-2025-results-v18','hexagon-q3-2025-results-v18','hexagon-fy2025-year-end-report',
  'hexagon-q1-2025-results-v18','hexagon-q2-2025-results-v18','hexagon-q3-2025-results-v18','hexagon-fy2025-year-end-report',
]);
for (const record of v18Batch) {
  assert.equal(record.currency, 'EUR');
  assert.equal(record.unit, 'million');
  assert.equal(record.accountingBasis, /^Q[1-3] /.test(record.periodLabel)
    ? 'IFRS as adopted by the EU, consolidated'
    : 'IFRS (EU), IAS 34 year-end report');
  assert.equal(record.metrics.operatingMargin.value, Math.round(record.metrics.operatingProfit.value/record.metrics.revenue.value*1000)/10);
  assert.equal(record.metrics.freeCashFlow.value, null);
  assert.equal(record.metrics.capex.value, null);
  assert.ok(allSources.some(source => source.id === record.sourceId && source.companyId === 'hexagon' && /^https:\/\//.test(source.url)));
  assert.match(record.metrics.revenue.basis, /Condensed income statement.*Net sales/);
  assert.match(record.metrics.operatingProfit.basis, /Operating earnings.*unadjusted/);
}
const hexagonHistory = history.filter(record => record.companyId === 'hexagon');
assert.equal(hexagonHistory.length, 10, 'Hexagon table retains eight quarters and two annual records');
assert.equal(new Set(hexagonHistory.map(record => record.accountingBasis)).size, 2, 'interim and year-end provenance remain distinct in raw metadata');
assert.equal(hexagonHistory.filter(record => record.accountingBasis === 'IFRS as adopted by the EU, consolidated').length, 6);
assert.equal(hexagonHistory.filter(record => record.accountingBasis === 'IFRS (EU), IAS 34 year-end report').length, 4);
assert.equal(new Set(hexagonHistory.map(record => record.currency+':'+record.unit+':'+normalizeCompareFinancialAccountingBasis(record.accountingBasis))).size,1);
assert.equal(resolveCompareFinancialTablePresentation(hexagonHistory).accountingBasisLabel, 'EU採択の国際財務報告基準（IFRS・連結）');
const hexagonQuarters = hexagonHistory.filter(record => record.periodType === 'quarterly').sort((a,b)=>a.endDate.localeCompare(b.endDate));
assert.deepEqual(hexagonQuarters.slice(-6).map(record => record.periodLabel), ['Q3 2024','Q4 2024','Q1 2025','Q2 2025','Q3 2025','Q4 2025']);
assert.deepEqual(hexagonQuarters.map(record => record.endDate), ['2024-03-31','2024-06-30','2024-09-30','2024-12-31','2025-03-31','2025-06-30','2025-09-30','2025-12-31']);
for (let year=2024;year<=2025;year++) {
  const quarters=hexagonQuarters.filter(record=>record.endDate.startsWith(String(year)));
  const annual=hexagonHistory.find(record=>record.periodType==='annual'&&record.endDate.startsWith(String(year)));
  for (const metric of ['revenue','operatingProfit']) {
    const sum=Math.round(quarters.reduce((total,record)=>total+record.metrics[metric].value,0)*10)/10;
    assert.equal(sum,annual.metrics[metric].value,`${year} ${metric}: four quarters reconcile to retained annual`);
  }
}
assert.deepEqual(Object.keys(v18Blockers.reasons).sort(), ['air-liquide','ajinomoto-fine-techno','aptiv','bosch','omron','schneider-electric','shinko-electric']);
const v19Blockers = await readJson(join(dataDirectory, 'financial-quarterly-blockers-v19.json'));
for (const companyId of Object.keys(v19Blockers.reasons)) {
  const row=coverage.find(item=>item.companyId===companyId);
  assert.ok(v19Blockers.reasons[companyId], 'historical v19 reason remains preserved');
  if(row.coverageStatus!=='complete-six-quarters') assert.equal(row.blockerReason,(await readJson(join(dataDirectory, 'financial-quarterly-blockers-refresh-202611-v01.json'))).reasons[companyId]);
}
assert.equal(coverage.find(row=>row.companyId==='hexagon').coverageStatus,'complete-six-quarters');
assert.equal(coverage.filter(row=>row.coverageStatus==='complete-six-quarters').length,95);
assert.equal(coverage.filter(row=>row.coverageStatus==='needs-review').length,4);
const omronBatch = await readJson(join(dataDirectory, 'financial-history-v05-batch22.json'));
const omronSource = await readJson(join(dataDirectory, 'document-sources-v05-batch22.json'));
const omronPolicy = await readJson(join(dataDirectory, 'document-source-policies-v05-batch22.json'));
assert.equal(omronBatch.length,1);
assert.deepEqual([omronBatch[0].id, omronBatch[0].periodLabel, omronBatch[0].startDate, omronBatch[0].endDate],['omron-fy2025-q1-v19','FY2025 Q1','2025-04-01','2025-06-30']);
assert.deepEqual([omronBatch[0].metrics.revenue.value,omronBatch[0].metrics.operatingProfit.value,omronBatch[0].metrics.operatingMargin.value],[166526,5815,3.5]);
assert.equal(omronBatch[0].accountingBasis,'US GAAP');
assert.equal(omronBatch[0].currency,'JPY');
assert.equal(omronBatch[0].unit,'million');
assert.equal(omronBatch[0].sourceId,omronSource[0].id);
assert.equal(omronPolicy[0].sourceId,omronSource[0].id);
assert.equal(omronSource[0].url,'https://www2.jpx.co.jp/disc/66450/140120260804509051.pdf');
assert.ok(omronBatch[0].metrics.revenue.basis.includes('physical p.24 / printed p.22'));
assert.ok(omronBatch[0].metrics.operatingProfit.basis.includes('physical p.16 / printed p.14'));
assert.ok(omronBatch[0].metrics.freeCashFlow.value === null && omronBatch[0].metrics.capex.value === null);
const omronHistory=history.filter(record=>record.companyId==='omron');
assert.equal(omronHistory.length,3);
assert.equal(omronHistory.filter(record=>record.periodType==='annual').length,2);
assert.equal(omronHistory.filter(record=>record.periodType==='quarterly').length,1);
assert.deepEqual(omronHistory.filter(record=>record.periodType==='annual').map(record=>[record.metrics.revenue.value,record.metrics.operatingProfit.value]),[[715379,53446],[767351,59935]]);
assert.equal(new Set(omronHistory.map(record=>record.accountingBasis+':'+record.currency+':'+record.unit)).size,1);
assert.equal(coverage.find(row=>row.companyId==='omron').coverageStatus,'partial-quarterly');
assert.equal(coverage.find(row=>row.companyId==='omron').checkedAt,'2026-11-23');
assert.equal(coverage.find(row=>row.companyId==='nvidia').checkedAt,'2026-11-23');
assert.equal(history.length,715,'v19 full financial history has 715 records');
await import('./test-financial-results-refresh-202611-v01.mjs');
console.log(`Financial quarterly coverage OK: ${coverage.filter(row => row.coverageStatus === 'complete-six-quarters').length} complete companies; historical v01-v19 snapshots and current maintenance loader both checked`);

// Successor coverage is additive; the 100-company assertions above remain intact.
await import('./test-atlas-company-expansion-v01.mjs');
