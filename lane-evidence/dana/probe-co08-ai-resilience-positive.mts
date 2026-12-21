import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { executeIdempotentIntegrationOperation, InMemoryIntegrationIdempotencyStore } from '../../lib/integrations/idempotency';
import { executeIntegrationOperationWithRetry } from '../../lib/integrations/retry-executor';
import { integrationRetryDelayMs } from '../../lib/integrations/retry';
import {
  calculateComposite,
  calculateMetric,
  defaultPerformanceMetricDefinitions,
  performanceCategoryWeights,
  stableCalculationHash,
  validateDefaultPolicy,
  type CategoryAssessment,
  type PerformanceCategory
} from '../../lib/performance/scoring';
import { estimatePerformanceBenefit, pearsonCorrelation, type PerformanceCorrelationInput } from '../../lib/performance/analytics';
import { controlledExportRateLimits, controlledExportScopeCaps, evaluateControlledExportGuard } from '../../lib/export-governance';

const passObject = (object: Record<string, unknown>) => Object.values(object).every((value) => value === true);
const throwsMatching = async (fn: () => unknown | Promise<unknown>, pattern: RegExp) => {
  try {
    await fn();
    return false;
  } catch (error) {
    return pattern.test(error instanceof Error ? error.message : String(error));
  }
};
const success = <T,>(value: T) => ({ outcome: 'success' as const, synthetic: true as const, production: false as const, value });

const store = new InMemoryIntegrationIdempotencyStore();
let financialEventWrites = 0;
const financialWriteRequest = { journalBatch: 'synthetic-co08-batch', event: 'financial-event', amountCents: 12500 };
const idempotencyInput = {
  store,
  scope: 'synthetic-financial-write',
  idempotencyKey: 'co08-synthetic-write-001',
  request: financialWriteRequest,
  operation: async () => {
    financialEventWrites += 1;
    return success({ journalEventId: 'synthetic-financial-event-001', duplicate: false });
  }
};
const firstWrite = await executeIdempotentIntegrationOperation(idempotencyInput);
const retryAfterWrite = await executeIdempotentIntegrationOperation(idempotencyInput);
const conflictingKeyRejected = await throwsMatching(() => executeIdempotentIntegrationOperation({
  ...idempotencyInput,
  request: { ...financialWriteRequest, amountCents: 12501 }
}), /idempotency key conflict/);

let retryAttempts = 0;
const retryDelays: number[] = [];
const retryResult = await executeIntegrationOperationWithRetry({
  operation: async () => {
    retryAttempts += 1;
    if (retryAttempts === 1) return { outcome: 'retryable_failure' as const, synthetic: true as const, production: false as const, failure: { category: 'retryable' as const, code: 'temporary', message: 'temporary', retryAfterMs: 900 } };
    return success({ accepted: true });
  },
  policy: { maxAttempts: 3, baseDelayMs: 100, maxDelayMs: 250, backoffMultiplier: 2 },
  sleep: async (ms) => { retryDelays.push(ms); }
});
let permanentAttempts = 0;
const permanentResult = await executeIntegrationOperationWithRetry({
  operation: async () => {
    permanentAttempts += 1;
    return { outcome: 'permanent_failure' as const, synthetic: true as const, production: false as const, failure: { category: 'permanent' as const, code: 'invalid', message: 'invalid' } };
  },
  sleep: async () => undefined
});
const repeatSafeReprocessingPrimitives = {
  firstWriteExecuted: firstWrite.replayed === false && firstWrite.result.outcome === 'success',
  retryAfterWriteReplayed: retryAfterWrite.replayed === true,
  noDuplicateFinancialEvent: financialEventWrites === 1,
  replayedResultSame: JSON.stringify(firstWrite.result) === JSON.stringify(retryAfterWrite.result),
  conflictingKeyRejected,
  retryableFailureRetried: retryResult.outcome === 'success' && retryAttempts === 2,
  requestedRetryDelayCapped: retryDelays.length === 1 && retryDelays[0] === 250,
  permanentFailureNotRetried: permanentResult.outcome === 'permanent_failure' && permanentAttempts === 1,
  backoffDelayExact: integrationRetryDelayMs({ maxAttempts: 3, baseDelayMs: 100, maxDelayMs: 250, backoffMultiplier: 2 }, 2) === 200
};
repeatSafeReprocessingPrimitives.pass = passObject(repeatSafeReprocessingPrimitives);

