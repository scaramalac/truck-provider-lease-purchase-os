import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const productFiles = execSync('git ls-files app lib db tests scripts', { encoding: 'utf8' })
  .split(/\r?\n/).filter(Boolean).filter((file) => /\.(ts|tsx|sql|mjs|js|json)$/.test(file));
const legalPackageFiles = execSync('git ls-files legal-package', { encoding: 'utf8' })
  .split(/\r?\n/).filter(Boolean).filter((file) => /\.(html|md|txt|json|diff)$/.test(file));
const implementationFiles = [...productFiles, ...legalPackageFiles];
const docFiles = execSync('git ls-files docs', { encoding: 'utf8' })
  .split(/\r?\n/).filter(Boolean).filter((file) => /\.(md|csv|txt)$/.test(file));

const acceptanceNeedles = [
  'authorized payroll import',
  'payroll import',
  'employee compensation model',
  'employee compensation',
  'payroll burden',
  'employer burden',
  'payroll benefits',
  'employee benefits',
  'wage compensation',
  'w-2 percentage',
  'w-2 cpm',
  'payroll correction',
  'payroll corrections',
  'split assignment',
  'split assignments',
  'equipment replacement',
  'employment gate',
  'employment and safety gate',
  'safety gate',
  'payroll processor',
  'contractor deductions to employees',
  'company fleet cost',
  'company_fleet',
  'company-fleet',
  'company truck observed 1099',
  'm3-06',
  'm3-07',
  'unified financial truth',
  'hybrid financial truth',
  'unified financial and opportunity engines',
  'rental economics',
  'shop economics',
  'intercompany elimination',
  'intercompany eliminations',
  'matched cohort',
  'matched cohorts',
  'digital twin',
  'gross freight handled',
  'recognized revenue',
  'carrier retention',
  'internal charges',
  'net cash separation',
  'm3-08',
  'm3-09',
  'm3-10',
  'm3-11',
  'observed outcomes',
  'causal outcomes',
  'privacy guardrails',
  'competition guardrails',
  'no double counting'
];

const adjacentControlNeedles = [
  'entityAllocationStatus',
  'COUNSEL/ACCOUNTING ALLOCATION UNRESOLVED',
  'annualCarrierOnlyModeledProfitIndependentEquipmentScenario',
  'annualEquipmentLessorNetIndependentScenario',
  'contractorModeledAncillaryServiceCostAnnual',
  'profitBridge',
  'missing actual or projected data is never treated as zero',
  'unsupported financial input',
  'unsupported fleet program',
  'Financing principal reduction is equity/balance-sheet improvement, not an expense',
  'Refundable escrow/reserve contributions are contractor-owned cash allocations, not expenses',
  'Principal repayment is never profit',
  'Scheduled but unpaid principal is never recovered capital',
  'separately reported to avoid double counting',
  'IRR is null when no mathematically supported sign-changing solution exists',
  'maintenance_order_source_reference_unique',
  'gross_margin_percent numeric(8,4) generated always',
  'covered_by_agreement = false or selling_price_cents = 0',
  'pass_through_only',
  'contractor charge cannot be below government and premium pass-through amounts',
  'responsibleEntityKey',
  'alreadyIncludedInLegacyModel',
  'mockOnly: true',
  'productionActivated: false',
  'productionWritebackEnabled: false',
  'No real banking, ACH, escrow custody, or production money movement exists'
];

function scanNeedles(files, needles) {
  const counts = Object.fromEntries(needles.map((needle) => [needle, 0]));
  const hitFiles = Object.fromEntries(needles.map((needle) => [needle, []]));
  for (const file of files) {
    const lower = fs.readFileSync(file, 'utf8').toLowerCase();
    for (const needle of needles) {
      if (lower.includes(needle.toLowerCase())) {
        counts[needle] += 1;
        hitFiles[needle].push(file);
      }
    }
  }
  return { counts, hitFiles };
}

