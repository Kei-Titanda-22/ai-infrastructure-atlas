import assert from 'node:assert/strict';
import './test-company-compare-expansion-v01.mjs';
import './test-financial-refresh-20261222.mjs';
import { restoreLegacyCompareShell, restoreLegacyDiagnosticCompare } from './lib/company-compare-expansion-contract.mjs';
import { restoreFinanceRefresh } from './lib/discovery-presentation-contract.mjs';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import {
  allSelectedMissing,
  deriveRelationVerificationPresentation,
  evidenceComparePilotCompanyIds,
  evidenceCompareSupportedCompanyIds,
  evidenceCompareStableSections,
  financialPresentationForSelection,
  matchEvidencePilotSet,
  parseEvidenceCompareSearch,
  serializeEvidenceCompareSearch,
} from '../src/lib/company-compare-evidence-ui.ts';
import {
  evidenceCompareViewRequested,
  fetchEvidenceCompareFragment,
  mountEvidenceCompareFragment,
} from '../src/lib/company-compare-evidence-bootstrap.ts';
import {
  companyCompareAssetSchemaVersion,
  createCompanyCompareAssetLoader,
  resolveCompanyCompareAssetUrl,
  validateCompanyCompareAssetManifest,
} from '../src/lib/company-compare-evidence-assets.ts';
import {
  companyCompareProductPortfolioCompanyIds,
  getCompanyCompareProductPortfolioSummaries,
  resolveCompanyCompareProductPortfolioSummary,
  validateCompanyCompareProductPortfolioSummaries,
} from '../src/lib/company-compare-product-portfolios.ts';
import {
  firstBatchCompanies,
  firstBatchCompanyIds,
  firstBatchProductIdsByClaimId,
  firstBatchStage1ClaimDisplay,
  firstBatchStage1Companies,
  firstBatchStage1CompanyIds,
  firstBatchStage1DimensionIds,
  firstBatchStage1ProductIdsByClaimId,
  firstBatchStage2ClaimDisplay,
  firstBatchStage2Companies,
  firstBatchStage2CompanyIds,
  firstBatchStage3ClaimDisplay,
  firstBatchStage3Companies,
  firstBatchStage3CompanyIds,
  firstBatchStage4ClaimDisplay,
  firstBatchStage4Companies,
  firstBatchStage4CompanyIds,
  remainingBatch1ClaimDisplay,
  remainingBatch1Companies,
  remainingBatch1CompanyIds,
  remainingBatch1ProductIdsByClaimId,
  remainingBatch1Stage,
  remainingBatch2ClaimDisplay,
  remainingBatch2Companies,
  remainingBatch2CompanyIds,
  remainingBatch2ProductIdsByClaimId,
  remainingBatch2Stage,
  remainingBatch3ClaimDisplay,
  remainingBatch3Companies,
  remainingBatch3CompanyIds,
  remainingBatch3ProductIdsByClaimId,
  remainingBatch3Stage,
  remainingBatch4ClaimDisplay,
  remainingBatch4Companies,
  remainingBatch4CompanyIds,
  remainingBatch4ProductIdsByClaimId,
  remainingBatch4Stage,
} from '../src/lib/company-compare-first-batch.ts';
import { assessNormalizedFinancialCompatibility } from '../src/lib/financial-comparison-contract.ts';
import {
  companyDisplayNameParts,
  compileJapaneseFirstPresentationEntries,
} from '../src/lib/japanese-first-presentation.ts';
import { formatCompanyCompareEvidencePageLead } from '../src/scripts/company-compare-evidence-ui.ts';
import { gzipSync } from 'node:zlib';
import {
  compareClaimDisplayCopy,
  compareCompanyPresentationTokens,
  compareFinancialAccountingBasisLabels,
  compareFinancialAmountUnitLabels,
  compareGenericTermTranslations,
  compareLocationDisplayNames,
  comparePreservedProperNouns,
  compareProductDisplayDescriptions,
  compareProductIdsByClaimId,
  companyCompareDisplayName,
  companyCompareDisplayNameParts,
  companyPresentationTokenForOrder,
  dedupeCompareCanonicalItems,
  formatCompareFinancialPeriodLabel,
  localizeCompareLocation,
  normalizeCompareFinancialAccountingBasis,
  resolveCompareFinancialTablePresentation,
  resolveCompareProductDisplayDescription,
  selectCompareSummaryClaimIds,
  selectCompareSummaryRelationIds,
} from '../src/lib/company-compare-display.ts';

const readJson = async relative => JSON.parse(await readFile(new URL(relative, import.meta.url), 'utf8'));
const japaneseFirstOverlayDataFileNames = (await readdir(new URL('../src/data/', import.meta.url)))
  .filter(fileName => /^japanese-first-copy-batch\d+-v\d+\.json$/.test(fileName))
  .sort();
const japaneseFirstOverlayEntries = compileJapaneseFirstPresentationEntries(
  (await Promise.all(japaneseFirstOverlayDataFileNames.map(fileName => readJson(`../src/data/${fileName}`))))
    .flatMap(batch => batch.entries),
);
const projection = await readJson('../src/data/company-compare-evidence-pilot-v01.json');
const productRegistry = await readJson('../src/data/product-registry-v01.json');
const relations = await readJson('../src/data/relationships.json');
const relationBindings = await readJson('../src/data/relation-evidence-bindings-v01.json');
const evidenceManifest = await readJson('../src/data/company-evidence-manifest.json');
const sourceManifest = await readJson('../src/data/source-registry-manifest.json');
const fixture = await readJson('./fixtures/company-compare-evidence-ui-snapshot-v01.json');
const displayFixture = await readJson('./fixtures/company-compare-japanese-display-v01.json');
const japaneseFirstCopyFixture = await readJson('./fixtures/japanese-first-copy-v01.json');
const artifactSizeBaselineFixture = await readJson('./fixtures/company-compare-artifact-size-baseline-v01.json');
const onDemandSizeFixture = await readJson('./fixtures/company-compare-on-demand-size-v01.json');
const purposePresetDefinitions = await readJson('../src/data/company-compare-evidence-presets-v01.json');
const purposePresetFixture = displayFixture.companyComparePurposePresets;
const purposePresets = purposePresetDefinitions;
assert.deepEqual(purposePresets, purposePresetFixture.presets, 'purpose preset data is exact against the independent Japanese display fixture');
assert.equal(purposePresets.length, purposePresetFixture.count, 'six purpose presets are registered');
const purposePresetCompanyIds = purposePresets.flatMap(preset => preset.companyIds);
assert.equal(purposePresetCompanyIds.length, purposePresetFixture.slotCount, 'purpose preset slot count is fixed at 24');
assert.equal(new Set(purposePresetCompanyIds).size, purposePresetFixture.uniqueCompanyCount, 'purpose preset Company IDs contain the intended 23 unique Companies');
const supportedPurposeCompanyIds = new Set(onDemandSizeFixture.companyIds);
for (const preset of purposePresets) {
  assert.equal(preset.companyIds.length, 4, `${preset.id}: preset has exactly four Companies`);
  assert.equal(new Set(preset.companyIds).size, 4, `${preset.id}: preset has no duplicate Company ID`);
  for (const companyId of preset.companyIds) assert.ok(supportedPurposeCompanyIds.has(companyId), `${preset.id}:${companyId}: registry and Evidence Compare support the Company`);
  const exactMatch = purposePresets.find(candidate => candidate.companyIds.length === preset.companyIds.length && candidate.companyIds.every((id, index) => id === preset.companyIds[index]));
  assert.equal(exactMatch?.id, preset.id, `${preset.id}: exact ordered IDs match the active purpose preset`);
  const purposeSearch = serializeEvidenceCompareSearch('', { selectedIds: [...preset.companyIds], detail: 'summary', section: null });
  const purposeParams = new URLSearchParams(purposeSearch);
  assert.equal(purposeParams.get('ids'), preset.companyIds.join(','), `${preset.id}: URL preserves ordered IDs`);
  assert.equal(purposeParams.get('detail'), 'summary', `${preset.id}: preset projects summary detail`);
  assert.equal(purposePresets.find(candidate => candidate.companyIds.length === preset.companyIds.slice(1).length && candidate.companyIds.every((id, index) => id === preset.companyIds.slice(1)[index])) ?? null, null, `${preset.id}: manual removal returns to custom selection`);
}
for (const [companyId, expectedIdentity] of Object.entries(purposePresetFixture.resolvedIdentityByCompanyId)) {
  const company = await readJson(`../src/data/companies/${companyId}.json`);
  assert.equal(companyDisplayNameParts(company).visualName, expectedIdentity, `${companyId}: purpose preset identity uses the Japanese-first helper`);
}
assert.equal(purposePresetFixture.resolvedIdentityByCompanyId['applied-materials'], 'Applied Materials（アプライド・マテリアルズ）', 'Applied Materials formal bilingual identity remains exact');

const selectActiveArtifactFreeze = fixtureValue => {
  assert.ok(fixtureValue && typeof fixtureValue === 'object' && !Array.isArray(fixtureValue), 'Japanese-first fixture is an object');
  const activeVersion = fixtureValue.activeArtifactFreezeVersion;
  assert.equal(typeof activeVersion, 'string', 'Japanese-first active artifact freeze version is a string');
  assert.ok(activeVersion.trim(), 'Japanese-first active artifact freeze version is not empty');
  const freezes = fixtureValue.artifactFreezes;
  assert.ok(Array.isArray(freezes), 'Japanese-first artifact freezes are a versioned array');
  const versions = freezes.map((freeze, index) => {
    assert.ok(freeze && typeof freeze === 'object' && !Array.isArray(freeze), `Japanese-first artifact freeze ${index} is an object`);
    assert.equal(typeof freeze.version, 'string', `Japanese-first artifact freeze ${index} version is a string`);
    assert.ok(freeze.version.trim(), `Japanese-first artifact freeze ${index} version is not empty`);
    return freeze.version;
  });
  assert.equal(new Set(versions).size, versions.length, 'Japanese-first artifact freeze versions are unique');
  const matches = freezes.filter(freeze => freeze.version === activeVersion);
  assert.equal(matches.length, 1, 'Japanese-first active artifact freeze version resolves exactly once');
  return { activeVersion, activeFreeze: matches[0], freezes };
};

assert.equal(
  formatCompanyCompareEvidencePageLead(onDemandSizeFixture.companyIds.length),
  '対応100社から2～4社を選び、各社の役割、製品・技術、企業間関係、財務の比較条件を根拠付きで確認します。',
  'Evidence page lead derives the supported Company count from the current manifest contract',
);
assert.match(formatCompanyCompareEvidencePageLead(19), /^対応19社から2～4社を選び/, 'Evidence page lead follows a changed manifest count');
assert.throws(() => formatCompanyCompareEvidencePageLead(0), /positive integer/, 'empty manifest counts remain invalid');

const resolveArtifactSizeBaseline = baseline => {
  assert.ok(baseline && typeof baseline === 'object' && !Array.isArray(baseline), 'artifact size baseline must be an object');
  assert.ok(Number.isSafeInteger(baseline.acceptedRawBytes) && baseline.acceptedRawBytes > 0, 'acceptedRawBytes must be a positive integer');
  assert.match(baseline.acceptedAtMainSha, /^[0-9a-f]{40}$/, 'acceptedAtMainSha must be a full lowercase commit SHA');
  assert.ok(typeof baseline.acceptedReason === 'string' && baseline.acceptedReason.trim().length > 0, 'acceptedReason must be non-empty');
  assert.equal(baseline.growthLimitRatio, 1.05, 'growthLimitRatio must remain the accepted +5% contract');
  return {
    ...baseline,
    maximumRawBytes: Math.floor(baseline.acceptedRawBytes * baseline.growthLimitRatio),
  };
};

const assertArtifactSizeWithinLimit = (rawBytes, baseline) => {
  const resolved = resolveArtifactSizeBaseline(baseline);
  assert.ok(Number.isSafeInteger(rawBytes) && rawBytes >= 0, 'artifact raw byte count must be a non-negative integer');
  assert.ok(
    rawBytes <= resolved.maximumRawBytes,
    `Evidence fragment ${rawBytes} B must stay within +5% of accepted ${resolved.acceptedRawBytes} B (${resolved.maximumRawBytes} B maximum)`,
  );
  return resolved;
};

