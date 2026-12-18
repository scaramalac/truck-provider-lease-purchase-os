import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import {
  DEFAULT_FINANCIAL_INPUTS,
  PROGRAMS,
  actualVsProjected,
  calculateProgram,
  fleetMix,
  type FinancialInputs
} from '../../lib/finance/engine';
import { calculateAncillaryPortfolio, calculateAncillaryServiceEconomics } from '../../lib/finance/ancillary';
import { ancillaryCatalogRowsToScenarioInputs } from '../../lib/finance/catalog-scenario';
import { validateFinancialScenarioPayload } from '../../lib/finance/scenario-validation';
import {
  equipmentAcquisitionModel,
  equipmentFinancingModel,
  projectEquipmentGroupPortfolio
} from '../../lib/finance/equipment-group';
import { calculateContractorWeeklyFinancialMeasures, CONTRACTOR_EARNINGS_METHODOLOGY } from '../../lib/contractor-earnings';
import { phase14IntegrationProviders } from '../../lib/integrations/contract-runner';
import { createMockIntegrationProviderAdapter } from '../../lib/integrations/mock-providers';
import { createIntegrationRecord, integrationControlTotals, validateIntegrationRequest } from '../../lib/integrations/contracts';
import { parseV4GoldenFixtureSpec, parseV5ReferenceFixtureDocument, V5_REFERENCE_CASE_IDS } from '../../tests/helpers/v5-golden-fixtures';