function regexCooccurrence(files, needleSets) {
  const result = {};
  for (const [name, patterns] of Object.entries(needleSets)) {
    result[name] = [];
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      if (patterns.every((pattern) => pattern.test(text))) result[name].push(file);
    }
  }
  return result;
}

const productScan = scanNeedles(implementationFiles, acceptanceNeedles);
const docsScan = scanNeedles(docFiles, acceptanceNeedles);
const productAdjacentScan = scanNeedles(implementationFiles, adjacentControlNeedles);
const docsAdjacentScan = scanNeedles(docFiles, adjacentControlNeedles);

const cooccurrenceImplementationFiles = implementationFiles.filter((file) => file !== 'legal-package/documents-data.json');
const productCooccurrence = regexCooccurrence(cooccurrenceImplementationFiles, {
  payrollImplementationSurface: [/payroll/i, /wage|employer burden|employee compensation|payroll burden/i, /company[-_ ]fleet|worker engagement|operating arrangement|dimension snapshot|payroll_register/i],
  payrollImportAdapterSurface: [/payroll_register|payroll import|payroll provider/i, /source envelope|integration|mock|fixture/i],
  employmentSafetyGateSurface: [/company[-_ ]fleet|payroll_register|worker engagement|operating arrangement/i, /employment|safety/i, /gate|activation|blocked/i],
  payrollCorrectionSplitAssignmentSurface: [/company[-_ ]fleet|payroll_register|worker engagement|operating arrangement/i, /correction|split assignment|equipment replacement/i],
  payrollExclusionaryLegalText: [/payroll/i, /independent-contractor|1099|W-9|W-4/i],
  performanceSafetyGateAdjacent: [/safety gate/i, /ceiling|score/i],
  v5FixtureHarnessSurface: [/V5-F09|V5_REFERENCE_CASE_IDS/i, /runV5GoldenFixtureCases|loadV5ReferenceFixtures/],
  v5DomainAdapterSurface: [/runV5GoldenFixtureCases|executeV5GoldenFixtures/, /calculateSettlement|equipmentFinancingModel|payroll/i],
  m3PayrollFixtureMatrix: [/M3-06/i, /M3-07/i],
  companyFleetCanonicalDomainSurface: [/company[-_ ]fleet/i, /operating arrangement|worker engagement|dimension snapshot/i],
  unifiedFinancialTruthSurface: [/unified financial truth|hybrid financial truth/i, /payroll|settlement|shop|fleet/i],
  intercompanyEliminationSurface: [/intercompany/i, /eliminat/i],
  matchedCohortSurface: [/matched[-_ ]cohort/i],
  digitalTwinOperatingModelComparisonSurface: [/digital twin/i, /company|owner.?operator|lease.?purchase|\bLP\b/i],
  grossFreightRecognizedRevenueCashSurface: [/gross freight handled/i, /recognized revenue/i, /net cash/i],
  m3FinancialTruthFixtureMatrix: [/M3-08/i, /M3-09/i, /M3-10/i, /M3-11/i],
  privacyCompetitionGuardrailSurface: [/privacy/i, /competition/i, /guardrail/i],
  observedCausalOutcomeSurface: [/safety|employment/i, /observ|causal/i, /outcome|impact|measure/i],
  shopEconomicsSurface: [/maintenance_service_orders/, /gross_margin_percent/, /actual_parts_cost/, /actual_labor_cost/],
  financialPrincipalReserveTruthSurface: [/principal/i, /reserve|liability/i, /operating income|cash/i],
  equipmentCohortReconciliationSurface: [/cohortReconciliations|cohort/i, /receivable/i, /reconciliation/i, /principal/i],
  ancillaryEntityCostSurface: [/responsibleEntityKey/, /pass.?through/i, /alreadyIncludedInLegacyModel/],
  ancillaryIntercompanyClearingSurface: [/intercompany|1200|2230/i, /ancillary/i, /responsible_legal_entity|legal entit/i],
  integrationMockOnlyBoundarySurface: [/mockOnly:\s*true/, /productionActivated:\s*false/, /productionWritebackEnabled:\s*false/]
});