const artifactSizeBaseline = resolveArtifactSizeBaseline(artifactSizeBaselineFixture);
const resolveOnDemandSizeContract = contract => {
  assert.ok(contract && typeof contract === 'object' && !Array.isArray(contract), 'on-demand size contract must be an object');
  assert.equal(contract.schemaVersion, '0.1', 'on-demand size contract schema is fixed');
  assert.match(contract.baselineMain, /^[0-9a-f]{40}$/, 'on-demand baselineMain must be a full SHA');
  for (const field of [
    'legacyMonolithRawBytes',
    'maximumColdLoadRawBytes',
    'maximumSetRawBytes',
    'maximumShellRawBytes',
    'maximumCompanyAssetRawBytes',
    'maximumCompanyAssetGzipBytes',
  ]) assert.ok(Number.isSafeInteger(contract[field]) && contract[field] > 0, `${field} must be a positive integer`);
  assert.equal(contract.legacyGrowthLimitRatio, 1.05, 'legacy growth ratio remains 1.05');
  assert.deepEqual(contract.companyIds, evidenceCompareSupportedCompanyIds, 'size contract covers exactly the supported one hundred');
  assert.equal(contract.companyIds.length, 100, 'size contract retains every supported Company');
  assert.equal(
    Math.floor(contract.legacyMonolithRawBytes * contract.legacyGrowthLimitRatio),
    contract.maximumColdLoadRawBytes,
    'cold-load maximum is derived from the accepted legacy monolith',
  );
  return contract;
};
const assertWithinBoundary = (bytes, maximum, label) => {
  assert.ok(Number.isSafeInteger(bytes) && bytes >= 0, `${label} bytes must be a non-negative integer`);
  assert.ok(bytes <= maximum, `${label} ${bytes} B exceeds ${maximum} B`);
};
const onDemandSize = resolveOnDemandSizeContract(onDemandSizeFixture);
for (const [field, maximum] of [
  ['shell', onDemandSize.maximumShellRawBytes],
  ['company asset raw', onDemandSize.maximumCompanyAssetRawBytes],
  ['company asset gzip', onDemandSize.maximumCompanyAssetGzipBytes],
  ['cold load', onDemandSize.maximumColdLoadRawBytes],
]) {
  assert.doesNotThrow(() => assertWithinBoundary(maximum, maximum, field), `${field}: exact boundary passes`);
  assert.throws(() => assertWithinBoundary(maximum + 1, maximum, field), /exceeds/, `${field}: boundary plus one fails`);
}
for (const invalid of [null, {}, { ...onDemandSizeFixture, maximumColdLoadRawBytes: 0 }, { ...onDemandSizeFixture, maximumShellRawBytes: -1 }, { ...onDemandSizeFixture, legacyGrowthLimitRatio: 1.06 }, { ...onDemandSizeFixture, companyIds: [...onDemandSizeFixture.companyIds, 'unknown'] }]) {
  assert.throws(() => resolveOnDemandSizeContract(invalid), 'invalid on-demand size contract fails closed');
}
assert.equal(artifactSizeBaseline.acceptedRawBytes, 314_771, 'PR #158 Linux CI artifact is the accepted raw-byte baseline');
assert.equal(artifactSizeBaseline.acceptedAtMainSha, '08cdd9dde22a0ec8d2908a58750cb718ec455810', 'accepted baseline is pinned to the PR #158 merge SHA');
assert.equal(artifactSizeBaseline.acceptedReason, 'Company Compare Pilot UI v0.1 Freeze', 'accepted baseline records the Freeze decision');
assert.equal(artifactSizeBaseline.maximumRawBytes, 330_509, 'accepted baseline keeps the existing floor-based +5% limit');
assert.notEqual(artifactSizeBaseline.acceptedRawBytes, 299_685, 'pre-Freeze baseline is not active');
assert.doesNotThrow(() => assertArtifactSizeWithinLimit(artifactSizeBaseline.maximumRawBytes, artifactSizeBaselineFixture), 'artifact at the maximum passes');
assert.throws(() => assertArtifactSizeWithinLimit(artifactSizeBaseline.maximumRawBytes + 1, artifactSizeBaselineFixture), /330509 B maximum/, 'artifact one byte above the maximum fails');
assert.throws(() => resolveArtifactSizeBaseline({ ...artifactSizeBaselineFixture, acceptedRawBytes: undefined }), /acceptedRawBytes/, 'missing baseline bytes fail');
assert.throws(() => resolveArtifactSizeBaseline({ ...artifactSizeBaselineFixture, acceptedAtMainSha: undefined }), /acceptedAtMainSha/, 'missing baseline SHA fails');
for (const acceptedRawBytes of [-1, 0]) {
  assert.throws(() => resolveArtifactSizeBaseline({ ...artifactSizeBaselineFixture, acceptedRawBytes }), /acceptedRawBytes/, `baseline ${acceptedRawBytes} is rejected`);
}
for (const growthLimitRatio of [-1, 0, 1, 1.01, 1.06, Number.NaN, '1.05']) {
  assert.throws(() => resolveArtifactSizeBaseline({ ...artifactSizeBaselineFixture, growthLimitRatio }), /growthLimitRatio/, `ratio ${String(growthLimitRatio)} is rejected`);
}
const compareCashFlowOverrides = await readJson('../src/data/financial-history-v04-cashflow-overrides.json');
const compareCashFlowOverrideById = new Map(compareCashFlowOverrides.map(record => [record.id, record]));
const compareFinancialHistory = [
  ...await readJson('../src/data/financial-history.json'),
  ...await readJson('../src/data/financial-history-v04-batch2.json'),
  ...await readJson('../src/data/financial-history-v04-batch3.json'),
  ...await readJson('../src/data/financial-history-v04-batch4.json'),
  ...await readJson('../src/data/financial-history-v04-batch5.json'),
  ...await readJson('../src/data/financial-history-v04-batch6.json'),
  ...await readJson('../src/data/financial-history-v04-batch7.json'),
  ...await readJson('../src/data/financial-history-v04-batch9.json'),
  ...await readJson('../src/data/financial-history-v04-batch10.json'),
  ...await readJson('../src/data/financial-history-v04-batch11.json'),
  ...await readJson('../src/data/financial-history-v04-batch12.json'),
  ...await readJson('../src/data/financial-history-v04-batch13.json'),
  ...await readJson('../src/data/financial-history-v04-batch14.json'),
  ...await readJson('../src/data/financial-history-v04-batch17.json'),
  ...await readJson('../src/data/financial-history-v04-batch19.json'),
  ...await readJson('../src/data/financial-history-v04-batch20.json'),
  ...await readJson('../src/data/financial-history-v04-batch21.json'),
  ...await readJson('../src/data/financial-history-v04-batch22.json'),
  ...await readJson('../src/data/financial-history-v04-batch24.json'),
  ...await readJson('../src/data/financial-history-v04-batch25.json'),
  ...await readJson('../src/data/financial-history-v04-batch26.json'),
  ...await readJson('../src/data/financial-history-v04-batch27.json'),
  ...await readJson('../src/data/financial-history-v04-batch28.json'),
  ...await readJson('../src/data/financial-history-v04-batch30.json'),
  ...await readJson('../src/data/financial-history-v04-batch31.json'),
  ...await readJson('../src/data/financial-history-v04-batch32.json'),
  ...await readJson('../src/data/financial-history-v04-batch33.json'),
  ...await readJson('../src/data/financial-history-v04-batch34.json'),
  ...await readJson('../src/data/financial-history-v04-batch35.json'),
  ...await readJson('../src/data/financial-history-v04-batch36.json'),
  ...await readJson('../src/data/financial-history-v04-batch37.json'),
  ...await readJson('../src/data/financial-history-v05-batch01.json'),
  ...await readJson('../src/data/financial-history-v05-batch02.json'),
  ...await readJson('../src/data/financial-history-v05-batch03.json'),
].map(record => {
  const override = compareCashFlowOverrideById.get(record.id);
  return override ? { ...record, ...override, metrics: { ...record.metrics, ...override.metrics } } : record;
});
const compareFinancialMetricDefinitions = await readJson('../src/data/financial-metric-definitions-v04.json');
const stageOperatingMarginProjection = assessNormalizedFinancialCompatibility(
  displayFixture.stage1FinancialRow.metricId,
  [...firstBatchStage1CompanyIds],
  compareFinancialHistory,
  compareFinancialMetricDefinitions,
);
const stageRevenueGrowthProjection = assessNormalizedFinancialCompatibility(
  displayFixture.stage1FinancialRow.blockedMetricId,
  [...firstBatchStage1CompanyIds],
  compareFinancialHistory,
  compareFinancialMetricDefinitions,
);
assert.equal(stageOperatingMarginProjection.compatibility.code, displayFixture.stage1FinancialRow.compatibility, 'Stage 1 operating margin keeps the common condition-caution contract');
assert.equal(stageRevenueGrowthProjection.compatibility.code, 'blocked', 'Stage 1 unavailable revenue growth remains outside the primary row');
for (const reference of stageOperatingMarginProjection.companyMetricRefs) {
  const expected = displayFixture.stage1FinancialRow.companies[reference.companyId];
  const record = compareFinancialHistory.find(item => item.id === reference.financialRecordId);
  assert.ok(expected && record, `${reference.companyId}: canonical primary Financial reference resolves`);
  const metric = record.metrics[displayFixture.stage1FinancialRow.metricId];
  const displayValue = `${Number(metric.value).toLocaleString('ja-JP', { maximumFractionDigits: 1 })}%`;
  assert.deepEqual(
    {
      displayValue,
      periodLabel: record.periodLabel,
      accountingBasis: record.accountingBasis,
      sourceId: record.sourceId,
    },
    expected,
    `${reference.companyId}: primary Financial value, period, basis, and Source derive from canonical history`,
  );
}
const stage2OperatingMarginProjection = assessNormalizedFinancialCompatibility(
  displayFixture.stage2FinancialRow.metricId,
  [...firstBatchStage2CompanyIds],
  compareFinancialHistory,
  compareFinancialMetricDefinitions,
);
const stage2RevenueGrowthProjection = assessNormalizedFinancialCompatibility(
  displayFixture.stage2FinancialRow.blockedMetricId,
  [...firstBatchStage2CompanyIds],
  compareFinancialHistory,
  compareFinancialMetricDefinitions,
);
assert.equal(stage2OperatingMarginProjection.compatibility.code, displayFixture.stage2FinancialRow.compatibility, 'Stage 2 operating margin keeps the common mixed-period comparison-blocked contract');
assert.equal(stage2RevenueGrowthProjection.compatibility.code, 'blocked', 'Stage 2 unavailable revenue growth remains outside the primary row');
for (const reference of stage2OperatingMarginProjection.companyMetricRefs) {
  const expected = displayFixture.stage2FinancialRow.companies[reference.companyId];
  const record = compareFinancialHistory.find(item => item.id === reference.financialRecordId);
  assert.ok(expected && record, `${reference.companyId}: Stage 2 canonical primary Financial reference resolves`);
  const metric = record.metrics[displayFixture.stage2FinancialRow.metricId];
  assert.deepEqual({
    displayValue: `${Number(metric.value).toLocaleString('ja-JP', { maximumFractionDigits: 1 })}%`,
    periodLabel: record.periodLabel,
    accountingBasis: record.accountingBasis,
    sourceId: record.sourceId,
  }, expected, `${reference.companyId}: Stage 2 Financial display derives from canonical history`);
}
const stage3OperatingMarginProjection = assessNormalizedFinancialCompatibility(
  displayFixture.stage3FinancialRow.metricId,
  [...firstBatchStage3CompanyIds],
  compareFinancialHistory,
  compareFinancialMetricDefinitions,
);
const stage3RevenueGrowthProjection = assessNormalizedFinancialCompatibility(
  displayFixture.stage3FinancialRow.blockedMetricId,
  [...firstBatchStage3CompanyIds],
  compareFinancialHistory,
  compareFinancialMetricDefinitions,
);
assert.equal(stage3OperatingMarginProjection.compatibility.code, displayFixture.stage3FinancialRow.compatibility, 'Stage 3 operating margin keeps the common mixed-basis and mixed-period comparison-blocked contract');
assert.equal(stage3RevenueGrowthProjection.compatibility.code, 'blocked', 'Stage 3 unavailable revenue growth remains outside the primary row');
for (const reference of stage3OperatingMarginProjection.companyMetricRefs) {
  const expected = displayFixture.stage3FinancialRow.companies[reference.companyId];
  const record = compareFinancialHistory.find(item => item.id === reference.financialRecordId);
  assert.ok(expected && record, `${reference.companyId}: Stage 3 canonical primary Financial reference resolves`);
  const metric = record.metrics[displayFixture.stage3FinancialRow.metricId];
  assert.deepEqual({
    displayValue: `${Number(metric.value).toLocaleString('ja-JP', { maximumFractionDigits: 1 })}%`,
    periodLabel: record.periodLabel,
    accountingBasis: record.accountingBasis,
    sourceId: record.sourceId,
  }, expected, `${reference.companyId}: Stage 3 Financial display derives from canonical history`);
}
const stage4OperatingMarginProjection = assessNormalizedFinancialCompatibility(
  displayFixture.stage4FinancialRow.metricId,
  [...firstBatchStage4CompanyIds],
  compareFinancialHistory,
  compareFinancialMetricDefinitions,
);
const stage4RevenueGrowthProjection = assessNormalizedFinancialCompatibility(
  displayFixture.stage4FinancialRow.blockedMetricId,
  [...firstBatchStage4CompanyIds],
  compareFinancialHistory,
  compareFinancialMetricDefinitions,
);
assert.equal(stage4OperatingMarginProjection.compatibility.code, displayFixture.stage4FinancialRow.compatibility, 'Stage 4 operating margin keeps the common mixed-basis and mixed-period comparison-blocked contract');
assert.equal(stage4RevenueGrowthProjection.compatibility.code, 'blocked', 'Stage 4 unavailable revenue growth remains outside the primary row');
for (const reference of stage4OperatingMarginProjection.companyMetricRefs) {
  const expected = displayFixture.stage4FinancialRow.companies[reference.companyId];
  const record = compareFinancialHistory.find(item => item.id === reference.financialRecordId);
  assert.ok(expected && record, `${reference.companyId}: Stage 4 canonical primary Financial reference resolves`);
  const metric = record.metrics[displayFixture.stage4FinancialRow.metricId];
  assert.deepEqual({
    displayValue: `${Number(metric.value).toLocaleString('ja-JP', { maximumFractionDigits: 1 })}%`,
    periodLabel: record.periodLabel,
    accountingBasis: record.accountingBasis,
    sourceId: record.sourceId,
  }, expected, `${reference.companyId}: Stage 4 Financial display derives from canonical history`);
}
const remainingBatch4OperatingMarginProjection = assessNormalizedFinancialCompatibility(
  displayFixture.remainingBatch4FinancialRow.metricId,
  [...remainingBatch4CompanyIds],
  compareFinancialHistory,
  compareFinancialMetricDefinitions,
);
const remainingBatch4RevenueGrowthProjection = assessNormalizedFinancialCompatibility(
  displayFixture.remainingBatch4FinancialRow.blockedMetricId,
  [...remainingBatch4CompanyIds],
  compareFinancialHistory,
  compareFinancialMetricDefinitions,
);
assert.equal(remainingBatch4OperatingMarginProjection.compatibility.code, displayFixture.remainingBatch4FinancialRow.compatibility, 'Remaining rollout Batch 4 operating margin keeps the common mixed-basis and mixed-period comparison-blocked contract');
assert.equal(remainingBatch4RevenueGrowthProjection.compatibility.code, 'blocked', 'Remaining rollout Batch 4 unavailable revenue growth remains outside the primary row');
for (const reference of remainingBatch4OperatingMarginProjection.companyMetricRefs) {
  const expected = displayFixture.remainingBatch4FinancialRow.companies[reference.companyId];
  const record = compareFinancialHistory.find(item => item.id === reference.financialRecordId);
  assert.ok(expected && record, `${reference.companyId}: Remaining rollout Batch 4 canonical primary Financial reference resolves`);
  const metric = record.metrics[displayFixture.remainingBatch4FinancialRow.metricId];
  assert.deepEqual({
    displayValue: `${Number(metric.value).toLocaleString('ja-JP', { maximumFractionDigits: 1 })}%`,
    periodLabel: record.periodLabel,
    accountingBasis: record.accountingBasis,
    sourceId: record.sourceId,
  }, expected, `${reference.companyId}: Remaining rollout Batch 4 Financial display derives from canonical history`);
}
const comparePage = await readFile(new URL('../src/pages/compare.astro', import.meta.url), 'utf8');
const fragmentPage = await readFile(new URL('../src/pages/evidence-fragments/company-compare-evidence-v01.astro', import.meta.url), 'utf8');
const component = await readFile(new URL('../src/components/CompanyCompareEvidence.astro', import.meta.url), 'utf8');
const companyAssetComponent = await readFile(new URL('../src/components/CompanyCompareEvidenceCompanyAsset.astro', import.meta.url), 'utf8');
const companyAssetPage = await readFile(new URL('../src/pages/evidence-fragments/company-compare-evidence-v01/[companyId].astro', import.meta.url), 'utf8');
const companyAssetLoaderSource = await readFile(new URL('../src/lib/company-compare-evidence-assets.ts', import.meta.url), 'utf8');
const presentationSource = `${component}\n${companyAssetComponent}`;
const claimComponent = await readFile(new URL('../src/components/CompanyCompareEvidenceClaim.astro', import.meta.url), 'utf8');
const companyClaimComponent = await readFile(new URL('../src/components/CompanyEvidenceClaim.astro', import.meta.url), 'utf8');
const controller = await readFile(new URL('../src/scripts/company-compare-evidence-ui.ts', import.meta.url), 'utf8');
const compareSearchController = await readFile(new URL('../src/scripts/search-combobox-controller.ts', import.meta.url), 'utf8');
const styles = await readFile(new URL('../src/styles/company-compare-evidence-v01.css', import.meta.url), 'utf8');
const compareStyles = await readFile(new URL('../src/styles/compare-v03.css', import.meta.url), 'utf8');
const readModelSource = await readFile(new URL('../src/lib/company-compare-evidence-read-model.ts', import.meta.url), 'utf8');
assert.match(comparePage, /company-compare-evidence-presets-v01\.json/, 'purpose presets have one JSON definition source');
assert.match(comparePage, /validatePurposePresets/, 'Compare validates purpose preset JSON while reading it');
assert.match(comparePage, /requires two to four Company IDs/, 'Compare rejects invalid purpose preset sizes');
assert.match(comparePage, /has duplicate Company IDs/, 'Compare rejects duplicate Company IDs inside a purpose preset');
assert.match(comparePage, /data-purpose-preset-id/, 'purpose preset controls have stable IDs');
assert.match(comparePage, /data-evidence-set-ids/, 'purpose preset controls use the existing Evidence selection path');
assert.match(comparePage, /aria-pressed/, 'active purpose presets expose an accessible pressed state');
assert.match(comparePage, /compare-purpose-preset-grid/, 'purpose preset layout is scoped to Compare');
assert.doesNotMatch(comparePage, /比較セットA|比較セットB/, 'retired experimental Set A and Set B labels are absent from Compare');
assert.doesNotMatch(comparePage, /data-evidence-set-ids="nvidia,broadcom"/, 'retired two-Company Set A wiring is absent from Compare');
assert.doesNotMatch(comparePage, /data-evidence-set-ids="applied-materials,lam-research,tokyo-electron"/, 'retired three-Company Set B wiring is absent from Compare');
const parsedClaimTypeLabels = Object.fromEntries(
  [...claimComponent.matchAll(/^\s*(?:'([^']+)'|([a-z]+)):\s*'([^']+)',$/gm)]
    .map(match => [match[1] ?? match[2], match[3]])
    .filter(([key]) => key in displayFixture.claimTypeDisplayLabels),
);
assert.deepEqual(parsedClaimTypeLabels, displayFixture.claimTypeDisplayLabels, 'Claim type display labels are fixture-locked');
const pilotCompanyRecords = Object.fromEntries(await Promise.all(
  ['nvidia', 'broadcom', 'applied-materials', 'lam-research', 'tokyo-electron'].map(async companyId => [
    companyId,
    await readJson(`../src/data/companies/${companyId}.json`),
  ]),
));

const evidenceShards = await Promise.all(evidenceManifest.shards.map(file => readJson(`../src/data/${file}`)));
const sourceShards = await Promise.all(sourceManifest.shards.map(file => readJson(`../src/data/${file}`)));
const claims = evidenceShards.flatMap(shard => shard.claims);
const claimBindings = evidenceShards.flatMap(shard => shard.evidence);
const sources = sourceShards.flat();
const claimById = new Map(claims.map(claim => [claim.id, claim]));
const claimBindingById = new Map(claimBindings.map(binding => [binding.id, binding]));
const relationById = new Map(relations.map(relation => [relation.relationId, relation]));
const relationBindingById = new Map(relationBindings.map(binding => [binding.id, binding]));
const relationBindingsByRelation = new Map();
for (const binding of relationBindings) {
  const group = relationBindingsByRelation.get(binding.relationId) ?? [];
  group.push(binding);
  relationBindingsByRelation.set(binding.relationId, group);
}
const sourceIds = new Set(sources.map(source => source.id));
const sourceById = new Map(sources.map(source => [source.id, source]));
const companyIds = new Set(evidenceCompareSupportedCompanyIds);

const expectedProductPortfolioSummaries = {
  nvidia: {
    title: '演算とネットワークを横断',
    body: 'Blackwell GPU、Grace CPU、BlueField DPU、Spectrum-Xネットワークを展開する。',
    groundingId: 'nvidia-products',
    summaryVisible: false,
    expandedVisible: true,
  },
  broadcom: {
    title: '接続・演算を担う半導体群',
    body: '接続用半導体、カスタムアクセラレータASIC、Ethernetスイッチ用半導体を展開する。',
    groundingId: 'broadcom-products',
    summaryVisible: false,
    expandedVisible: true,
  },
  'applied-materials': {
    title: '材料工程を広くカバー',
    body: '材料の堆積、除去、改質、分析、デバイス接続に関わる装置・技術を展開する。',
    groundingId: 'applied-products',
    summaryVisible: false,
    expandedVisible: true,
  },
  'lam-research': {
    title: '成膜・エッチング・洗浄を横断',
    body: '成膜、エッチング、ウェーハ洗浄を中心に、複数の前工程装置を展開する。',
    groundingId: 'lam-research-products',
    summaryVisible: false,
    expandedVisible: true,
  },
  'tokyo-electron': {
    title: '前工程の主要工程を幅広くカバー',
    body: '塗布・現像、エッチング、成膜、洗浄の各工程に対応する装置を展開する。',
    groundingId: 'tokyo-electron-products',
    summaryVisible: false,
    expandedVisible: true,
  },
  ...Object.fromEntries(firstBatchCompanies.map(record => [record.companyId, record.productPortfolio])),
  ...Object.fromEntries(remainingBatch1Companies.map(record => [record.companyId, record.productPortfolio])),
  ...Object.fromEntries(remainingBatch2Companies.map(record => [record.companyId, record.productPortfolio])),
  ...Object.fromEntries(remainingBatch3Companies.map(record => [record.companyId, record.productPortfolio])),
  ...Object.fromEntries(remainingBatch4Companies.map(record => [record.companyId, record.productPortfolio])),
};
const companyCompareProductPortfolioSummaries = getCompanyCompareProductPortfolioSummaries();
assert.deepEqual([...companyCompareProductPortfolioCompanyIds], Object.keys(expectedProductPortfolioSummaries), 'Product portfolio copy contract covers the exact supported one hundred companies');
assert.deepEqual(companyCompareProductPortfolioSummaries, expectedProductPortfolioSummaries, 'all one hundred Product portfolio summaries are fixture-locked');
const portfolioGroundingIds = new Set(claimById.keys());
assert.doesNotThrow(
  () => validateCompanyCompareProductPortfolioSummaries(expectedProductPortfolioSummaries, portfolioGroundingIds),
  'all one hundred Product portfolio summaries resolve to an existing Company Claim',
);
for (const companyId of companyCompareProductPortfolioCompanyIds) {
  assert.deepEqual(
    resolveCompanyCompareProductPortfolioSummary(companyId, portfolioGroundingIds, new Map()),
    expectedProductPortfolioSummaries[companyId],
    `${companyId}: Product portfolio copy and visibility are deterministic`,
  );
}
const clonePortfolioSummaries = () => Object.fromEntries(Object.entries(expectedProductPortfolioSummaries).map(([id, record]) => [id, { ...record }]));
const missingPortfolio = clonePortfolioSummaries();
delete missingPortfolio.nvidia;
assert.throws(() => validateCompanyCompareProductPortfolioSummaries(missingPortfolio), /exact supported companies/, 'missing supported Company copy is rejected');
assert.throws(() => validateCompanyCompareProductPortfolioSummaries({ ...clonePortfolioSummaries(), extra: expectedProductPortfolioSummaries.nvidia }), /exact supported companies/, 'extra Company copy is rejected');
for (const [field, value] of [['title', ''], ['body', ''], ['groundingId', '']]) {
  const invalid = clonePortfolioSummaries();
  invalid.nvidia[field] = value;
  assert.throws(() => validateCompanyCompareProductPortfolioSummaries(invalid), /non-empty/, `empty Product portfolio ${field} is rejected`);
}
for (const genericCopy of ['製品構成', '下記の製品カテゴリを提供する。', '主な製品', '以下の製品を提供する。']) {
  const invalid = clonePortfolioSummaries();
  invalid.nvidia.title = genericCopy;
  assert.throws(() => validateCompanyCompareProductPortfolioSummaries(invalid), /prohibited generic copy/, `generic Product fallback is rejected: ${genericCopy}`);
}
for (const visibility of [{ summaryVisible: true }, { expandedVisible: false }]) {
  const invalid = clonePortfolioSummaries();
  Object.assign(invalid.nvidia, visibility);
  assert.throws(() => validateCompanyCompareProductPortfolioSummaries(invalid), /visibility contract/, 'invalid Product portfolio visibility is rejected');
}
const unknownPortfolioGrounding = clonePortfolioSummaries();
unknownPortfolioGrounding.nvidia.groundingId = 'unknown-products';
assert.throws(
  () => validateCompanyCompareProductPortfolioSummaries(unknownPortfolioGrounding, portfolioGroundingIds),
  /grounding does not resolve/,
  'unknown Product portfolio grounding is rejected',
);

assert.deepEqual(
  Object.keys(compareClaimDisplayCopy).filter(id => displayFixture.claimDisplayIds.includes(id)).sort(),
  displayFixture.claimDisplayIds,
  'all 34 frozen Pilot Claims retain fixed Compare display copy',
);
assert.deepEqual(compareGenericTermTranslations, {
  ...displayFixture.genericTermTranslations,
  'connectivity semiconductors': '接続・通信向け半導体',
  'Value Chain': 'バリューチェーン上の位置',
}, 'Japanese generic-term policy keeps structured terms exact without treating Value Chain as supply chain');
assert.deepEqual(
  Object.fromEntries(Object.keys(displayFixture.locationDisplayNames).map(id => [id, compareLocationDisplayNames[id]])),
  displayFixture.locationDisplayNames,
  'Pilot geography localization is fixture-locked',
);
assert.deepEqual(
  Object.fromEntries(Object.keys(displayFixture.productDescriptions).map(id => [id, compareProductDisplayDescriptions[id]])),
  displayFixture.productDescriptions,
  'Pilot Product descriptions are fixture-locked',
);
assert.deepEqual(
  Object.fromEntries(Object.keys(displayFixture.productIdsByClaimId).map(id => [id, compareProductIdsByClaimId[id]])),
  displayFixture.productIdsByClaimId,
  'Pilot Claim-to-Product display mapping is fixture-locked',
);
assert.deepEqual(comparePreservedProperNouns.slice(0, displayFixture.preservedProperNouns.length), displayFixture.preservedProperNouns, 'Pilot allowed proper nouns are fixture-locked');
assert.deepEqual(compareCompanyPresentationTokens, displayFixture.presentationTokens, 'five presentation-order tokens are fixed');
const projectedClaimIds = [...new Set(projection.sets.flatMap(setRecord => setRecord.companies.flatMap(company =>
  company.dimensions.flatMap(dimension => dimension.initialClaimIds),
)))].sort();
assert.deepEqual(projectedClaimIds, displayFixture.claimDisplayIds, 'display copy coverage equals the projection Claim corpus');
const firstBatchProjectedClaimIds = [...new Set(firstBatchStage1Companies.flatMap(record => Object.values(record.dimensions).flat()))].sort();
const firstBatchStage2ProjectedClaimIds = [...new Set(firstBatchStage2Companies.flatMap(record => Object.values(record.dimensions).flat()))].sort();
const firstBatchStage3ProjectedClaimIds = [...new Set(firstBatchStage3Companies.flatMap(record => Object.values(record.dimensions).flat()))].sort();
const firstBatchStage4ProjectedClaimIds = [...new Set(firstBatchStage4Companies.flatMap(record => Object.values(record.dimensions).flat()))].sort();
const remainingBatch1ProjectedClaimIds = [...new Set(remainingBatch1Companies.flatMap(record => Object.values(record.dimensions).flat()))].sort();
const remainingBatch2ProjectedClaimIds = [...new Set(remainingBatch2Companies.flatMap(record => Object.values(record.dimensions).flat()))].sort();
const remainingBatch3ProjectedClaimIds = [...new Set(remainingBatch3Companies.flatMap(record => Object.values(record.dimensions).flat()))].sort();
const remainingBatch4ProjectedClaimIds = [...new Set(remainingBatch4Companies.flatMap(record => Object.values(record.dimensions).flat()))].sort();
assert.equal(firstBatchStage1Companies.length, 3, 'Stage 1 contains exactly three display-only Companies');
assert.ok(firstBatchStage1Companies.every(record => record.readinessClass === 'DISPLAY_COPY_ONLY'), 'Stage 1 changes display projection only');
assert.ok(firstBatchStage1Companies.every(record => firstBatchStage1DimensionIds.every(id => record.dimensions[id].length > 0)), 'all three Companies have six minimum-usable Evidence dimensions');
assert.deepEqual(
  Object.keys(firstBatchStage1ClaimDisplay).sort(),
  firstBatchProjectedClaimIds,
  'all Stage 1 projected Claims have reviewed Japanese display copy',
);
assert.equal(firstBatchStage2Companies.length, 4, 'Stage 2 contains exactly four display-only Companies');
assert.ok(firstBatchStage2Companies.every(record => record.readinessClass === 'DISPLAY_COPY_ONLY'), 'Stage 2 changes display projection only');
assert.ok(firstBatchStage2Companies.every(record => firstBatchStage1DimensionIds.every(id => record.dimensions[id].length > 0)), 'all four Stage 2 Companies have six minimum-usable Evidence dimensions');
assert.deepEqual(Object.keys(firstBatchStage2ClaimDisplay).sort(), firstBatchStage2ProjectedClaimIds, 'all Stage 2 projected Claims have reviewed Japanese display copy');
assert.equal(firstBatchStage3Companies.length, 4, 'Stage 3 contains exactly four display-only Companies');
assert.ok(firstBatchStage3Companies.every(record => record.readinessClass === 'DISPLAY_COPY_ONLY'), 'Stage 3 changes display projection only');
assert.ok(firstBatchStage3Companies.every(record => firstBatchStage1DimensionIds.every(id => record.dimensions[id].length > 0)), 'all four Stage 3 Companies have six minimum-usable Evidence dimensions');
assert.deepEqual(Object.keys(firstBatchStage3ClaimDisplay).sort(), firstBatchStage3ProjectedClaimIds, 'all Stage 3 projected Claims have reviewed Japanese display copy');
assert.equal(firstBatchStage4Companies.length, 4, 'Stage 4 contains exactly four display-only Companies');
assert.ok(firstBatchStage4Companies.every(record => record.readinessClass === 'DISPLAY_COPY_ONLY'), 'Stage 4 changes display projection only');
assert.ok(firstBatchStage4Companies.every(record => firstBatchStage1DimensionIds.every(id => record.dimensions[id].length > 0)), 'all four Stage 4 Companies have six minimum-usable Evidence dimensions');
assert.deepEqual(Object.keys(firstBatchStage4ClaimDisplay).sort(), firstBatchStage4ProjectedClaimIds, 'all Stage 4 projected Claims have reviewed Japanese display copy');
assert.equal(remainingBatch1Companies.length, 20, 'Remaining rollout Batch 1 contains exactly twenty display-only Companies');
assert.ok(remainingBatch1Companies.every(record => record.readinessClass === 'DISPLAY_COPY_ONLY'), 'Remaining rollout Batch 1 changes display projection only');
assert.ok(remainingBatch1Companies.every(record => firstBatchStage1DimensionIds.every(id => record.dimensions[id].length > 0)), 'all Remaining rollout Batch 1 Companies have six minimum-usable Evidence dimensions');
assert.deepEqual(Object.keys(remainingBatch1ClaimDisplay).sort(), remainingBatch1ProjectedClaimIds, 'all Remaining rollout Batch 1 projected Claims have reviewed Japanese display copy');
assert.deepEqual([...remainingBatch1Stage.orderedCompanyIds], [...remainingBatch1CompanyIds], 'Remaining rollout Batch 1 stage preserves its deterministic Company order');
assert.equal(remainingBatch2Companies.length, 20, 'Remaining rollout Batch 2 contains exactly twenty display-only Companies');
assert.ok(remainingBatch2Companies.every(record => record.readinessClass === 'DISPLAY_COPY_ONLY'), 'Remaining rollout Batch 2 changes display projection only');
assert.ok(remainingBatch2Companies.every(record => firstBatchStage1DimensionIds.every(id => record.dimensions[id].length > 0)), 'all Remaining rollout Batch 2 Companies have six minimum-usable Evidence dimensions');
assert.deepEqual(Object.keys(remainingBatch2ClaimDisplay).sort(), remainingBatch2ProjectedClaimIds, 'all Remaining rollout Batch 2 projected Claims have reviewed Japanese display copy');
assert.deepEqual([...remainingBatch2Stage.orderedCompanyIds], [...remainingBatch2CompanyIds], 'Remaining rollout Batch 2 stage preserves its deterministic Company order');
assert.equal(remainingBatch3Companies.length, 20, 'Remaining rollout Batch 3 contains exactly twenty display-only Companies');
assert.ok(remainingBatch3Companies.every(record => record.readinessClass === 'DISPLAY_COPY_ONLY'), 'Remaining rollout Batch 3 changes display projection only');
assert.ok(remainingBatch3Companies.every(record => firstBatchStage1DimensionIds.every(id => record.dimensions[id].length > 0)), 'all Remaining rollout Batch 3 Companies have six minimum-usable Evidence dimensions');
assert.deepEqual(Object.keys(remainingBatch3ClaimDisplay).sort(), remainingBatch3ProjectedClaimIds, 'all Remaining rollout Batch 3 projected Claims have reviewed Japanese display copy');
assert.deepEqual([...remainingBatch3Stage.orderedCompanyIds], [...remainingBatch3CompanyIds], 'Remaining rollout Batch 3 stage preserves its deterministic Company order');
assert.equal(remainingBatch4Companies.length, 20, 'Remaining rollout Batch 4 contains exactly twenty display-only Companies');
assert.ok(remainingBatch4Companies.every(record => record.readinessClass === 'DISPLAY_COPY_ONLY'), 'Remaining rollout Batch 4 changes display projection only');
assert.ok(remainingBatch4Companies.every(record => firstBatchStage1DimensionIds.every(id => record.dimensions[id].length > 0)), 'all Remaining rollout Batch 4 Companies have six minimum-usable Evidence dimensions');
assert.deepEqual(Object.keys(remainingBatch4ClaimDisplay).sort(), remainingBatch4ProjectedClaimIds, 'all Remaining rollout Batch 4 projected Claims have reviewed Japanese display copy');
assert.deepEqual([...remainingBatch4Stage.orderedCompanyIds], [...remainingBatch4CompanyIds], 'Remaining rollout Batch 4 stage preserves its deterministic Company order');
assert.deepEqual([...firstBatchCompanyIds], ['amd', 'vertiv', 'tsmc', 'kioxia', 'amphenol', 'aptiv', 'advantest', 'asm-international', 'air-liquide', 'analog-devices', 'abb', 'globalfoundries', 'micron', 'arista', 'bosch'], 'First batch progress is exactly 15 / 15');
const projectedClaimTypeCounts = Object.fromEntries([...projectedClaimIds.reduce((counts, claimId) => {
  const claimType = claimById.get(claimId)?.claimType;
  counts.set(claimType, (counts.get(claimType) ?? 0) + 1);
  return counts;
}, new Map()).entries()].sort(([left], [right]) => left.localeCompare(right)));
assert.deepEqual(projectedClaimTypeCounts, displayFixture.projectedClaimTypeCounts, 'all 34 internal Claim types remain unchanged');
const productIds = productRegistry.records.map(record => record.id).sort();
assert.deepEqual(Object.keys(compareProductDisplayDescriptions).filter(id => productIds.includes(id)).sort(), productIds, 'all frozen Pilot canonical Products retain descriptions');
const descriptionGroundingIds = new Set([...claimById.keys(), ...relationById.keys()]);
for (const productId of productIds) {
  const product = resolveCompareProductDisplayDescription(productId);
  const sentenceCount = (product.description.match(/[。！？]/g) ?? []).length;
  assert.ok(product.description.length <= 80, `${productId}: description is at most 80 characters`);
  assert.ok(sentenceCount >= 1 && sentenceCount <= 2, `${productId}: description is one or two sentences`);
  assert.ok(product.groundingIds.length > 0, `${productId}: description has direct grounding IDs`);
  assert.ok(product.groundingIds.every(id => descriptionGroundingIds.has(id)), `${productId}: every description grounding ID resolves`);
  assert.doesNotMatch(product.description, /優位|優れる|勝者|推奨|投資判断/, `${productId}: description contains no evaluation`);
}
for (const record of [...firstBatchCompanies, ...remainingBatch1Companies, ...remainingBatch2Companies, ...remainingBatch3Companies, ...remainingBatch4Companies]) {
  for (const entry of record.productEntries) {
    assert.deepEqual([entry.groundingId], [record.productPortfolio.groundingId], `${entry.canonicalId}: display Product reuses its existing Product Claim`);
    assert.ok(entry.description.trim(), `${entry.canonicalId}: display Product has reviewed Japanese descriptive copy`);
    const productIdsByClaimId = firstBatchProductIdsByClaimId[entry.groundingId] ?? remainingBatch1ProductIdsByClaimId[entry.groundingId] ?? remainingBatch2ProductIdsByClaimId[entry.groundingId] ?? remainingBatch3ProductIdsByClaimId[entry.groundingId] ?? remainingBatch4ProductIdsByClaimId[entry.groundingId];
    assert.equal(productIdsByClaimId.includes(entry.canonicalId), true, `${entry.canonicalId}: Product order is data-driven`);
    assert.ok(claimById.has(entry.groundingId), `${entry.canonicalId}: Product grounding Claim resolves`);
  }
}
const pilotDisplayedProductIds = new Set([
  ...relations.filter(relation => relation.relationType === 'PRODUCES').map(relation => relation.objectId),
  ...projectedClaimIds.flatMap(claimId => compareProductIdsByClaimId[claimId] ?? []),
]);
assert.deepEqual([...pilotDisplayedProductIds].sort(), productIds, 'Set A and Set B collectively cover every canonical Product description');
for (const claimId of projectedClaimIds) {
  const display = compareClaimDisplayCopy[claimId];
  assert.deepEqual(display.groundingIds, [claimId], `${claimId}: display sentence is deterministically grounded`);
  assert.ok(display.title.trim() && display.statement.trim(), `${claimId}: display title and statement are non-empty`);
}
for (const [claimId, expectedCopy] of Object.entries(displayFixture.riskDisplayCopy)) {
  assert.deepEqual(
    { title: compareClaimDisplayCopy[claimId].title, statement: compareClaimDisplayCopy[claimId].statement },
    expectedCopy,
    `${claimId}: risk display copy is fixture-locked`,
  );
  assert.equal(claimById.get(claimId).claimType, 'atlas-analysis', `${claimId}: internal Atlas Analysis type is unchanged`);
}
const preservedFactRisk = displayFixture.preservedFactRiskCopy;
assert.deepEqual(
  {
    claimId: preservedFactRisk.claimId,
    title: compareClaimDisplayCopy[preservedFactRisk.claimId].title,
    statement: compareClaimDisplayCopy[preservedFactRisk.claimId].statement,
  },
  preservedFactRisk,
  'NVIDIA Fact risk display copy remains unchanged',
);
assert.equal(claimById.get(preservedFactRisk.claimId).claimType, 'fact', 'NVIDIA risk remains an internal Fact');
for (const [companyId, expectedName] of Object.entries(displayFixture.companyDisplayNames)) {
  assert.equal(companyCompareDisplayName(pilotCompanyRecords[companyId]), expectedName, `${companyId}: one canonical Japanese display name`);
}
assert.equal(
  companyCompareDisplayName(pilotCompanyRecords['applied-materials']),
  'Applied Materials（アプライド・マテリアルズ）',
  'Applied Materials never mixes English-only and Japanese-only display names',
);
assert.deepEqual(
  companyCompareDisplayNameParts(pilotCompanyRecords['applied-materials']),
  {
    accessibleName: 'Applied Materials（アプライド・マテリアルズ）',
    primaryName: 'Applied Materials',
    secondaryName: '（アプライド・マテリアルズ）',
  },
  'bilingual Company names use two deterministic lines and preserve one accessible full name',
);
assert.deepEqual(
  companyCompareDisplayNameParts(pilotCompanyRecords['tokyo-electron']),
  { accessibleName: 'Tokyo Electron（東京エレクトロン）', primaryName: '東京エレクトロン', secondaryName: null },
  'Japanese-only visual Company names remain one line while the accessible name retains English and Japanese',
);
for (const companyId of displayFixture.companyIdentityLink.bilingualCompanyIds) {
  const names = companyCompareDisplayNameParts(pilotCompanyRecords[companyId]);
  assert.ok(names.secondaryName, `${companyId}: bilingual identity retains its second line`);
  assert.ok(names.accessibleName.includes(names.primaryName) && names.accessibleName.includes(names.secondaryName), `${companyId}: accessible name contains both visible lines`);
}
for (const companyId of displayFixture.companyIdentityLink.singleLineCompanyIds) {
  assert.equal(companyCompareDisplayNameParts(pilotCompanyRecords[companyId]).secondaryName, null, `${companyId}: Japanese-only primary identity stays one line`);
}
for (const [canonicalLabel, displayLabel] of Object.entries(displayFixture.financialDetailTable.periodLabels)) {
  assert.equal(formatCompareFinancialPeriodLabel(canonicalLabel), displayLabel, `${canonicalLabel}: financial period label is fixture-locked`);
}
assert.throws(() => formatCompareFinancialPeriodLabel('Calendar 2026'), /unsupported/, 'ambiguous period labels are never inferred');
for (const [companyId, expectedUnitLabel] of Object.entries(displayFixture.financialDetailTable.amountUnitByCompany)) {
  const records = compareFinancialHistory
    .filter(record => record.companyId === companyId)
    .sort((left, right) => left.endDate.localeCompare(right.endDate) || left.id.localeCompare(right.id));
  assert.equal(records.length, displayFixture.financialDetailTable.recordCountByCompany[companyId], `${companyId}: financial row count is fixture-locked`);
  const canonicalBefore = JSON.stringify(records);
  const presentation = resolveCompareFinancialTablePresentation(records);
  assert.equal(presentation.amountUnitLabel, expectedUnitLabel, `${companyId}: amount unit label`);
  assert.equal(presentation.accountingBasisLabel, displayFixture.financialDetailTable.accountingBasisByCompany[companyId], `${companyId}: accounting basis label`);
  assert.deepEqual(presentation.periodLabels, records.map(record => displayFixture.financialDetailTable.periodLabels[record.periodLabel]), `${companyId}: display period order follows canonical order`);
  assert.equal(JSON.stringify(records), canonicalBefore, `${companyId}: formatting does not mutate values, periods, sources, rows, or order`);
}
const financialGuardRecord = { periodLabel: 'FY2026', currency: 'USD', unit: 'million', accountingBasis: 'US GAAP' };
assert.throws(() => resolveCompareFinancialTablePresentation([financialGuardRecord, { ...financialGuardRecord, currency: 'JPY' }]), /mixed currency or unit/);
assert.throws(() => resolveCompareFinancialTablePresentation([financialGuardRecord, { ...financialGuardRecord, unit: 'billion' }]), /mixed currency or unit/);
assert.throws(() => resolveCompareFinancialTablePresentation([financialGuardRecord, { ...financialGuardRecord, accountingBasis: 'Japanese GAAP' }]), /mixed accounting basis/);
assert.equal(compareFinancialAmountUnitLabels['USD:million'], '百万ドル');
assert.equal(compareFinancialAmountUnitLabels['JPY:million'], '百万円');
assert.equal(compareFinancialAmountUnitLabels['TWD:billion'], '十億台湾ドル');
assert.equal(compareFinancialAmountUnitLabels['EUR:million'], '百万ユーロ');
assert.equal(compareFinancialAmountUnitLabels['CNY:million'], '百万元');
assert.equal(compareFinancialAmountUnitLabels['HKD:million'], '百万香港ドル');
assert.equal(compareFinancialAmountUnitLabels['JPY:billion'], '十億円');
assert.equal(compareFinancialAmountUnitLabels['KRW:million'], '百万韓国ウォン');
assert.equal(compareFinancialAmountUnitLabels['KRW:trillion'], '兆韓国ウォン');
assert.equal(compareFinancialAmountUnitLabels['TWD:million'], '百万台湾ドル');
assert.equal(compareFinancialAccountingBasisLabels['US GAAP'], '米国会計基準');
assert.equal(compareFinancialAccountingBasisLabels['Japanese GAAP'], '日本会計基準');
assert.equal(compareFinancialAccountingBasisLabels['TIFRS consolidated'], '台湾IFRS（連結）');
assert.equal(compareFinancialAccountingBasisLabels.IFRS, '国際財務報告基準（IFRS）');
assert.equal(compareFinancialAccountingBasisLabels['IFRS consolidated'], '国際財務報告基準（IFRS・連結）');
assert.equal(compareFinancialAccountingBasisLabels['IFRS as adopted by the EU, consolidated'], 'EU採択の国際財務報告基準（IFRS・連結）');
assert.equal(compareFinancialAccountingBasisLabels['Japanese GAAP non-consolidated'], '日本会計基準（単体）');
assert.equal(compareFinancialAccountingBasisLabels.HKFRS, '香港財務報告基準（HKFRS）');
assert.equal(compareFinancialAccountingBasisLabels['IFRS (EU), IAS 34 year-end report'], 'EU採択の国際財務報告基準（IFRS・IAS第34号・年度末報告）');
assert.equal(compareFinancialAccountingBasisLabels['IFRS as endorsed by Taiwan FSC'], '台湾金融監督管理委員会採択の国際財務報告基準（IFRS）');
assert.equal(compareFinancialAccountingBasisLabels['IFRS as endorsed by Taiwan FSC, consolidated'], '台湾金融監督管理委員会採択の国際財務報告基準（IFRS・連結）');
assert.equal(compareFinancialAccountingBasisLabels['Japanese GAAP consolidated'], '日本会計基準（連結）');
assert.equal(compareFinancialAccountingBasisLabels['K-IFRS consolidated'], '韓国採択の国際財務報告基準（K-IFRS・連結）');
assert.equal(compareFinancialAccountingBasisLabels['PRC GAAP'], '中国企業会計準則（PRC GAAP）');
assert.equal(compareFinancialAccountingBasisLabels['TIFRS recognized by Taiwan FSC'], '台湾金融監督管理委員会認定の台湾版国際財務報告基準（TIFRS）');
assert.equal(compareFinancialAccountingBasisLabels['Taiwan-IFRS'], '台湾版国際財務報告基準（Taiwan-IFRS）');
assert.equal(compareFinancialAccountingBasisLabels['US GAAP consolidated continuing operations'], '米国会計基準（連結・継続事業）');
assert.equal(
  normalizeCompareFinancialAccountingBasis('Japanese GAAP non-consolidated (official-gazette announcement transcription)'),
  'Japanese GAAP non-consolidated',
  'the official-gazette provenance annotation resolves to the shared Japanese GAAP single-entity identity',
);
assert.equal(
  normalizeCompareFinancialAccountingBasis('Japanese GAAP non-consolidated'),
  'Japanese GAAP non-consolidated',
  'the canonical Japanese GAAP single-entity identity remains unchanged',
);
const officialGazetteFinancialRecords = [
  { periodLabel: 'FY2025', currency: 'JPY', unit: 'million', accountingBasis: 'Japanese GAAP non-consolidated (official-gazette announcement transcription)' },
  { periodLabel: 'FY2026', currency: 'JPY', unit: 'million', accountingBasis: 'Japanese GAAP non-consolidated' },
];
assert.deepEqual(
  resolveCompareFinancialTablePresentation(officialGazetteFinancialRecords),
  { amountUnitLabel: '百万円', accountingBasisLabel: '日本会計基準（単体）', periodLabels: ['2025年度', '2026年度'] },
  'raw accounting-basis aliases share an exact display identity without changing the underlying records',
);
assert.equal(
  normalizeCompareFinancialAccountingBasis('IFRS (EU), IAS 34 year-end report'),
  'IFRS as adopted by the EU, consolidated',
  'only the reviewed Hexagon year-end provenance alias resolves to the shared EU IFRS consolidated identity',
);
const hexagonBasisRecords = [
  { periodLabel: 'Q1 2025', currency: 'EUR', unit: 'million', accountingBasis: 'IFRS as adopted by the EU, consolidated' },
  { periodLabel: 'Q4 2025', currency: 'EUR', unit: 'million', accountingBasis: 'IFRS (EU), IAS 34 year-end report' },
];
assert.equal(
  resolveCompareFinancialTablePresentation(hexagonBasisRecords).accountingBasisLabel,
  'EU採択の国際財務報告基準（IFRS・連結）',
  'interim and year-end raw provenance share one reviewed EU IFRS consolidated display label',
);
for (const accountingBasis of ['US GAAP', 'IFRS consolidated', 'IFRS as adopted by the EU, non-consolidated']) {
  assert.throws(
    () => resolveCompareFinancialTablePresentation([hexagonBasisRecords[0], { ...hexagonBasisRecords[1], accountingBasis }]),
    /mixed accounting basis/,
    `${accountingBasis}: unrelated standard or consolidation scope is still rejected`,
  );
}
assert.throws(
  () => resolveCompareFinancialTablePresentation([{ ...financialGuardRecord, accountingBasis: 'Japanese GAAP non-consolidated (unreviewed transcription)' }]),
  /accounting basis label is unsupported/,
  'unknown accounting-basis annotations remain rejected',
);
assert.equal(localizeCompareLocation('Ireland'), 'アイルランド');
assert.equal(localizeCompareLocation('Netherlands'), 'オランダ');
assert.equal(localizeCompareLocation('France'), 'フランス');
assert.equal(localizeCompareLocation('Switzerland'), 'スイス');
assert.equal(localizeCompareLocation('Germany'), 'ドイツ');
assert.equal(localizeCompareLocation('China'), '中国');
assert.equal(localizeCompareLocation('Israel'), 'イスラエル');
assert.equal(localizeCompareLocation('Singapore'), 'シンガポール');
assert.equal(localizeCompareLocation('South Korea'), '韓国');
assert.equal(localizeCompareLocation('Sweden'), 'スウェーデン');
assert.equal(localizeCompareLocation('United Kingdom'), '英国');
assert.equal(localizeCompareLocation('中国'), '中国');
assert.equal(localizeCompareLocation('イスラエル'), 'イスラエル');
assert.equal(localizeCompareLocation('シンガポール'), 'シンガポール');
assert.equal(localizeCompareLocation('韓国'), '韓国');
assert.equal(localizeCompareLocation('スウェーデン'), 'スウェーデン');
assert.equal(localizeCompareLocation('英国'), '英国');
assert.equal(localizeCompareLocation('アイルランド'), 'アイルランド');
assert.equal(
  resolveCompareFinancialTablePresentation([{ ...financialGuardRecord, currency: 'JPY', accountingBasis: 'IFRS' }]).accountingBasisLabel,
  '国際財務報告基準（IFRS）',
  'canonical IFRS resolves to the reviewed presentation label',
);
assert.deepEqual(
  resolveCompareFinancialTablePresentation([
    { periodLabel: 'FY2024', currency: 'EUR', unit: 'million', accountingBasis: 'IFRS consolidated' },
    { periodLabel: 'FY2025', currency: 'EUR', unit: 'million', accountingBasis: 'IFRS consolidated' },
  ]),
  {
    amountUnitLabel: '百万ユーロ',
    accountingBasisLabel: '国際財務報告基準（IFRS・連結）',
    periodLabels: ['2024年度', '2025年度'],
  },
  'canonical Air Liquide Financial presentation resolves without a Company-specific branch',
);
assert.deepEqual(
  resolveCompareFinancialTablePresentation([
    { periodLabel: 'FY2024', currency: 'EUR', unit: 'million', accountingBasis: 'IFRS as adopted by the EU, consolidated' },
    { periodLabel: 'FY2025', currency: 'EUR', unit: 'million', accountingBasis: 'IFRS as adopted by the EU, consolidated' },
  ]),
  {
    amountUnitLabel: '百万ユーロ',
    accountingBasisLabel: 'EU採択の国際財務報告基準（IFRS・連結）',
    periodLabels: ['2024年度', '2025年度'],
  },
  'canonical Bosch Financial presentation resolves without a Company-specific branch',
);
assert.throws(
  () => resolveCompareFinancialTablePresentation([{ ...financialGuardRecord, accountingBasis: 'Unsupported GAAP' }]),
  /accounting basis label is unsupported/,
  'unsupported accounting basis remains an explicit failure',
);
assert.equal(localizeCompareLocation('United States'), '米国');
assert.equal(localizeCompareLocation('Oregon, United States'), '米国オレゴン州');
assert.equal(localizeCompareLocation('Taiwan'), '台湾');
assert.throws(() => localizeCompareLocation('unreviewed-place'), /mapping is missing/, 'unreviewed geography never falls through to mixed-language UI');
const dedupeFixture = dedupeCompareCanonicalItems([
  { canonicalId: 'product-category-gpu', label: 'GPU', groundingIds: ['rel-a'] },
  { canonicalId: 'product-category-gpu', label: 'Graphics processing unit', groundingIds: ['rel-b'] },
  { canonicalId: 'product-category-cpu', label: 'CPU', groundingIds: ['rel-c'] },
]);
assert.deepEqual(dedupeFixture.map(item => item.canonicalId), ['product-category-gpu', 'product-category-cpu'], 'dedupe uses canonical Registry ID, not visible strings');
const technologyDedupeFixture = dedupeCompareCanonicalItems([
  { canonicalId: 'technology-semiconductor-deposition', label: '半導体成膜プロセス', groundingIds: ['claim-a'] },
  { canonicalId: 'technology-semiconductor-deposition', label: 'Deposition', groundingIds: ['claim-b'] },
  { canonicalId: 'technology-semiconductor-etching', label: '半導体エッチングプロセス', groundingIds: ['claim-c'] },
]);
assert.deepEqual(
  technologyDedupeFixture.map(item => item.canonicalId),
  ['technology-semiconductor-deposition', 'technology-semiconductor-etching'],
  'Technology display also deduplicates by canonical Registry ID',
);
const displayCopyText = projectedClaimIds
  .flatMap(claimId => [compareClaimDisplayCopy[claimId].title, compareClaimDisplayCopy[claimId].statement])
  .join('\n');
for (const phrase of displayFixture.prohibitedPrimaryPhrases) {
  assert.ok(!displayCopyText.includes(phrase), `primary Claim display copy omits editorial phrase: ${phrase}`);
}
assert.deepEqual(
  [...new Set(displayCopyText.match(/[A-Za-z][A-Za-z0-9-]*/g) ?? [])].sort(),
  displayFixture.approvedPrimaryEnglishTokens,
  'Pilot primary display contains no unreviewed generic English token',
);
for (const properNoun of ['NVIDIA AI Enterprise', 'DGX Cloud', 'GPU', 'CPU', 'DPU', 'ASIC']) {
  assert.ok(displayCopyText.includes(properNoun), `${properNoun}: preserved in display copy`);
}
assert.match(claimById.get('applied-technology').statement, /Integrated Materials Solution/, 'canonical Claim keeps the raw formal English name');
assert.match(claimById.get('lam-research-capacity-expansion-triage-remediation-v02').statement, /Tualatin/, 'canonical Claim keeps the raw source geography');
assert.equal(compareClaimDisplayCopy['applied-technology'].title, '統合材料ソリューション');
assert.match(compareClaimDisplayCopy['applied-technology'].statement, /^統合材料ソリューション（Integrated Materials Solution）/);
assert.match(compareClaimDisplayCopy['lam-research-capacity-expansion-triage-remediation-v02'].statement, /^米国オレゴン州チュアラティン/);
assert.deepEqual(
  [0, 1, 2, 3, 4].map(index => companyPresentationTokenForOrder(index).label),
  displayFixture.presentationTokens,
  'selection order deterministically assigns the five company identity tokens',
);
assert.throws(() => companyPresentationTokenForOrder(5), /outside 1-5/, 'a sixth presentation token is rejected');

assert.equal(evidenceCompareViewRequested('?ids=nvidia,broadcom'), false, 'legacy route does not request the Evidence payload');
assert.equal(evidenceCompareViewRequested('?ids=nvidia,broadcom&view=evidence'), true, 'opt-in route requests the Evidence payload');
let fragmentFetchCount = 0;
const validFragment = await fetchEvidenceCompareFragment('/evidence-fragment/', async (url, init) => {
  fragmentFetchCount += 1;
  assert.equal(url, '/evidence-fragment/');
  assert.equal(init.headers.Accept, 'text/html');
  return { ok: true, status: 200, text: async () => '<section>Evidence</section>' };
});
assert.equal(validFragment, '<section>Evidence</section>');
assert.equal(fragmentFetchCount, 1, 'opt-in payload is fetched exactly once');
let failedFragmentFetchCount = 0;
await assert.rejects(
  () => fetchEvidenceCompareFragment('/evidence-fragment/', async () => {
    failedFragmentFetchCount += 1;
    return { ok: false, status: 503, text: async () => '' };
  }),
  /Evidence fragment request failed: 503/,
  'payload failure remains explicit for the inline recovery state',
);
assert.equal(failedFragmentFetchCount, 1, 'failed payload request is not retried or duplicated silently');

const createMountFixture = ({ enabled = true, failure = null } = {}) => {
  const state = {
    requested: false,
    loading: false,
    mountConnected: true,
    rootPresent: false,
    payloadPresent: false,
    payloadValid: false,
    initialized: false,
    visible: false,
    errorVisible: false,
    legacyVisible: true,
    fetchCount: 0,
    importCount: 0,
    initCount: 0,
    finishCount: 0,
    failureCount: 0,
    diagnosticErrorCount: 0,
    lastError: '',
  };
  const dependencies = {
    enabled,
    alreadyRequested: () => state.requested,
    begin: () => {
      state.requested = true;
      state.loading = true;
      state.legacyVisible = false;
    },
    fetchFragment: async () => {
      state.fetchCount += 1;
      if (failure === 'http') throw new Error('Evidence fragment request failed: 503');
      return '<fragment />';
    },
    mountFragment: () => {
      state.rootPresent = failure !== 'missing-root';
      state.payloadPresent = failure !== 'missing-payload';
      state.payloadValid = failure !== 'invalid-payload';
    },
    validateMounted: () => {
      if (!state.rootPresent) throw new Error('Evidence fragment root is missing');
      if (!state.payloadPresent) throw new Error('Evidence fragment payload is missing');
      if (!state.payloadValid) throw new Error('Evidence fragment payload is invalid');
    },
    loadController: async () => {
      state.importCount += 1;
      if (failure === 'import') throw new Error('dynamic import rejected');
      return { init: true };
    },
    initializeController: () => {
      state.initCount += 1;
      if (failure === 'controller') throw new Error('controller initialization failed');
      state.initialized = true;
      state.visible = true;
      return true;
    },
    validateInitialized: () => {
      if (!state.initialized || !state.visible) throw new Error('controller completion state is invalid');
    },
    finish: () => {
      state.loading = false;
      state.finishCount += 1;
    },
    fail: error => {
      state.loading = false;
      state.errorVisible = state.mountConnected;
      state.failureCount += 1;
      state.diagnosticErrorCount += 1;
      state.lastError = error instanceof Error ? error.message : String(error);
    },
  };
  return { state, dependencies };
};

const legacyMount = createMountFixture({ enabled: false });
assert.equal(await mountEvidenceCompareFragment(legacyMount.dependencies), 'legacy');
assert.equal(legacyMount.state.fetchCount, 0, 'legacy mode requests no fragment');
assert.equal(legacyMount.state.importCount, 0, 'legacy mode imports no Evidence controller');

const successfulMount = createMountFixture();
assert.equal(await mountEvidenceCompareFragment(successfulMount.dependencies), 'loaded');
assert.equal(successfulMount.state.fetchCount, 1, 'normal mode fetches one fragment');
assert.equal(successfulMount.state.importCount, 1, 'normal mode imports one controller');
assert.equal(successfulMount.state.initCount, 1, 'normal mode initializes one controller');
assert.equal(successfulMount.state.mountConnected, true, 'normal mode preserves the connected mount');
assert.equal(successfulMount.state.finishCount, 1, 'normal mode clears its loading state once');
assert.equal(successfulMount.state.loading, false, 'normal mode clears loading');

const failureFixtures = [
  ['http', /503/],
  ['missing-root', /root is missing/],
  ['missing-payload', /payload is missing/],
  ['import', /dynamic import rejected/],
  ['controller', /controller initialization failed/],
];
for (const [failure, expectedMessage] of failureFixtures) {
  const fixtureState = createMountFixture({ failure });
  assert.equal(await mountEvidenceCompareFragment(fixtureState.dependencies), 'error', `${failure}: explicit failure outcome`);
  assert.equal(fixtureState.state.errorVisible, true, `${failure}: failure UI remains in the live mount`);
  assert.equal(fixtureState.state.failureCount, 1, `${failure}: failure UI renders once`);
  assert.equal(fixtureState.state.diagnosticErrorCount, 1, `${failure}: exactly one diagnostic error is recorded`);
  assert.equal(fixtureState.state.legacyVisible, false, `${failure}: no silent Legacy fallback`);
  assert.equal(fixtureState.state.loading, false, `${failure}: busy state is cleared`);
  assert.match(fixtureState.state.lastError, expectedMessage, `${failure}: diagnostic identifies the failed stage`);
}
assert.equal(failureFixtures.length, 5, 'five required post-mount failure classes are covered');

const invalidPayloadMount = createMountFixture({ failure: 'invalid-payload' });
assert.equal(await mountEvidenceCompareFragment(invalidPayloadMount.dependencies), 'error');
assert.equal(invalidPayloadMount.state.errorVisible, true, 'invalid JSON shares the live failure UI');
assert.equal(invalidPayloadMount.state.diagnosticErrorCount, 1, 'invalid JSON records one diagnostic error');

assert.equal(await mountEvidenceCompareFragment(successfulMount.dependencies), 'already-requested');
assert.equal(successfulMount.state.fetchCount, 1, 'double initialization does not refetch the fragment');
assert.equal(successfulMount.state.importCount, 1, 'double initialization does not reimport the controller');
assert.equal(successfulMount.state.initCount, 1, 'double initialization does not duplicate controller listeners');

const assetManifest = {
  schemaVersion: companyCompareAssetSchemaVersion,
  companies: ['nvidia', 'broadcom'].map(companyId => ({
    companyId,
    assetPath: `/evidence-fragments/company-compare-evidence-v01/${companyId}/`,
    schemaVersion: companyCompareAssetSchemaVersion,
  })),
};
assert.deepEqual(validateCompanyCompareAssetManifest(assetManifest), assetManifest, 'lightweight asset manifest validates');
assert.equal(
  resolveCompanyCompareAssetUrl('/ai-infrastructure-atlas/evidence-fragments/company-compare-evidence-v01/nvidia/', 'https://example.test/ai-infrastructure-atlas/compare/'),
  'https://example.test/ai-infrastructure-atlas/evidence-fragments/company-compare-evidence-v01/nvidia/',
  'GitHub Pages base path resolves without leaving the current origin',
);
assert.throws(() => resolveCompanyCompareAssetUrl('https://other.test/nvidia/', 'https://example.test/compare/'), /current origin/, 'cross-origin assets are rejected');
assert.throws(
  () => validateCompanyCompareAssetManifest({ ...assetManifest, schemaVersion: '9.9' }),
  /schema mismatch/,
  'manifest schema mismatch fails closed',
);
assert.throws(
  () => validateCompanyCompareAssetManifest({ ...assetManifest, companies: [...assetManifest.companies, assetManifest.companies[0]] }),
  /Duplicate.*company ID/,
  'duplicate manifest Company IDs fail closed',
);
assert.throws(
  () => validateCompanyCompareAssetManifest({ ...assetManifest, companies: [{ ...assetManifest.companies[0], assetPath: '/wrong/' }] }),
  /does not match Company ID/,
  'Company asset path and ID must match',
);
const assetRequests = [];
const assetLoader = createCompanyCompareAssetLoader({
  manifest: assetManifest,
  currentUrl: 'https://example.test/compare/?view=evidence',
  fetcher: async url => {
    assetRequests.push(url);
    const companyId = url.includes('/nvidia/') ? 'nvidia' : 'broadcom';
    return { ok: true, status: 200, text: async () => JSON.stringify({ companyId }) };
  },
  parseAsset: (body, record) => {
    const parsed = JSON.parse(body);
    if (parsed.companyId !== record.companyId) throw new Error('asset Company ID mismatch');
    return parsed;
  },
});
assert.equal(assetLoader.requestCount('broadcom'), 0, 'unselected Company asset starts at zero requests');
const [firstNvidia, duplicateNvidia] = await Promise.all([assetLoader.load('nvidia'), assetLoader.load('nvidia')]);
assert.deepEqual(firstNvidia, { companyId: 'nvidia' });
assert.strictEqual(firstNvidia, duplicateNvidia, 'concurrent duplicate requests share one in-flight result');
assert.equal(assetLoader.requestCount('nvidia'), 1, 'selected Company asset is fetched once');
assert.equal(assetLoader.requestCount('broadcom'), 0, 'unselected Company asset is not prefetched');
assert.strictEqual(await assetLoader.load('nvidia'), firstNvidia, 'loaded Company asset is reused from cache');
assert.equal(assetLoader.requestCount('nvidia'), 1, 'detail changes and reselection require no refetch');
await assetLoader.load('broadcom');
assert.equal(assetLoader.requestCount('broadcom'), 1, 'newly selected Company is fetched once');
assert.deepEqual(assetLoader.cachedCompanyIds(), ['broadcom', 'nvidia'], 'cache inventory is deterministic');
assert.equal(assetRequests.length, 2, 'only selected Company assets reached the network');
await assert.rejects(() => assetLoader.load('unknown'), /Unknown Company Compare asset/, 'unknown asset is rejected before fetch');

const stageAssetRequests = [];
const stageAssetManifest = {
  schemaVersion: companyCompareAssetSchemaVersion,
  companies: firstBatchStage1CompanyIds.map(companyId => ({
    companyId,
    assetPath: `/evidence-fragments/company-compare-evidence-v01/${companyId}/`,
    schemaVersion: companyCompareAssetSchemaVersion,
  })),
};
const stageAssetLoader = createCompanyCompareAssetLoader({
  manifest: stageAssetManifest,
  currentUrl: 'https://example.test/compare/?view=evidence',
  fetcher: async url => {
    stageAssetRequests.push(url);
    const companyId = firstBatchStage1CompanyIds.find(id => url.includes(`/${id}/`));
    return { ok: true, status: 200, text: async () => JSON.stringify({ companyId }) };
  },
  parseAsset: (body, record) => {
    const parsed = JSON.parse(body);
    if (parsed.companyId !== record.companyId) throw new Error('Stage 1 asset Company ID mismatch');
    return parsed;
  },
});
await Promise.all(firstBatchStage1CompanyIds.map(companyId => stageAssetLoader.load(companyId)));
assert.deepEqual(firstBatchStage1CompanyIds.map(companyId => stageAssetLoader.requestCount(companyId)), [1, 1, 1], 'AMD / Vertiv / TSMC request only their three independent assets');
await Promise.all(firstBatchStage1CompanyIds.map(companyId => stageAssetLoader.load(companyId)));
assert.deepEqual(firstBatchStage1CompanyIds.map(companyId => stageAssetLoader.requestCount(companyId)), [1, 1, 1], 'detail changes and reselection do not refetch Stage 1 assets');
assert.equal(stageAssetLoader.requestCount('kioxia'), 0, 'the remaining First batch Companies are not requested');
assert.equal(stageAssetRequests.length, 3, 'Stage 1 three-company view makes exactly three Company asset requests');

const stage2AssetRequests = [];
const stage2AssetManifest = {
  schemaVersion: companyCompareAssetSchemaVersion,
  companies: firstBatchStage2CompanyIds.map(companyId => ({
    companyId,
    assetPath: `/evidence-fragments/company-compare-evidence-v01/${companyId}/`,
    schemaVersion: companyCompareAssetSchemaVersion,
  })),
};
const stage2AssetLoader = createCompanyCompareAssetLoader({
  manifest: stage2AssetManifest,
  currentUrl: 'https://example.test/compare/?view=evidence',
  fetcher: async url => {
    stage2AssetRequests.push(url);
    const companyId = firstBatchStage2CompanyIds.find(id => url.includes(`/${id}/`));
    return { ok: true, status: 200, text: async () => JSON.stringify({ companyId }) };
  },
  parseAsset: (body, record) => {
    const parsed = JSON.parse(body);
    if (parsed.companyId !== record.companyId) throw new Error('Stage 2 asset Company ID mismatch');
    return parsed;
  },
});
await Promise.all(firstBatchStage2CompanyIds.map(companyId => stage2AssetLoader.load(companyId)));
await Promise.all(firstBatchStage2CompanyIds.map(companyId => stage2AssetLoader.load(companyId)));
assert.deepEqual(firstBatchStage2CompanyIds.map(companyId => stage2AssetLoader.requestCount(companyId)), [1, 1, 1, 1], 'Stage 2 detail changes and reselection do not refetch Company assets');
assert.equal(stage2AssetRequests.length, 4, 'Stage 2 four-company view makes exactly four Company asset requests');

const stage3AssetRequests = [];
const stage3AssetManifest = {
  schemaVersion: companyCompareAssetSchemaVersion,
  companies: firstBatchStage3CompanyIds.map(companyId => ({
    companyId,
    assetPath: `/evidence-fragments/company-compare-evidence-v01/${companyId}/`,
    schemaVersion: companyCompareAssetSchemaVersion,
  })),
};
const stage3AssetLoader = createCompanyCompareAssetLoader({
  manifest: stage3AssetManifest,
  currentUrl: 'https://example.test/compare/?view=evidence',
  fetcher: async url => {
    stage3AssetRequests.push(url);
    const companyId = firstBatchStage3CompanyIds.find(id => url.includes(`/${id}/`));
    return { ok: true, status: 200, text: async () => JSON.stringify({ companyId }) };
  },
  parseAsset: (body, record) => {
    const parsed = JSON.parse(body);
    assert.equal(parsed.companyId, record.companyId);
    return parsed;
  },
});
await Promise.all(firstBatchStage3CompanyIds.map(companyId => stage3AssetLoader.load(companyId)));
await Promise.all(firstBatchStage3CompanyIds.map(companyId => stage3AssetLoader.load(companyId)));
assert.deepEqual(firstBatchStage3CompanyIds.map(companyId => stage3AssetLoader.requestCount(companyId)), [1, 1, 1, 1], 'Stage 3 detail changes and reselection do not refetch Company assets');
assert.equal(stage3AssetRequests.length, 4, 'Stage 3 four-company view makes exactly four Company asset requests');

const stage4AssetRequests = [];
const stage4AssetManifest = {
  schemaVersion: companyCompareAssetSchemaVersion,
  companies: firstBatchStage4CompanyIds.map(companyId => ({
    companyId,
    assetPath: `/evidence-fragments/company-compare-evidence-v01/${companyId}/`,
    schemaVersion: companyCompareAssetSchemaVersion,
  })),
};
const stage4AssetLoader = createCompanyCompareAssetLoader({
  manifest: stage4AssetManifest,
  currentUrl: 'https://example.test/compare/?view=evidence',
  fetcher: async url => {
    stage4AssetRequests.push(url);
    const companyId = firstBatchStage4CompanyIds.find(id => url.includes(`/${id}/`));
    return { ok: true, status: 200, text: async () => JSON.stringify({ companyId }) };
  },
  parseAsset: (body, record) => {
    const parsed = JSON.parse(body);
    assert.equal(parsed.companyId, record.companyId);
    return parsed;
  },
});
await Promise.all(firstBatchStage4CompanyIds.map(companyId => stage4AssetLoader.load(companyId)));
await Promise.all(firstBatchStage4CompanyIds.map(companyId => stage4AssetLoader.load(companyId)));
assert.deepEqual(firstBatchStage4CompanyIds.map(companyId => stage4AssetLoader.requestCount(companyId)), [1, 1, 1, 1], 'Stage 4 detail changes and reselection do not refetch Company assets');
assert.equal(stage4AssetRequests.length, 4, 'Stage 4 four-company view makes exactly four Company asset requests');

for (const status of [404, 500]) {
  const failedLoader = createCompanyCompareAssetLoader({
    manifest: assetManifest,
    currentUrl: 'https://example.test/compare/',
    fetcher: async () => ({ ok: false, status, text: async () => '' }),
    parseAsset: JSON.parse,
  });
  await assert.rejects(() => failedLoader.load('nvidia'), new RegExp(`nvidia:${status}`), `${status}: per-Company failure is explicit`);
  assert.equal(failedLoader.requestCount('nvidia'), 1, `${status}: no automatic retry loop`);
}
const invalidAssetLoader = createCompanyCompareAssetLoader({
  manifest: assetManifest,
  currentUrl: 'https://example.test/compare/',
  fetcher: async () => ({ ok: true, status: 200, text: async () => '{invalid' }),
  parseAsset: JSON.parse,
});
await assert.rejects(() => invalidAssetLoader.load('nvidia'), /JSON/, 'invalid Company asset fails explicitly');
const schemaMismatchAssetLoader = createCompanyCompareAssetLoader({
  manifest: assetManifest,
  currentUrl: 'https://example.test/compare/',
  fetcher: async () => ({ ok: true, status: 200, text: async () => JSON.stringify({ schemaVersion: '9.9' }) }),
  parseAsset: body => {
    const parsed = JSON.parse(body);
    if (parsed.schemaVersion !== companyCompareAssetSchemaVersion) throw new Error('Company asset schema mismatch');
    return parsed;
  },
});
await assert.rejects(() => schemaMismatchAssetLoader.load('nvidia'), /schema mismatch/, 'Company asset schema mismatch fails explicitly');
const timeoutAssetLoader = createCompanyCompareAssetLoader({
  manifest: assetManifest,
  currentUrl: 'https://example.test/compare/',
  timeoutMs: 5,
  fetcher: async (_url, init) => new Promise((_resolve, reject) => {
    init.signal.addEventListener('abort', () => reject(new Error('aborted')), { once: true });
  }),
  parseAsset: JSON.parse,
});
await assert.rejects(() => timeoutAssetLoader.load('nvidia'), /timed out/, 'Company asset timeout is bounded and explicit');
let retryAttempt = 0;
const retryAssetLoader = createCompanyCompareAssetLoader({
  manifest: assetManifest,
  currentUrl: 'https://example.test/compare/',
  fetcher: async url => {
    const companyId = url.includes('/nvidia/') ? 'nvidia' : 'broadcom';
    if (companyId === 'nvidia' && retryAttempt++ === 0) return { ok: false, status: 500, text: async () => '' };
    return { ok: true, status: 200, text: async () => JSON.stringify({ companyId }) };
  },
  parseAsset: JSON.parse,
});
const loadedPeer = await retryAssetLoader.load('broadcom');
await assert.rejects(() => retryAssetLoader.load('nvidia'), /500/, 'one Company may fail while its peer stays loaded');
assert.strictEqual(await retryAssetLoader.load('broadcom'), loadedPeer, 'successful peer remains cached during partial failure');
assert.deepEqual(await retryAssetLoader.load('nvidia'), { companyId: 'nvidia' }, 'retry recovers only the failed Company');
assert.equal(retryAssetLoader.requestCount('broadcom'), 1, 'retry never refetches the successful peer');
assert.equal(retryAssetLoader.requestCount('nvidia'), 2, 'failed Company is fetched exactly once more on explicit retry');

const setA = parseEvidenceCompareSearch('?ids=nvidia,broadcom&view=evidence&detail=summary', companyIds);
assert.equal(setA.enabled, true, 'view=evidence routing');
assert.deepEqual(setA.selectedIds, ['nvidia', 'broadcom'], 'Set A ordered selection');
assert.equal(setA.detail, 'summary');
assert.equal(setA.issues.length, 0);
assert.equal(matchEvidencePilotSet(setA.selectedIds)?.setId, 'set-a');

const setB = parseEvidenceCompareSearch('?ids=tokyo-electron,lam-research,applied-materials&view=evidence&detail=expanded&section=key-risks', companyIds);
assert.deepEqual(setB.selectedIds, ['tokyo-electron', 'lam-research', 'applied-materials'], 'URL order must be retained');
assert.equal(setB.detail, 'expanded');
assert.equal(setB.section, 'key-risks');
assert.equal(matchEvidencePilotSet(setB.selectedIds)?.setId, 'set-b', 'Set matching must not reorder the visible selection');

const legacy = parseEvidenceCompareSearch('?ids=nvidia,broadcom', companyIds);
assert.equal(legacy.enabled, false, 'legacy Compare remains the default without view=evidence');

const guarded = parseEvidenceCompareSearch(
  '?ids=nvidia,nvidia,unknown,not-supported,broadcom,applied-materials,lam-research,tokyo-electron&view=evidence',
  new Set([...companyIds, 'not-supported']),
);
assert.deepEqual(guarded.selectedIds, ['nvidia', 'broadcom', 'applied-materials', 'lam-research']);
assert.deepEqual(guarded.issues.map(issue => issue.code), ['duplicate', 'unknown', 'unsupported', 'limit']);
assert.deepEqual(guarded.issues.map(issue => issue.id), ['nvidia', 'unknown', 'not-supported', 'tokyo-electron']);

const serialized = serializeEvidenceCompareSearch('?foo=keep', {
  selectedIds: ['broadcom', 'nvidia'],
  detail: 'expanded',
  section: 'technology-moat',
});
const serializedParams = new URLSearchParams(serialized);
assert.equal(serializedParams.get('foo'), 'keep');
assert.equal(serializedParams.get('ids'), 'broadcom,nvidia');
assert.equal(serializedParams.get('view'), 'evidence');
assert.equal(serializedParams.get('detail'), 'expanded');
assert.equal(serializedParams.get('section'), 'technology-moat');

assert.deepEqual([...evidenceComparePilotCompanyIds], ['nvidia', 'broadcom', 'applied-materials', 'lam-research', 'tokyo-electron']);
assert.deepEqual([...evidenceCompareSupportedCompanyIds], onDemandSizeFixture.companyIds, 'supported Company registry and the size contract retain the same deterministic 100-Company order');
assert.deepEqual([...firstBatchStage1CompanyIds], ['amd', 'vertiv', 'tsmc']);
assert.deepEqual([...firstBatchStage2CompanyIds], ['kioxia', 'amphenol', 'aptiv', 'advantest']);
assert.deepEqual([...firstBatchStage3CompanyIds], ['asm-international', 'air-liquide', 'analog-devices', 'abb']);
assert.deepEqual([...firstBatchStage4CompanyIds], ['globalfoundries', 'micron', 'arista', 'bosch']);
assert.deepEqual([...remainingBatch4CompanyIds], ['arm', 'ase-technology', 'asmpt', 'fujikura', 'globalwafers', 'hanmi-semiconductor', 'hexagon', 'jcet', 'johnson-controls', 'kinsus', 'mediatek', 'mobileye', 'nan-ya-pcb', 'samsung-electronics', 'sk-hynix', 'smic', 'sumitomo-electric', 'tower-semiconductor', 'umc', 'unimicron']);
assert.deepEqual(evidenceCompareStableSections, [...fixture.dimensionOrder, 'evidence-trace']);
assert.equal(financialPresentationForSelection(['nvidia', 'broadcom']).primary[0].compatibility.code, 'caution');
assert.equal(financialPresentationForSelection(['nvidia', 'broadcom']).dataQuality[0].compatibility.code, 'blocked');
assert.equal(financialPresentationForSelection(['nvidia', 'lam-research']).resolverError, true);
assert.equal(allSelectedMissing(['a', 'b'], new Map([['a', null], ['b', undefined]])), true);
assert.equal(allSelectedMissing(['a', 'b'], new Map([['a', null], ['b', 'present']])), false);

const dimensionOrder = projection.policy.dimensionOrder.filter(id => id !== 'evidence-trace');
const summaryDimensionIds = ['ai-role', 'key-products', 'technology-moat', 'capacity-roadmap', 'key-risks'];
const summaryMarkerCountBySet = Object.fromEntries(projection.sets.map(setRecord => {
  let count = 0;
  for (const company of setRecord.companies) {
    for (const dimensionId of summaryDimensionIds) {
      const sourceIds = dimensionId === 'ai-role' ? ['ai-role', 'value-chain-position'] : [dimensionId];
      sourceIds.forEach((sourceId, sectionIndex) => {
        const dimension = company.dimensions.find(item => item.dimensionId === sourceId);
        const sectionClaims = (dimension?.initialClaimIds ?? []).map(id => claimById.get(id));
        const seenProducts = new Set();
        const sectionRelations = (dimension?.initialRelationIds ?? [])
          .map(id => relationById.get(id))
          .filter(relation => {
            if (relation.relationType !== 'PRODUCES') return true;
            if (seenProducts.has(relation.objectId)) return false;
            seenProducts.add(relation.objectId);
            return true;
          });
        count += selectCompareSummaryClaimIds(dimensionId, sectionIndex, sectionClaims, sectionRelations).length;
        count += selectCompareSummaryRelationIds(dimensionId, sectionIndex, sectionRelations).length;
      });
    }
  }
  return [setRecord.setId, count];
}));
assert.deepEqual(summaryMarkerCountBySet, displayFixture.summaryMarkerCounts, 'summary marker selection is deterministic for both Pilot sets');
const priorityCounts = { P1: 0, P2: 0, P3: 0 };
const relationPlacementCounts = Object.fromEntries(dimensionOrder.map(id => [id, 0]));
let claimMarkerCount = 0;
let relationMarkerCount = 0;
let relationVerificationCount = 0;
let unresolvedEvidenceCount = 0;
for (const setRecord of projection.sets) {
  for (const company of setRecord.companies) {
    for (const dimension of company.dimensions.filter(item => item.dimensionId !== 'evidence-trace')) {
      for (const claimId of dimension.initialClaimIds) {
        claimMarkerCount += 1;
        const claim = claimById.get(claimId);
        assert.ok(claim, `${claimId}: visible Claim resolves`);
        assert.equal(claim.companyId, company.companyId, `${claimId}: visible Claim company`);
        priorityCounts[claim.priority] += 1;
        const bindings = claim.evidenceIds.map(id => claimBindingById.get(id)).filter(Boolean);
        if (!bindings.length || bindings.some(binding => !sourceIds.has(binding.sourceId))) unresolvedEvidenceCount += 1;
      }
      relationPlacementCounts[dimension.dimensionId] += dimension.initialRelationIds.length;
      for (const relationId of dimension.initialRelationIds) {
        relationMarkerCount += 1;
        const relation = relationById.get(relationId);
        assert.ok(relation, `${relationId}: visible Relation resolves`);
        const bindings = relationBindingsByRelation.get(relationId) ?? [];
        if (!bindings.length || bindings.some(binding => !sourceIds.has(binding.sourceId))) unresolvedEvidenceCount += 1;
        const resolvedRelation = { ...relation, evidenceIds: bindings.map(binding => binding.id) };
        const verification = deriveRelationVerificationPresentation(
          resolvedRelation,
          relationBindingById,
          sourceId => sourceById.get(sourceId),
        );
        assert.deepEqual(
          { full: verification.full, support: verification.supportLabel },
          { full: 'Relation根拠確認済み', support: 'direct support' },
          `${relationId}: Relation presentation derives from Binding`,
        );
        relationVerificationCount += 1;
      }
    }
  }
}

const financialStates = projection.sets.flatMap(setRecord => setRecord.financial.metricStates);
const snapshot = {
  schemaVersion: '0.1',
  dimensionOrder,
  setCompanyIds: Object.fromEntries(projection.sets.map(setRecord => [setRecord.setId, setRecord.orderedCompanyIds])),
  priorityCounts,
  claimMarkerCount,
  relationMarkerCount,
  markerCount: claimMarkerCount + relationMarkerCount,
  unresolvedEvidenceCount,
  relationPlacementCounts,
  financialCounts: {
    ok: financialStates.filter(state => state.compatibility.code === 'ok').length,
    caution: financialStates.filter(state => state.compatibility.code === 'caution').length,
    blocked: financialStates.filter(state => state.compatibility.code === 'blocked').length,
  },
};
assert.deepEqual(snapshot, fixture, 'semantic snapshot must remain fixed');

for (const setRecord of projection.sets) {
  for (const company of setRecord.companies) {
    const supplemental = company.dimensions.filter(dimension => dimension.supplementalP2);
    assert.ok(supplemental.every(dimension => ['technology-moat', 'capacity-roadmap', 'key-risks'].includes(dimension.dimensionId)));
    assert.ok(supplemental.every(dimension => dimension.initialClaimIds.length <= 1 || dimension.dimensionId === 'technology-moat'));
  }
}
assert.equal(priorityCounts.P3, 0, 'P3 initial projection remains zero');
assert.equal(new Set(relations.filter(relation => relation.relationType === 'COMPETES_WITH').map(relation => relation.relationId)).size, 2);
assert.equal(relationPlacementCounts['technology-moat'], 4, 'two canonical COMPETES_WITH records project symmetrically without reverse records');
assert.equal(relationVerificationCount, 19, '17 Relations produce 19 verified projected marker instances from Binding state');

const sampleAuthoringRelation = relations[0];
const sampleRelation = {
  ...sampleAuthoringRelation,
  evidenceIds: (relationBindingsByRelation.get(sampleAuthoringRelation.relationId) ?? []).map(binding => binding.id),
};
const sampleBinding = relationBindingById.get(sampleRelation.evidenceIds[0]);
assert.ok(sampleBinding, 'invalid Relation presentation fixtures require one valid Binding');
const oneBinding = binding => new Map([[binding.id, binding]]);
const resolveFixtureSource = sourceId => sourceById.get(sourceId);
assert.throws(
  () => deriveRelationVerificationPresentation(sampleRelation, new Map(), resolveFixtureSource),
  /cannot resolve Relation Binding/,
  'missing Binding must fail',
);
assert.throws(
  () => deriveRelationVerificationPresentation(sampleRelation, oneBinding({ ...sampleBinding, support: 'context' }), resolveFixtureSource),
  /not direct support/,
  'support other than supports must fail',
);
assert.throws(
  () => deriveRelationVerificationPresentation(sampleRelation, oneBinding({ ...sampleBinding, locator: {} }), resolveFixtureSource),
  /no structured Locator/,
  'missing structured Locator must fail',
);
assert.throws(
  () => deriveRelationVerificationPresentation(sampleRelation, oneBinding({ ...sampleBinding, lastChecked: '' }), resolveFixtureSource),
  /no lastChecked/,
  'missing lastChecked must fail',
);
assert.throws(
  () => deriveRelationVerificationPresentation(sampleRelation, oneBinding(sampleBinding), () => undefined),
  /cannot resolve Source/,
  'unresolved Shared Source must fail',
);

assert.match(comparePage, /!evidenceMode/, 'legacy script excludes explicit Evidence and expanded-company URLs');
assert.match(comparePage, /<BaseLayout title="企業比較">/, 'Compare retains the pre-Pilot non-indexable contract');
assert.doesNotMatch(comparePage, /<BaseLayout title="企業比較" indexable>/, 'Compare must not become a Pagefind result');
assert.match(comparePage, /id="compare-company-search"[^>]*placeholder="企業名で検索"[^>]*aria-label="企業名で検索"/, 'Company Compare search uses one concise company-name label for visual and assistive presentation');
assert.doesNotMatch(comparePage, /placeholder="企業名・Ticker・製品・技術・領域で検索"/, 'Company Compare search removes the previous over-broad placeholder copy');
assert.match(comparePage, /id="company-compare-evidence-mount"/, 'legacy HTML retains only the Evidence mount point');
assert.match(comparePage, /evidence-fragments\/company-compare-evidence-v01\//, 'Evidence fragment has one internal build-time URL');
assert.match(comparePage, /evidenceCompareViewRequested\(location\.search\)/, 'legacy route exits before requesting Evidence assets');
assert.match(comparePage, /fetchEvidenceCompareFragment\(mount\.dataset\.evidenceFragmentUrl/, 'Evidence fragment uses the tested single-request loader');
assert.match(comparePage, /loadController: \(\) => import\('\.\.\/scripts\/company-compare-evidence-ui'\)/, 'Evidence controller is a lazy module');
assert.match(comparePage, /mount\.replaceChildren\(template\.content\)/, 'Evidence content keeps the live mount stable');
assert.doesNotMatch(comparePage, /mount\.replaceWith\(/, 'Evidence content never detaches its mount');
assert.match(comparePage, /#company-compare-evidence/, 'mounted fragment root is explicitly validated');
assert.match(comparePage, /#compare-evidence-ui-data/, 'mounted fragment payload is explicitly validated');
assert.match(comparePage, /JSON\.parse\(payload\.textContent \|\| ''\)/, 'mounted fragment payload JSON is explicitly validated');
assert.match(comparePage, /controller\.initCompanyCompareEvidenceUi\(\)/, 'controller initialization result is returned to the orchestrator');
assert.match(comparePage, /evidenceControllerInitialized !== 'true'/, 'controller completion marker is verified');
assert.match(comparePage, /if \(root\.hidden\)/, 'controller must expose the mounted root before success');
assert.match(comparePage, /根拠付き比較を読み込めませんでした/, 'fetch failure has an explicit inline error');
assert.match(comparePage, /retry\.addEventListener\('click', \(\) => location\.reload\(\)\)/, 'fetch failure offers a recovery action');
assert.match(comparePage, /console\.error\('Company Evidence Compare load failed'/, 'all failure paths log one diagnostic error');
assert.match(comparePage, /mount\.setAttribute\('role', 'status'\)/, 'failure UI remains a live status');
assert.doesNotMatch(comparePage, /<CompanyCompareEvidence identities=/, 'Evidence body is not rendered into legacy Compare HTML');
assert.match(fragmentPage, /<CompanyCompareEvidence identities=\{identities\}/, 'Set A and B use one canonical build-time component');
assert.match(fragmentPage, /getCollection\('companies'\)/, 'fragment identities derive from canonical Company content');
assert.match(companyAssetPage, /evidenceCompareSupportedCompanyIds/, 'the five frozen Pilot and seven First batch Company routes are generated');
assert.match(companyAssetPage, /CompanyCompareEvidenceCompanyAsset/, 'each Company route renders one deterministic asset');
assert.doesNotMatch(component, /CompanyCompareEvidenceClaim|expandedFinancial\.map|data-claim-id|data-relation-id/, 'shell contains no Company Claim, Relation, or Financial-history bodies');
assert.match(component, /companyManifest/, 'shell exposes a lightweight Company asset manifest');
assert.match(companyAssetLoaderSource, /const cache = new Map/, 'Company assets use an in-memory cache');
assert.match(companyAssetLoaderSource, /const inFlight = new Map/, 'concurrent requests are de-duplicated');
assert.match(companyAssetLoaderSource, /AbortController/, 'Company asset fetches have a bounded timeout');
assert.match(controller, /await Promise\.all\(state\.selectedIds\.map\(loadCompany\)\)/, 'only selected Company IDs are loaded');
assert.match(controller, /selectionRevision/, 'selection races cannot apply stale rendering state');
assert.match(controller, /data-retry-company-id/, 'a failed Company has an isolated retry action');
assert.match(controller, /failures\.set\(companyId/, 'one Company failure does not discard loaded peers');
assert.match(presentationSource, /CompanyCompareEvidenceClaim/, 'Compare-only Evidence presentation keeps the existing drawer contract isolated');
assert.match(component, /data-pagefind-ignore="all"/, 'only the opt-in Evidence subtree is excluded from Pagefind');
assert.doesNotMatch(presentationSource, /initCompanyCompareEvidenceUi/, 'fragment does not initialize its controller before mount');
assert.doesNotMatch(presentationSource, /verificationStatus:\s*['"]verified['"]/, 'Relation adapter must not invent Company Claim verification state');
assert.match(presentationSource, /verificationPresentation=\{entry\.verification\}/, 'Relation verification presentation is Binding-derived');
assert.match(presentationSource, /drawerTitle="関係の根拠"/, 'Relation drawer has an accessible Japanese title');
assert.match(presentationSource, /根拠の対応/);
assert.match(presentationSource, /根拠箇所の確認日/);
assert.match(presentationSource, /scope="col"/);
assert.match(presentationSource, /scope="row"/);
assert.match(presentationSource, /data-evidence-section-link/);
assert.match(presentationSource, /data-claim-priority/);
assert.doesNotMatch(presentationSource, />補足</, 'P2 does not receive a redundant visible supplement label');
assert.match(presentationSource, />事実</);
assert.match(presentationSource, />会社見解</);
assert.match(presentationSource, />Atlasの見方</);
assert.doesNotMatch(presentationSource, />Atlasによる分析</);
assert.doesNotMatch(presentationSource, /関係データ：収録なし/, 'primary matrix omits internal Relation collection state');
assert.doesNotMatch(presentationSource, /正規化した位置|正規化した製品カテゴリ|正規化された位置/, 'primary UI contains no normalization terminology');
assert.doesNotMatch(presentationSource, /coverageContext\.map/, 'primary matrix omits internal Coverage collection state');
assert.match(presentationSource, /data-product-description/, 'expanded Product descriptions retain canonical Product IDs');
assert.match(presentationSource, /productDescription=\{entry\.productDescription/, 'Relation-backed Products use the shared description contract');
assert.match(presentationSource, /claimOnlyProducts/, 'Claim-backed Products use the same description contract');
assert.match(presentationSource, /class="evidence-product-description" data-expanded-only data-product-description=\{item\.canonicalId\}/, 'Claim-backed Products share the description typography contract');
assert.match(presentationSource, /usesClaimBackedPositionProjection/, 'a Relation-free supply-chain Claim uses the shared list renderer');
assert.match(presentationSource, /displayTitle=\{usesClaimBackedPositionProjection[\s\S]*\? '半導体製造'/, 'Claim-backed position projects the canonical Value Chain label');
assert.doesNotMatch(companyAssetComponent, /company\.identity\.id === 'tokyo-electron'/, 'Compare rendering contains no Tokyo Electron-specific branch');
assert.match(presentationSource, /resolveCompanyCompareProductPortfolioSummary/, 'all five Product portfolio summaries use one validated display-copy contract');
assert.match(presentationSource, /evidence-product-portfolio-summary/, 'Product portfolio summaries use one shared presentation class');
assert.match(presentationSource, /evidence-position-entry/, 'Claim-backed and Relation-backed positions use one shared presentation class');
assert.match(presentationSource, /class="evidence-relation-entry evidence-product-entry evidence-claim-backed-product-entry"/, 'Claim-backed Products use the shared Product-entry hierarchy');
assert.match(presentationSource, /data-product-grounding-id=\{groundingClaim\.claim\.id\}/, 'each Claim-backed Product entry owns an explicit grounding Claim reference');
assert.match(presentationSource, /data-evidence-open=\{`evidence-\$\{groundingClaim\.claim\.id\}`\}/, 'the shared Product entry renders its Evidence marker immediately after the Product name');
assert.match(presentationSource, /data-canonical-id=\{entry\.relation\.objectId\}/, 'rendered Product entries retain canonical Registry IDs');
assert.match(presentationSource, /relationsForDisplay/, 'Product display is de-duplicated before rendering');
assert.match(presentationSource, /主要比較には表示しません/);
assert.match(presentationSource, /各社が開示した通貨・単位で表示しています。為替換算、順位付け、差分率の計算は行っていません。/);
assert.doesNotMatch(presentationSource, /id=\{`evidence-section-\$\{['"]value-chain-position/, 'Value Chain is not a repeated standalone major section');
assert.match(presentationSource, /sourceDimensionIds/, 'AI role groups its supply-chain position without changing projection data');
assert.match(presentationSource, /data-display-grounding-ids/, 'every Compare display entry exposes deterministic grounding IDs');
assert.match(presentationSource, /data-company-order-label/, 'every company information block repeats number and name');
assert.match(presentationSource, /data-summary=/, 'summary visibility is a presentation-only deterministic attribute');
assert.match(presentationSource, /要点 — 代表情報だけを表示/);
assert.match(presentationSource, /詳細 — 全根拠・財務履歴まで表示/);
assert.match(claimComponent, /'atlas-analysis': 'Atlasの見方'/, 'Atlas Analysis has the reviewed display label');
assert.match(claimComponent, /fact: '事実'/, 'Fact keeps the reviewed display label');
assert.match(claimComponent, /aria-label=\{`\$\{typeLabel\}: \$\{displayTitle\}`\}/, 'accessible Claim identity distinguishes Fact and Atlas Analysis');
assert.match(controller, /詳細 — 全根拠・財務履歴まで表示/, 'runtime detail description omits the redundant supplement label');
assert.match(presentationSource, /id="evidence-section-evidence-trace"[\s\S]*data-expanded-only/, 'Evidence trace is expanded-only');
assert.match(presentationSource, /displayTitle=\{entry\.display\.title\}/, 'visible Claim copy comes from the display-only read model');
assert.match(claimComponent, /drawer-claim-context[\s\S]*?<h4>\{drawerDisplayTitle\}<\/h4><p class="drawer-statement">\{drawerDisplayStatement\}<\/p>/, 'Compare Evidence drawer uses its explicit presentation Claim title and statement');
assert.doesNotMatch(claimComponent, /drawer-claim-context[\s\S]*?<h4>\{claim\.title\}<\/h4>|drawer-claim-context[\s\S]*?class="drawer-statement">\{claim\.statement\}/, 'Compare Evidence drawer does not re-render raw canonical Claim copy');
assert.match(companyAssetComponent, /drawerDisplayTitle=\{entry\.display\.title\}/, 'Compare asset passes the resolved Claim title to the drawer independently of body projection labels');
assert.match(companyAssetComponent, /drawerDisplayStatement=\{entry\.display\.statement\}/, 'Compare asset passes the resolved Claim statement to the drawer independently of body projection labels');
assert.match(companyClaimComponent, /drawer-claim-context[\s\S]*?<h4>\{presentation\.title\}<\/h4><p class="drawer-statement">\{presentation\.statement\}<\/p>/, 'Company Evidence drawer uses the same presentation Claim title and statement as its body');
assert.doesNotMatch(companyClaimComponent, /drawer-claim-context[\s\S]*?<h4>\{claim\.title\}<\/h4>|drawer-claim-context[\s\S]*?class="drawer-statement">\{claim\.statement\}/, 'Company Evidence drawer does not re-render raw canonical Claim copy');
assert.match(claimComponent, /aria-haspopup="dialog"/);
assert.match(claimComponent, /data-evidence-open/);
assert.match(claimComponent, /verified: \{ short: '確認済み', full: '根拠箇所まで確認済み' \}/, 'Company Claim verified presentation remains unchanged');
assert.match(claimComponent, /'source-linked': \{ short: '一次資料あり', full: '一次資料紐付け済み・確認未了' \}/, 'Company Claim source-linked presentation remains unchanged');
assert.match(claimComponent, /'needs-review': \{ short: '要確認', full: '要再検証' \}/, 'Company Claim needs-review presentation remains unchanged');
assert.match(controller, /if \(!state\.enabled\) throw new Error/, 'Evidence controller reports an invalid non-Evidence initialization');
assert.match(controller, /evidenceControllerInitialized/, 'Evidence controller initializes at most once after mount');
assert.match(controller, /evidenceControllerInitialized === 'true'\) return Promise\.resolve\(true\)/, 'a completed controller can be initialized idempotently');
assert.match(controller, /export function initCompanyCompareEvidenceUi\(\): Promise<boolean>/, 'controller exposes an explicit async success contract');
assert.match(controller, /requiredElement/, 'controller throws when required DOM is missing');
assert.match(controller, /searchCombobox\.refresh\(true\)/, 'Evidence controller replays an input that existed before lazy initialization');
assert.match(controller, /createSearchComboboxController/, 'Evidence controller uses the shared IME-safe combobox contract');
assert.match(compareSearchController, /event\.isComposing \|\| event\.keyCode === 229/, 'shared combobox suppresses IME Enter selection');
assert.match(controller, /event\.key === 'Escape'/);
assert.match(controller, /event\.key !== 'Enter' && event\.key !== ' '/, 'Evidence markers have an explicit keyboard activation contract');
assert.match(controller, /returnFocus/);
assert.match(controller, /window\.addEventListener\('popstate'/);
assert.match(controller, /pushState/, 'detail mode creates navigable browser history');
assert.match(controller, /unresolvedFinancial/);
assert.match(controller, /\[expandedFinancial, evidenceTrace\]\.forEach\(orderAndFilterCompanyCells\)/);
assert.match(controller, /appendCompanyName/, 'selected rows and suggestions share one company-name renderer');
assert.match(controller, /createCompanyNameLink/, 'all linked Company identities use one anchor factory');
assert.match(controller, /link\.dataset\.companyIdentityLink = company\.id/, 'each Company identity link retains its canonical Company ID');
assert.match(controller, /upgradeCompanyIdentityLinks/, 'static Compare identities are upgraded before the Evidence root becomes visible');
assert.match(controller, /\.evidence-matrix thead th\[data-company-id\] > a, \.evidence-company-context > strong/, 'column and mobile identities share the one-link rule');
assert.match(controller, /\.evidence-financial-company\[data-company-id\] > h4, \.evidence-trace-list > \[data-company-id\] > strong/, 'Financial and Evidence trace identities share the one-link rule');
assert.equal((controller.match(/document\.createElement\('a'\)/g) ?? []).length, 1, 'Company identity anchors have one construction path and cannot be nested');
assert.match(controller, /companyCompareDisplayNameParts/, 'all dynamic Company names use canonical bilingual parts');
assert.match(controller, /localizeCompareLocation/, 'dynamic geography uses exact Compare localization');
assert.match(controller, /companyPresentationTokenForOrder/, 'company identity follows deterministic selection order');
assert.match(controller, /dataset\.companyToken/, 'company identity tokens are assigned to all ordered cells');
assert.match(controller, /value-chain-position['"] \? ['"]ai-role/, 'old Value Chain section links resolve to the grouped AI-role section');
assert.match(styles, /min-height: 44px/);
assert.match(styles, /#legacy-compare-templates\[hidden\]/);
assert.match(styles, /#evidence-compare-templates\[hidden\]/, 'Pilot templates remain hidden on legacy Compare');
assert.match(styles, /scroll-margin-top: 5rem/);
assert.match(styles, /@media \(max-width: 600px\)/);
assert.match(styles, /overflow: visible/);
assert.match(styles, /\.evidence-major-section > th,[\s\S]*border-top: 2px solid var\(--border-strong\)/, 'major section bands use a 2px neutral rule');
assert.match(styles, /\.evidence-company-context \{[\s\S]*display: none/, 'desktop and tablet cells rely on the sticky Company header');
assert.match(styles, /@media \(max-width: 600px\)[\s\S]*\.evidence-company-context \{[\s\S]*display: flex/, 'mobile cells retain the explicit Company identity strip');
assert.match(styles, /\.evidence-company-context > strong/, 'identity is not color-only');
assert.match(styles, /\.evidence-matrix thead th > a \{[\s\S]*min-width: 0;[\s\S]*max-width: 100%/, 'matrix Company links may shrink within their shared column');
assert.match(styles, /\.compare-company-name \{[\s\S]*min-width: 0;[\s\S]*max-width: 100%/, 'the Company-name stack cannot widen a matrix column');
assert.match(styles, /\.compare-company-name-primary,[\s\S]*overflow-wrap: anywhere;[\s\S]*white-space: normal/, 'primary and secondary Company names wrap within their shared column when required');
assert.match(styles, /\.company-name-link \.compare-company-name-secondary,[\s\S]*color: inherit/, 'the Japanese second line inherits every anchor color state');
assert.equal(displayFixture.companyIdentityLink.className, 'company-name-link');
assert.equal(displayFixture.companyIdentityLink.anchorsPerIdentity, 1);
assert.equal(displayFixture.companyIdentityLink.finalLocationsPerCompany, 11);
assert.deepEqual(
  displayFixture.companyIdentityLink.longNameRegressionCompanyIds,
  ['besi', 'kioxia', 'amd', 'kokusai-electric', 'screen-holdings', 'schneider-electric', 'digital-realty', 'applied-materials', 'asm-international'],
  'the reviewed long Company-name regression corpus is fixture-locked',
);
assert.ok(
  displayFixture.companyIdentityLink.longNameRegressionCompanyIds.every(companyId => evidenceCompareSupportedCompanyIds.includes(companyId)),
  'every long-name regression Company uses the shared supported-Company identity path',
);
assert.deepEqual(displayFixture.companyIdentityLink.responsiveViewports, [1024, 390, 360], 'long-name regression covers desktop and mobile viewports');
assert.equal(displayFixture.companyIdentityLink.finalColumnBorder, '1px solid var(--border)', 'the final comparison column has a visible neutral right boundary');
assert.match(styles, /\.evidence-matrix tr > :last-child \{[\s\S]*border-right: 1px solid var\(--border\)/, 'every final matrix cell retains the shared right border');
assert.match(styles, /data-summary="hide"/, 'summary hides non-representative presentation entries only');
assert.match(styles, /font-size: 16px/, 'mobile primary text has a 16px floor');
assert.match(styles, /font-size: 14px/, 'mobile metadata has a 14px floor');
assert.match(styles, /thead th:first-child \{[\s\S]*font-size: 18px;[\s\S]*font-weight: 700/, 'comparison label is at least 18px and bold on desktop');
assert.match(styles, /thead th > a \{[\s\S]*font-size: 18px;[\s\S]*font-weight: 700/, 'desktop Company heading is at least 18px and bold');
assert.match(styles, /thead th > span \{[\s\S]*font-size: 14px/, 'desktop ticker and country are at least 14px');
assert.match(styles, /tbody > tr > th \{[\s\S]*font-size: 16px;[\s\S]*font-weight: 700/, 'desktop row headings are at least 16px and bold');
assert.match(styles, /\.evidence-identity > span \{[\s\S]*font-size: 16px/, 'Company information values are at least 16px');
assert.match(styles, /\.evidence-product-description \{[\s\S]*font-size: 15px;[\s\S]*line-height: 1\.65/, 'desktop Product descriptions meet the typography contract');
assert.match(styles, /\.evidence-compare \.claim-statement-list::before \{[\s\S]*content: "·"/, 'Claim-backed and Relation-backed Product entries use the same shared bullet rule');
assert.match(styles, /data-detail="summary"\] \.evidence-product-portfolio-summary[\s\S]*\.pilot-claim > \.claim-statement \{[\s\S]*display: none/, 'summary hides the Product portfolio body and its group marker without hiding the shared drawer');
assert.match(styles, /data-detail="summary"\] \.evidence-position-entry \{[\s\S]*border-top: 1px solid var\(--border\)/, 'summary position entries use one shared separator rule');
assert.match(styles, /\.evidence-compare \.evidence-product-entry-boundary \{[\s\S]*margin-top: 10px;[\s\S]*padding-top: 10px;[\s\S]*border-top: 1px solid var\(--border\)/, 'summary and expanded Product portfolio-to-entry boundaries use the shared neutral divider contract');
assert.doesNotMatch(styles, /data-detail="(?:summary|expanded)"\] \.evidence-product-entry-boundary/, 'the shared Product boundary is not split into detail-mode-specific contracts');
assert.doesNotMatch(styles, /evidence-product-entry-boundary::(?:before|after)/, 'the shared Product boundary uses one border and no pseudo-element double rule');
assert.doesNotMatch(styles, /tokyo-electron|\[data-company-id[^\]]*\][^{]*evidence-product-entry-boundary/, 'the Product boundary has no Company-specific selector');
assert.match(styles, /\.evidence-relation-entry \+ \.evidence-relation-entry \{[\s\S]*margin-top: 10px;[\s\S]*padding-top: 10px;[\s\S]*border-top: 1px solid var\(--border\)/, 'existing separators between Product entries remain unchanged');
assert.match(presentationSource, /const firstProductRelationId = displayedRelations\.find\(entry => entry\.relation\.relationType === 'PRODUCES'\)/, 'Relation-backed Products identify the first Product entry without a Company branch');
assert.match(styles, /\.evidence-compare \.evidence-marker \{[\s\S]*border: 0;[\s\S]*appearance: none;[\s\S]*background: transparent/, 'Evidence markers reset native button chrome in the shell stylesheet');
assert.match(styles, /\.evidence-compare \.evidence-marker::before \{[\s\S]*width: 44px;[\s\S]*height: 44px/, 'Evidence markers retain a transparent 44px hit area without expanding line height');
assert.equal(displayFixture.mobileTracking.markerButtonMinimumTargetPx, 44, 'Evidence marker fixture fixes the actual button target at 44px');
assert.equal(displayFixture.mobileTracking.markerHitOffsetPx, 21, 'Evidence marker fixture fixes the center-plus-or-minus-21px hit contract');
assert.match(styles, /\.evidence-compare \.evidence-marker \{[\s\S]*width: 44px;[\s\S]*height: 44px;[\s\S]*min-width: 44px;[\s\S]*min-height: 44px/, 'Evidence marker button itself has the required 44px hit rectangle');
assert.match(styles, /\.evidence-compare \.evidence-marker:hover \{[\s\S]*background: transparent;[\s\S]*text-decoration: underline/, 'Evidence marker hover remains a quiet text interaction');
assert.match(styles, /\.evidence-compare \.evidence-marker:focus-visible \{[\s\S]*outline: 2px solid/, 'Evidence marker keyboard focus remains explicit');
assert.match(presentationSource, /<thead><tr>[\s\S]*<th scope="col">出典<\/th>/, 'all eight detailed Financial headers use one centered heading contract');
assert.match(presentationSource, /<th class="num" scope="col">売上高<br \/>（\{company\.expandedFinancialPresentation\.amountUnitLabel\}）<\/th>/, 'amount header exposes one continuous accessible name on two visual lines');
assert.match(styles, /\.evidence-financial-scroll thead \.num \{[\s\S]*white-space: nowrap/, 'forced line break stays between the metric and indivisible localized Financial amount unit');
assert.match(presentationSource, /class="financial-basis">会計基準：\{company\.expandedFinancialPresentation\.accountingBasisLabel\}/, 'accounting basis appears once at Company-table level');
assert.match(presentationSource, /scope="row">\{record\.displayPeriodLabel\}<\/th>/, 'period rows contain the localized period only');
assert.doesNotMatch(presentationSource, /record\.currency[\s\S]*record\.unit[\s\S]*record\.accountingBasis/, 'period rows never repeat currency, unit, or accounting basis');
assert.match(presentationSource, /各社が開示した通貨・単位で表示しています。為替換算、順位付け、差分率の計算は行っていません。/, 'detailed Financial explanation uses the reviewed Japanese copy');
assert.match(presentationSource, /metric\?\.displayValue[\s\S]*class="num"[\s\S]*class="missing"/, 'available and missing values have distinct semantic classes');
assert.doesNotMatch(presentationSource, /class="num"[^>]*>未収録</, 'missing status never receives the numeric class');
assert.match(styles, /\.evidence-financial-scroll th,[\s\S]*vertical-align: middle/, 'detailed Financial cells are vertically centered');
assert.match(styles, /\.evidence-financial-scroll thead th \{[\s\S]*text-align: center;[\s\S]*vertical-align: middle/, 'all detailed Financial column headings are centered on both axes');
assert.match(styles, /thead th\.period \{[\s\S]*text-align: center/, 'the period column heading is not overridden by the left-aligned body-period contract');
assert.match(styles, /\.evidence-financial-scroll \.num \{[\s\S]*font-size: 14px;[\s\S]*font-weight: 500;[\s\S]*font-variant-numeric: tabular-nums;[\s\S]*text-align: right/, 'financial values are readable, tabular, and right aligned');
assert.match(styles, /thead \.num \{[\s\S]*font-weight: 600/, 'numeric headers retain readable emphasis');
assert.match(styles, /\.evidence-financial-scroll \.period \{[\s\S]*text-align: left/, 'period stays left aligned');
assert.match(styles, /\.evidence-financial-scroll \.missing \{[\s\S]*font-size: 13px;[\s\S]*text-align: center/, 'missing state remains readable and distinct from numbers');
assert.match(styles, /\.evidence-financial-scroll td:last-child a \{[\s\S]*font-size: 13px;[\s\S]*white-space: nowrap/, 'source links remain readable and discoverable');
assert.equal(displayFixture.financialDetailTable.numericAlignment, 'right');
assert.equal(displayFixture.financialDetailTable.verticalAlignment, 'middle');
assert.equal(displayFixture.financialDetailTable.periodAlignment, 'left');
assert.equal(displayFixture.financialDetailTable.columnHeadingAlignment, 'center');
assert.equal(displayFixture.financialDetailTable.columnHeadingVerticalAlignment, 'middle');
assert.equal(displayFixture.financialDetailTable.sourceMinimumTargetPx, 44);
assert.deepEqual(displayFixture.financialDetailTable.metricIds, ['revenue', 'operatingProfit', 'operatingMargin', 'freeCashFlow', 'capex', 'roic']);
assert.match(styles, /\.evidence-financial-value > a,[\s\S]*\.evidence-financial-company a \{[\s\S]*min-height: 44px/, 'detailed Financial source links have a 44px target');
assert.match(styles, /--company-ident-bg/, 'mobile identity uses a light background');
assert.match(styles, /--company-ident-border/, 'mobile identity uses a thin border');
assert.match(styles, /\.compare-selected-name \{[\s\S]*min-width: 0;[\s\S]*max-width: 100%/, 'selected Company links may shrink within the shared grid cell');
assert.match(styles, /\.compare-selected-name \.compare-company-name-secondary \{[\s\S]*overflow-wrap: anywhere;[\s\S]*white-space: normal/, 'long secondary Company names wrap within every selected card');
assert.doesNotMatch(styles, /amd[^\n{]*\{/, 'selected Company wrapping has no AMD-specific selector');
assert.match(controller, /manifest\.companies\.length/, 'supported Company lead count comes from the validated manifest');
assert.doesNotMatch(controller, /対応8社/, 'stale fixed eight-Company lead is removed');
assert.match(controller, /--compare-selected-count[\s\S]*picked\.length/, 'selected-card grid receives the actual item count');
assert.match(styles, /@media \(min-width: 960px\)[\s\S]*data-compare-mode="evidence"[\s\S]*\.compare-selected[\s\S]*repeat\(var\(--compare-selected-count, 1\), minmax\(0, 1fr\)\)/, 'Evidence selected cards use exactly the live 2/3/4 column count on desktop');
assert.doesNotMatch(styles, /(?:kioxia|amd)[^\n{]*\{/, 'selected-card layout has no Company-specific selector');
assert.match(readModelSource, /assessFinancialProjection\([\s\S]*firstBatchFinancialSelections[\s\S]*\['operatingMargin', 'revenueGrowth'\]/, 'First batch Financial rows use the canonical compatibility resolver');
assert.match(component, /const shellPresentationFinancialSets = model\.presentationFinancialSets\.filter\(setRecord => \([\s\S]*orderedCompanyIds\.length >= 2[\s\S]*orderedCompanyIds\.length <= 4/, 'the shell defines one shared 2–4 Company presentation-set collection');
assert.equal((component.match(/shellPresentationFinancialSets\.map/g) ?? []).length, 3, 'payload, Financial status, and Data Quality use the same shell presentation-set collection');
assert.doesNotMatch(component, /model\.presentationFinancialSets\.map/, 'the shell never emits singleton or rollout-wide presentation sets directly');
assert.match(controller, /financialSetForSelection[\s\S]*uiData\.sets\.find/, 'Financial row visibility resolves from the common presentation-set payload');
assert.doesNotMatch(controller, /matchEvidencePilotSet/, 'runtime Financial visibility is not restricted to the two Pilot buttons');
for (let index = 1; index <= 5; index += 1) {
  assert.match(styles, new RegExp(`data-company-token="company-${index}"`), `company-${index}: stable visual token exists`);
}
assert.match(comparePage, /id="compare-selected"[^>]*role="list"[^>]*aria-label="比較順と企業の凡例"/, 'one selected-Company DOM serves as a readable legend on every width');
assert.match(comparePage, /row\.dataset\.companyToken=`company-\$\{index\+1\}`/, 'legacy five-Company rows derive color from current URL order');
assert.match(comparePage, /td\.dataset\.companyToken=`company-\$\{index\+1\}`/, 'legacy Compare cells reuse the selection-order color');
assert.match(controller, /row\.setAttribute\('role', 'listitem'\)/, 'Evidence selected Companies expose list semantics');
assert.match(controller, /indexLabel\.setAttribute\('aria-label', `比較順 \$\{presentation\.index\}`\)/, 'Evidence selection number is announced');
assert.match(controller, /cell\.dataset\.companyToken = presentation\.token/, 'Evidence sections derive identical color tokens from current order');
assert.match(companyAssetComponent, /evidence-company-context-meta/, 'each Evidence item repeats ticker or region with its Company identity');
assert.match(compareStyles, /compare-selected-legend-note/, 'mobile legend explains number and color without duplicated Companies');
assert.match(compareStyles, /compare-table :is\(th, td\)\[data-company-token\]/, 'legacy five-Company table follows selection-order color');
assert.match(compareStyles, /compare-table thead th\[data-company-token\] \{ background: var\(--company-ident-bg, var\(--surface\)\) !important; \}/, 'legacy Company headers retain the same palette despite the existing global table-header override');
assert.match(styles, /data-company-token="company-5"/, 'fifth selected Company has a dedicated pastel token');
assert.deepEqual(displayFixture.mobileTracking.legacySelectedCompanyCounts, [2, 4, 5], 'legacy Compare retains its five-company selection capacity');
assert.equal(displayFixture.mobileTracking.orderPalette.length, 5, 'five comparison slots have distinct ordered palette entries');
for (const { token, background, border } of displayFixture.mobileTracking.orderPalette) {
  const declaration = new RegExp(`\\[data-company-token="${token}"\\]\\s*\\{[^}]*--company-ident-bg:\\s*${background};[^}]*--company-ident-border:\\s*${border}`);
  assert.match(styles, declaration, `${token}: Evidence rows use the expected pastel and border`);
  assert.match(compareStyles, declaration, `${token}: legacy Compare rows use the same pastel and border`);
}
assert.match(styles, /border-top: 3px solid #27313a/, 'mobile major section has a dark non-color-only divider');
assert.equal(displayFixture.mobileTracking.sectionBoundary, '3px solid #27313a', 'fixture records the stronger mobile major-section boundary');
for (const sectionLabel of displayFixture.majorSections) {
  assert.ok(`${presentationSource}\n${readModelSource}`.includes(sectionLabel), `${sectionLabel}: major section label is present`);
}
assert.deepEqual(displayFixture.mobileTracking.responsiveViewports, [1024, 390, 360], 'mobile tracking covers the approved desktop and phone widths');
assert.deepEqual(displayFixture.mobileTracking.details, ['summary', 'expanded'], 'mobile tracking covers Summary and Expanded');
assert.deepEqual(displayFixture.mobileTracking.selectedCompanyCounts, [2, 3, 4], 'mobile tracking covers every supported multi-company selection count');
assert.equal(displayFixture.mobileTracking.breakpointMaxPx, 600, 'mobile tracking is confined to the existing mobile breakpoint');
assert.equal(displayFixture.mobileTracking.desktopUnchangedMinWidthPx, 601, 'desktop table tracking remains outside the mobile contract');
assert.deepEqual(displayFixture.mobileTracking.identityCues, ['company-name', 'selection-order', 'pastel-background', 'dark-section-border', 'spacing'], 'company tracking retains visible name and number independently of color');
assert.match(styles, /@media \(max-width: 600px\)[\s\S]*?\.evidence-matrix tbody > tr > th \{[\s\S]*?position: sticky;[\s\S]*?top: 6rem;[\s\S]*?z-index: 5;[\s\S]*?border-top: 0/, 'mobile section labels are sticky beneath the dark major-section divider');
assert.match(styles, /@media \(max-width: 600px\)[\s\S]*?\.evidence-company-context \{[\s\S]*?position: sticky;[\s\S]*?top: calc\(6rem \+ 48px\);[\s\S]*?z-index: 4;[\s\S]*?border-bottom: 2px solid var\(--company-ident-border, var\(--border-strong\)\)/, 'mobile Company identity remains sticky beneath the current section without color-only tracking');
assert.match(styles, /@media \(max-width: 600px\)[\s\S]*?\.evidence-matrix tbody > tr \{[\s\S]*?position: relative/, 'each mobile section establishes a bounded sticky containing block');

if (process.argv.includes('--dist')) {
  const compareHtml = restoreLegacyDiagnosticCompare(await readFile(new URL('../dist/compare/index.html', import.meta.url), 'utf8'));
  const financialsHtml = await readFile(new URL('../dist/financials/index.html', import.meta.url), 'utf8');
  const currentFinancialModule = await (await import('./generate-financial-results-refresh-202611-v01.mjs')).loadFinancialModule();
  const currentFinancialHistory = currentFinancialModule.financialHistory;
  const phaseFiveGraphPoints = new Map([
    ['nxp', { labels: ['Q1 2025', 'Q2 2025', 'Q3 2025', 'Q4 2025', 'Q1 2026', 'Q2 2026'], revenue: [2835, 2926, 3173, 3335, 3181, 3496], margin: [25.5, 23.5, 28.1, 22.3, 47.3, 30.6] }],
    ['seagate', { labels: ['Q3 FY2025', 'Q4 FY2025', 'Q1 FY2026', 'Q2 FY2026', 'Q3 FY2026', 'Q4 FY2026'], revenue: [2160, 2444, 2629, 2825, 3112, 3629], margin: [20, 23.2, 26.4, 29.8, 32.1, 43] }],
    ['carrier', { labels: ['Q1 2025', 'Q2 2025', 'Q3 2025', 'Q4 2025', 'Q1 2026', 'Q2 2026'], revenue: [5218, 6113, 5579, 4837, 5341, 6351], margin: [12.1, 14.8, 9.7, 2.1, 4.8, 13] }],
    ['trane-technologies', { labels: ['Q1 2025', 'Q2 2025', 'Q3 2025', 'Q4 2025', 'Q1 2026', 'Q2 2026'], revenue: [4688.5, 5746, 5742.5, 5144.5, 4969.4, 6354], margin: [17.5, 20.3, 20.3, 15.9, 15.6, 19.3] }],
    ['marvell', { labels: ['Q1 FY2026', 'Q2 FY2026', 'Q3 FY2026', 'Q4 FY2026', 'Q1 FY2027', 'Q2 FY2027'], revenue: [1895.3, 2006.1, 2074.5, 2218.7, 2417.8, 2739.3], margin: [14.3, 14.5, 17.2, 18.2, 14, 16.8] }],
  ]);
  const fifthBatchSources = await readJson('../src/data/document-sources-v05-batch08.json');
  for (const [companyId, expected] of phaseFiveGraphPoints) {
    const currentQuarters = currentFinancialModule.getFinancialHistory(companyId, 'quarterly').slice(-6);
    const historicalQuarters = currentFinancialModule.getFinancialHistory(companyId, 'quarterly').filter(record => expected.labels.includes(record.periodLabel));
    assert.deepEqual(historicalQuarters.map(record => record.metrics.revenue.value), expected.revenue, `${companyId}: all historical phase-five revenue values are retained`);
    assert.deepEqual(historicalQuarters.map(record => record.metrics.operatingMargin.value), expected.margin, `${companyId}: all historical phase-five margin values are retained`);
    const section = financialsHtml.match(new RegExp(`<section class="financial-company" data-financial-company="${companyId}"[\\s\\S]*?<\\/section>`))?.[0];
    assert.ok(section, `${companyId}: built financial page includes its Company section`);
    const trends = [...section.matchAll(/<div class="financial-chart-plot" data-financial-trend data-series="([^"]+)" data-metric-id="([^"]+)"/g)];
    for (const [metricId, values] of [['revenue', expected.revenue], ['operatingMargin', expected.margin]]) {
      const serialized = trends.find(match => match[2] === metricId)?.[1];
      assert.ok(serialized, `${companyId}: ${metricId} trend is rendered`);
      const points = JSON.parse(serialized.replaceAll('&quot;', '"'));
      assert.deepEqual(points.map(point => point.period), currentQuarters.map(record => record.periodLabel), `${companyId}: ${metricId} graph has the uninterrupted latest six quarters`);
      assert.deepEqual(points.map(point => point.value), currentQuarters.map(record => record.metrics[metricId].value), `${companyId}: ${metricId} graph values match official reported records`);
    }
    for (const source of fifthBatchSources.filter(source => source.companyId === companyId)) {
      assert.ok(section.includes(`href="${source.url}"`), `${companyId}: table links the primary document ${source.id}`);
    }
  }
  const shellHtml = restoreLegacyCompareShell(await readFile(new URL('../dist/evidence-fragments/company-compare-evidence-v01/index.html', import.meta.url), 'utf8'));
  const builtAssetNames = await readdir(new URL('../dist/_astro/', import.meta.url));
  const controllerAssetName = builtAssetNames.find(name => /^company-compare-evidence-ui\..+\.js$/.test(name));
  assert.ok(controllerAssetName, 'built Company Compare controller asset is present');
  const controllerAsset = await readFile(new URL(`../dist/_astro/${controllerAssetName}`, import.meta.url), 'utf8');
  const pilotIds = [...fixture.setCompanyIds['set-a'], ...fixture.setCompanyIds['set-b']];
  const supportedIds = [...evidenceCompareSupportedCompanyIds];
  const assetHtmlById = Object.fromEntries(await Promise.all(supportedIds.map(async companyId => [
    companyId,
    restoreFinanceRefresh(`${companyId}/index.html`, await readFile(new URL(`../dist/evidence-fragments/company-compare-evidence-v01/${companyId}/index.html`, import.meta.url))).toString(),
  ])));
  const forbiddenEnglishUiLabel = /<(?:h[1-6]|dt|label)[^>]*>\s*(?:Value Chain|Scope|freshness|compute|interconnect|system|software|switch|networking)\s*</i;
  assert.doesNotMatch(compareHtml, forbiddenEnglishUiLabel, 'built Compare UI does not use untranslated field labels');
  for (const companyId of supportedIds) {
    const detailHtml = await readFile(new URL(`../dist/companies/${companyId}/index.html`, import.meta.url), 'utf8');
    assert.doesNotMatch(detailHtml, forbiddenEnglishUiLabel, `${companyId}: built detail UI does not use untranslated field labels`);
    assert.doesNotMatch(assetHtmlById[companyId], forbiddenEnglishUiLabel, `${companyId}: built Evidence UI does not use untranslated field labels`);
  }
  const fragmentHtml = pilotIds.map(companyId => assetHtmlById[companyId]).join('\n');
  // Historical pre-Japanese-first baseline, retained as release history only.
  // The fixture's explicit active version is the unconditional artifact guard.
  const frozenPilotAssetSha256 = {
    nvidia: '117dfcd1ba581fa1cacd8ed04d7f7e956b78edc74757a88c6aead46d0d388dc3',
    broadcom: 'dee43be84e969544a98ee5799bf862166c10b9c67d26153c6d0f69e8927941a1',
    'applied-materials': '9776c8b221ecfdf7794ef6eb2a6cff68e2eac96e3ddceb92101839d4e7a40ef0',
    'lam-research': 'ef9ecc2c2bfa46ab33a390928a6d46175cd4d324e42ec82ca834a082a913b5bb',
    'tokyo-electron': 'a3ee616460f6853a6d92b502f36532caca4229708a5bab5f7e5a7e9d9d21903c',
    amd: 'c40ee5892e439e7ba629a282aa09fd55b755f175c9e42d26016bc6283bc04b62',
    vertiv: '28451d19875cb90c8456e281a431e5925dc43dfaea1be5550dbe4bae4f6ba324',
    tsmc: 'ad8f6c3cfa983cfdbf9debb1c4daa926aa6a3482399efe4d764f5fb0b28f2b5b',
    kioxia: '98ce7f1c78d742f770fb292c030eda74a49d97c798af937a83b012ee85ffe13f',
    amphenol: '6fc90da30691a805d8ce642aea4604396de5b1f0de3430b9cbe88f6c3b0e5b48',
    aptiv: 'c365687983f208e2ac826e4aadb9f79b4e60f29775b6184290cebdf5595861f8',
    advantest: 'b5201b9df718e2f9dd86fae5df7fe7966c8ef2fb767e4a6ccd49a5ae091ea8ec',
    'asm-international': '99d948fcbe38ebdf910b562bdbef8f0cc8dcbc4e559659de071743f1dd4f867a',
    'air-liquide': 'ab013f24cddf472d973c4c25c87cef0d75a08bbcc7598ec39115a30aa4c27e96',
    'analog-devices': '43fa817f9e0f854a93b9dffbae1049a203a1e988fea8fc2c44697259ad899e0b',
    abb: '59474653b09a197052f67137c6cddad30fd2ab3b188cc954bae8d15c28e86176',
    globalfoundries: '3de65cc83099ced2dd04437859c6dbd20d3ee90513eea6705ff5f51b7983a0b5',
    micron: '309b784a167aad8a5fc53ef65d93a7a753a91f93fbd47ccc7e36bcde26170052',
    arista: '7f11e87e0d1a825daaba3eb10e1992aa5a5674be4cdc7227837336e61700c880',
    bosch: 'cd1c5cea3580fbfaac745ddb9490f4cc08ac163b0a4f26cf723fd7a2f9801acd',
  };
  const artifactRoot = 'evidence-fragments/company-compare-evidence-v01';
  const actualArtifactHtmlByPath = Object.fromEntries([
    ['index.html', shellHtml],
    ...supportedIds.map(companyId => [`${companyId}/index.html`, assetHtmlById[companyId]]),
  ]);
  const { activeVersion, activeFreeze, freezes: artifactFreezes } = selectActiveArtifactFreeze(japaneseFirstCopyFixture);
  const foundationFreeze = artifactFreezes.find(freeze => freeze.version === 'japanese-first-presentation-foundation-v01');
  assert.ok(foundationFreeze, 'PR #173 Japanese-first foundation artifact freeze remains in version history');
  assert.equal(
    foundationFreeze.metadata?.baseMain,
    '27d6c537f55a223afbd58311d0366cdadd3f8dc0',
    'PR #173 Japanese-first foundation freeze retains its base main',
  );
  assert.equal(
    foundationFreeze.metadata?.purpose,
    'PR #173 Japanese-first presentation foundation approved final artifacts',
    'PR #173 Japanese-first foundation freeze retains its purpose',
  );
  assert.equal(foundationFreeze.metadata?.pathBase, `dist/${artifactRoot}`, 'PR #173 Japanese-first foundation freeze retains its path base');
  assert.equal(activeFreeze.metadata?.pathBase, `dist/${artifactRoot}`, `${activeVersion}: active Japanese-first artifact freeze records its path base`);
  const expectedArtifactSha256ByPath = activeFreeze.sha256ByPath;
  assert.equal(activeVersion, 'atlas-company-expansion-v01', 'partial registration has its own exact successor, without rewriting old freezes');
  const previousExpansionFreeze = artifactFreezes.find(freeze => freeze.version === activeFreeze.previousVersion);
  assert.equal(previousExpansionFreeze.version, 'financial-results-refresh-202611-v01');
  assert.deepEqual(Object.keys(expectedArtifactSha256ByPath).filter(path => expectedArtifactSha256ByPath[path] !== previousExpansionFreeze.sha256ByPath[path]), ['fujikura/index.html', 'tsmc/index.html'], 'only the two measured deadline-derived freshness fragments change');
  assert.equal(expectedArtifactSha256ByPath['index.html'], previousExpansionFreeze.sha256ByPath['index.html'], 'Compare shell remains byte-exact');
  assert.ok(expectedArtifactSha256ByPath && typeof expectedArtifactSha256ByPath === 'object' && !Array.isArray(expectedArtifactSha256ByPath), `${activeVersion}: exact artifact SHA-256 map is present`);
  const expectedArtifactPaths = Object.keys(expectedArtifactSha256ByPath);
  const actualArtifactPaths = Object.keys(actualArtifactHtmlByPath).sort();
  assert.deepEqual(expectedArtifactPaths, [...expectedArtifactPaths].sort(), `${activeVersion}: artifact SHA-256 paths are stably sorted`);
  assert.equal(expectedArtifactPaths.length, 101, `${activeVersion}: artifact SHA-256 fixture freezes shell plus 100 assets`);
  for (const artifactPath of expectedArtifactPaths) {
    assert.match(expectedArtifactSha256ByPath[artifactPath], /^[a-f0-9]{64}$/, `${activeVersion}:${artifactPath}: expected SHA-256 is valid`);
  }
  assert.equal(actualArtifactPaths.length, 101, 'built artifacts contain shell plus 100 assets');
  assert.deepEqual(actualArtifactPaths, expectedArtifactPaths, 'expected and actual Japanese-first artifact path sets match exactly');
  for (const artifactPath of expectedArtifactPaths) {
    assert.equal(
      createHash('sha256').update(actualArtifactHtmlByPath[artifactPath]).digest('hex'),
      expectedArtifactSha256ByPath[artifactPath],
      `${activeVersion}:${artifactPath}: approved artifact SHA-256 is exact`,
    );
  }
  const testScriptSource = await readFile(new URL('./test-company-compare-evidence-ui.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(testScriptSource, /if \(assetSha256 !== frozenPilotAssetSha256\[companyId\]\)/, 'no permissive legacy SHA mismatch fallback remains');
  for (const companyId of [...pilotIds, ...firstBatchCompanyIds]) {
    const assetHtml = assetHtmlById[companyId];
    assert.match(assetHtml, /<dt>最終確認日<\/dt>/, `${companyId}: shared freshness-date label`);
    assert.doesNotMatch(assetHtml, /<dt>最終確認<\/dt>/, `${companyId}: no legacy freshness-date label`);
    assert.match(assetHtml, /data-terminology-content/, `${companyId}: shared terminology hook`);
  }
  const compareBytes = Buffer.byteLength(compareHtml);
  const legacyCompareSizeContract = Object.freeze({
    acceptedRawBytes: 691_072,
    growthLimitRatio: 1.05,
    maximumRawBytes: 725_625,
    acceptedReason: 'Official third-batch financial-history expansion adds 18 reported records to the established Compare payload; the preceding accepted output was 667,735 B.',
  });
  const assertLegacyCompareSize = bytes => {
    assert.ok(Number.isSafeInteger(bytes) && bytes >= 0, 'legacy Compare HTML byte count is a non-negative integer');
    assert.ok(bytes <= legacyCompareSizeContract.maximumRawBytes, `legacy Compare HTML ${bytes} B exceeds ${legacyCompareSizeContract.maximumRawBytes} B`);
  };
  assert.equal(legacyCompareSizeContract.growthLimitRatio, 1.05, 'legacy Compare HTML growth limit remains +5%');
  assert.equal(
    Math.floor(legacyCompareSizeContract.acceptedRawBytes * legacyCompareSizeContract.growthLimitRatio),
    legacyCompareSizeContract.maximumRawBytes,
    'legacy Compare HTML maximum derives from the accepted baseline',
  );
  assert.match(legacyCompareSizeContract.acceptedReason, /Official third-batch financial-history expansion adds 18 reported records/, 'legacy Compare HTML baseline records the approved official-financial reason');
  assert.doesNotThrow(() => assertLegacyCompareSize(725_625), 'legacy Compare HTML exact maximum passes');
  assert.throws(() => assertLegacyCompareSize(725_626), /exceeds 725625 B/, 'legacy Compare HTML maximum plus one fails');
  assertLegacyCompareSize(711_003);
  const viteAssetUrlRe = /^((?:https?:\/\/[^/?#]+)?(?:\/[^/?#]+)*\/_astro\/(?:[^/?#]+\/)*)([^/?#]+)\.([A-Za-z0-9_-]{8})(\.(?:css|js|mjs))([?#].*)?$/;
  const normalizeViteAssetFingerprints = html => {
    const normalizeTag = originalTag => {
      if (!/^<[A-Za-z]/.test(originalTag)) return originalTag;
      let tag = originalTag;
      let cursor = 1;
      while (cursor < tag.length && !/[\s/>]/.test(tag[cursor])) cursor++;
      const replacements = [];
      while (cursor < tag.length) {
        while (/\s/.test(tag[cursor] || '')) cursor++;
        if (cursor >= tag.length || tag[cursor] === '/' || tag[cursor] === '>') break;
        const nameStart = cursor;
        while (cursor < tag.length && !/[\s=/>]/.test(tag[cursor])) cursor++;
        if (cursor === nameStart) { cursor++; continue; }
        const name = tag.slice(nameStart, cursor).toLowerCase();
        while (/\s/.test(tag[cursor] || '')) cursor++;
        if (tag[cursor] !== '=') continue;
        cursor++;
        while (/\s/.test(tag[cursor] || '')) cursor++;
        const quote = tag[cursor];
        const valueStart = quote === '"' || quote === "'" ? ++cursor : cursor;
        if (quote === '"' || quote === "'") {
          while (cursor < tag.length && tag[cursor] !== quote) cursor++;
        } else {
          while (cursor < tag.length && !/[\s>]/.test(tag[cursor])) cursor++;
        }
        const valueEnd = cursor;
        if (quote === '"' || quote === "'") cursor++;
        if (name !== 'src' && name !== 'href') continue;
        const match = tag.slice(valueStart, valueEnd).match(viteAssetUrlRe);
        if (match) replacements.push([valueStart, valueEnd, `${match[1]}${match[2]}.HASHHASH${match[4]}${match[5] || ''}`]);
      }
      for (const [start, end, value] of replacements.reverse()) tag = tag.slice(0, start) + value + tag.slice(end);
      return tag;
    };
    let normalized = '';
    let cursor = 0;
    const lowerHtml = html.toLowerCase();
    while (cursor < html.length) {
      const tagStart = html.indexOf('<', cursor);
      if (tagStart < 0) return normalized + html.slice(cursor);
      normalized += html.slice(cursor, tagStart);
      if (html.startsWith('<!--', tagStart)) {
        const commentEnd = html.indexOf('-->', tagStart + 4);
        if (commentEnd < 0) return normalized + html.slice(tagStart);
        normalized += html.slice(tagStart, commentEnd + 3);
        cursor = commentEnd + 3;
        continue;
      }
      let tagEnd = tagStart + 1;
      let quote = null;
      for (; tagEnd < html.length; tagEnd++) {
        const character = html[tagEnd];
        if (quote) { if (character === quote) quote = null; }
        else if (character === '"' || character === "'") quote = character;
        else if (character === '>') { tagEnd++; break; }
      }
      const tag = html.slice(tagStart, tagEnd);
      normalized += normalizeTag(tag);
      cursor = tagEnd;
      const rawTextTag = /^<(script|style)\b/i.exec(tag);
      if (rawTextTag) {
        const closeStart = lowerHtml.indexOf(`</${rawTextTag[1].toLowerCase()}`, cursor);
        if (closeStart < 0) return normalized + html.slice(cursor);
        normalized += html.slice(cursor, closeStart);
        cursor = closeStart;
      }
    }
    return normalized;
  };
  const financialPayloadRe = /(<script id="v04-financial-compare-data" type="application\/json">)[\s\S]*?(<\/script>)/;
  const nonFinancialDigest = html => createHash('sha256')
    .update(normalizeViteAssetFingerprints(html.replace(financialPayloadRe, '$1$2')))
    .digest('hex');
  const boundaryHtml = '<script src="/ai-infrastructure-atlas/_astro/compare.astro_astro_type_script_index_0_lang.ABCDEFGH.js"></script>'
    + '<link href="/ai-infrastructure-atlas/_astro/compare.ABCDEFGH.css">'
    + '<a href="/companies/nxp/">会社</a><p>本文</p>'
    + '<script type="application/json">{"mode":"summary"}</script>'
    + '<script>const literal = \'<a href="/_astro/inline.ABCDEFGH.js">\';</script>'
    + '<script id="v04-financial-compare-data" type="application/json">{"records":[1]}</script>';
  assert.match(normalizeViteAssetFingerprints(boundaryHtml), /compare\.astro_astro_type_script_index_0_lang\.HASHHASH\.js/, 'only the Vite fingerprint is replaced');
  assert.match(normalizeViteAssetFingerprints(boundaryHtml), /<link href="\/ai-infrastructure-atlas\/_astro\/compare\.HASHHASH\.css">/, 'Vite asset path, logical name, extension, tag, and attribute remain intact');
  assert.equal(nonFinancialDigest(boundaryHtml.replace('[1]', '[2]')), nonFinancialDigest(boundaryHtml), 'financial payload changes do not affect the non-financial digest');
  assert.equal(nonFinancialDigest(boundaryHtml.replace('ABCDEFGH.js', 'ZYXWVUTS.js')), nonFinancialDigest(boundaryHtml), 'Vite fingerprint changes do not affect the non-financial digest');
  for (const [description, changed] of [
    ['asset logical name', boundaryHtml.replace('compare.astro_astro_type_script_index_0_lang', 'other-script')],
    ['asset extension', boundaryHtml.replace('ABCDEFGH.js', 'ABCDEFGH.css')],
    ['asset path', boundaryHtml.replace('/ai-infrastructure-atlas/_astro/', '/other-base/_astro/')],
    ['ordinary body text', boundaryHtml.replace('本文', '本分')],
    ['non-financial JSON', boundaryHtml.replace('"summary"', '"expanded"')],
    ['ordinary URL', boundaryHtml.replace('/companies/nxp/', '/companies/amd/')],
    ['inline script', boundaryHtml.replace('inline.ABCDEFGH.js', 'inline.ZYXWVUTS.js')],
  ]) assert.notEqual(nonFinancialDigest(changed), nonFinancialDigest(boundaryHtml), `${description} changes the non-financial digest`);
  const financialPayload = compareHtml.match(financialPayloadRe)?.[0];
  assert.ok(financialPayload, 'Compare retains the isolated financial JSON payload');
  assert.equal(994_090-862_566,131_524,'historical 82-record financial payload increment retained');
  assert.equal(Buffer.byteLength(financialPayload), 995728, 'metadata correction payload measured from original-basis and date updates');
  const diagnosticRegistration = japaneseFirstCopyFixture.atlasExpansionFreshnessTransition.diagnosticCompare;
  const registryAttribute = diagnosticRegistration.financialRegistryAttribute;
  assert.equal(createHash('sha256').update(compareHtml).digest('hex'), diagnosticRegistration.currentCompareSha256, 'current diagnostic raw SHA is independent of historical restoration');
  assert.equal(Buffer.byteLength(compareHtml), diagnosticRegistration.currentBytes);
  const restoreDiagnosticRegistryAttribute = html => {
    assert.equal(html.split(registryAttribute.afterHtml).length - 1, 1, 'the exact financial registry attribute occurs once');
    assert.equal(html.split(registryAttribute.beforeHtml).length - 1, 0, 'the previous registry attribute is absent');
    const restored = html.replace(registryAttribute.afterHtml, registryAttribute.beforeHtml);
    assert.equal(createHash('sha256').update(restored).digest('hex'), diagnosticRegistration.previousCompareSha256, 'restoring only the single exact registry attribute reproduces the previous complete diagnostic raw SHA');
    return restored;
  };
  const previousDiagnosticHtml = restoreDiagnosticRegistryAttribute(compareHtml);
  const previousDiagnosticBytes = Buffer.byteLength(previousDiagnosticHtml);
    assert.equal(registryAttribute.byteIncrease, 838);
  assert.equal(Buffer.byteLength(compareHtml) - Buffer.byteLength(previousDiagnosticHtml), registryAttribute.byteIncrease);
  for (const changed of [
    compareHtml.replace(registryAttribute.afterHtml, ''),
    compareHtml.replace(registryAttribute.afterHtml, registryAttribute.afterHtml + registryAttribute.afterHtml),
    compareHtml.replace(registryAttribute.afterHtml, registryAttribute.afterHtml.replace('microsoft', 'unexpected-company')),
    compareHtml.replace(/href="([^"]+)"/, (_, url) => `href="${url}#unexpected"`),
    compareHtml + ' ',
  ]) {
    assert.notEqual(changed, compareHtml, 'diagnostic negative fixture mutates real bytes');
    assert.throws(() => restoreDiagnosticRegistryAttribute(changed), /registry attribute|complete diagnostic raw SHA/);
  }
  const normalizedNonFinancialHtml = normalizeViteAssetFingerprints(previousDiagnosticHtml.replace(financialPayloadRe, '$1$2'));
  assert.equal(Buffer.byteLength(normalizedNonFinancialHtml), 327_875, 'human UX review adds 190 B of explicit comparison-order and legend markup to the v08 non-financial HTML');
  assert.equal(
    nonFinancialDigest(previousDiagnosticHtml),
    '09b3f701b72f5d59e6a7fc0e38e2268f2fdd779348492f3f78ad25a87e08df4a',
    'Compare non-financial HTML changes only for the declared comparison-order legend; the scoped Vite fingerprint normalization remains unchanged',
  );
  const fifthBatchCompareSizeContract = Object.freeze({
    acceptedRawBytes: 733_398,
    growthLimitRatio: 1.05,
    maximumRawBytes: 770_067,
    acceptedReason: 'Official fifth-batch financial-history expansion adds 21 reported records solely to the financial payload; preceding v04 output was 711,003 B and accepted v05 output is 733,398 B.',
  });
  assert.equal(fifthBatchCompareSizeContract.growthLimitRatio, legacyCompareSizeContract.growthLimitRatio, 'the existing +5% growth ratio is unchanged');
  assert.equal(Math.floor(fifthBatchCompareSizeContract.acceptedRawBytes * fifthBatchCompareSizeContract.growthLimitRatio), fifthBatchCompareSizeContract.maximumRawBytes, 'v05 maximum derives from the measured accepted v05 output');
  assert.equal(872_489 - fifthBatchCompareSizeContract.acceptedRawBytes, 544_877 - 405_786, 'historical v05-to-v08 Compare growth is exactly the added financial payload');
  const assertFifthBatchCompareSize = bytes => {
    assert.ok(Number.isSafeInteger(bytes) && bytes >= 0, 'v05 Compare HTML byte count is a non-negative integer');
    assert.ok(bytes <= fifthBatchCompareSizeContract.maximumRawBytes, `v05 Compare HTML ${bytes} B exceeds ${fifthBatchCompareSizeContract.maximumRawBytes} B`);
  };
  assert.doesNotThrow(() => assertFifthBatchCompareSize(770_067), 'v05 Compare HTML exact maximum passes');
  assert.throws(() => assertFifthBatchCompareSize(770_068), /exceeds 770067 B/, 'v05 Compare HTML maximum plus one fails');
  assert.ok(compareBytes >= fifthBatchCompareSizeContract.acceptedRawBytes, 'v05 Compare HTML remains at or above the measured accepted baseline');
  const seventhBatchCompareSizeContract = Object.freeze({
    acceptedRawBytes: 805_114,
    growthLimitRatio: 1.05,
    maximumRawBytes: 845_369,
    acceptedReason: 'Official seventh-batch financial history adds 29 reported standalone quarters solely to the financial JSON payload; the preceding v06 output was 767,460 B.',
  });
  assert.equal(seventhBatchCompareSizeContract.growthLimitRatio, fifthBatchCompareSizeContract.growthLimitRatio, 'the +5% growth ratio remains unchanged');
  assert.equal(Math.floor(seventhBatchCompareSizeContract.acceptedRawBytes * seventhBatchCompareSizeContract.growthLimitRatio), seventhBatchCompareSizeContract.maximumRawBytes, 'v07 maximum derives from measured output');
  assert.equal(seventhBatchCompareSizeContract.acceptedRawBytes - 767_460, 477_502 - 439_848, 'v07 preserved baseline growth was only financial JSON payload');
  const assertSeventhBatchCompareSize = bytes => {
    assert.ok(Number.isSafeInteger(bytes) && bytes >= 0, 'v07 Compare HTML byte count is a non-negative integer');
    assert.ok(bytes <= seventhBatchCompareSizeContract.maximumRawBytes, `v07 Compare HTML ${bytes} B exceeds ${seventhBatchCompareSizeContract.maximumRawBytes} B`);
  };
  assert.doesNotThrow(() => assertSeventhBatchCompareSize(845_369), 'v07 exact maximum passes');
  assert.throws(() => assertSeventhBatchCompareSize(845_370), /exceeds 845369 B/, 'v07 maximum plus one fails');
  const eighthBatchCompareSizeContract = Object.freeze({
    acceptedRawBytes: 872_489,
    growthLimitRatio: 1.05,
    maximumRawBytes: 916_113,
    acceptedReason: 'Official eighth-batch financial history adds 50 reported standalone quarters solely to the financial JSON payload; the preceding v07 output was 805,114 B.',
  });
  assert.equal(eighthBatchCompareSizeContract.growthLimitRatio, seventhBatchCompareSizeContract.growthLimitRatio, 'the +5% growth ratio remains unchanged');
  assert.equal(Math.floor(eighthBatchCompareSizeContract.acceptedRawBytes * eighthBatchCompareSizeContract.growthLimitRatio), eighthBatchCompareSizeContract.maximumRawBytes, 'v08 maximum derives from measured output');
  assert.equal(872_489 - seventhBatchCompareSizeContract.acceptedRawBytes, 544_877 - 477_502, 'historical v08 Compare growth is only financial JSON payload');
  const assertEighthBatchCompareSize = bytes => {
    assert.ok(Number.isSafeInteger(bytes) && bytes >= 0, 'v08 Compare HTML byte count is a non-negative integer');
    assert.ok(bytes <= eighthBatchCompareSizeContract.maximumRawBytes, `v08 Compare HTML ${bytes} B exceeds ${eighthBatchCompareSizeContract.maximumRawBytes} B`);
  };
  assert.doesNotThrow(() => assertEighthBatchCompareSize(916_113), 'v08 exact maximum passes');
  assert.throws(() => assertEighthBatchCompareSize(916_114), /exceeds 916113 B/, 'v08 maximum plus one fails');
  assert.ok(985_939 < 1_000_000, 'the accepted v10 legacy baseline remained below the former one-million-byte guard');
  assertEighthBatchCompareSize(872_679);
  const ninthBatchCompareSizeContract = Object.freeze({
    acceptedRawBytes: 934_568,
    growthLimitRatio: 1.05,
    maximumRawBytes: 981_296,
    acceptedReason: 'Official ninth-batch financial history adds 45 reported standalone quarters solely to the legacy diagnostic financial JSON payload; the Phase 9 output was 872,679 B.',
  });
  assert.equal(ninthBatchCompareSizeContract.growthLimitRatio, eighthBatchCompareSizeContract.growthLimitRatio, 'the legacy diagnostic +5% growth ratio is unchanged');
  assert.equal(Math.floor(ninthBatchCompareSizeContract.acceptedRawBytes * ninthBatchCompareSizeContract.growthLimitRatio), ninthBatchCompareSizeContract.maximumRawBytes, 'the ninth-batch maximum derives from measured output');
  assert.equal(ninthBatchCompareSizeContract.acceptedRawBytes - 872_679, 606_766 - 544_877, 'historical ninth-batch legacy growth was exactly the added financial payload');
  const assertNinthBatchCompareSize = bytes => {
    assert.ok(Number.isSafeInteger(bytes) && bytes >= 0, 'ninth-batch legacy Compare byte count is a non-negative integer');
    assert.ok(bytes <= ninthBatchCompareSizeContract.maximumRawBytes, `ninth-batch legacy Compare HTML ${bytes} B exceeds ${ninthBatchCompareSizeContract.maximumRawBytes} B`);
  };
  assert.doesNotThrow(() => assertNinthBatchCompareSize(981_296), 'ninth-batch exact maximum passes');
  assert.throws(() => assertNinthBatchCompareSize(981_297), /exceeds 981296 B/, 'ninth-batch maximum plus one fails');
  assertNinthBatchCompareSize(ninthBatchCompareSizeContract.acceptedRawBytes);
  const tenthBatchCompareSizeContract = Object.freeze({
    acceptedRawBytes: 985_939,
    growthLimitRatio: 1.05,
    maximumRawBytes: 1_035_235,
    acceptedReason: 'Official tenth-batch financial history adds 42 standalone quarters to seven companies; the legacy diagnostic HTML grows 51,371 B solely in its financial JSON payload from the Japanese-first 934,568 B baseline. Production on-demand limits remain unchanged.',
  });
  assert.equal(tenthBatchCompareSizeContract.growthLimitRatio, ninthBatchCompareSizeContract.growthLimitRatio, 'the legacy diagnostic +5% ratio remains unchanged');
  assert.equal(Math.floor(tenthBatchCompareSizeContract.acceptedRawBytes * tenthBatchCompareSizeContract.growthLimitRatio), tenthBatchCompareSizeContract.maximumRawBytes, 'v10 maximum derives from the measured output');
  assert.equal(tenthBatchCompareSizeContract.acceptedRawBytes - ninthBatchCompareSizeContract.acceptedRawBytes, 658_137 - 606_766, 'v10 historical legacy growth is exactly the added financial JSON payload');
  const assertTenthBatchCompareSize = bytes => {
    assert.ok(Number.isSafeInteger(bytes) && bytes >= 0, 'v10 legacy Compare byte count is a non-negative integer');
    assert.ok(bytes <= tenthBatchCompareSizeContract.maximumRawBytes, `v10 legacy Compare HTML ${bytes} B exceeds ${tenthBatchCompareSizeContract.maximumRawBytes} B`);
  };
  assert.doesNotThrow(() => assertTenthBatchCompareSize(1_035_235), 'v10 exact maximum passes');
  assert.throws(() => assertTenthBatchCompareSize(1_035_236), /exceeds 1035235 B/, 'v10 maximum plus one fails');
  assert.equal(1_016_825 - 995_498, 689_023 - 667_696, 'the historical v12 diagnostic growth remains exactly financial payload');
  const thirteenthBatchCompareSizeContract = Object.freeze({
    acceptedRawBytes: 1_075_503,
    growthLimitRatio: 1.05,
    maximumRawBytes: 1_129_278,
    acceptedReason: 'Official thirteenth-batch financial history adds 43 standalone quarters to eleven companies; the legacy diagnostic HTML grows 58,678 B solely in its financial JSON payload from the v12 1,016,825 B baseline. Production on-demand limits remain unchanged.',
  });
  assert.equal(thirteenthBatchCompareSizeContract.growthLimitRatio, tenthBatchCompareSizeContract.growthLimitRatio, 'v13 retains the diagnostic +5% ratio');
  assert.equal(Math.floor(thirteenthBatchCompareSizeContract.acceptedRawBytes * thirteenthBatchCompareSizeContract.growthLimitRatio), thirteenthBatchCompareSizeContract.maximumRawBytes, 'v13 maximum derives from measured output');
  assert.equal(thirteenthBatchCompareSizeContract.acceptedRawBytes - 1_016_825, 747_701 - 689_023, 'v13 diagnostic growth is exactly the added financial JSON payload');
  const assertThirteenthBatchCompareSize = bytes => {
    assert.ok(Number.isSafeInteger(bytes) && bytes >= 0, 'v13 diagnostic byte count is a non-negative integer');
    assert.ok(bytes <= thirteenthBatchCompareSizeContract.maximumRawBytes, `v13 legacy Compare HTML ${bytes} B exceeds ${thirteenthBatchCompareSizeContract.maximumRawBytes} B`);
  };
  assert.doesNotThrow(() => assertThirteenthBatchCompareSize(1_129_278), 'v13 exact maximum passes');
  assert.throws(() => assertThirteenthBatchCompareSize(1_129_279), /exceeds 1129278 B/, 'v13 maximum plus one fails');
  assert.equal(1_126_742 - thirteenthBatchCompareSizeContract.acceptedRawBytes, 798_940 - 747_701, 'historical v14 diagnostic growth is exactly the 40-record financial payload increment');
  assertThirteenthBatchCompareSize(1_126_742);
  const fifteenthBatchCompareSizeContract = Object.freeze({
    acceptedRawBytes: 1_159_812,
    growthLimitRatio: 1.05,
    maximumRawBytes: 1_217_802,
    acceptedReason: 'Official fifteenth-batch financial history adds 24 standalone quarters to five companies; legacy diagnostic HTML grows 33,070 B solely in the financial JSON payload from v14 1,126,742 B. Production on-demand limits remain unchanged.',
  });
  assert.equal(fifteenthBatchCompareSizeContract.growthLimitRatio, thirteenthBatchCompareSizeContract.growthLimitRatio, 'v15 retains the diagnostic +5% ratio');
  assert.equal(Math.floor(fifteenthBatchCompareSizeContract.acceptedRawBytes * fifteenthBatchCompareSizeContract.growthLimitRatio), fifteenthBatchCompareSizeContract.maximumRawBytes, 'v15 maximum derives from measured output');
  assert.equal(fifteenthBatchCompareSizeContract.acceptedRawBytes - 1_126_742, 832_010 - 798_940, 'historical v15 diagnostic growth is exactly the 24-record financial payload increment');
  assert.equal(previousDiagnosticBytes - fifteenthBatchCompareSizeContract.acceptedRawBytes, Buffer.byteLength(financialPayload) - 832_010, 'historical v16 and v17 diagnostic growth is confined to the financial payload');
  assert.equal(previousDiagnosticBytes - 1_169_129, Buffer.byteLength(financialPayload) - 841_327, 'historical v17 incremental growth is exactly six Aptiv records in the financial payload');
  assert.equal(previousDiagnosticBytes - 1_177_281, Buffer.byteLength(financialPayload) - 849_479, 'historical v18 incremental growth matches only the eight-record financial payload');
  assert.equal(previousDiagnosticBytes - 1_188_783, Buffer.byteLength(financialPayload) - 860_981, 'the historical 36 B metadata correction changes only the financial payload');
  assert.equal(previousDiagnosticBytes - 1_188_819, Buffer.byteLength(financialPayload) - 861_017, 'historical v19 diagnostic growth is confined to the single Omron financial record');
  assert.equal(1_190_368 - 1_188_819, 862_566 - 861_017, 'historical v19 single-quarter diagnostic increment remains preserved');
  assert.equal(1_321_892-1_190_368,994_090-862_566,'historical maintenance increment retained');
  assert.equal(previousDiagnosticBytes, 1323530, 'historical metadata-corrected diagnostic output is independently reproduced by the exact registry-attribute restoration');
  assert.equal(previousDiagnosticBytes-1_321_892,Buffer.byteLength(financialPayload)-994_090,'historical correction byte increment is only financial provenance payload');
  const assertFifteenthBatchCompareSize = bytes => {
    assert.ok(Number.isSafeInteger(bytes) && bytes >= 0, 'v15 diagnostic byte count is a non-negative integer');
    assert.ok(bytes <= fifteenthBatchCompareSizeContract.maximumRawBytes, `v15 legacy Compare HTML ${bytes} B exceeds ${fifteenthBatchCompareSizeContract.maximumRawBytes} B`);
  };
  assert.doesNotThrow(() => assertFifteenthBatchCompareSize(1_217_802), 'v15 exact maximum passes');
  assert.throws(() => assertFifteenthBatchCompareSize(1_217_803), /exceeds 1217802 B/, 'v15 maximum plus one fails');
  assertFifteenthBatchCompareSize(1_190_368); // Retain the old contract for its historical output.
  const refreshDiagnosticContract = Object.freeze({acceptedRawBytes:1_321_892, growthLimitRatio:1.05, maximumRawBytes:1_387_986});
  assert.equal(refreshDiagnosticContract.growthLimitRatio, fifteenthBatchCompareSizeContract.growthLimitRatio);
  assert.equal(Math.floor(refreshDiagnosticContract.acceptedRawBytes*refreshDiagnosticContract.growthLimitRatio), refreshDiagnosticContract.maximumRawBytes);
  assert.equal(previousDiagnosticBytes-1_190_368, Buffer.byteLength(financialPayload)-862_566, 'the complete historical diagnostic byte increase equals the added financial payload');
  assert.equal(compareBytes-1_190_368, Buffer.byteLength(financialPayload)-862_566 + registryAttribute.byteIncrease, 'the current diagnostic adds only the independently restored registry attribute to that historical financial payload');
  const assertRefreshDiagnosticSize = bytes => {
    assert.ok(Number.isSafeInteger(bytes) && bytes >= 0);
    assert.ok(bytes <= refreshDiagnosticContract.maximumRawBytes, 'refresh diagnostic HTML exceeds 1387986 B');
  };
  assert.doesNotThrow(()=>assertRefreshDiagnosticSize(1_387_986));
  assert.throws(()=>assertRefreshDiagnosticSize(1_387_987), /exceeds 1387986 B/);
  assertRefreshDiagnosticSize(compareBytes);
  assert.match(compareHtml, /id="company-compare-evidence-mount"/, 'built legacy HTML has the empty Evidence mount');
  assert.doesNotMatch(compareHtml, /data-claim-id=/, 'built legacy HTML excludes Company Claim bodies');
  assert.doesNotMatch(compareHtml, /data-relation-id=/, 'built legacy HTML excludes Relation bodies');
  assert.doesNotMatch(compareHtml, /class="evidence-drawer"/, 'built legacy HTML excludes Evidence drawers');
  assert.doesNotMatch(compareHtml, /class="evidence-expanded-financial"/, 'built legacy HTML excludes expanded financial history');
  assert.doesNotMatch(compareHtml, /AIファクトリーの計算・接続層を統合/, 'built legacy HTML excludes a Pilot Claim-specific title');
  assert.ok(relations.every(relation => !compareHtml.includes(relation.statement)), 'built legacy HTML excludes all Relation statements');

  assertWithinBoundary(Buffer.byteLength(shellHtml), onDemandSize.maximumShellRawBytes, 'Evidence shell');
  assert.doesNotMatch(shellHtml, /data-claim-id=|data-relation-id=|class="evidence-drawer"|class="evidence-financial-company"/, 'Evidence shell contains no Company projection bodies');
  assert.match(shellHtml, /"companyManifest"/, 'Evidence shell contains the lightweight manifest');
  const shellPayloadMatch = shellHtml.match(/<script id="compare-evidence-ui-data" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(shellPayloadMatch, 'Evidence shell contains the validated UI payload');
  const shellPayload = JSON.parse(shellPayloadMatch[1]);
  const shellSetIds = shellPayload.sets.map(setRecord => setRecord.setId);
  assert.deepEqual(shellSetIds, ['set-a', 'set-b', 'first-batch-stage-1', 'first-batch-stage-2', 'first-batch-stage-3', 'first-batch-stage-4'], 'shell payload keeps only the six selectable 2–4 Company presentation sets');
  assert.ok(shellPayload.sets.every(setRecord => setRecord.orderedCompanyIds.length >= 2 && setRecord.orderedCompanyIds.length <= 4), 'every shell presentation set has two to four Companies');
  assert.equal((shellHtml.match(/data-financial-set-id=/g) ?? []).length, 6, 'shell renders Financial status for the six selectable presentation sets only');
  assert.equal((shellHtml.match(/data-quality-set-id=/g) ?? []).length, 6, 'shell renders Data Quality status for the six selectable presentation sets only');
  assert.doesNotMatch(shellHtml, /remaining-rollout-batch-[12]/, '20-Company rollout set status is absent from the shell');
  assert.match(controller, /const selectionReady = state\.selectedIds\.length >= 2/, 'single-Company selections retain the existing empty-state boundary');
  assert.match(controller, /empty\.hidden = selectionReady/, 'single-Company selections keep the compare empty prompt');
  for (const copy of [
    expectedProductPortfolioSummaries.nvidia.title,
    expectedProductPortfolioSummaries.broadcom.title,
    expectedProductPortfolioSummaries['lam-research'].title,
    expectedProductPortfolioSummaries['tokyo-electron'].title,
    ...firstBatchCompanies.map(record => record.productPortfolio.title),
    ...remainingBatch1Companies.map(record => record.productPortfolio.title),
    ...remainingBatch2Companies.map(record => record.productPortfolio.title),
    ...remainingBatch3Companies.map(record => record.productPortfolio.title),
    ...remainingBatch4Companies.map(record => record.productPortfolio.title),
  ]) {
    assert.ok(!controllerAsset.includes(copy), 'new Product portfolio copy remains inside Company assets, not the shared controller');
  }
  assert.deepEqual(Object.keys(assetHtmlById), supportedIds, 'built Company assets cover exactly the supported one hundred');
  assert.equal((shellHtml.match(/"companyId":/g) ?? []).length, 100, 'lightweight manifest contains exactly one hundred Company entries');
  assert.doesNotMatch(shellHtml, /id="v04-financial-compare-data"/, 'production on-demand shell never embeds the legacy all-company financial payload');
  for (const companyId of supportedIds) {
    const assetHtml = assetHtmlById[companyId];
    assert.equal((assetHtml.match(/data-company-compare-asset/g) ?? []).length, 1, `${companyId}: one asset envelope`);
    assert.match(assetHtml, new RegExp(`data-company-id="${companyId}"`), `${companyId}: asset identity matches route`);
    const embeddedCompanyIds = [...assetHtml.matchAll(/data-company-id="([^"]+)"/g)].map(match => match[1]);
    assert.ok(embeddedCompanyIds.every(id => id === companyId), `${companyId}: asset contains no other Company projection`);
    assertWithinBoundary(Buffer.byteLength(assetHtml), onDemandSize.maximumCompanyAssetRawBytes, `${companyId}: individual raw asset`);
    assertWithinBoundary(gzipSync(assetHtml).byteLength, onDemandSize.maximumCompanyAssetGzipBytes, `${companyId}: individual gzip asset`);
  }
  for (const companyId of [...remainingBatch1CompanyIds, ...remainingBatch2CompanyIds, ...remainingBatch3CompanyIds, ...remainingBatch4CompanyIds]) {
    const assetHtml = assetHtmlById[companyId];
    assert.match(assetHtml, /<template data-company-slot="financial"[^>]*data-has-content="true"/, `${companyId}: canonical primary Financial projection is available`);
    assert.match(assetHtml, /<template data-company-slot="expanded-financial">[\s\S]*?class="evidence-financial-scroll"/, `${companyId}: canonical detailed Financial projection is available`);
    assert.match(assetHtml, /一次資料を開く/, `${companyId}: Financial source remains available`);
  }
  const shellGzipBytes = gzipSync(shellHtml).byteLength;
  const shellRawBytes = Buffer.byteLength(shellHtml);
  const assetRawBytesById = Object.fromEntries(supportedIds.map(id => [id, Buffer.byteLength(assetHtmlById[id])]));
  const assetGzipBytesById = Object.fromEntries(supportedIds.map(id => [id, gzipSync(assetHtmlById[id]).byteLength]));
  let maximumCombination = { ids: [], rawBytes: 0, gzipBytes: 0 };
  let inspectedCombinations = 0;
  const visitCombination = (start, selectedIds, rawBytes, gzipBytes) => {
    if (selectedIds.length >= 1) {
      inspectedCombinations += 1;
      assertWithinBoundary(rawBytes, onDemandSize.maximumColdLoadRawBytes, `${selectedIds.join('+')}: 1-4 Company initial raw payload`);
      if (rawBytes > maximumCombination.rawBytes) maximumCombination = { ids: [...selectedIds], rawBytes, gzipBytes };
    }
    if (selectedIds.length === 4) return;
    for (let index = start; index < supportedIds.length; index += 1) {
      const companyId = supportedIds[index];
      selectedIds.push(companyId);
      visitCombination(index + 1, selectedIds, rawBytes + assetRawBytesById[companyId], gzipBytes + assetGzipBytesById[companyId]);
      selectedIds.pop();
    }
  };
  visitCombination(0, [], shellRawBytes, shellGzipBytes);
  assert.equal(inspectedCombinations, 4_087_975, 'all 100 supported Company combinations of one to four Companies are inspected');
  for (const setId of ['set-a', 'set-b']) {
    const setIds = fixture.setCompanyIds[setId];
    const setHtml = setIds.map(id => assetHtmlById[id]).join('\n');
    const setRawBytes = Buffer.byteLength(shellHtml) + Buffer.byteLength(setHtml);
    assertWithinBoundary(setRawBytes, onDemandSize.maximumSetRawBytes, `${setId}: initial shell plus selected assets`);
    const summaryEntryMarkers = (setHtml.match(/class="evidence-(?:claim|relation)-entry(?: [^"]*)?"[^>]*data-summary="show"/g) ?? []).length;
    const hiddenSummaryPortfolioMarkers = (setHtml.match(/class="evidence-claim-entry evidence-product-portfolio-summary"[^>]*data-summary="show"/g) ?? []).length;
    const summaryMarkers = summaryEntryMarkers - hiddenSummaryPortfolioMarkers;
    const expandedMarkers = (setHtml.match(/class="evidence-(?:claim|relation)-entry(?: [^"]*)?"/g) ?? []).length;
    assert.equal(summaryMarkers, setId === 'set-a' ? 16 : 23, `${setId}: summary marker count follows the reviewed Product-entry contract`);
    assert.equal(expandedMarkers, setId === 'set-a' ? 21 : 36, `${setId}: expanded marker count follows the reviewed Product-entry contract`);
    assert.equal((setHtml.match(/data-product-description=/g) ?? []).length, setId === 'set-a' ? 6 : 9, `${setId}: expanded Product-description count is unchanged`);
  }

  const claimMarkers = (fragmentHtml.match(/data-claim-id=/g) ?? []).length;
  const claimMarkerIds = [...fragmentHtml.matchAll(/data-claim-id="([^"]+)"/g)].map(match => match[1]);
  const relationMarkers = (fragmentHtml.match(/data-relation-id=/g) ?? []).length;
  const renderedMarkerButtons = (fragmentHtml.match(/class="evidence-marker"/g) ?? []).length;
  const drawers = [...fragmentHtml.matchAll(/<dialog class="evidence-drawer" id="([^"]+)"/g)].map(match => match[1]);
  assert.equal(claimMarkers, 34, 'fragment includes all canonical Claim entries');
  assert.equal(new Set(claimMarkerIds).size, claimMarkerIds.length, 'detail content has no duplicate Claim entries');
  assert.deepEqual([...claimMarkerIds].sort(), projectedClaimIds, 'detail content has no missing Claim entry');
  assert.equal(relationMarkers, 19, 'fragment includes all canonical Relation entries');
  assert.equal(renderedMarkerButtons, 57, 'fragment renders 57 marker controls after four Tokyo Electron Product entries share the existing group Evidence');
  assert.equal(drawers.length, 53, 'fragment keeps one drawer per unique canonical Claim or Relation grounding');
  assert.equal(new Set(drawers).size, drawers.length, 'fragment has no duplicate drawer IDs');
  assert.match(fragmentHtml, /data-pagefind-ignore="all"/, 'built Company assets are outside the Pagefind corpus');
  assert.equal((fragmentHtml.match(/data-company-order-label/g) ?? []).length, 35, 'seven matrix sections retain five repeated company identity labels');
  assert.match(fragmentHtml, /Applied Materials（アプライド・マテリアルズ）/, 'built Set B has the exact Japanese Applied Materials name');
  assert.match(fragmentHtml, /統合材料ソリューション（Integrated Materials Solution）/, 'general Japanese term precedes the formal English name');
  assert.match(fragmentHtml, /米国オレゴン州チュアラティン/, 'mixed-language geography is localized');
  assert.doesNotMatch(fragmentHtml, /オレゴン州Tualatin/, 'mixed-language geography is absent');
  assert.doesNotMatch(fragmentHtml, /正規化した位置|正規化した製品カテゴリ|正規化された位置/, 'built primary UI contains no normalization terminology');
  assert.doesNotMatch(fragmentHtml, /products[：:]/, 'built primary UI contains no raw products field label');
  assert.doesNotMatch(fragmentHtml, /関係データ：収録なし/, 'built primary UI contains no Relation collection-state message');
  const primaryFragmentHtml = fragmentHtml.replace(/<dialog class="evidence-drawer"[\s\S]*?<\/dialog>/g, '');
  for (const phrase of displayFixture.prohibitedPrimaryPhrases) {
    assert.ok(!primaryFragmentHtml.includes(phrase), `built primary UI omits editorial phrase: ${phrase}`);
  }
  assert.match(primaryFragmentHtml, />事実</, 'built primary UI retains the Fact label');
  assert.match(primaryFragmentHtml, />Atlasの見方</, 'built primary UI identifies Atlas Analysis with the reviewed label');
  assert.match(fragmentHtml, /バリューチェーン上の位置/, 'built matrix retains the approved value-chain label');
  assert.match(fragmentHtml, /<strong[^>]*>半導体製造<\/strong>/, 'supply-chain position is presented as the value without an internal subheading');
  const productDescriptionInstances = [...fragmentHtml.matchAll(/data-product-description="([^"]+)"/g)].map(match => match[1]);
  assert.equal(productDescriptionInstances.length, 15, 'expanded mode contains 11 Relation-backed and four Claim-backed Product descriptions');
  assert.deepEqual([...new Set(productDescriptionInstances)].sort(), productIds, 'built descriptions cover all 11 canonical Product IDs');
  assert.ok(productDescriptionInstances.every(productId => fragmentHtml.includes(compareProductDisplayDescriptions[productId].description)), 'built Product descriptions use only fixture-locked copy');
  assert.match(fragmentHtml, /class="evidence-product-description" data-expanded-only data-product-description=/, 'Product descriptions are expanded-only');
  for (const companyId of companyCompareProductPortfolioCompanyIds) {
    const productTemplate = assetHtmlById[companyId].match(/<template data-company-slot="key-products"[\s\S]*?<\/template>/)?.[0] ?? '';
    const expected = resolveCompanyCompareProductPortfolioSummary(companyId, portfolioGroundingIds, japaneseFirstOverlayEntries);
    assert.match(productTemplate, /class="evidence-claim-entry evidence-product-portfolio-summary"/, `${companyId}: Product summary uses the shared portfolio class`);
    assert.match(productTemplate, /data-product-portfolio-summary="true" data-summary-visible="false" data-expanded-visible="true"/, `${companyId}: Product title and body are expanded-only`);
    assert.ok(productTemplate.includes(`>${expected.title}</h3>`), `${companyId}: reviewed Product portfolio title is rendered`);
    assert.ok(productTemplate.includes(`${expected.body}<button class="evidence-marker"`), `${companyId}: reviewed Product portfolio body owns its Evidence marker`);
    const stageRecord = [...firstBatchCompanies, ...remainingBatch1Companies, ...remainingBatch2Companies, ...remainingBatch3Companies, ...remainingBatch4Companies].find(record => record.companyId === companyId);
    assert.equal(
      (productTemplate.match(new RegExp(`data-evidence-open="evidence-${expected.groundingId}"`, 'g')) ?? []).length,
      companyId === 'tokyo-electron' ? 5 : stageRecord ? stageRecord.productEntries.length + 1 : 1,
      `${companyId}: Product portfolio Evidence is exposed at every reviewed Product entry`,
    );
    assert.doesNotMatch(productTemplate, /<h3>製品構成<\/h3>|下記の製品カテゴリを提供する。|<h3>主な製品<\/h3>|以下の製品を提供する。/, `${companyId}: no generic Product fallback is rendered`);
    assert.equal((productTemplate.match(/evidence-product-entry-boundary/g) ?? []).length, 1, `${companyId}: one shared Summary/Expanded Product boundary is rendered`);
  }
  const tokyoAssetHtml = assetHtmlById['tokyo-electron'];
  const tokyoRoleTemplate = tokyoAssetHtml.match(/<template data-company-slot="ai-role"[\s\S]*?<\/template>/)?.[0] ?? '';
  const tokyoProductsTemplate = tokyoAssetHtml.match(/<template data-company-slot="key-products"[\s\S]*?<\/template>/)?.[0] ?? '';
  assert.match(tokyoRoleTemplate, /<h3 class="evidence-subsection-title">バリューチェーン上の位置<\/h3>/, 'Tokyo Electron retains the approved value-chain subsection');
  assert.match(tokyoRoleTemplate, /data-expanded-only><h3>半導体前工程製造装置の供給層<\/h3><p class="claim-statement">先端ロジックとメモリ向けに、幅広い半導体前工程製造装置を供給する。<\/p>/, 'Tokyo Electron expanded role retains the reviewed title and description without a duplicate marker');
  assert.match(tokyoRoleTemplate, /class="pilot-claim pilot-claim-list[^"]*"[^>]*><p class="claim-statement claim-statement-list"[^>]*><strong[^>]*>半導体製造<\/strong><button class="evidence-marker"/, 'Tokyo Electron supply-chain position uses the common list entry renderer');
  assert.equal((tokyoRoleTemplate.match(/data-evidence-open="evidence-tokyo-electron-value-chain"/g) ?? []).length, 1, 'Tokyo Electron position has exactly one Evidence marker in summary and expanded DOM');
  assert.match(tokyoRoleTemplate, /<dt>対象範囲<\/dt><dd>企業全体<\/dd>/, 'Tokyo Electron position exposes only existing scope metadata');
  assert.match(tokyoRoleTemplate, /<dt>更新状況<\/dt><dd>確認期限内<\/dd>/, 'Tokyo Electron position exposes derived existing freshness metadata');
  assert.doesNotMatch(tokyoProductsTemplate, /<h3>主な製品<\/h3>/, 'Tokyo Electron has no repeated Product heading');
  assert.match(tokyoProductsTemplate, /<h3[^>]*>前工程の主要工程を幅広くカバー<\/h3><p class="claim-statement"[^>]*>塗布・現像、エッチング、成膜、洗浄の各工程に対応する装置を展開する。<button class="evidence-marker"/, 'Tokyo Electron uses the reviewed Product portfolio summary in expanded mode');
  assert.equal((tokyoProductsTemplate.match(/data-evidence-open="evidence-tokyo-electron-products"/g) ?? []).length, 5, 'Tokyo Electron keeps the portfolio marker and exposes the same Evidence from all four Product entries');
  assert.equal((tokyoProductsTemplate.match(/data-product-grounding-id="tokyo-electron-products"/g) ?? []).length, 4, 'all four Tokyo Electron Product entries share the reviewed grounding Claim');
  const tokyoProductEpistemicNotes = tokyoProductsTemplate.match(/<div class="evidence-epistemic-notes">[\s\S]*?<\/div>/)?.[0] ?? '';
  assert.doesNotMatch(tokyoProductEpistemicNotes, /data-evidence-open|evidence-marker/, 'the Fact label does not own an isolated Evidence marker');
  const tokyoProductIds = [...tokyoProductsTemplate.matchAll(/class="evidence-relation-entry evidence-product-entry evidence-claim-backed-product-entry" data-canonical-id="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(tokyoProductIds, compareProductIdsByClaimId['tokyo-electron-products'], 'Tokyo Electron keeps all four Product entries in canonical reviewed order');
  assert.deepEqual(
    [...tokyoProductsTemplate.matchAll(/data-product-grounding-id="tokyo-electron-products"[^>]*data-summary="show"><article class="pilot-claim pilot-claim-list pilot-claim-compact"[^>]*><p class="claim-statement claim-statement-list"><strong>([^<]+)<\/strong><button class="evidence-marker"/g)].map(match => match[1]),
    ['塗布・現像装置', '半導体エッチング装置', '半導体成膜装置', 'ウェーハ洗浄装置'],
    'Tokyo Electron keeps all four Product names inline with their Evidence markers',
  );
  assert.equal((tokyoProductsTemplate.match(/class="evidence-product-description" data-expanded-only/g) ?? []).length, 4, 'Tokyo Electron uses four common expanded Product entries');
  assert.match(tokyoProductsTemplate, /class="evidence-claim-backed-product-list evidence-product-entry-boundary"/, 'Tokyo Electron applies the shared boundary to its Claim-backed Product list wrapper');
  const lamProductsTemplate = assetHtmlById['lam-research'].match(/<template data-company-slot="key-products"[\s\S]*?<\/template>/)?.[0] ?? '';
  assert.match(lamProductsTemplate, /class="evidence-relation-entry evidence-product-entry-boundary"/, 'Lam Research applies the same shared boundary to its first Relation-backed Product entry');
  assert.match(lamProductsTemplate, /<article class="pilot-claim pilot-claim-list pilot-claim-compact"[^>]*>[\s\S]*?<p class="claim-statement claim-statement-list"[^>]*><strong[^>]*>半導体成膜装置<\/strong><button class="evidence-marker"/, 'Lam Research uses the shared inline Product marker hierarchy');
  assert.match(tokyoProductsTemplate, /<article class="pilot-claim pilot-claim-list pilot-claim-compact"[^>]*>[\s\S]*?<p class="claim-statement claim-statement-list"[^>]*><strong[^>]*>塗布・現像装置<\/strong><button class="evidence-marker"/, 'Tokyo Electron uses the same inline Product marker hierarchy as Lam Research');
  const stageExpectedMarkers = {
    amd: { summary: 9, expanded: 11 }, vertiv: { summary: 9, expanded: 11 }, tsmc: { summary: 6, expanded: 8 },
    kioxia: { summary: 8, expanded: 10 }, amphenol: { summary: 12, expanded: 14 },
    aptiv: { summary: 8, expanded: 10 }, advantest: { summary: 8, expanded: 10 },
    'asm-international': { summary: 11, expanded: 13 }, 'air-liquide': { summary: 8, expanded: 10 },
    'analog-devices': { summary: 8, expanded: 10 }, abb: { summary: 9, expanded: 11 },
    globalfoundries: { summary: 8, expanded: 10 }, micron: { summary: 8, expanded: 10 },
    arista: { summary: 9, expanded: 11 }, bosch: { summary: 8, expanded: 10 },
  };
  for (const record of firstBatchCompanies) {
    const assetHtml = assetHtmlById[record.companyId];
    const summaryEntryMarkers = (assetHtml.match(/class="evidence-(?:claim|relation)-entry(?: [^"]*)?"[^>]*data-summary="show"/g) ?? []).length;
    const hiddenSummaryPortfolioMarkers = (assetHtml.match(/class="evidence-claim-entry evidence-product-portfolio-summary"[^>]*data-summary="show"/g) ?? []).length;
    const summaryMarkers = summaryEntryMarkers - hiddenSummaryPortfolioMarkers;
    const expandedMarkers = (assetHtml.match(/class="evidence-(?:claim|relation)-entry(?: [^"]*)?"/g) ?? []).length;
    assert.deepEqual({ summary: summaryMarkers, expanded: expandedMarkers }, stageExpectedMarkers[record.companyId], `${record.companyId}: Summary / Expanded marker counts are deterministic`);
    assert.equal((assetHtml.match(/data-relation-id=/g) ?? []).length, 0, `${record.companyId}: display-only asset adds no Relation`);
    assert.equal((assetHtml.match(/data-product-grounding-id=/g) ?? []).length, record.productEntries.length, `${record.companyId}: every display Product has one inline grounding marker`);
    assert.match(assetHtml, new RegExp(`<dialog class="evidence-drawer" id="evidence-${record.productPortfolio.groundingId}"`), `${record.companyId}: Product markers resolve the existing Evidence drawer`);
    for (const entry of record.productEntries) {
      assert.match(assetHtml, new RegExp(`<strong>${entry.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}<\\/strong><button class="evidence-marker"`), `${entry.canonicalId}: Product marker is inline after its name`);
    }
    const primaryAssetHtml = assetHtml.replace(/<dialog class="evidence-drawer"[\s\S]*?<\/dialog>/g, '');
    assert.equal((primaryAssetHtml.match(/<h3>製品構成<\/h3>|下記の製品カテゴリを提供する。/g) ?? []).length, 0, `${record.companyId}: generic Product fallback is absent`);
  }
  const stageFinancialHtml = firstBatchStage1CompanyIds.map(companyId => {
    const match = assetHtmlById[companyId].match(/<template data-company-slot="expanded-financial">([\s\S]*?)<\/template>/);
    assert.ok(match, `${companyId}: detailed Financial template is present`);
    return match[1];
  }).join('\n');
  assert.equal((stageFinancialHtml.match(/class="evidence-financial-scroll"/g) ?? []).length, 3, 'all three Stage 1 Companies expose existing expanded Financial history');
  assert.match(stageFinancialHtml, /会計基準：台湾IFRS（連結）/, 'TSMC Financial accounting basis is localized without changing canonical data');
  assert.match(stageFinancialHtml, /売上高<br>（十億台湾ドル）/, 'TSMC Financial amount unit is localized and kept indivisible without FX conversion');
  assert.match(stageFinancialHtml, />2026年 第2四半期</, 'Stage 1 quarter labels are localized from existing canonical periods');
  for (const companyId of firstBatchStage1CompanyIds) {
    const financialTemplate = assetHtmlById[companyId].match(/<template data-company-slot="financial"[\s\S]*?<\/template>/)?.[0] ?? '';
    const expected = displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? displayFixture.fifteenthBatchPrimaryFinancialRow[companyId] ?? displayFixture.thirteenthBatchPrimaryFinancialRow[companyId] ?? displayFixture.twelfthBatchPrimaryFinancialRow[companyId] ?? displayFixture.eleventhBatchPrimaryFinancialRow[companyId] ?? displayFixture.stage1FinancialRow.companies[companyId];
    assert.match(financialTemplate, /data-has-content="true"/, `${companyId}: primary Financial slot is available`);
    assert.ok(financialTemplate.includes(`<strong>${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).displayValue}</strong>`), `${companyId}: primary Financial value is canonical`);
    assert.ok(financialTemplate.includes(`${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).periodLabel} · ${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).accountingBasis}`), `${companyId}: primary Financial period and basis are canonical`);
    assert.ok(financialTemplate.includes('一次資料を開く'), `${companyId}: primary Financial Source remains linked`);
  }
  const stage2FinancialHtml = firstBatchStage2CompanyIds.map(companyId => {
    const match = assetHtmlById[companyId].match(/<template data-company-slot="expanded-financial">([\s\S]*?)<\/template>/);
    assert.ok(match, `${companyId}: Stage 2 detailed Financial template is present`);
    return match[1];
  }).join('\n');
  assert.equal((stage2FinancialHtml.match(/class="evidence-financial-scroll"/g) ?? []).length, 4, 'all four Stage 2 Companies expose canonical expanded Financial history');
  assert.equal((stage2FinancialHtml.match(/会計基準：国際財務報告基準（IFRS）/g) ?? []).length, 2, 'Kioxia and Advantest use the reviewed IFRS presentation label');
  for (const companyId of firstBatchStage2CompanyIds) {
    const financialTemplate = assetHtmlById[companyId].match(/<template data-company-slot="financial"[\s\S]*?<\/template>/)?.[0] ?? '';
    const expected = displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? displayFixture.eighteenthBatchPrimaryFinancialRow[companyId] ?? displayFixture.seventeenthBatchPrimaryFinancialRow[companyId] ?? displayFixture.fifteenthBatchPrimaryFinancialRow[companyId] ?? displayFixture.thirteenthBatchPrimaryFinancialRow[companyId] ?? displayFixture.stage2FinancialRow.companies[companyId];
    assert.match(financialTemplate, /data-has-content="true"/, `${companyId}: Stage 2 primary Financial slot is available`);
    assert.ok(financialTemplate.includes(`<strong>${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).displayValue}</strong>`), `${companyId}: Stage 2 primary Financial value is canonical`);
    assert.ok(financialTemplate.includes(`${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).periodLabel} · ${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).accountingBasis}`), `${companyId}: Stage 2 primary Financial period and basis are canonical`);
    assert.ok(financialTemplate.includes('一次資料を開く'), `${companyId}: Stage 2 primary Financial Source remains linked`);
  }
  const stage3FinancialHtml = firstBatchStage3CompanyIds.map(companyId => {
    const match = assetHtmlById[companyId].match(/<template data-company-slot="expanded-financial">([\s\S]*?)<\/template>/);
    assert.ok(match, `${companyId}: Stage 3 detailed Financial template is present`);
    return match[1];
  }).join('\n');
  assert.equal((stage3FinancialHtml.match(/class="evidence-financial-scroll"/g) ?? []).length, 4, 'all four Stage 3 Companies expose canonical expanded Financial history');
  assert.match(stage3FinancialHtml, /会計基準：国際財務報告基準（IFRS・連結）/, 'Air Liquide uses the reviewed IFRS consolidated presentation label');
  assert.equal((stage3FinancialHtml.match(/売上高<br>（百万ユーロ）/g) ?? []).length, 2, 'ASM International and Air Liquide use the shared EUR:million presentation label');
  for (const companyId of firstBatchStage3CompanyIds) {
    const financialTemplate = assetHtmlById[companyId].match(/<template data-company-slot="financial"[\s\S]*?<\/template>/)?.[0] ?? '';
    const expected = displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? displayFixture.fifteenthBatchPrimaryFinancialRow[companyId] ?? displayFixture.thirteenthBatchPrimaryFinancialRow[companyId] ?? displayFixture.tenthBatchPrimaryFinancialRow[companyId] ?? displayFixture.ninthBatchPrimaryFinancialRow[companyId] ?? displayFixture.stage3FinancialRow.companies[companyId];
    assert.match(financialTemplate, /data-has-content="true"/, `${companyId}: Stage 3 primary Financial slot is available`);
    assert.ok(financialTemplate.includes(`<strong>${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).displayValue}</strong>`), `${companyId}: Stage 3 primary Financial value is canonical`);
    assert.ok(financialTemplate.includes(`${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).periodLabel} · ${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).accountingBasis}`), `${companyId}: Stage 3 primary Financial period and basis are canonical`);
    assert.ok(financialTemplate.includes('一次資料を開く'), `${companyId}: Stage 3 primary Financial Source remains linked`);
  }
  const stage4FinancialHtml = firstBatchStage4CompanyIds.map(companyId => {
    const match = assetHtmlById[companyId].match(/<template data-company-slot="expanded-financial">([\s\S]*?)<\/template>/);
    assert.ok(match, `${companyId}: Stage 4 detailed Financial template is present`);
    return match[1];
  }).join('\n');
  assert.equal((stage4FinancialHtml.match(/class="evidence-financial-scroll"/g) ?? []).length, 4, 'all four Stage 4 Companies expose canonical expanded Financial history');
  assert.match(stage4FinancialHtml, /会計基準：EU採択の国際財務報告基準（IFRS・連結）/, 'Bosch uses the reviewed EU-adopted IFRS presentation label');
  assert.match(stage4FinancialHtml, /売上高<br>（百万ユーロ）/, 'Bosch uses the shared EUR:million presentation label');
  for (const companyId of firstBatchStage4CompanyIds) {
    const financialTemplate = assetHtmlById[companyId].match(/<template data-company-slot="financial"[\s\S]*?<\/template>/)?.[0] ?? '';
    const expected = displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? displayFixture.fifteenthBatchPrimaryFinancialRow[companyId] ?? displayFixture.thirteenthBatchPrimaryFinancialRow[companyId] ?? displayFixture.twelfthBatchPrimaryFinancialRow[companyId] ?? displayFixture.eleventhBatchPrimaryFinancialRow[companyId] ?? displayFixture.stage4FinancialRow.companies[companyId];
    assert.match(financialTemplate, /data-has-content="true"/, `${companyId}: Stage 4 primary Financial slot is available`);
    assert.ok(financialTemplate.includes(`<strong>${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).displayValue}</strong>`), `${companyId}: Stage 4 primary Financial value is canonical`);
    assert.ok(financialTemplate.includes(`${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).periodLabel} · ${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).accountingBasis}`), `${companyId}: Stage 4 primary Financial period and basis are canonical`);
    assert.ok(financialTemplate.includes('一次資料を開く'), `${companyId}: Stage 4 primary Financial Source remains linked`);
  }
  const remainingBatch4FinancialHtml = remainingBatch4CompanyIds.map(companyId => {
    const match = assetHtmlById[companyId].match(/<template data-company-slot="expanded-financial">([\s\S]*?)<\/template>/);
    assert.ok(match, `${companyId}: Remaining rollout Batch 4 detailed Financial template is present`);
    return match[1];
  }).join('\n');
  assert.equal((remainingBatch4FinancialHtml.match(/class="evidence-financial-scroll"/g) ?? []).length, 20, 'all twenty Remaining rollout Batch 4 Companies expose canonical expanded Financial history');
  for (const companyId of remainingBatch4CompanyIds) {
    const financialTemplate = assetHtmlById[companyId].match(/<template data-company-slot="financial"[\s\S]*?<\/template>/)?.[0] ?? '';
    const expected = displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? displayFixture.eighteenthBatchPrimaryFinancialRow[companyId] ?? displayFixture.fifteenthBatchPrimaryFinancialRow[companyId] ?? displayFixture.thirteenthBatchPrimaryFinancialRow[companyId] ?? displayFixture.twelfthBatchPrimaryFinancialRow[companyId] ?? displayFixture.eleventhBatchPrimaryFinancialRow[companyId] ?? displayFixture.tenthBatchPrimaryFinancialRow[companyId] ?? displayFixture.ninthBatchPrimaryFinancialRow[companyId] ?? displayFixture.eighthBatchPrimaryFinancialRow[companyId] ?? displayFixture.sixthBatchPrimaryFinancialRow[companyId] ?? displayFixture.remainingBatch4FinancialRow.companies[companyId];
    assert.match(financialTemplate, /data-has-content="true"/, `${companyId}: Remaining rollout Batch 4 primary Financial slot is available`);
    assert.ok(financialTemplate.includes(`<strong>${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).displayValue}</strong>`), `${companyId}: Remaining rollout Batch 4 primary Financial value is canonical`);
    assert.ok(financialTemplate.includes(`${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).periodLabel} · ${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).accountingBasis}`), `${companyId}: Remaining rollout Batch 4 primary Financial period and basis are canonical`);
    assert.ok(financialTemplate.includes('一次資料を開く'), `${companyId}: Remaining rollout Batch 4 primary Financial Source remains linked`);
  }
  const sixthBatchFinancialHistory = [...compareFinancialHistory, ...await readJson('../src/data/financial-history-v05-batch09.json')];
  for (const [companyId, expected] of Object.entries(displayFixture.sixthBatchPrimaryFinancialRow)) {
    const records = sixthBatchFinancialHistory.filter(record => record.companyId === companyId).sort((left, right) =>
      left.endDate.localeCompare(right.endDate) || Number(left.periodType === 'quarterly') - Number(right.periodType === 'quarterly'));
    const latest = records.at(-1);
    assert.equal(records.length, expected.recordCount, `${companyId}: all annual and quarterly records remain available`);
    assert.deepEqual({
      displayValue: `${Number(latest.metrics.operatingMargin.value).toLocaleString('ja-JP', { maximumFractionDigits: 1 })}%`,
      periodLabel: latest.periodLabel,
      accountingBasis: latest.accountingBasis,
      sourceId: latest.sourceId,
    }, {
      displayValue: expected.displayValue,
      periodLabel: expected.periodLabel,
      accountingBasis: expected.accountingBasis,
      sourceId: expected.sourceId,
    }, `${companyId}: latest sixth-batch primary row comes from canonical financial history`);
    const financialTemplate = assetHtmlById[companyId].match(/<template data-company-slot="financial"[\s\S]*?<\/template>/)?.[0] ?? '';
    const currentExpected = displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? displayFixture.fifteenthBatchPrimaryFinancialRow[companyId] ?? displayFixture.eleventhBatchPrimaryFinancialRow[companyId] ?? expected;
    assert.ok(financialTemplate.includes(`<strong>${currentExpected.displayValue}</strong>`), `${companyId}: primary row shows the reported latest quarter`);
    assert.ok(financialTemplate.includes(`${currentExpected.periodLabel} · ${currentExpected.accountingBasis}`), `${companyId}: primary row preserves period and accounting basis`);
    assert.ok(financialTemplate.includes('一次資料を開く'), `${companyId}: primary row links its official source`);
  }
  const seventhBatchFinancialHistory = [
    ...sixthBatchFinancialHistory,
    ...await readJson('../src/data/financial-history-v04-batch18.json'),
    ...await readJson('../src/data/financial-history-v05-batch10.json'),
  ];
  for (const [companyId, expected] of Object.entries(displayFixture.seventhBatchPrimaryFinancialRow)) {
    const records = seventhBatchFinancialHistory.filter(record => record.companyId === companyId).sort((left, right) =>
      left.endDate.localeCompare(right.endDate) || Number(left.periodType === 'quarterly') - Number(right.periodType === 'quarterly'));
    const latest = records.at(-1);
    assert.equal(records.length, expected.recordCount, `${companyId}: all annual and quarterly records remain available`);
    assert.deepEqual({
      displayValue: `${Number(latest.metrics.operatingMargin.value).toLocaleString('ja-JP', { maximumFractionDigits: 1 })}%`,
      periodLabel: latest.periodLabel,
      accountingBasis: latest.accountingBasis,
      sourceId: latest.sourceId,
    }, {
      displayValue: expected.displayValue,
      periodLabel: expected.periodLabel,
      accountingBasis: expected.accountingBasis,
      sourceId: expected.sourceId,
    }, `${companyId}: latest seventh-batch primary row comes from canonical financial history`);
    const financialTemplate = assetHtmlById[companyId].match(/<template data-company-slot="financial"[\s\S]*?<\/template>/)?.[0] ?? '';
    assert.ok(financialTemplate.includes(`<strong>${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).displayValue}</strong>`), `${companyId}: primary row shows the reported latest quarter`);
    assert.ok(financialTemplate.includes(`${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).periodLabel} · ${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).accountingBasis}`), `${companyId}: primary row preserves period and accounting basis`);
    assert.ok(financialTemplate.includes('一次資料を開く'), `${companyId}: primary row links its official source`);
  }
  const allHistoryThroughTenthBatch = (await Promise.all((await readdir(new URL('../src/data/', import.meta.url)))
    .filter(file => file === 'financial-history.json' || (/^financial-history-v0[45]-batch\d+\.json$/.test(file) && !['financial-history-v05-batch16.json','financial-history-v05-batch17.json','financial-history-v05-batch18.json','financial-history-v05-batch19.json','financial-history-v05-batch20.json','financial-history-v05-batch21.json','financial-history-v05-batch22.json','financial-history-v05-batch23.json','financial-history-v05-batch25.json'].includes(file)))
    .sort()
    .map(file => readJson(`../src/data/${file}`)))).flat().filter(record => supportedIds.includes(record.companyId));
  assert.equal(allHistoryThroughTenthBatch.length, 586, 'v12 runtime input includes 586 records across all batches');
  for (const [companyId, expected] of Object.entries(displayFixture.tenthBatchPrimaryFinancialRow)) {
    const records = allHistoryThroughTenthBatch.filter(record => record.companyId === companyId).sort((left, right) =>
      left.endDate.localeCompare(right.endDate) || Number(left.periodType === 'quarterly') - Number(right.periodType === 'quarterly'));
    const latest = records.at(-1);
    assert.equal(records.length, expected.recordCount, `${companyId}: annual and quarterly history remains in the table`);
    assert.deepEqual({
      displayValue: `${Number(latest.metrics.operatingMargin.value).toLocaleString('ja-JP', { maximumFractionDigits: 1 })}%`,
      periodLabel: latest.periodLabel,
      accountingBasis: latest.accountingBasis,
      sourceId: latest.sourceId,
    }, {
      displayValue: expected.displayValue,
      periodLabel: expected.periodLabel,
      accountingBasis: expected.accountingBasis,
      sourceId: expected.sourceId,
    }, `${companyId}: tenth-batch latest quarter matches official history`);
    const financialTemplate = assetHtmlById[companyId].match(/<template data-company-slot="financial"[\s\S]*?<\/template>/)?.[0] ?? '';
    assert.ok(financialTemplate.includes(`<strong>${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).displayValue}</strong>`), `${companyId}: primary financial margin appears`);
    assert.ok(financialTemplate.includes(`${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).periodLabel} · ${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).accountingBasis}`), `${companyId}: source period and accounting basis appear`);
    assert.ok(financialTemplate.includes('一次資料を開く'), `${companyId}: official source link appears`);
  }
  for (const [companyId, expected] of Object.entries(displayFixture.ninthBatchPrimaryFinancialRow)) {
    const records = allHistoryThroughTenthBatch.filter(record => record.companyId === companyId).sort((left, right) =>
      left.endDate.localeCompare(right.endDate) || Number(left.periodType === 'quarterly') - Number(right.periodType === 'quarterly'));
    const latest = records.at(-1);
    assert.equal(records.length, expected.recordCount, `${companyId}: all financial history remains in the table`);
    assert.deepEqual({
      displayValue: `${Number(latest.metrics.operatingMargin.value).toLocaleString('ja-JP', { maximumFractionDigits: 1 })}%`,
      periodLabel: latest.periodLabel,
      accountingBasis: latest.accountingBasis,
      sourceId: latest.sourceId,
    }, {
      displayValue: expected.displayValue,
      periodLabel: expected.periodLabel,
      accountingBasis: expected.accountingBasis,
      sourceId: expected.sourceId,
    }, `${companyId}: ninth-batch latest financial row derives from official history`);
    const financialTemplate = assetHtmlById[companyId].match(/<template data-company-slot="financial"[\s\S]*?<\/template>/)?.[0] ?? '';
    assert.ok(financialTemplate.includes(`<strong>${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).displayValue}</strong>`), `${companyId}: primary financial slot shows the latest margin`);
    assert.ok(financialTemplate.includes(`${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).periodLabel} · ${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).accountingBasis}`), `${companyId}: primary financial slot preserves period and accounting basis`);
    assert.ok(financialTemplate.includes('一次資料を開く'), `${companyId}: source link remains available`);
  }
  for (const [companyId, expected] of Object.entries(displayFixture.eighthBatchPrimaryFinancialRow)) {
    const records = allHistoryThroughTenthBatch.filter(record => record.companyId === companyId).sort((left, right) =>
      left.endDate.localeCompare(right.endDate) || Number(left.periodType === 'quarterly') - Number(right.periodType === 'quarterly'));
    const latest = records.at(-1);
    assert.equal(records.length, expected.recordCount, `${companyId}: all historical financial rows remain available`);
    assert.deepEqual({
      displayValue: `${Number(latest.metrics.operatingMargin.value).toLocaleString('ja-JP', { maximumFractionDigits: 1 })}%`,
      periodLabel: latest.periodLabel,
      accountingBasis: latest.accountingBasis,
      sourceId: latest.sourceId,
    }, {
      displayValue: expected.displayValue,
      periodLabel: expected.periodLabel,
      accountingBasis: expected.accountingBasis,
      sourceId: expected.sourceId,
    }, `${companyId}: latest financial row derives from official history`);
    const financialTemplate = assetHtmlById[companyId].match(/<template data-company-slot="financial"[\s\S]*?<\/template>/)?.[0] ?? '';
    assert.ok(financialTemplate.includes(`<strong>${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).displayValue}</strong>`), `${companyId}: primary row displays verified margin`);
    assert.ok(financialTemplate.includes(`${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).periodLabel} · ${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).accountingBasis}`), `${companyId}: period and accounting basis are preserved`);
    assert.ok(financialTemplate.includes('一次資料を開く'), `${companyId}: primary row links its official source`);
  }
  for (const [companyId, expected] of Object.entries(displayFixture.eleventhBatchPrimaryFinancialRow)) {
    const records = allHistoryThroughTenthBatch.filter(record => record.companyId === companyId)
      .sort((left, right) => left.endDate.localeCompare(right.endDate) || Number(left.periodType === 'quarterly') - Number(right.periodType === 'quarterly'));
    const latest = records.at(-1);
    assert.equal(records.length, expected.recordCount, `${companyId}: v11 keeps all annual and quarterly records`);
    assert.deepEqual({
      displayValue: `${Number(latest.metrics.operatingMargin.value).toLocaleString('ja-JP', { maximumFractionDigits: 1 })}%`,
      periodLabel: latest.periodLabel,
      accountingBasis: latest.accountingBasis,
      sourceId: latest.sourceId,
    }, {
      displayValue: expected.displayValue,
      periodLabel: expected.periodLabel,
      accountingBasis: expected.accountingBasis,
      sourceId: expected.sourceId,
    }, `${companyId}: v11 primary Financial value comes from the latest official record`);
    const primaryTemplate = assetHtmlById[companyId].match(/<template data-company-slot="financial"[\s\S]*?<\/template>/)?.[0] ?? '';
    const expandedTemplate = assetHtmlById[companyId].match(/<template data-company-slot="expanded-financial">([\s\S]*?)<\/template>/)?.[1] ?? '';
    assert.ok(primaryTemplate.includes(`<strong>${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).displayValue}</strong>`) && primaryTemplate.includes(`${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).periodLabel} · ${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).accountingBasis}`), `${companyId}: v11 current period and margin appear`);
    assert.ok(primaryTemplate.includes(sourceById.get((displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).sourceId)?.url ?? '\u0000'), `${companyId}: v11 primary source URL resolves`);
    assert.equal((expandedTemplate.match(/<tbody>[\s\S]*?<\/tbody>/)?.[0].match(/<tr>/g) ?? []).length, (displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).recordCount, `${companyId}: v11 table retains every record`);
  }
  const v14Adopted = new Set((await readJson('../src/data/financial-history-v05-batch17.json')).map(record => record.companyId));
  const v15Adopted = new Set((await readJson('../src/data/financial-history-v05-batch18.json')).map(record => record.companyId));
  const v16Adopted = new Set((await readJson('../src/data/financial-history-v05-batch19.json')).map(record => record.companyId));
  for (const [companyId, expected] of Object.entries(displayFixture.twelfthBatchPrimaryFinancialRow)) {
    const records = allHistoryThroughTenthBatch.filter(record => record.companyId === companyId)
      .sort((left, right) => left.endDate.localeCompare(right.endDate) || Number(left.periodType === 'quarterly') - Number(right.periodType === 'quarterly'));
    const latest = records.at(-1);
    assert.equal(records.length, expected.recordCount, `${companyId}: v12 keeps all annual and quarterly records`);
    assert.deepEqual({
      displayValue: `${Number(latest.metrics.operatingMargin.value).toLocaleString('ja-JP', { maximumFractionDigits: 1 })}%`,
      periodLabel: latest.periodLabel,
      accountingBasis: latest.accountingBasis,
      sourceId: latest.sourceId,
    }, {
      displayValue: expected.displayValue,
      periodLabel: expected.periodLabel,
      accountingBasis: expected.accountingBasis,
      sourceId: expected.sourceId,
    }, `${companyId}: v12 primary Financial value comes from the latest official record`);
    if (v14Adopted.has(companyId) || v15Adopted.has(companyId)) continue;
    const primaryTemplate = assetHtmlById[companyId].match(/<template data-company-slot="financial"[\s\S]*?<\/template>/)?.[0] ?? '';
    const expandedTemplate = assetHtmlById[companyId].match(/<template data-company-slot="expanded-financial">([\s\S]*?)<\/template>/)?.[1] ?? '';
    assert.ok(primaryTemplate.includes(`<strong>${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).displayValue}</strong>`) && primaryTemplate.includes(`${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).periodLabel} · ${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).accountingBasis}`), `${companyId}: v12 current period and margin appear`);
    assert.ok(primaryTemplate.includes(sourceById.get((displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).sourceId)?.url ?? '\u0000'), `${companyId}: v12 primary source URL resolves`);
    assert.equal((expandedTemplate.match(/<tbody>[\s\S]*?<\/tbody>/)?.[0].match(/<tr>/g) ?? []).length, (displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).recordCount, `${companyId}: v12 table retains every record`);
  }
  const allHistoryThroughThirteenthBatch = [...allHistoryThroughTenthBatch, ...await readJson('../src/data/financial-history-v05-batch16.json')];
  assert.equal(allHistoryThroughThirteenthBatch.length, 629, 'v13 runtime input includes 629 records across all batches');
  for (const [companyId, expected] of Object.entries(displayFixture.thirteenthBatchPrimaryFinancialRow)) {
    const records = allHistoryThroughThirteenthBatch.filter(record => record.companyId === companyId)
      .sort((left, right) => left.endDate.localeCompare(right.endDate) || Number(left.periodType === 'quarterly') - Number(right.periodType === 'quarterly'));
    const latest = records.at(-1);
    assert.equal(records.length, expected.recordCount, `${companyId}: v13 retains all annual and quarterly records`);
    assert.deepEqual({
      displayValue: `${Number(latest.metrics.operatingMargin.value).toLocaleString('ja-JP', { maximumFractionDigits: 1 })}%`,
      periodLabel: latest.periodLabel,
      accountingBasis: latest.accountingBasis,
      sourceId: latest.sourceId,
    }, {
      displayValue: expected.displayValue,
      periodLabel: expected.periodLabel,
      accountingBasis: expected.accountingBasis,
      sourceId: expected.sourceId,
    }, `${companyId}: v13 primary Financial value comes from the latest official record`);
    if (v14Adopted.has(companyId) || v15Adopted.has(companyId)) continue;
    const primaryTemplate = assetHtmlById[companyId].match(/<template data-company-slot="financial"[\s\S]*?<\/template>/)?.[0] ?? '';
    const expandedTemplate = assetHtmlById[companyId].match(/<template data-company-slot="expanded-financial">([\s\S]*?)<\/template>/)?.[1] ?? '';
    assert.ok(primaryTemplate.includes(`<strong>${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).displayValue}</strong>`) && primaryTemplate.includes(`${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).periodLabel} · ${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).accountingBasis}`), `${companyId}: v13 current period and margin appear`);
    assert.ok(primaryTemplate.includes(sourceById.get((displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).sourceId)?.url ?? '\u0000'), `${companyId}: v13 primary source URL resolves`);
    assert.equal((expandedTemplate.match(/<tbody>[\s\S]*?<\/tbody>/)?.[0].match(/<tr>/g) ?? []).length, (displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).recordCount, `${companyId}: v13 table retains every record`);
  }
  const allHistoryThroughFourteenthBatch = [...allHistoryThroughThirteenthBatch, ...await readJson('../src/data/financial-history-v05-batch17.json')];
  assert.equal(allHistoryThroughFourteenthBatch.length, 669, 'v14 runtime input includes 669 records across all batches');
  assert.deepEqual(new Set(Object.keys(displayFixture.fourteenthBatchPrimaryFinancialRow)), v14Adopted, 'v14 display fixture covers exactly the ten adopted companies');
  for (const [companyId, expected] of Object.entries(displayFixture.fourteenthBatchPrimaryFinancialRow)) {
    const records = allHistoryThroughFourteenthBatch.filter(record => record.companyId === companyId)
      .sort((left, right) => left.endDate.localeCompare(right.endDate) || Number(left.periodType === 'quarterly') - Number(right.periodType === 'quarterly'));
    const latest = records.at(-1);
    assert.equal(records.length, expected.recordCount, `${companyId}: v14 table retains annual and all quarterly records`);
    assert.deepEqual({
      displayValue: `${Number(latest.metrics.operatingMargin.value).toLocaleString('ja-JP', { maximumFractionDigits: 1 })}%`,
      periodLabel: latest.periodLabel,
      accountingBasis: latest.accountingBasis,
      sourceId: latest.sourceId,
    }, {
      displayValue: expected.displayValue,
      periodLabel: expected.periodLabel,
      accountingBasis: expected.accountingBasis,
      sourceId: expected.sourceId,
    }, `${companyId}: v14 primary row matches its sourced latest record`);
    const primaryTemplate = assetHtmlById[companyId].match(/<template data-company-slot="financial"[\s\S]*?<\/template>/)?.[0] ?? '';
    const expandedTemplate = assetHtmlById[companyId].match(/<template data-company-slot="expanded-financial">([\s\S]*?)<\/template>/)?.[1] ?? '';
    assert.ok(primaryTemplate.includes(`<strong>${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).displayValue}</strong>`) && primaryTemplate.includes(`${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).periodLabel} · ${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).accountingBasis}`), `${companyId}: v14 current period and margin appear`);
    assert.ok(primaryTemplate.includes(sourceById.get((displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).sourceId)?.url ?? '\u0000'), `${companyId}: v14 primary source URL resolves`);
    assert.equal((expandedTemplate.match(/<tbody>[\s\S]*?<\/tbody>/)?.[0].match(/<tr>/g) ?? []).length, (displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).recordCount, `${companyId}: v14 detailed table retains every record`);
  }
  const allHistoryThroughFifteenthBatch = [...allHistoryThroughFourteenthBatch, ...await readJson('../src/data/financial-history-v05-batch18.json')];
  assert.equal(allHistoryThroughFifteenthBatch.length, 693, 'v15 runtime input includes 693 records across all batches');
  assert.deepEqual(new Set(Object.keys(displayFixture.fifteenthBatchPrimaryFinancialRow)), v15Adopted, 'v15 display fixture covers exactly the five adopted companies');
  for (const [companyId, expected] of Object.entries(displayFixture.fifteenthBatchPrimaryFinancialRow)) {
    const records = allHistoryThroughFifteenthBatch.filter(record => record.companyId === companyId)
      .sort((left, right) => left.endDate.localeCompare(right.endDate) || Number(left.periodType === 'quarterly') - Number(right.periodType === 'quarterly'));
    const latest = records.at(-1);
    assert.equal(records.length, expected.recordCount, `${companyId}: v15 table retains annual and all quarterly records`);
    assert.deepEqual({
      displayValue: `${Number(latest.metrics.operatingMargin.value).toLocaleString('ja-JP', { maximumFractionDigits: 1 })}%`,
      periodLabel: latest.periodLabel,
      accountingBasis: latest.accountingBasis,
      sourceId: latest.sourceId,
    }, {
      displayValue: expected.displayValue,
      periodLabel: expected.periodLabel,
      accountingBasis: expected.accountingBasis,
      sourceId: expected.sourceId,
    }, `${companyId}: v15 primary row matches its sourced latest record`);
    const primaryTemplate = assetHtmlById[companyId].match(/<template data-company-slot="financial"[\s\S]*?<\/template>/)?.[0] ?? '';
    const expandedTemplate = assetHtmlById[companyId].match(/<template data-company-slot="expanded-financial">([\s\S]*?)<\/template>/)?.[1] ?? '';
    assert.ok(primaryTemplate.includes(`<strong>${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).displayValue}</strong>`) && primaryTemplate.includes(`${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).periodLabel} · ${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).accountingBasis}`), `${companyId}: v15 current period and margin appear`);
    assert.ok(primaryTemplate.includes(sourceById.get((displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).sourceId)?.url.replaceAll('&', '&amp;') ?? '\u0000'), `${companyId}: v15 primary source URL resolves`);
    assert.equal((expandedTemplate.match(/<tbody>[\s\S]*?<\/tbody>/)?.[0].match(/<tr>/g) ?? []).length, (displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).recordCount, `${companyId}: v15 detailed table retains every record`);
  }
  const allHistoryThroughSixteenthBatch = [...allHistoryThroughFifteenthBatch, ...await readJson('../src/data/financial-history-v05-batch19.json')];
  assert.equal(allHistoryThroughSixteenthBatch.length, 700, 'v16 runtime input includes 700 records across all batches');
  assert.deepEqual(new Set(Object.keys(displayFixture.sixteenthBatchPrimaryFinancialRow)), v16Adopted, 'v16 display fixture covers exactly the two adopted companies');
  for (const [companyId, expected] of Object.entries(displayFixture.sixteenthBatchPrimaryFinancialRow)) {
    const records = allHistoryThroughSixteenthBatch.filter(record => record.companyId === companyId)
      .sort((left, right) => left.endDate.localeCompare(right.endDate) || Number(left.periodType === 'quarterly') - Number(right.periodType === 'quarterly'));
    const latest = records.at(-1);
    assert.equal(records.length, expected.recordCount, `${companyId}: v16 detailed table retains annual and quarterly records`);
    assert.deepEqual({
      displayValue: `${Number(latest.metrics.operatingMargin.value).toLocaleString('ja-JP', { maximumFractionDigits: 1 })}%`,
      periodLabel: latest.periodLabel,
      accountingBasis: latest.accountingBasis,
      sourceId: latest.sourceId,
    }, {
      displayValue: expected.displayValue,
      periodLabel: expected.periodLabel,
      accountingBasis: expected.accountingBasis,
      sourceId: expected.sourceId,
    }, `${companyId}: v16 primary row matches its sourced latest record`);
    const primaryTemplate = assetHtmlById[companyId].match(/<template data-company-slot="financial"[\s\S]*?<\/template>/)?.[0] ?? '';
    const expandedTemplate = assetHtmlById[companyId].match(/<template data-company-slot="expanded-financial">([\s\S]*?)<\/template>/)?.[1] ?? '';
    if (companyId !== 'aptiv') {
      assert.ok(primaryTemplate.includes(`<strong>${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).displayValue}</strong>`) && primaryTemplate.includes(`${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).periodLabel} · ${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).accountingBasis}`), `${companyId}: v16 primary row remains visible`);
      assert.ok(primaryTemplate.includes(sourceById.get((displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).sourceId)?.url.replaceAll('&', '&amp;') ?? '\u0000'), `${companyId}: v16 primary source URL resolves`);
      assert.equal((expandedTemplate.match(/<tbody>[\s\S]*?<\/tbody>/)?.[0].match(/<tr>/g) ?? []).length, (displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).recordCount, `${companyId}: v16 table retains all records`);
    }
  }
  const v17Batch = await readJson('../src/data/financial-history-v05-batch20.json');
  const v17Adopted = new Set(v17Batch.map(record => record.companyId));
  assert.deepEqual(v17Adopted, new Set(Object.keys(displayFixture.seventeenthBatchPrimaryFinancialRow)), 'v17 fixture covers only the adopted company');
  const allHistoryThroughSeventeenthBatch = [...allHistoryThroughSixteenthBatch, ...v17Batch];
  assert.equal(allHistoryThroughSeventeenthBatch.length, 706, 'v17 adds six quarters to the 700 existing records');
  for (const [companyId, expected] of Object.entries(displayFixture.seventeenthBatchPrimaryFinancialRow)) {
    const records = allHistoryThroughSeventeenthBatch.filter(record => record.companyId === companyId)
      .sort((left, right) => left.endDate.localeCompare(right.endDate) || Number(left.periodType === 'quarterly') - Number(right.periodType === 'quarterly'));
    const latest = records.at(-1);
    assert.equal(records.length, expected.recordCount, `${companyId}: annual and quarterly history is retained`);
    assert.deepEqual({displayValue:`${Number(latest.metrics.operatingMargin.value).toLocaleString('ja-JP', { maximumFractionDigits: 1 })}%`,periodLabel:latest.periodLabel,accountingBasis:latest.accountingBasis,sourceId:latest.sourceId},
      {displayValue:expected.displayValue,periodLabel:expected.periodLabel,accountingBasis:expected.accountingBasis,sourceId:expected.sourceId},
      `${companyId}: v17 primary row uses the latest sourced quarter`);
    const primaryTemplate = assetHtmlById[companyId].match(/<template data-company-slot="financial"[\s\S]*?<\/template>/)?.[0] ?? '';
    const expandedTemplate = assetHtmlById[companyId].match(/<template data-company-slot="expanded-financial">([\s\S]*?)<\/template>/)?.[1] ?? '';
    assert.ok(primaryTemplate.includes(`<strong>${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).displayValue}</strong>`) && primaryTemplate.includes(`${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).periodLabel} · ${(displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).accountingBasis}`));
    assert.ok(primaryTemplate.includes(sourceById.get((displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).sourceId)?.url ?? '\u0000'), `${companyId}: current SEC source URL resolves`);
    assert.equal((expandedTemplate.match(/<tbody>[\s\S]*?<\/tbody>/)?.[0].match(/<tr>/g) ?? []).length, (displayFixture.resultsRefreshPrimaryFinancialRow[companyId] ?? expected).recordCount);
  }
  const v18Batch = await readJson('../src/data/financial-history-v05-batch21.json');
  assert.equal(v18Batch.length, 8, 'v18 has eight Hexagon quarters');
  assert.deepEqual(new Set(v18Batch.map(record => record.companyId)), new Set(Object.keys(displayFixture.eighteenthBatchPrimaryFinancialRow)));
  const hexagonRecords = [...allHistoryThroughSeventeenthBatch, ...v18Batch]
    .filter(record => record.companyId === 'hexagon')
    .sort((left, right) => left.endDate.localeCompare(right.endDate) || Number(left.periodType === 'quarterly') - Number(right.periodType === 'quarterly'));
  const hexagonExpected = displayFixture.eighteenthBatchPrimaryFinancialRow.hexagon;
  const hexagonLatest = hexagonRecords.at(-1);
  assert.equal(hexagonRecords.length, hexagonExpected.recordCount, 'Hexagon detailed table retains eight quarters and two annual records');
  assert.deepEqual({
    displayValue:`${Number(hexagonLatest.metrics.operatingMargin.value).toLocaleString('ja-JP',{maximumFractionDigits:1})}%`,
    periodLabel:hexagonLatest.periodLabel,accountingBasis:hexagonLatest.accountingBasis,sourceId:hexagonLatest.sourceId,
  }, {
    displayValue:hexagonExpected.displayValue,periodLabel:hexagonExpected.periodLabel,
    accountingBasis:hexagonExpected.accountingBasis,sourceId:hexagonExpected.sourceId,
  }, 'Hexagon primary row uses unadjusted Q4 actual');
  const hexagonPrimary = assetHtmlById.hexagon.match(/<template data-company-slot="financial"[\s\S]*?<\/template>/)?.[0] ?? '';
  const hexagonExpanded = assetHtmlById.hexagon.match(/<template data-company-slot="expanded-financial">([\s\S]*?)<\/template>/)?.[1] ?? '';
  assert.ok(hexagonPrimary.includes(`<strong>${hexagonExpected.displayValue}</strong>`) && hexagonPrimary.includes(`${hexagonExpected.periodLabel} · ${hexagonExpected.accountingBasis}`));
  assert.equal((hexagonExpanded.match(/<tbody>[\s\S]*?<\/tbody>/)?.[0].match(/<tr>/g) ?? []).length, 10);
  assert.ok(hexagonExpanded.includes('2024年 第1四半期') && hexagonExpanded.includes('2024年 第2四半期') && hexagonExpanded.includes('2024年度') && hexagonExpanded.includes('2025年度'), 'graph-excluded quarters and annual history remain in the localized table');
  const omronExpected = displayFixture.resultsRefreshPrimaryFinancialRow.omron;
  const omronAsset = assetHtmlById.omron;
  const omronPrimary = omronAsset.match(/<template data-company-slot="financial"[\s\S]*?<\/template>/)?.[0] ?? '';
  const omronExpanded = omronAsset.match(/<template data-company-slot="expanded-financial">([\s\S]*?)<\/template>/)?.[1] ?? '';
  assert.ok(omronPrimary.includes(`<strong>${omronExpected.displayValue}</strong>`) && omronPrimary.includes(`${omronExpected.periodLabel} · ${omronExpected.accountingBasis}`), 'older quarter does not displace the latest annual primary row');
  assert.equal((omronExpanded.match(/<tbody>[\s\S]*?<\/tbody>/)?.[0].match(/<tr>/g) ?? []).length, omronExpected.recordCount);
  assert.ok(omronExpanded.includes('2025年度 第1四半期') && omronExpanded.includes('2024年度') && omronExpanded.includes('2025年度'), 'Omron table retains one quarter and both annual periods');
  assert.ok(omronExpanded.includes('https://www2.jpx.co.jp/disc/66450/140120260804509051.pdf'), 'Omron quarter links to the formal JPX original');
  const expandedFinancialHtml = pilotIds.map(companyId => {
    const match = assetHtmlById[companyId].match(/<template data-company-slot="expanded-financial">([\s\S]*?)<\/template>/);
    assert.ok(match, `${companyId}: detailed Financial template is present`);
    return match[1];
  }).join('\n');
  assert.equal((expandedFinancialHtml.match(/scope="col"/g) ?? []).length, 40, 'five tables retain all eight semantic column headings');
  assert.equal((expandedFinancialHtml.match(/class="financial-basis"/g) ?? []).length, 5, 'accounting basis appears once per Company table');
  assert.equal((expandedFinancialHtml.match(/会計基準：米国会計基準/g) ?? []).length, 4, 'four USD tables show the Japanese US accounting-basis label once');
  assert.equal((expandedFinancialHtml.match(/会計基準：日本会計基準/g) ?? []).length, 1, 'Tokyo Electron shows the Japanese accounting-basis label once');
  for (const token of displayFixture.financialDetailTable.forbiddenDetailedEnglishLabels) {
    assert.ok(!expandedFinancialHtml.includes(token), `detailed Financial primary UI omits internal label: ${token}`);
  }
  const amountHeaderNames = ['売上高', '営業利益', 'フリーキャッシュフロー', '設備投資'];
  for (const label of amountHeaderNames) {
    assert.equal((expandedFinancialHtml.match(new RegExp(`${label}<br>（百万ドル）`, 'g')) ?? []).length, 4, `${label}: four USD tables expose the continuous accessible unit label`);
    assert.equal((expandedFinancialHtml.match(new RegExp(`${label}<br>（百万円）`, 'g')) ?? []).length, 1, `${label}: Tokyo Electron exposes the continuous accessible unit label`);
  }
  const orderedPilotCompanyIds = [...fixture.setCompanyIds['set-a'], ...fixture.setCompanyIds['set-b']];
  const successorRecordIds = new Set((await readJson('../src/data/financial-history-v05-batch25.json')).map(record => record.id));
  const orderedFinancialRecords = orderedPilotCompanyIds.flatMap(companyId => currentFinancialHistory
    .filter(record => record.companyId === companyId && !successorRecordIds.has(record.id))
    .sort((left, right) => left.endDate.localeCompare(right.endDate) || left.id.localeCompare(right.id)));
  const displayedPeriods = [...expandedFinancialHtml.matchAll(/<th class="period" scope="row">([^<]+)<\/th>/g)].map(match => match[1]);
  assert.deepEqual(displayedPeriods, orderedFinancialRecords.map(record => formatCompareFinancialPeriodLabel(record.periodLabel)), 'display period labels preserve canonical Company, date, and ID order');
  const financialMetricIds = displayFixture.financialDetailTable.metricIds;
  const formatExpectedFinancialValue = (metricId, value) => value == null
    ? '未収録'
    : metricId === 'operatingMargin' || metricId === 'roic'
      ? `${Number(value).toLocaleString('ja-JP', { maximumFractionDigits: 1 })}%`
      : Number(value).toLocaleString('ja-JP', { maximumFractionDigits: 3 });
  const expectedFinancialCells = orderedFinancialRecords.flatMap(record => financialMetricIds.map(metricId => formatExpectedFinancialValue(metricId, record.metrics[metricId]?.value)));
  const displayedFinancialCells = [...expandedFinancialHtml.matchAll(/<td class="(?:num|missing)">([^<]+)<\/td>/g)].map(match => match[1]);
  assert.deepEqual(displayedFinancialCells, expectedFinancialCells, 'display values, missing states, row counts, and order remain canonical');
  assert.equal((expandedFinancialHtml.match(/class="evidence-source-link"/g) ?? []).length, orderedFinancialRecords.length, 'each canonical Financial row retains one Source link in order');
  for (const [companyId, displayValue] of Object.entries(displayFixture.financialDetailTable.maxDigitFixtures)) {
    assert.ok(fragmentHtml.includes(displayValue), `${companyId}: realistic maximum-digit Financial value remains present`);
  }
  assert.equal((fragmentHtml.match(/class="evidence-financial-scroll"/g) ?? []).length, 5, 'NVIDIA, Broadcom, and Set B use the same detailed Financial table');
  assert.match(fragmentHtml, /class="num">2,431,568<\/td>/, 'maximum Set B value is rendered as an unwrapped numeric cell');
  assert.match(fragmentHtml, /class="missing">未収録<\/td>/, 'missing status is rendered outside the numeric class');
  await import('./test-financial-results-refresh-202611-v01.mjs');
  console.log(`Company Compare on-demand artifacts OK: ${compareBytes} B legacy HTML / ${Buffer.byteLength(shellHtml)} B shell / 4087975 combinations / max ${maximumCombination.ids.join('+')} ${maximumCombination.rawBytes} B raw ${maximumCombination.gzipBytes} B gzip / ${renderedMarkerButtons} Pilot markers / ${claimMarkers + relationMarkers} Pilot unique grounding entries`);
  await import('./test-atlas-company-expansion-v01.mjs');
}

console.log(`Company Compare Evidence UI tests OK: six purpose presets / routing / URL state / 57 rendered markers / ${claimMarkerCount + relationMarkerCount} unique grounding entries / Financial 0/2/2 / semantic snapshot`);

if (process.argv.includes('--dist')) await import('./test-discovery-dist.mjs');