const sha256 = (buffer: Buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const text = (path: string) => fs.readFileSync(path, 'utf8');
const lower = (path: string) => text(path).toLowerCase();
const controlsPass = (controls: Record<string, unknown>) => Object.entries(controls).filter(([key]) => key !== 'pass').every(([, value]) => value === true);
const finish = <T extends Record<string, unknown>>(controls: T) => ({ ...controls, pass: controlsPass(controls) });

const legacySupplementalOff: Partial<FinancialInputs> = {
  ifta_participation_rate_percent: 0,
  tractor_physical_damage_participation_rate_percent: 0,
  trailer_physical_damage_participation_rate_percent: 0,
  equipment_group_enabled: 0
};

const migrationFiles = execSync('git ls-files db/migrations', { encoding: 'utf8' }).split(/\r?\n/).filter(Boolean);
const migrationText = migrationFiles.map((file) => text(file)).join('\n').toLowerCase();
const domainContract = lower('docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md');
const implementationPlan = lower('docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md');

const canonicalHybridAndPayrollSurfaceAbsence = finish({
  noLibDomainDirectory: !fs.existsSync('lib/domain'),
  noOperatingArrangementTable: !migrationText.includes('create table operating_arrangements'),
  noWorkerEngagementTable: !migrationText.includes('create table worker_engagements'),
  noAssetArrangementTable: !migrationText.includes('create table asset_arrangements'),
  noProgramEnrollmentTable: !migrationText.includes('create table program_enrollments'),
  noPayrollMigrationTable: !/create table\s+(if not exists\s+)?\w*payroll\w*/i.test(migrationText),
  programKeysExactLegacyLp: Object.keys(PROGRAMS).sort().join('|') === 'all_inclusive|contractor_owned|newer_rental|standard_rental',
  noCompanyFleetProgramKey: !Object.keys(PROGRAMS).some((key) => /company|fleet|payroll|employee/i.test(key)),
  noPayrollFinancialInputKeys: !Object.keys(DEFAULT_FINANCIAL_INPUTS).some((key) => /payroll|wage|salary|employee|benefit|company_fleet|companytruck/i.test(key)),
  domainContractDesignOnly: domainContract.includes('binding posture:** design-only'),
  domainContractW2WageNeverSettlement: domainContract.includes('w-2 percentage pay is wages') && domainContract.includes('never be calculated, posted, labeled, or deducted through contractor settlement machinery'),
  domainContractMissingDataUnknown: domainContract.includes('missing data is unknown, not zero'),
  implementationPlanAuthorizesNoImplementation: implementationPlan.includes('this plan authorizes no implementation by itself'),
  implementationPlanNoPayrollExecution: implementationPlan.includes('execute payroll or create a payroll system of record'),
  implementationPlanFutureFinancialTruthPr: implementationPlan.includes('pr g1-dom-06') && implementationPlan.includes('financial truth interface integration')
});

const fixtureFixturePath = 'C:/Users/scara/v5-docs/v4/07_Golden_Fixtures.md';
const referenceFixturePath = 'C:/Users/scara/v5-docs/v5/08_Reference_Test_Fixtures.json';
const goldenFixtureBuffer = fs.existsSync(fixtureFixturePath) ? fs.readFileSync(fixtureFixturePath) : null;
const referenceFixtureBuffer = fs.existsSync(referenceFixturePath) ? fs.readFileSync(referenceFixturePath) : null;
const referenceCases = referenceFixtureBuffer ? JSON.parse(referenceFixtureBuffer.toString('utf8')).cases as { id: string }[] : [];
let hostV4SpecItemCount = 0;
let hostV4SpecParsesExact12 = false;
try {
  if (goldenFixtureBuffer) {
    const spec = parseV4GoldenFixtureSpec(goldenFixtureBuffer.toString('utf8'), 'host v4 golden fixture specification');
    hostV4SpecItemCount = spec.items.length;
    hostV4SpecParsesExact12 = spec.items.length === 12;
  }
} catch {}
let hostV5CaseCount = 0;
let hostV5FixtureParsesExact12 = false;
let hostV5CoverageExactIds = false;
try {
  if (referenceFixtureBuffer) {
    const fixture = parseV5ReferenceFixtureDocument(JSON.parse(referenceFixtureBuffer.toString('utf8')), 'host v5 reference fixtures');
    hostV5CaseCount = fixture.cases.length;
    hostV5FixtureParsesExact12 = fixture.cases.length === 12;
    hostV5CoverageExactIds = fixture.cases.map((row) => row.id).join('|') === V5_REFERENCE_CASE_IDS.join('|');
  }
} catch {}
const v5FixtureHelperText = text('tests/helpers/v5-golden-fixtures.ts');
const v5HarnessTestText = text('tests/unit/v5-golden-fixture-harness.test.ts');
const v5ValidationScriptText = text('scripts/validate-v5-reference-fixtures.ts');
const packageJsonText = text('package.json');
const v5ExecutionReferences = execSync('git grep -l -E "executeV5GoldenFixtures|runV5GoldenFixtureCases" -- app lib db scripts tests', { encoding: 'utf8' }).split(/\r?\n/).filter(Boolean);
const implementationV5ExecutionReferences = v5ExecutionReferences.filter((file) => /^(app|lib|db)\//.test(file));
const nonHarnessV5ExecutionReferences = v5ExecutionReferences.filter((file) => !['tests/helpers/v5-golden-fixtures.ts', 'tests/unit/v5-golden-fixture-harness.test.ts'].includes(file));
const hostFixtureAvailabilityAndM3MappingLimit = finish({
  hostGoldenFixtureFilePresent: goldenFixtureBuffer !== null,
  hostReferenceFixtureFilePresent: referenceFixtureBuffer !== null,
  goldenFixtureHashAvailable: goldenFixtureBuffer ? /^[a-f0-9]{64}$/.test(sha256(goldenFixtureBuffer)) : false,
  referenceFixtureHashAvailable: referenceFixtureBuffer ? /^[a-f0-9]{64}$/.test(sha256(referenceFixtureBuffer)) : false,
  referenceContainsW2CaseIdOnly: referenceCases.some((row) => row.id === 'V5-F09'),
  referenceContainsManagedOOCaseIdOnly: referenceCases.some((row) => row.id === 'V5-F11'),
  noM306ThroughM311LabelsInHostFixtureFiles: Boolean(goldenFixtureBuffer && referenceFixtureBuffer) && !/m3-0[6-9]|m3-1[01]/i.test(`${goldenFixtureBuffer?.toString('utf8')}\n${referenceFixtureBuffer?.toString('utf8')}`),
  hostV4SpecParsesExact12,
  hostV4SpecItemCountExact12: hostV4SpecItemCount === 12,
  hostV5FixtureParsesExact12,
  hostV5CaseCountExact12: hostV5CaseCount === 12,
  hostV5CoverageExactIds,
  repoV5HarnessHelperPresent: v5FixtureHelperText.includes('runV5GoldenFixtureCases') && v5FixtureHelperText.includes('missing-handler'),
  repoV5HarnessSelfTestPresent: v5HarnessTestText.includes('fails closed on a wrong domain result') && v5HarnessTestText.includes('missing handlers and handler errors as failures'),
  repoV5ValidationCommandPresent: v5ValidationScriptText.includes('loadV5ReferenceFixtures') && packageJsonText.includes('validate:v5-reference-fixtures'),
  noV5DomainExecutionAdapterFound: implementationV5ExecutionReferences.length === 0 && nonHarnessV5ExecutionReferences.length === 0
});

const payrollAdapter = createMockIntegrationProviderAdapter('datatruck', { syntheticOnly: true, providers: {} });
const payrollRequestFailure = validateIntegrationRequest(payrollAdapter, {
  provider: 'datatruck',
  operation: 'pull',
  environment: 'development',
  idempotencyKey: 'co13-payroll-boundary-001',
  entityType: 'payroll_register'
});
const productionRequestFailure = validateIntegrationRequest(payrollAdapter, {
  provider: 'datatruck',
  operation: 'pull',
  environment: 'production',
  idempotencyKey: 'co13-production-boundary-001',
  entityType: 'contractor'
});
const providerAdapters = phase14IntegrationProviders.map((provider) => createMockIntegrationProviderAdapter(provider, { syntheticOnly: true, providers: {} }));
const entityTypes = providerAdapters.flatMap((adapter) => adapter.capabilities.supportedEntityTypes);
const recordA = createIntegrationRecord({ entityType: 'synthetic_source', externalRecordId: 'row-1', revisionIdentifier: 'rev-1', occurredAt: '2026-01-01T00:00:00.000Z', payload: { amount: 100, currency: 'USD' } });
const recordAKeyOrderChanged = createIntegrationRecord({ entityType: 'synthetic_source', externalRecordId: 'row-1', revisionIdentifier: 'rev-1', occurredAt: '2026-01-01T00:00:00.000Z', payload: { currency: 'USD', amount: 100 } });
const recordMutated = createIntegrationRecord({ entityType: 'synthetic_source', externalRecordId: 'row-1', revisionIdentifier: 'rev-1', occurredAt: '2026-01-01T00:00:00.000Z', payload: { amount: 101, currency: 'USD' } });
const totals = integrationControlTotals([recordA, recordMutated]);

const integrationImportBoundaryNoPayrollAdapter = finish({
  providerKeysExactSeven: [...phase14IntegrationProviders].sort().join('|') === 'accounting_system|datatruck|eld_provider|electronic_signature|fuel_card|gps_provider|tms_provider',
  noPayrollProviderKey: !phase14IntegrationProviders.some((provider) => /payroll|employ|hr|w2|w-2/i.test(provider)),
  everyProviderMockOnly: providerAdapters.every((adapter) => adapter.capabilities.mockOnly === true),
  everyProviderProductionInactive: providerAdapters.every((adapter) => adapter.capabilities.productionActivated === false),
  everyProviderWritebackDisabled: providerAdapters.every((adapter) => adapter.capabilities.productionWritebackEnabled === false),
  everyProviderIdempotent: providerAdapters.every((adapter) => adapter.capabilities.idempotencyRequired === true),
  noPayrollEntityType: !entityTypes.some((entityType) => /payroll|wage|salary|employee|employer|benefit|compensation/i.test(entityType)),
  payrollRegisterRejectedUnsupported: payrollRequestFailure?.code === 'entity_type_unsupported',
  productionEnvironmentRejected: productionRequestFailure?.code === 'production_activation_disabled',
  canonicalPayloadHashKeyOrderStable: recordA.payloadHash === recordAKeyOrderChanged.payloadHash,
  materialPayloadMutationChangesHash: recordA.payloadHash !== recordMutated.payloadHash,
  controlTotalsExactCount: totals.recordCount === 2,
  controlTotalsHashFormat: /^[a-f0-9]{64}$/.test(totals.payloadSha256)
});

const exactMeasures = calculateContractorWeeklyFinancialMeasures({
  settlementCashCents: 500000,
  outsideBusinessExpenseCents: 100000,
  financingPrincipalCents: 50000,
  financingExpenseCents: 10000,
  refundableReserveContributionCents: 20000,
  depreciationExpenseCents: 30000,
  otherCurrentPaymentObligationCents: 40000
});
const missingPrincipalMeasures = calculateContractorWeeklyFinancialMeasures({
  settlementCashCents: 500000,
  outsideBusinessExpenseCents: 100000,
  financingPrincipalCents: null,
  financingExpenseCents: 10000,
  refundableReserveContributionCents: 20000,
  depreciationExpenseCents: 30000,
  otherCurrentPaymentObligationCents: 40000
});
let unsupportedPayrollInputRejected = false;
try {
  validateFinancialScenarioPayload({
    name: 'synthetic unsupported payroll probe',
    scenarioType: 'custom',
    inputs: { payroll_wages_annual: 1000 } as Partial<FinancialInputs>,
    fleetCounts: { contractor_owned: 1, standard_rental: 0, newer_rental: 0, all_inclusive: 0 }
  });
} catch (error) {
  unsupportedPayrollInputRejected = error instanceof Error && /unsupported financial input payroll_wages_annual/.test(error.message);
}
let unsupportedCompanyFleetCountRejected = false;
try {
  validateFinancialScenarioPayload({
    name: 'synthetic unsupported company fleet probe',
    scenarioType: 'custom',
    inputs: {},
    fleetCounts: { contractor_owned: 1, standard_rental: 0, newer_rental: 0, all_inclusive: 0, company_fleet: 1 } as never
  });
} catch (error) {
  unsupportedCompanyFleetCountRejected = error instanceof Error && /unsupported fleet program company_fleet/.test(error.message);
}

const costClassificationCompletenessAndNoPayrollInputBoundary = finish({
  exactOperatingIncome: exactMeasures?.operatingIncomeBeforeIncomeTaxCents === 360000,
  exactCashAvailable: exactMeasures?.cashAvailableAfterCurrentPaymentObligationsCents === 280000,
  exactOwnershipEconomics: exactMeasures?.equipmentOwnershipEconomicsCents === 20000,
  principalReportedSeparately: exactMeasures?.financingPrincipalReductionCents === 50000,
  reserveReportedSeparately: exactMeasures?.refundableEscrowReserveContributionCents === 20000,
  missingPrincipalReturnsNull: missingPrincipalMeasures === null,
  methodologyPrincipalNotExpense: CONTRACTOR_EARNINGS_METHODOLOGY.includes('Financing principal reduction is equity/balance-sheet improvement, not an expense'),
  methodologyReserveNotExpense: CONTRACTOR_EARNINGS_METHODOLOGY.includes('Refundable escrow/reserve contributions are contractor-owned cash allocations, not expenses'),
  methodologyAccountingApprovalPending: CONTRACTOR_EARNINGS_METHODOLOGY.includes('requires final accounting approval'),
  missingActualInsufficientNotZero: actualVsProjected(1200000, null).status === 'insufficient_data' && actualVsProjected(1200000, null).control === 'missing actual or projected data is never treated as zero',
  missingProjectedInsufficientNotZero: actualVsProjected(null, 1200000).status === 'insufficient_data',
  exactVarianceComplete: actualVsProjected(1200000, 1250000).variance === 50000 && actualVsProjected(1200000, 1250000).result === 'favorable_above_forecast',
  unsupportedPayrollInputRejected,
  unsupportedCompanyFleetCountRejected
});

const fixedServiceInput = {
  key: 'synthetic_maintenance_service', name: 'Synthetic maintenance service', category: 'maintenance', fleetSize: 1,
  participationRatePercent: 100, eventsPerTruckPerYear: 12, contractorPriceCents: 3000, actualCostCents: 1000,
  billingFrequency: 'per_transaction' as const, pricingMode: 'fixed_selling_price' as const, legalApprovalStatus: 'approved' as const, responsibleEntityKey: 'gfs_maintenance'
};
const fixedService = calculateAncillaryServiceEconomics(fixedServiceInput);
const passThroughService = calculateAncillaryServiceEconomics({
  key: 'synthetic_tax_pass_through', name: 'Synthetic tax pass-through', category: 'tax_registration', fleetSize: 1,
  participationRatePercent: 100, eventsPerTruckPerYear: 12, contractorPriceCents: 0, actualCostCents: 0,
  governmentFeeCents: 3000, premiumReimbursementCents: 1000, billingFrequency: 'per_transaction', pricingMode: 'pass_through_only', legalApprovalStatus: 'approved'
});
const approvalPortfolio = calculateAncillaryPortfolio([
  { ...fixedServiceInput, key: 'pending_service', legalApprovalStatus: 'pending' as const },
  { ...fixedServiceInput, key: 'approved_service', legalApprovalStatus: 'approved' as const },
  { ...fixedServiceInput, key: 'legacy_service', legalApprovalStatus: 'approved' as const, alreadyIncludedInLegacyModel: true }
]);
const maintenanceSchema = lower('db/migrations/0053_ancillary_revenue_optional_services.sql');
const settlementActions = lower('lib/actions/settlements.ts');
const mappedMaintenance = ancillaryCatalogRowsToScenarioInputs([{ service_key: 'shop_service', name: 'Shop service', category: 'maintenance', responsible_entity: 'GFS Maintenance LLC' }], 1)[0];

const ancillaryShopCostSeparationAdjacent = finish({
  fixedServiceAnnualBillableExact: fixedService.annualBillableRevenueCents === 36000,
  fixedServiceAnnualDirectCostExact: fixedService.annualDirectCostCents === 12000,
  fixedServiceAnnualNetExact: fixedService.annualNetContributionCents === 24000,
  fixedServiceMarginExact: Math.abs(fixedService.grossMarginPercent - 66.6667) < 0.0001,
  fixedServiceGfsEntityAttribution: fixedService.responsibleEntityKey === 'gfs_maintenance',
  passThroughBillableExact: passThroughService.annualBillableRevenueCents === 48000,
  passThroughAmountExact: passThroughService.annualPassThroughCents === 48000,
  passThroughCommercialZero: passThroughService.annualCommercialRevenueCents === 0,
  passThroughGrossZero: passThroughService.annualGrossContributionCents === 0,
  pendingServiceExcludedFromModel: approvalPortfolio.services.find((service) => service.key === 'pending_service')?.includedInModel === false,
  approvedServiceIncluded: approvalPortfolio.services.find((service) => service.key === 'approved_service')?.includedInModel === true,
  legacyServiceNotDoubleCounted: approvalPortfolio.services.find((service) => service.key === 'legacy_service')?.includedInModel === false,
  portfolioOnlyApprovedNetExact: approvalPortfolio.totalAnnualNetContributionCents === 24000,
  portfolioUnapprovedNetExact: approvalPortfolio.unapprovedAnnualNetContributionCents === 24000,
  catalogMapsGfsMaintenanceEntity: mappedMaintenance?.responsibleEntityKey === 'gfs_maintenance',
  maintenanceMarginUsesPartsLaborVendor: maintenanceSchema.includes('selling_price_cents - actual_parts_cost_cents - actual_labor_cost_cents - vendor_expense_cents'),
  coveredAgreementNoSeparateSellingPrice: maintenanceSchema.includes('covered_by_agreement = false or selling_price_cents = 0'),
  maintenanceSourceReferenceUnique: maintenanceSchema.includes('maintenance_order_source_reference_unique'),
  maintenanceInvoiceUnique: maintenanceSchema.includes('unique (organization_id, invoice_number)'),
  maintenanceProviderEntityForeignKey: maintenanceSchema.includes('foreign key (service_provider_entity_id, organization_id) references legal_entities(id, organization_id)'),
  maintenanceDisputedStatusPresent: maintenanceSchema.includes("'disputed'"),
  staticIntercompanyReceivableAccountPresent: maintenanceSchema.includes("'1200','intercompany ancillary receivable'"),
  staticIntercompanyClearingAccountPresent: maintenanceSchema.includes("'2230','ancillary collections and intercompany clearing'"),
  staticCarrierClearingPassThroughExcludedMemo: settlementActions.includes('carrier-responsible ancillary collections clearing; government/premium pass-through excluded from profit'),
  staticResponsibleEntityRecognitionUsesClearingOrReceivable: settlementActions.includes("group.responsible_legal_entity_id === legalentityid ? '2230' : '1200'"),
  staticExternalAncillaryCollectionsDueMemo: settlementActions.includes('ancillary collections due to responsible service-provider legal entities'),
  staticAncillaryRevenueRecognitionBatchType: settlementActions.includes("'ancillary_revenue_recognition'")
});

const acquisition = equipmentAcquisitionModel(DEFAULT_FINANCIAL_INPUTS);
const financing = equipmentFinancingModel(DEFAULT_FINANCIAL_INPUTS);
const portfolio = projectEquipmentGroupPortfolio(DEFAULT_FINANCIAL_INPUTS, 60);
let missingValuationEvidenceRejected = false;
try {
  equipmentAcquisitionModel({ ...DEFAULT_FINANCIAL_INPUTS, equipment_group_valuation_evidence: undefined as never });
} catch (error) {
  missingValuationEvidenceRejected = error instanceof Error && /documented market valuation evidence is required/.test(error.message);
}
let nonCentExactMarkupRejected = false;
try {
  equipmentAcquisitionModel({ ...DEFAULT_FINANCIAL_INPUTS, equipment_reconditioning_repairs_cost: 1000.01 });
} catch (error) {
  nonCentExactMarkupRejected = error instanceof Error && /cent-exact fixed markup of exactly 25 percent/.test(error.message);
}

const equipmentCapitalPrincipalAndCohortTruthAdjacent = finish({
  landedAcquisitionCostExact: acquisition.totalLandedAcquisitionCostPerTruck === 45000,
  documentedBasisExact: acquisition.documentedAcquisitionCostBasis === 43000,
  fixedMarkupExact: acquisition.fixedProgramMarkupAmount === 10750,
  contractorSellingPriceExact: acquisition.contractorSellingPrice === 53750,
  grossSaleProfitExact: acquisition.grossEquipmentSaleProfitPerTruck === 8750,
  saleMarginExact: acquisition.grossMarginPercent === 16.28,
  zeroInterestFinancedBalanceExact: financing.financedBalance === 53750,
  zeroInterestPaymentsEqualPrincipal: financing.totalScheduledPaymentsExcludingDownPayment === financing.financedBalance,
  zeroInterestChargesZero: financing.totalFinancingCharges === 0,
  zeroInterestFinalPrincipalZero: financing.finalOutstandingPrincipal === 0,
  financingControlPrincipalNeverProfit: financing.allocationMethod.includes('Principal repayment is never profit'),
  portfolioPrincipalRecoveredEqualsCollections: portfolio.principalRecovered === portfolio.actualCashCollections,
  portfolioFinancingIncomeZeroBaseline: portfolio.financingIncomeAccrued === 0 && portfolio.financingIncomeCollected === 0,
  portfolioCohortReconciliationsExact: portfolio.cohortReconciliations.length > 0 && portfolio.cohortReconciliations.every((row) => row.reconciliationDifference === 0),
  portfolioAvoidsDoubleCountingControl: portfolio.returnControl.includes('separately reported to avoid double counting'),
  portfolioUnpaidPrincipalNotRecoveredControl: portfolio.projectionControl.includes('Scheduled but unpaid principal is never recovered capital'),
  portfolioIrrNullControlDocumented: portfolio.returnControl.includes('IRR is null when no mathematically supported sign-changing solution exists'),
  missingValuationEvidenceRejected,
  nonCentExactMarkupRejected
});

const standard = calculateProgram('standard_rental', legacySupplementalOff);
const fleet = fleetMix({ contractor_owned: 0, standard_rental: 5, newer_rental: 5, all_inclusive: 5 }, legacySupplementalOff);
const incremental = calculateProgram('standard_rental', {
  ...legacySupplementalOff,
  escrow_interest_expense_annual: 1000,
  onboarding_recruiting_cost_annual: 500,
  legal_compliance_cost_annual: 700,
  equipment_recovery_remarketing_cost_annual: 300,
  defaults_uncollectible_cost_annual: 200,
  additional_management_cost_annual: 400
});
const bridgeTotal = incremental.profitBridge.reduce((sum, entry) => sum + entry.amount, 0);
const canonicalTruthKeys = ['payrollCost', 'employeeCompensation', 'companyFleetEconomics', 'intercompanyElimination', 'matchedCohortComparison', 'digitalTwin', 'grossFreightHandled', 'recognizedRevenue', 'hybridFinancialTruth'];
const standardKeys = Object.keys(standard);
const fleetKeys = Object.keys(fleet);

const lpFinancialTruthEntitySeparationAdjacent = finish({
  standardRentalBaselineExact: standard.profitBeforeSeparatelyModeledCostsAnnual === 74283.85,
  fleetFreightRevenueExact: fleet.annualFreightRevenue === 7500000,
  fleetCombinedContributionExact: fleet.annualCombinedEconomicContributionBeforeEntityAllocation === 1201257.75,
  fleetCarrierOnlyExact: fleet.annualCarrierOnlyModeledProfitIndependentEquipmentScenario === 997257.75,
  fleetEquipmentLessorExact: fleet.annualEquipmentLessorNetIndependentScenario === 204000,
  carrierIncrementalExact: incremental.carrierIncrementalExpenseTotalAnnual === 2800,
  equipmentIncrementalExact: incremental.equipmentOwnerIncrementalExpenseTotalAnnual === 300,
  profitBridgeReconcilesExact: Math.abs(bridgeTotal - incremental.profitAfterSeparatelyModeledCostsAnnual) < 0.01,
  entityAllocationUnresolvedHonest: incremental.entityAllocationStatus.includes('COUNSEL/ACCOUNTING ALLOCATION UNRESOLVED'),
  legalApprovalControlHonest: incremental.ancillaryCatalog.legalApprovalControl.includes('not approved or actual earnings'),
  noCanonicalPayrollOutputKeys: !canonicalTruthKeys.some((key) => standardKeys.includes(key) || fleetKeys.includes(key)),
  noCanonicalIntercompanyOutputKeys: !standardKeys.concat(fleetKeys).some((key) => /intercompany|elimination|matchedcohort|digitaltwin|hybridfinancialtruth/i.test(key)),
  noOperatingModelDimensionSnapshotOutput: !standardKeys.concat(fleetKeys).some((key) => /dimensionSnapshot|operatingArrangement|workerEngagement|assetArrangement/i.test(key))
});

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  scope: 'pure/static local CO13-CO14 adjacent payroll, company-fleet, financial-truth, shop-economics, equipment-capital, and integration-boundary controls; no canonical hybrid/payroll implementation, database behavior, employment decision, payment execution, legal approval, accounting approval, or production activation certified',
  fixtureProvenance: {
    hostGoldenFixtureSha256: goldenFixtureBuffer ? sha256(goldenFixtureBuffer) : null,
    hostGoldenFixtureBytes: goldenFixtureBuffer?.length ?? null,
    hostReferenceFixtureSha256: referenceFixtureBuffer ? sha256(referenceFixtureBuffer) : null,
    hostReferenceFixtureBytes: referenceFixtureBuffer?.length ?? null,
    referenceCaseIdsObserved: referenceCases.map((row) => row.id).filter((id) => ['V5-F09', 'V5-F11'].includes(id)),
    v5ExecutionReferencesObserved: v5ExecutionReferences
  },
  positiveControls: {
    canonicalHybridAndPayrollSurfaceAbsence,
    hostFixtureAvailabilityAndM3MappingLimit,
    integrationImportBoundaryNoPayrollAdapter,
    costClassificationCompletenessAndNoPayrollInputBoundary,
    ancillaryShopCostSeparationAdjacent,
    equipmentCapitalPrincipalAndCohortTruthAdjacent,
    lpFinancialTruthEntitySeparationAdjacent
  },
  observations: {
    interpretationBoundary: 'These controls verify adjacent implementation boundaries and arithmetic primitives. They do not implement or certify the CO13 payroll/company-fleet cost model, employment/safety gates, M3-06/M3-07 fixtures, CO14 unified hybrid financial truth, intercompany elimination, matched operating-model cohorts, digital-twin comparison, M3-08 through M3-11 fixtures, privacy/competition guardrails, or migration/rollback acceptance evidence.',
    exactCo13Co14ObjectsNotCertifiedHere: [
      'authorized payroll import and employee compensation model',
      'wages/payroll burden/benefits/reimbursements company-fleet cost completeness model',
      'employment and safety activation gates',
      'payroll corrections, split assignments, and equipment replacement acceptance fixtures',
      'M3-06 and M3-07 fixture verification',
      'unified financial and opportunity engines across LP/managed-OO/company models',
      'gross freight handled versus recognized revenue versus cash separation',
      'intercompany elimination and consolidation-scope control',
      'matched cohort and digital-twin incremental company/OO/LP economics',
      'observed versus causal outcome separation',
      'privacy and competition guardrails',
      'M3-08 through M3-11 fixture verification',
      'migration and rollback evidence'
    ]
  }
};
result.pass = Object.values(result.positiveControls).every((control) => control.pass === true);

fs.writeFileSync('lane-evidence/dana/probe-output/co13-co14-hybrid-financial-positive.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co13-co14-hybrid-financial-positive.json', pass: result.pass, groups: Object.keys(result.positiveControls).length }));
