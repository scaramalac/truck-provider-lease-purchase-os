import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { DEFAULT_FINANCIAL_INPUTS, actualVsProjected, calculateProgram } from '../../lib/finance/engine';
import { projectEquipmentGroupPortfolio } from '../../lib/finance/equipment-group';
import { correlationLabel, estimatePerformanceBenefit, pearsonCorrelation, type PerformanceCorrelationInput } from '../../lib/performance/analytics';
import { performanceRowsToCsv } from '../../lib/performance/reports';
import { InMemoryIntegrationIdempotencyStore, executeIdempotentIntegrationOperation } from '../../lib/integrations/idempotency';
import { executeIntegrationOperationWithRetry } from '../../lib/integrations/retry-executor';
import { parseV4GoldenFixtureSpec, parseV5ReferenceFixtureDocument, canonicalV5Expectation, V5_REFERENCE_CASE_IDS } from '../../tests/helpers/v5-golden-fixtures';

const sha256 = (buffer: Buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const text = (path: string) => fs.readFileSync(path, 'utf8');
const lower = (path: string) => text(path).toLowerCase();
const controlsPass = (controls: Record<string, unknown>) => Object.entries(controls).filter(([key]) => key !== 'pass').every(([, value]) => value === true);
const finish = <T extends Record<string, unknown>>(controls: T) => ({ ...controls, pass: controlsPass(controls) });
const keyList = (value: object) => Object.keys(value).sort();

const migrationFiles = execSync('git ls-files db/migrations', { encoding: 'utf8' }).split(/\r?\n/).filter(Boolean);
const migrationText = migrationFiles.map((file) => lower(file)).join('\n');
const hybridDomain = lower('docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md');
const hybridPlan = lower('docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md');
const performanceAnalyticsPage = lower('app/(authenticated)/performance/analytics/page.tsx');
const performanceReports = lower('lib/performance/reports.ts');
const equipmentAccounting = lower('lib/finance/equipment-group-accounting.ts');
const equipmentMigration = lower('db/migrations/0092_equipment_group_financing_portfolio.sql');

const standard = calculateProgram('standard_rental', { equipment_group_enabled: 0 });
const canonicalOutcomeKeys = [
  'outcomeValue', 'customerNetValue', 'actualContributionRecovered', 'actualCostAvoided', 'cashTimingValue',
  'capacityValue', 'realizedCashSavings', 'subscriptionCost', 'implementationCost', 'partnerCost', 'adverseEffectCost',
  'baselinePeriod', 'comparableVolumeMix', 'causalAttribution', 'sharedBenefitId', 'overlapDedupedBenefit',
  'cashCollection', 'newRevenue', 'shadowSettlement', 'independentFinancialEvidence'
];
const canonicalOutcomeSurfaceAbsence = finish({
  noLibOutcomeDirectory: !fs.existsSync('lib/outcome') && !fs.existsSync('lib/outcomes') && !fs.existsSync('lib/value'),
  noOutcomeRouteDirectory: !fs.existsSync('app/(authenticated)/outcomes') && !fs.existsSync('app/(authenticated)/outcome-value'),
  noOutcomeLedgerMigrationTable: !/create table\s+(if not exists\s+)?\w*(outcome|benefit|customer_value|value_ledger)\w*/i.test(migrationText),
  noCanonicalOutcomeKeysInLpProgram: !canonicalOutcomeKeys.some((key) => key in standard),
  noCanonicalBenefitDedupTables: !migrationText.includes('shared_benefit_id') && !migrationText.includes('benefit_dedup'),
  noShadowSettlementTable: !migrationText.includes('shadow_settlement'),
  noCausalAttributionTable: !migrationText.includes('causal_attribution'),
  hybridDocsDesignOnly: hybridDomain.includes('binding posture:** design-only'),
  hybridPlanAuthorizesNoImplementation: hybridPlan.includes('this plan authorizes no implementation by itself'),
  hybridPlanArCollectionNotNewRevenueFutureAcceptance: hybridPlan.includes('ar collection is not new revenue')
});

const goldenPath = 'C:/Users/scara/v5-docs/v4/07_Golden_Fixtures.md';
const referencePath = 'C:/Users/scara/v5-docs/v5/08_Reference_Test_Fixtures.json';
const goldenBuffer = fs.existsSync(goldenPath) ? fs.readFileSync(goldenPath) : null;
const referenceBuffer = fs.existsSync(referencePath) ? fs.readFileSync(referencePath) : null;
let referenceFixture: ReturnType<typeof parseV5ReferenceFixtureDocument> | null = null;
let v4Spec: ReturnType<typeof parseV4GoldenFixtureSpec> | null = null;
try { if (referenceBuffer) referenceFixture = parseV5ReferenceFixtureDocument(JSON.parse(referenceBuffer.toString('utf8')), 'host v5 reference fixtures'); } catch {}
try { if (goldenBuffer) v4Spec = parseV4GoldenFixtureSpec(goldenBuffer.toString('utf8'), 'host v4 golden fixture specification'); } catch {}
const fixtureCase = (id: string) => referenceFixture?.cases.find((row) => row.id === id);
const expectationKeys = (id: string) => {
  const row = fixtureCase(id);
  return row ? keyList(canonicalV5Expectation(row)).join('|') : '';
};
const v5FixtureHelper = text('tests/helpers/v5-golden-fixtures.ts');
const v5HarnessTest = text('tests/unit/v5-golden-fixture-harness.test.ts');
const v5ValidationScript = text('scripts/validate-v5-reference-fixtures.ts');
const packageJson = text('package.json');
const v5ExecutionReferences = execSync('git grep -l -E "executeV5GoldenFixtures|runV5GoldenFixtureCases" -- app lib db scripts tests', { encoding: 'utf8' }).split(/\r?\n/).filter(Boolean);
const implementationV5ExecutionReferences = v5ExecutionReferences.filter((file) => /^(app|lib|db)\//.test(file));
const nonHarnessV5ExecutionReferences = v5ExecutionReferences.filter((file) => !['tests/helpers/v5-golden-fixtures.ts', 'tests/unit/v5-golden-fixture-harness.test.ts'].includes(file));
const hostFixtureAndHarnessBoundary = finish({
  hostGoldenFixturePresent: goldenBuffer !== null,
  hostReferenceFixturePresent: referenceBuffer !== null,
  goldenHashAvailable: goldenBuffer ? /^[a-f0-9]{64}$/.test(sha256(goldenBuffer)) : false,
  referenceHashAvailable: referenceBuffer ? /^[a-f0-9]{64}$/.test(sha256(referenceBuffer)) : false,
  v4SpecParsesExact12: v4Spec?.items.length === 12,
  v5FixtureParsesExact12: referenceFixture?.cases.length === 12,
  v5CoverageExactIds: referenceFixture ? referenceFixture.cases.map((row) => row.id).join('|') === V5_REFERENCE_CASE_IDS.join('|') : false,
  f05ExpectedKeyExact: expectationKeys('V5-F05') === 'billable_external_actions',
  f06ExpectedKeysExact: expectationKeys('V5-F06') === 'annualized_if_sustained|capacity_value_not_necessarily_cash|gross_economic_benefit|net_economic_benefit',
  f07ExpectedKeysExact: expectationKeys('V5-F07') === 'net_contribution|unique_benefit_ids',
  f08ExpectedKeysExact: expectationKeys('V5-F08') === 'cash_collection|new_revenue',
  repoHarnessHelperPresent: v5FixtureHelper.includes('runV5GoldenFixtureCases') && v5FixtureHelper.includes('missing-handler'),
  repoHarnessSelfTestPresent: v5HarnessTest.includes('fails closed on a wrong domain result') && v5HarnessTest.includes('missing handlers and handler errors as failures'),
  repoValidationCommandPresent: v5ValidationScript.includes('loadV5ReferenceFixtures') && packageJson.includes('validate:v5-reference-fixtures'),
  noV5DomainExecutionAdapterFound: implementationV5ExecutionReferences.length === 0 && nonHarnessV5ExecutionReferences.length === 0
});

const benefit = estimatePerformanceBenefit({
  verifiedGrossCents: 80000000,
  verifiedRepairCostCents: 4000000,
  estimatedClaimExposureCents: 10000000,
  administrativeCostCents: 1000000,
  preventableDamageReductionPercent: 25,
  claimExpenseReductionPercent: 20,
  onTimeImprovementPercent: 10,
  deadheadReductionPercent: 20,
  productivityImprovementPercent: 10,
  retentionImprovementPercent: 50
});
const forbiddenBenefitKeys = ['customerNetValue', 'netEconomicBenefit', 'subscriptionCost', 'implementationCost', 'cashCollection', 'newRevenue', 'actualProfit', 'realizedProfit', 'causalAttribution'];
const forecastBenefitAdjacent = finish({
  damageBenefitExact: benefit.damageBenefit === 1000000,
  claimBenefitExact: benefit.claimBenefit === 2000000,
  serviceBenefitExact: benefit.serviceBenefit === 160000,
  deadheadBenefitExact: benefit.deadheadBenefit === 240000,
  productivityBenefitExact: benefit.productivityBenefit === 240000,
  retentionBenefitExact: benefit.retentionBenefit === 500000,
  totalBenefitExact: benefit.totalBenefit === 4140000,
  outputKeysExactlyForecastComponents: keyList(benefit).join('|') === 'claimBenefit|damageBenefit|deadheadBenefit|productivityBenefit|retentionBenefit|serviceBenefit|totalBenefit',
  noCustomerNetOrRealizedKeys: !forbiddenBenefitKeys.some((key) => key in benefit),
  pageLabelsForecastNotRealizedProfit: performanceAnalyticsPage.includes('forecast model, not realized profit or a performance guarantee'),
  pageExcludesUnknownImplementationCosts: performanceAnalyticsPage.includes('unknown implementation costs'),
  pageLabelsSyntheticAssociationsOnly: performanceAnalyticsPage.includes('synthetic associations only') && performanceAnalyticsPage.includes('not causal proof')
});

function corrRow(safety: number, repair: number): PerformanceCorrelationInput {
  return { safetyScore: safety, reliabilityScore: 90, productivityScore: 80, equipmentScore: safety, grossLinehaulCents: 1000000, netSettlementCents: 500000, repairCostCents: repair, overdueCents: 0 };
}
const inverseRows = [corrRow(100, 0), corrRow(90, 10000), corrRow(80, 20000), corrRow(70, 30000), corrRow(60, 40000)];
const inverseCorrelation = pearsonCorrelation(inverseRows, 'safetyScore', 'repairCostCents');
const csv = performanceRowsToCsv([{ snapshotId: 's', contractorId: 'c', legalName: '=Synthetic Contractor, LLC', periodEnd: '2026-11-30', finalScore: 91.2, grade: 'A', ratingStatus: 'standard', coveragePercent: 96, safetyScore: 95, reliabilityScore: 92, productivityScore: 90, equipmentScore: 88, financialScore: 100, complianceScore: 98, violationCount: 0, loadedRpm: 4.1, grossLinehaulCents: 100000, netSettlementCents: 70000, repairCostCents: 0, overdueCents: 0, titleTransfers: 0, periodsIncluded: 12 }]);
const correlationEvidenceHonestyAdjacent = finish({
  inversePearsonExactish: inverseCorrelation !== null && Math.abs(inverseCorrelation + 1) < 0.000001,
  fewerThanFiveRowsInsufficient: pearsonCorrelation(inverseRows.slice(0, 4), 'safetyScore', 'repairCostCents') === null,
  zeroVarianceInsufficient: pearsonCorrelation([corrRow(90, 1), corrRow(90, 2), corrRow(90, 3), corrRow(90, 4), corrRow(90, 5)], 'safetyScore', 'repairCostCents') === null,
  nullLabelInsufficientComparableData: correlationLabel(null) === 'insufficient comparable data',
  strongNegativeSyntheticAssociationLabel: correlationLabel(-1) === 'strong negative synthetic association',
  csvFormulaEscaped: csv.includes("'=Synthetic Contractor, LLC"),
  csvSyntheticAssociationBoundary: csv.includes('synthetic association only; no automated adverse action'),
  reportTextNotCausalProof: performanceReports.includes('causal proof') && performanceReports.includes('automated adverse action')
});

const completeVariance = actualVsProjected(1000000, 1250000);
const actualVsForecastMissingDataAdjacent = finish({
  missingActualInsufficientNotZero: actualVsProjected(1000000, null).status === 'insufficient_data' && actualVsProjected(1000000, null).control === 'missing actual or projected data is never treated as zero',
  missingProjectedInsufficientNotZero: actualVsProjected(null, 1000000).status === 'insufficient_data',
  completeVarianceExact: completeVariance.status === 'complete' && completeVariance.variance === 250000,
  completeVariancePercentExact: completeVariance.variancePercent === 25,
  favorableResultExact: completeVariance.result === 'favorable_above_forecast',
  unfavorableResultExact: actualVsProjected(1000000, 900000).result === 'unfavorable_below_forecast',
  onForecastResultExact: actualVsProjected(1000000, 1000000).result === 'on_forecast',
  noAnnualizedOrCustomerNetKeys: !['annualized_if_sustained', 'customerNetValue', 'subscriptionCost', 'newRevenue'].some((key) => key in completeVariance)
});

const portfolio = projectEquipmentGroupPortfolio(DEFAULT_FINANCIAL_INPUTS, 60);
const cashReceivableNoDoubleCountAdjacent = finish({
  portfolioPrincipalRecoveredEqualsCashCollections: portfolio.principalRecovered === portfolio.actualCashCollections,
  portfolioFinancingIncomeZeroBaseline: portfolio.financingIncomeAccrued === 0 && portfolio.financingIncomeCollected === 0,
  cohortReconciliationsExact: portfolio.cohortReconciliations.length > 0 && portfolio.cohortReconciliations.every((row) => row.reconciliationDifference === 0),
  receivableFieldsSeparated: ['accountsReceivable', 'endingReceivables', 'actualCashCollections', 'principalRecovered', 'financingIncomeAccrued', 'financingIncomeCollected'].every((key) => key in portfolio),
  returnControlSeparatesCashPrincipalIncomeReceivables: portfolio.returnControl.includes('separately reported to avoid double counting') && portfolio.returnControl.includes('cash collections') && portfolio.returnControl.includes('principal recovery'),
  unpaidPrincipalNeverRecovered: portfolio.projectionControl.includes('Scheduled but unpaid principal is never recovered capital'),
  equipmentReceivableAccountMigrationPresent: equipmentMigration.includes('equipment financing receivable') && equipmentMigration.includes('accounts_receivable_cents'),
  paymentJournalSeparatesCashReceiptAndIncomeMemo: equipmentAccounting.includes('financing installment cash receipt') && equipmentAccounting.includes('equipment financing income'),
  principalCapitalRecoveryNotProfitMemo: equipmentAccounting.includes('principal is capital recovery, not profit')
});

const idempotencyStore = new InMemoryIntegrationIdempotencyStore();
let providerCalls = 0;
const request = { tenant: 'synthetic', action: 'synthetic-effect', amount: 100 };
const firstExecution = await executeIdempotentIntegrationOperation({
  store: idempotencyStore,
  scope: 'co19-adjacent',
  idempotencyKey: 'co19-idempotency-001',
  request,
  operation: async () => { providerCalls += 1; return { outcome: 'success', synthetic: true, production: false, value: { effectId: 'synthetic-1' } }; }
});
const secondExecution = await executeIdempotentIntegrationOperation({
  store: idempotencyStore,
  scope: 'co19-adjacent',
  idempotencyKey: 'co19-idempotency-001',
  request,
  operation: async () => { providerCalls += 1; return { outcome: 'success', synthetic: true, production: false, value: { effectId: 'synthetic-duplicate' } }; }
});
let conflictingKeyRejected = false;
try {
  await executeIdempotentIntegrationOperation({
    store: idempotencyStore,
    scope: 'co19-adjacent',
    idempotencyKey: 'co19-idempotency-001',
    request: { ...request, amount: 101 },
    operation: async () => ({ outcome: 'success' as const, synthetic: true as const, production: false as const, value: {} })
  });
} catch (error) {
  conflictingKeyRejected = error instanceof Error && error.message.includes('idempotency key conflict');
}
let retryAttempts = 0;
const retryResult = await executeIntegrationOperationWithRetry({
  operation: async () => {
    retryAttempts += 1;
    return retryAttempts === 1
      ? { outcome: 'retryable_failure' as const, synthetic: true as const, production: false as const, failure: { category: 'retryable' as const, code: 'temporary', message: 'temporary', retryAfterMs: 1 } }
      : { outcome: 'success' as const, synthetic: true as const, production: false as const, value: { verified: true } };
  },
  sleep: async () => {}
});
const executionDedupAdjacent = finish({
  firstExecutionNotReplayed: firstExecution.replayed === false,
  secondExecutionReplayed: secondExecution.replayed === true,
  providerCalledExactlyOnceForExactReplay: providerCalls === 1,
  conflictingKeyRejected,
  retryableThenSuccessAttemptsExact: retryAttempts === 2 && retryResult.outcome === 'success',
  developmentStoreBoundaryExplicit: idempotencyStore.developmentOnly === true
});

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  scope: 'pure/static local CO19 outcome and independent-financial-evidence adjacent controls; no canonical outcome ledger, autonomous runtime, recipe effect, DB behavior, customer value measurement, accounting approval, legal approval, or production activation certified',
  fixtureProvenance: {
    hostGoldenFixtureSha256: goldenBuffer ? sha256(goldenBuffer) : null,
    hostGoldenFixtureBytes: goldenBuffer?.length ?? null,
    hostReferenceFixtureSha256: referenceBuffer ? sha256(referenceBuffer) : null,
    hostReferenceFixtureBytes: referenceBuffer?.length ?? null,
    outcomeRelevantReferenceCaseIdsObserved: ['V5-F05', 'V5-F06', 'V5-F07', 'V5-F08'].filter((id) => fixtureCase(id)),
    v5ExecutionReferencesObserved: v5ExecutionReferences
  },
  positiveControls: {
    canonicalOutcomeSurfaceAbsence,
    hostFixtureAndHarnessBoundary,
    forecastBenefitAdjacent,
    correlationEvidenceHonestyAdjacent,
    actualVsForecastMissingDataAdjacent,
    cashReceivableNoDoubleCountAdjacent,
    executionDedupAdjacent
  },
  observations: {
    interpretationBoundary: 'These controls verify adjacent forecast, correlation, cash/receivable, missing-data, fixture-harness, and duplicate-suppression primitives. They do not implement or certify the CO19 shared finance/outcome ledger, causal attribution, customer net value, subscription/cost subtraction, baseline comparability, overlapping recipe benefit deduplication, shadow settlement, independent financial evidence, golden outcome values, or migration/rollback acceptance evidence.',
    exactCo19ObjectsNotCertifiedHere: [
      'shared finance and outcome ledger',
      'estimate versus verified action versus observed outcome versus causal attribution separation',
      'actual contribution recovered, cost avoided, cash timing, capacity value, and realized cash savings ledger',
      'customer net total value after subscription, incremental execution/implementation/partner costs, and adverse effects',
      'baseline and actual period comparable volume/mix evidence and confidence',
      'shared benefit ID overlap prevention across recipes',
      'persistence-assumption-controlled annualization',
      'AR collection not-new-revenue outcome acceptance',
      'shadow settlement reconciliation',
      'independently reproduced golden outcome evidence',
      'migration and rollback evidence'
    ]
  }
};
result.pass = Object.values(result.positiveControls).every((control) => control.pass === true);

fs.writeFileSync('lane-evidence/dana/probe-output/co19-outcome-financial-positive.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co19-outcome-financial-positive.json', pass: result.pass, groups: Object.keys(result.positiveControls).length }));
