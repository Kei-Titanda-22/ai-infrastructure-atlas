import prepared from '../data/atlas-expansion-evidence-v01.json' with { type: 'json' };
import type { CompanyEvidenceClaim, CompanyEvidenceBinding } from './company-evidence.ts';
import type { CompareDisplayCopy } from './company-compare-display.ts';

// These source-linked preparations are deliberately separate from the frozen
// human-reviewed legacy shards. They never confer a reviewed score or relation.
export const expansionPreparedCompanyIds = new Set(prepared.companies.map(company => company.companyId));
export const expansionPreparedClaims: CompanyEvidenceClaim[] = prepared.companies.flatMap(company => company.claims.map(claim => ({
  id: claim.id,
  companyId: company.companyId,
  category: claim.dimensionId,
  claimType: claim.claimType as CompanyEvidenceClaim['claimType'],
  priority: 'P2' as const,
  title: claim.title,
  statement: claim.statement,
  evidenceIds: [`${claim.id}-source`],
  verificationStatus: 'source-linked' as const,
  asOf: claim.asOf,
  lastVerified: claim.checkedAt,
  nextReview: null,
  notes: '一次資料をAIが確認した準備情報。人間レビュー未実施。事実とAtlasの整理を区別し、主観スコアや所有関係は補完しない。',
})));
export const expansionPreparedBindings: CompanyEvidenceBinding[] = prepared.companies.flatMap(company => company.claims.map(claim => ({
  id: `${claim.id}-source`,
  claimId: claim.id,
  sourceId: claim.sourceId,
  support: claim.claimType === 'fact' ? 'supports' as const : 'context' as const,
  locator: claim.locator,
  lastChecked: claim.checkedAt,
  notes: claim.claimType === 'fact'
    ? '保存済み原文に対応する事実の独自要約。人間レビューは未実施。'
    : '原文の事実を根拠とするAtlasのAI整理。発行体の表明や確定した企業間関係ではない。',
})));
export const expansionPreparedDisplayById: Readonly<Record<string, CompareDisplayCopy>> = Object.fromEntries(
  expansionPreparedClaims.map(claim => [claim.id, { title: claim.title, statement: claim.statement, groundingIds: [claim.id] }]),
);