const docsCooccurrence = regexCooccurrence(docFiles, {
  docsHybridPayrollDesign: [/company[-_ ]fleet/i, /payroll/i, /W-2/i],
  docsW2SettlementBoundary: [/W-2/i, /contractor settlement/i, /never/i],
  docsPayrollImplementationPlan: [/payroll/i, /G1-DOM-0[1256]/i],
  docsUnifiedFinancialTruthPlan: [/financial truth/i, /payroll/i, /managed owner/i],
  docsIntercompanyClearingOnly: [/intercompany/i],
  docsMatchedCohortOrDigitalTwinPlan: [/matched cohort|digital twin/i],
  docsM3PayrollFixturePlan: [/M3-06/i, /M3-07/i],
  docsM3FinancialFixturePlan: [/M3-08/i, /M3-09/i, /M3-10/i, /M3-11/i],
  docsNoPayrollExecutionBoundary: [/payroll execution|money movement/i, /no|does not authorize|remain.*gated/i]
});

const expectedSurfaces = {
  hybridDesignOnlyAndPayrollBoundary: [
    { file: 'docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md', needles: ['Binding posture:** design-only', 'W-2 percentage pay is wages', 'never be calculated, posted, labeled, or deducted through contractor settlement machinery', 'Missing data is unknown, not zero', 'company_fleet', 'compensationChannel', 'No payroll execution or payroll-system replacement'] },
    { file: 'docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md', needles: ['this plan authorizes no implementation by itself', 'PR G1-DOM-01', 'PR G1-DOM-02', 'PR G1-DOM-06', 'W-2 labor-cost calculations consume payroll/wage source records and remain distinct from contractor settlement', 'execute payroll or create a payroll system of record', 'No activation'] }
  ],
  financialTruthAdjacentPrimitives: [
    { file: 'lib/finance/engine.ts', needles: ['entityAllocationStatus', 'COUNSEL/ACCOUNTING ALLOCATION UNRESOLVED', 'profitBridge', 'carrierOnlyModeledProfitIndependentEquipmentScenarioAnnual', 'equipmentLessorNetIndependentScenarioAnnual', 'missing actual or projected data is never treated as zero'] },
    { file: 'tests/unit/financial-engine.test.ts', needles: ['preserves canonical per-program profitability baselines', 'preserves 5/5/5 fleet separation baselines', 'integrates enabled catalog services without double-counting legacy services and separates entity economics'] },
    { file: 'tests/unit/financial-reconciliation.test.ts', needles: ['reconciles every program profit bridge exactly', 'does not include Equipment Group profit in carrier margin'] },
    { file: 'lib/contractor-earnings.ts', needles: ['Financing principal reduction is equity/balance-sheet improvement, not an expense', 'Refundable escrow/reserve contributions are contractor-owned cash allocations, not expenses', 'requires final accounting approval'] },
    { file: 'tests/unit/contractor-earnings.test.ts', needles: ['separates operating income, financing principal, financing expense, reserves, spendable cash, and ownership economics', 'preserves missing-data state instead of treating unknown financing or obligations as zero'] }
  ],
  equipmentCapitalAndCohortAdjacentPrimitives: [
    { file: 'lib/finance/equipment-group.ts', needles: ['fixed program markup of exactly 25 percent', 'Principal repayment is never profit', 'Scheduled but unpaid principal is never recovered capital', 'separately reported to avoid double counting', 'IRR is null when no mathematically supported sign-changing solution exists', 'cohortReconciliations'] },
    { file: 'tests/unit/equipment-group.test.ts', needles: ['keeps financed principal repayment separate from profit in the zero-interest baseline', 'exactly reconciles the required 15-truck zero-interest full-maturity regression', 'returns null rather than an arbitrary IRR when cash flows have no valid sign-changing solution'] }
  ],
  shopAndAncillaryAdjacentPrimitives: [
    { file: 'db/migrations/0053_ancillary_revenue_optional_services.sql', needles: ['create table maintenance_service_orders', 'estimated_parts_cost_cents', 'actual_parts_cost_cents', 'actual_labor_cost_cents', 'vendor_expense_cents', 'gross_margin_percent numeric(8,4) generated always', 'covered_by_agreement = false or selling_price_cents = 0', 'maintenance_order_source_reference_unique'] },
    { file: 'lib/finance/ancillary.ts', needles: ['pass_through_only', 'contractor charge cannot be below government and premium pass-through amounts', 'responsibleEntityKey', 'alreadyIncludedInLegacyModel', 'unapprovedAnnualNetContributionCents'] },
    { file: 'lib/finance/catalog-scenario.ts', needles: ["normalized.includes('gfs')", "return 'gfs_maintenance'", 'alreadyIncludedInLegacyModel'] },
    { file: 'tests/unit/ancillary-catalog-scenario.test.ts', needles: ['normalizes responsible entities with exact precedence, fallback, sanitization, and truncation'] }
  ],
  integrationAndNonActivationBoundary: [
    { file: 'lib/integrations/contracts.ts', needles: ["'datatruck' | 'eld_provider' | 'gps_provider' | 'accounting_system' | 'electronic_signature' | 'fuel_card' | 'tms_provider'", 'payloadHash', 'revisionIdentifier', 'integration operations require a stable idempotency key'] },
    { file: 'lib/integrations/mock-providers.ts', needles: ['mockOnly: true', 'productionActivated: false', 'productionWritebackEnabled: false', 'synthetic mock provider is disabled outside development'] },
    { file: 'docs/SETTLEMENT_ESCROW.md', needles: ['No real banking, ACH, escrow custody, or production money movement exists'] },
    { file: 'docs/LIFECYCLE_MODULES.md', needles: ['real payment rails', 'remain disabled'] }
  ]
};