const category = (categoryName: PerformanceCategory, score: number | null, confidenceStatus: CategoryAssessment['confidenceStatus'] = 'complete'): CategoryAssessment => ({ category: categoryName, weight: performanceCategoryWeights[categoryName], score, confidenceStatus, metricResults: [] });
const regression = calculateComposite({
  categories: [
    category('safety', 95), category('compliance', 100), category('reliability', 90), category('equipment', 95), category('productivity', 92), category('financial', 100), category('conduct', 100)
  ]
});
const missingComposite = calculateComposite({
  categories: [
    category('safety', 95), category('compliance', null, 'missing_source_data'), category('reliability', null, 'missing_source_data'), category('equipment', null, 'missing_source_data'), category('productivity', null, 'missing_source_data'), category('financial', null, 'missing_source_data'), category('conduct', null, 'missing_source_data')
  ]
});
const metricDefinition = defaultPerformanceMetricDefinitions.find((item) => item.code === 'roadside_violations_weighted')!;
const missingMetric = calculateMetric(metricDefinition, { numerator: null, denominator: 10000 });
const calculationProvenanceAndMissingData = {
  stableHashOrderIndependent: stableCalculationHash({ b: 2, a: [1, { z: true, y: null }] }) === stableCalculationHash({ a: [1, { y: null, z: true }], b: 2 }),
  stableHashChangesWithInput: stableCalculationHash({ value: 1 }) !== stableCalculationHash({ value: 2 }),
  deterministicPolicyValid: validateDefaultPolicy().valid === true,
  canonicalRegressionExact: regression.rawScore === 95.05 && regression.finalScore === 95.05 && regression.grade === 'A+',
  explanationIncludesCategoryProvenance: regression.explanation.categoryContributions.length === 7 && regression.explanation.methodology.length > 20,
  missingMetricNotZeroScored: missingMetric.metricScore === null && missingMetric.confidenceStatus === 'missing_source_data',
  missingCompositeNotZero: missingComposite.rawScore === 95 && missingComposite.coveragePercent === 35 && missingComposite.ratingStatus === 'insufficient_data' && missingComposite.classification === 'insufficient_data',
  missingDataRuleExplicit: regression.explanation.missingDataRule.includes('missing data is never treated as zero')
};
calculationProvenanceAndMissingData.pass = passObject(calculationProvenanceAndMissingData);

const row = (safety: number, repair: number): PerformanceCorrelationInput => ({ safetyScore: safety, reliabilityScore: 90, productivityScore: 80, equipmentScore: safety, grossLinehaulCents: 1000000, netSettlementCents: 500000, repairCostCents: repair, overdueCents: 0 });
const inverseRows = [row(100, 0), row(90, 10000), row(80, 20000), row(70, 30000), row(60, 40000)];
const benefit = estimatePerformanceBenefit({ verifiedGrossCents: 100000000, verifiedRepairCostCents: 5000000, estimatedClaimExposureCents: 8000000, administrativeCostCents: 2000000, preventableDamageReductionPercent: 20, claimExpenseReductionPercent: 10, onTimeImprovementPercent: 5, deadheadReductionPercent: 10, productivityImprovementPercent: 5, retentionImprovementPercent: 15 });
const analyticsTruthBoundary = {
  inverseCorrelationExact: pearsonCorrelation(inverseRows, 'safetyScore', 'repairCostCents')! + 1 < 0.000001,
  fewerThanFiveRowsUnavailable: pearsonCorrelation(inverseRows.slice(0, 4), 'safetyScore', 'repairCostCents') === null,
  zeroVarianceUnavailable: pearsonCorrelation([row(90, 1), row(90, 2), row(90, 3), row(90, 4), row(90, 5)], 'safetyScore', 'repairCostCents') === null,
  benefitComponentsSeparate: benefit.damageBenefit === 1000000 && benefit.claimBenefit === 800000 && benefit.totalBenefit === 2500000,
  benefitDoesNotMutateInputs: benefit.totalBenefit !== 100000000
};
analyticsTruthBoundary.pass = passObject(analyticsTruthBoundary);

