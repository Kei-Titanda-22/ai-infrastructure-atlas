import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { loadFinancialModule, recordDigest } from './generate-financial-results-refresh-202611-v01.mjs';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const json = async path => JSON.parse(await read(path));
const batch = await json('src/data/financial-history-v05-batch25.json');
const sources = await json('src/data/document-sources-v05-batch25.json');
const policies = await json('src/data/document-source-policies-v05-batch25.json');
const loader = await loadFinancialModule();
const expected = [
  ['broadcom', 'Q4 FY2026', 35442, 19436], ['broadcom', 'FY2026', 106531, 54742],
  ['ciena', 'Q4 FY2026', 1797.581, 237.024], ['ciena', 'FY2026', 6466.491, 965.486],
  ['marvell', 'Q3 FY2027', 3155.2, 643.9],
  ['micron', 'Q1 FY2027', 63613, 52763], ['micron', 'FY2026', 133188, 99340],
  ['oracle', 'Q2 FY2027', 22089, 7430], ['jabil', 'Q1 FY2027', 12546, 598],
  ['synopsys', 'Q4 FY2026', 2612.353, 346.312], ['synopsys', 'FY2026', 9773.958, 1027.275],
  ['hp-inc', 'Q4 FY2026', 16004, 844], ['hp-inc', 'FY2026', 60527, 3107],
  ['credo', 'Q2 FY2027', 540.189, 144.082],
  ['analog-devices', 'Q4 FY2026', 4373.42, 1868.514], ['analog-devices', 'FY2026', 15179.047, 5858.189],
];
assert.deepEqual(batch.map(row => [row.companyId, row.periodLabel, row.metrics.revenue.value, row.metrics.operatingProfit.value]), expected);
const additions = new Set(batch.map(row => row.id));
assert.equal(recordDigest(loader.financialHistory.filter(row => !additions.has(row.id))), '8b204f360d150392c24f88fda726a49b69e4c638df43b6a35920c77b2a4ddf1a');
assert.deepEqual(loader.financialCoverage(), { companies: 191, periods: 1526, quarterly: 1203, annual: 323, verifiedMetrics: 4935 });
for (const row of batch) {
  assert.equal(loader.getFinancialHistory(row.companyId, row.periodType).filter(period => period.endDate === row.endDate).length, 1, row.id);
  const source = sources.find(source => source.id === row.sourceId);
  assert.equal(source.companyId, row.companyId);
  assert.ok(row.endDate < source.publishedAt && source.publishedAt <= row.verifiedAt);
  assert.equal(policies.find(policy => policy.sourceId === row.sourceId).automatedRetrieval, 'unknown');
  const dates = (Date.parse(row.endDate) - Date.parse(row.startDate)) / 86400000 + 1;
  assert.ok(row.periodType === 'quarterly' ? dates >= 84 && dates <= 100 : dates >= 350 && dates <= 375);
  assert.match(row.metrics.revenue.basis, /consolidated US GAAP/);
  assert.equal(row.metrics.operatingMargin.value, Math.round(1000 * row.metrics.operatingProfit.value / row.metrics.revenue.value) / 10);
  assert.equal(row.metrics.freeCashFlow.value, null);
  assert.equal(row.metrics.capex.value, null);
  if (!process.argv.includes('--dist')) continue;
  const detail = await read('dist/companies/' + row.companyId + '/index.html');
  const asset = await read('dist/evidence-fragments/company-compare-evidence-v01/' + row.companyId + '/index.html');
  assert.match(detail, /<nav class="pilot-section-nav shell"/);
  assert.ok(detail.includes('id="financials"'));
  const decoded = asset.replaceAll('&amp;', '&');
  assert.ok(decoded.includes(source.url), row.id + ': Compare source link');
  assert.ok(decoded.includes(loader.formatFinancialMetric(row, 'revenue').replace(/（.*$/, '')), row.id + ': Compare revenue');
}
const claims = await json('src/data/company-evidence-finance-refresh-20261222.json');
assert.equal(claims.claims.length, 1);
assert.equal(claims.claims[0].claimType, 'company-positioning');
assert.equal(claims.claims[0].verificationStatus, 'source-linked');
if (process.argv.includes('--dist')) {
  const detail = await read('dist/companies/micron/index.html');
  const source = sources.find(source => source.id === claims.evidence[0].sourceId);
  assert.ok(detail.includes(claims.claims[0].title) && detail.includes(source.url));
}
console.log('December maintenance verified: 16 source-backed periods, 10 companies, 1,510 retained records and the Micron plan.');