const surfaceResults = {};
let missingExpectedSurfaceNeedleCount = 0;
const missingExpectedSurfaceNeedles = [];
for (const [group, rows] of Object.entries(expectedSurfaces)) {
  surfaceResults[group] = rows.map(({ file, needles }) => {
    if (!fs.existsSync(file)) {
      missingExpectedSurfaceNeedleCount += needles.length;
      missingExpectedSurfaceNeedles.push(...needles.map((needle) => ({ group, file, needle })));
      return { file, exists: false, missingNeedles: needles };
    }
    const buffer = fs.readFileSync(file);
    const text = buffer.toString('utf8');
    const lower = text.toLowerCase();
    const lines = text.split(/\r?\n/);
    const missingNeedles = needles.filter((needle) => !lower.includes(needle.toLowerCase()));
    const hits = {};
    for (const needle of needles.filter((needle) => !missingNeedles.includes(needle))) {
      hits[needle] = lines.flatMap((line, index) => line.toLowerCase().includes(needle.toLowerCase()) ? [index + 1] : []).slice(0, 8);
    }
    missingExpectedSurfaceNeedleCount += missingNeedles.length;
    missingExpectedSurfaceNeedles.push(...missingNeedles.map((needle) => ({ group, file, needle })));
    return { file, exists: true, sha256: sha256(buffer), bytes: buffer.length, hits, missingNeedles };
  });
}