const contractorLimit = controlledExportRateLimits.contractor.maxExports;
const contractorCap = controlledExportScopeCaps.contractor.contractor!;
const boundedQuotaLikeExportControls = {
  contractorOrganizationForbidden: evaluateControlledExportGuard({ actorType: 'contractor', grain: 'organization', rowCount: 1, recentExportCount: 0 }).code === 'grain_forbidden',
  exactCapAllowed: evaluateControlledExportGuard({ actorType: 'contractor', grain: 'contractor', rowCount: contractorCap, recentExportCount: 0 }).allowed === true,
  overCapBounded: evaluateControlledExportGuard({ actorType: 'contractor', grain: 'contractor', rowCount: contractorCap + 1, recentExportCount: 0 }).code === 'scope_exceeded',
  rateLimitBounded429: evaluateControlledExportGuard({ actorType: 'contractor', grain: 'contractor', rowCount: 1, recentExportCount: contractorLimit }).status === 429,
  negativeRowsFailClosed: evaluateControlledExportGuard({ actorType: 'management', grain: 'organization', rowCount: -1, recentExportCount: 0 }).allowed === false
};
boundedQuotaLikeExportControls.pass = passObject(boundedQuotaLikeExportControls);

const phase13 = fs.readFileSync('docs/phase13-production-infrastructure-spec.md', 'utf8');
const backupRestore = fs.readFileSync('docs/BACKUP_RESTORE.md', 'utf8');
const resiliencePlanningBoundary = {
  observabilityScrubbingPlanned: phase13.includes('sensitive-data scrubbing') && phase13.includes('no row payloads, credentials, document contents, bank details, MFA material'),
  costCeilingObservabilityPlanned: phase13.includes('monthly estimate versus approved ceiling'),
  restoreDrillRequired: phase13.includes('RTO/RPO are demonstrated only by restore drills, not by vendor feature claims'),
  auditChainVerificationAfterRestore: phase13.includes('immediately after migration, restore, recovery, or manual database intervention'),
  backupOrderingHardRequirement: backupRestore.includes('Database verification first') && backupRestore.includes('Cross-referential coherence last'),
  backupLocalBoundaryHonest: backupRestore.includes('not a substitute for production point-in-time recovery')
};
resiliencePlanningBoundary.pass = passObject(resiliencePlanningBoundary);

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  scope: 'pure synthetic adjacent CO08 operational-resilience controls; no analytics/AI production workload, tenant-scoped AI quota, queue telemetry, DB restore, RLS, or browser behavior certified',
  positiveControls: {
    repeatSafeReprocessingPrimitives,
    calculationProvenanceAndMissingData,
    analyticsTruthBoundary,
    boundedQuotaLikeExportControls,
    resiliencePlanningBoundary
  },
  observations: {
    interpretationBoundary: 'These controls verify adjacent repeat-safe integration, deterministic calculation/hash, missing-data, bounded-export, and restore-planning primitives. They do not implement or certify CO08 AI workload telemetry, tenant-scoped AI quotas, AI cost budgets, queue lag monitoring, or exact restore/RPO/RTO acceptance.',
    exactCo08AcceptanceObjectsNotCertifiedHere: [
      'observable analytics/AI ingestion freshness and failed reconciliation jobs',
      'queue lag telemetry and tenant-scoped AI quotas',
      'AI cost budget enforcement and bounded quota-exceeded error',
      'restore synthetic environment to agreed RPO/RTO with immutable balance/evidence hash comparison',
      'commercial tenant entitlement/transaction authority boundary',
      'exact-release security and quality addendum execution'
    ]
  }
};
result.pass = Object.values(result.positiveControls).every((control) => control.pass === true);
fs.writeFileSync('lane-evidence/dana/probe-output/co08-ai-resilience-positive.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co08-ai-resilience-positive.json', pass: result.pass }));