const implementationAcceptanceTotal = Object.values(productScan.counts).reduce((sum, count) => sum + count, 0);
const docsAcceptanceTotal = Object.values(docsScan.counts).reduce((sum, count) => sum + count, 0);
const implementationAdjacentTotal = Object.values(productAdjacentScan.counts).reduce((sum, count) => sum + count, 0);
const docsAdjacentTotal = Object.values(docsAdjacentScan.counts).reduce((sum, count) => sum + count, 0);

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  limitation: 'static literal/regex scan only; zero-hit canonical vocabulary is an evidence gap, not proof that no differently named capability exists; docs hits are design/plan evidence, not executed implementation evidence; DB/live/browser/payroll-provider behavior not executed; incidental hits such as legal wage-risk text or performance gross-freight labels are not canonical payroll/hybrid-truth implementation evidence',
  scanned: { implementationFileCount: implementationFiles.length,
    implementationCooccurrenceFileCount: cooccurrenceImplementationFiles.length,
    legalPackageAggregateExcludedFromCooccurrence: implementationFiles.includes('legal-package/documents-data.json'), codeFileCount: productFiles.length, legalPackageTextAssetCount: legalPackageFiles.length, docsFileCount: docFiles.length },
  co13Co14AcceptanceNeedleHitCounts: { implementation: productScan.counts, docs: docsScan.counts },
  co13Co14AcceptanceNeedleHitFiles: { implementation: productScan.hitFiles, docs: docsScan.hitFiles },
  adjacentControlNeedleHitCounts: { implementation: productAdjacentScan.counts, docs: docsAdjacentScan.counts },
  adjacentControlNeedleHitFiles: { implementation: productAdjacentScan.hitFiles, docs: docsAdjacentScan.hitFiles },
  cooccurrenceFiles: { implementation: productCooccurrence, docs: docsCooccurrence },
  expectedSurfaces: surfaceResults,
  summary: {
    implementationAcceptanceLiteralTotalHits: implementationAcceptanceTotal,
    docsAcceptanceLiteralTotalHits: docsAcceptanceTotal,
    implementationAdjacentLiteralTotalHits: implementationAdjacentTotal,
    docsAdjacentLiteralTotalHits: docsAdjacentTotal,
    missingExpectedSurfaceNeedleCount,
    missingExpectedSurfaceNeedles,
    implementationPayrollImplementationSurfaceCount: productCooccurrence.payrollImplementationSurface.length,
    implementationPayrollImportAdapterSurfaceCount: productCooccurrence.payrollImportAdapterSurface.length,
    implementationEmploymentSafetyGateSurfaceCount: productCooccurrence.employmentSafetyGateSurface.length,
    implementationPayrollCorrectionSplitAssignmentSurfaceCount: productCooccurrence.payrollCorrectionSplitAssignmentSurface.length,
    implementationM3PayrollFixtureMatrixCount: productCooccurrence.m3PayrollFixtureMatrix.length,
    implementationCompanyFleetCanonicalDomainSurfaceCount: productCooccurrence.companyFleetCanonicalDomainSurface.length,
    implementationUnifiedFinancialTruthSurfaceCount: productCooccurrence.unifiedFinancialTruthSurface.length,
    implementationIntercompanyEliminationSurfaceCount: productCooccurrence.intercompanyEliminationSurface.length,
    implementationMatchedCohortSurfaceCount: productCooccurrence.matchedCohortSurface.length,
    implementationDigitalTwinOperatingModelComparisonSurfaceCount: productCooccurrence.digitalTwinOperatingModelComparisonSurface.length,
    implementationGrossFreightRecognizedRevenueCashSurfaceCount: productCooccurrence.grossFreightRecognizedRevenueCashSurface.length,
    implementationM3FinancialTruthFixtureMatrixCount: productCooccurrence.m3FinancialTruthFixtureMatrix.length,
    implementationPrivacyCompetitionGuardrailSurfaceCount: productCooccurrence.privacyCompetitionGuardrailSurface.length,
    implementationObservedCausalOutcomeSurfaceCount: productCooccurrence.observedCausalOutcomeSurface.length,
    implementationShopEconomicsSurfaceCount: productCooccurrence.shopEconomicsSurface.length,
    implementationFinancialPrincipalReserveTruthSurfaceCount: productCooccurrence.financialPrincipalReserveTruthSurface.length,
    implementationEquipmentCohortReconciliationSurfaceCount: productCooccurrence.equipmentCohortReconciliationSurface.length,
    implementationAncillaryEntityCostSurfaceCount: productCooccurrence.ancillaryEntityCostSurface.length,
    implementationAncillaryIntercompanyClearingSurfaceCount: productCooccurrence.ancillaryIntercompanyClearingSurface.length,
    implementationPayrollExclusionaryLegalTextCount: productCooccurrence.payrollExclusionaryLegalText.length,
    implementationPerformanceSafetyGateAdjacentCount: productCooccurrence.performanceSafetyGateAdjacent.length,
    implementationV5FixtureHarnessSurfaceCount: productCooccurrence.v5FixtureHarnessSurface.length,
    implementationV5DomainAdapterSurfaceCount: productCooccurrence.v5DomainAdapterSurface.length,
    implementationIntegrationMockOnlyBoundarySurfaceCount: productCooccurrence.integrationMockOnlyBoundarySurface.length,
    docsHybridPayrollDesignCount: docsCooccurrence.docsHybridPayrollDesign.length,
    docsW2SettlementBoundaryCount: docsCooccurrence.docsW2SettlementBoundary.length,
    docsPayrollImplementationPlanCount: docsCooccurrence.docsPayrollImplementationPlan.length,
    docsUnifiedFinancialTruthPlanCount: docsCooccurrence.docsUnifiedFinancialTruthPlan.length,
    docsIntercompanyClearingOnlyCount: docsCooccurrence.docsIntercompanyClearingOnly.length,
    docsMatchedCohortOrDigitalTwinPlanCount: docsCooccurrence.docsMatchedCohortOrDigitalTwinPlan.length,
    docsM3PayrollFixturePlanCount: docsCooccurrence.docsM3PayrollFixturePlan.length,
    docsM3FinancialFixturePlanCount: docsCooccurrence.docsM3FinancialFixturePlan.length,
    docsNoPayrollExecutionBoundaryCount: docsCooccurrence.docsNoPayrollExecutionBoundary.length
  }
};

fs.writeFileSync('lane-evidence/dana/probe-output/co13-co14-hybrid-financial-static.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co13-co14-hybrid-financial-static.json', implementationFileCount: implementationFiles.length,
    implementationCooccurrenceFileCount: cooccurrenceImplementationFiles.length,
    legalPackageAggregateExcludedFromCooccurrence: implementationFiles.includes('legal-package/documents-data.json'), codeFileCount: productFiles.length, legalPackageTextAssetCount: legalPackageFiles.length, docsFileCount: docFiles.length, implementationAcceptanceLiteralTotalHits: implementationAcceptanceTotal, docsAcceptanceLiteralTotalHits: docsAcceptanceTotal, implementationAdjacentLiteralTotalHits: implementationAdjacentTotal, missingExpectedSurfaceNeedleCount, cooccurrence: { payrollImplementation: productCooccurrence.payrollImplementationSurface.length, payrollImportAdapter: productCooccurrence.payrollImportAdapterSurface.length, companyFleetCanonical: productCooccurrence.companyFleetCanonicalDomainSurface.length, unifiedFinancialTruth: productCooccurrence.unifiedFinancialTruthSurface.length, intercompany: productCooccurrence.intercompanyEliminationSurface.length, matchedCohort: productCooccurrence.matchedCohortSurface.length, digitalTwin: productCooccurrence.digitalTwinOperatingModelComparisonSurface.length, v5FixtureHarness: productCooccurrence.v5FixtureHarnessSurface.length, v5DomainAdapter: productCooccurrence.v5DomainAdapterSurface.length, incidentalPayrollLegalText: productCooccurrence.payrollExclusionaryLegalText.length, m3Payroll: productCooccurrence.m3PayrollFixtureMatrix.length, m3Financial: productCooccurrence.m3FinancialTruthFixtureMatrix.length, shopEconomics: productCooccurrence.shopEconomicsSurface.length, equipmentCohort: productCooccurrence.equipmentCohortReconciliationSurface.length } }));
