import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { allocateLevelPayment, purchaseScheduleSummary } from '../../lib/lifecycle';
import { calculateComposite, performanceCategoryWeights, type CategoryAssessment, type PerformanceCategory } from '../../lib/performance/scoring';
import { DEFAULT_FINANCIAL_INPUTS } from '../../lib/finance/engine';
import { equipmentAcquisitionModel, equipmentFinancingModel, projectEquipmentGroupPortfolio, validateEquipmentGroupAssumptions } from '../../lib/finance/equipment-group';
import { validateContractTransactionPayload, type ContractTransactionPayload } from '../../lib/contracts/field-dictionary';

function category(categoryName: PerformanceCategory, score: number | null, confidenceStatus: CategoryAssessment['confidenceStatus'] = 'complete'): CategoryAssessment {
  return { category: categoryName, weight: performanceCategoryWeights[categoryName], score, confidenceStatus, metricResults: [] };
}

const schedule = {
  agreedEquipmentValueCents: 5_000_000,
  initialPaymentCents: 0,
  weeklyPaymentCents: 100_000,
  termWeeks: 52,
  deferredPaymentWeeks: 0,
  financingChargeCents: 200_000,
  purchaseOptionCents: 100_000,
  residualObligationCents: 0
};

const allocationRows = allocateLevelPayment(schedule);
let inconsistentRejected = false;
try { allocateLevelPayment({ ...schedule, weeklyPaymentCents: 90_000 }); } catch (error) { inconsistentRejected = error instanceof Error && /inconsistent/.test(error.message); }
const summary = purchaseScheduleSummary(schedule, [
  { amountCents: 100_000, principalCents: 96_154, interestCents: 3_846, feeCents: 0 },
  { amountCents: 100_000, principalCents: 96_153, interestCents: 3_847, feeCents: 0 }
]);
const ownershipArithmetic = {
  exactPrincipalAllocation: allocationRows.reduce((sum, row) => sum + row.principalCents, 0) === 5_000_000,
  exactFinancingAllocation: allocationRows.reduce((sum, row) => sum + row.financingChargeCents, 0) === 200_000,
  exactScheduledTotal: allocationRows.reduce((sum, row) => sum + row.scheduledAmountCents, 0) === 5_200_000,
  inconsistentRejected,
  principalPaid: summary.principalPaid === 192_307,
  remainingPrincipal: summary.remainingPrincipal === 4_807_693,
  remainingContractualObligation: summary.remainingContractualObligation === 5_100_000,
  notVestedEquityControl: summary.ownershipControl.includes('not vested ownership equity')
};
ownershipArithmetic.pass = Object.values(ownershipArithmetic).every((value) => value === true);

const sparseComposite = calculateComposite({
  categories: [
    category('safety', 95),
    category('compliance', null, 'missing_source_data'),
    category('reliability', null, 'missing_source_data'),
    category('equipment', null, 'missing_source_data'),
    category('productivity', null, 'missing_source_data'),
    category('financial', null, 'missing_source_data'),
    category('conduct', null, 'missing_source_data')
  ]
});
const stressAndMissingDataBoundary = {
  insufficientDataWhenSparse: sparseComposite.ratingStatus === 'insufficient_data' && sparseComposite.classification === 'insufficient_data',
  missingNotZeroDisclosed: sparseComposite.explanation.missingDataRule.includes('missing data is never treated as zero'),
  adverseActionProhibitedDisclosed: sparseComposite.explanation.prohibitedUseRule.includes('must not be the sole basis for termination'),
  noSafetyCeilingWhenAbsent: sparseComposite.safetyCeiling === 100
};
stressAndMissingDataBoundary.pass = Object.values(stressAndMissingDataBoundary).every((value) => value === true);

const acquisition = equipmentAcquisitionModel(DEFAULT_FINANCIAL_INPUTS);
const financing = equipmentFinancingModel(DEFAULT_FINANCIAL_INPUTS);
let valuationEvidenceRequired = false;
try { equipmentAcquisitionModel({ ...DEFAULT_FINANCIAL_INPUTS, equipment_group_valuation_evidence: undefined as never }); } catch (error) { valuationEvidenceRequired = error instanceof Error && /documented market valuation evidence/.test(error.message); }
let invalidTermRejected = false;
try { validateEquipmentGroupAssumptions({ ...DEFAULT_FINANCIAL_INPUTS, equipment_financing_term_months: 15 }); } catch (error) { invalidTermRejected = error instanceof Error && /12, 18, 24, 30, or 36/.test(error.message); }
const capitalFormationControls = {
  acquisitionCostExact: acquisition.documentedVehiclePurchaseCost === 42000
    && acquisition.documentedPreSaleReconditioningCost === 1000
    && acquisition.documentedAcquisitionCostBasis === 43000
    && acquisition.fixedProgramMarkupAmount === 10750
    && acquisition.contractorSellingPrice === 53750
    && acquisition.totalLandedAcquisitionCostPerTruck === 45000,
  fixedMarkupDisclosed: acquisition.fixedMarkupControl.includes('exactly 25 percent'),
  profitNotRecurringRevenueDisclosed: acquisition.profitRecognitionControl.includes('not recurring annual revenue'),
  zeroInterestPrincipalNotProfit: financing.totalFinancingCharges === 0 && financing.finalOutstandingBalance === 0 && financing.allocationMethod.includes('Principal repayment is never profit'),
  valuationEvidenceRequired,
  invalidTermRejected
};
capitalFormationControls.pass = Object.values(capitalFormationControls).every((value) => value === true);

const cleanPortfolioInputs = {
  ...DEFAULT_FINANCIAL_INPUTS,
  equipment_placement_delay_months: 0,
  equipment_reinvest_collections_enabled: 0,
  equipment_financing_default_rate_percent: 0,
  equipment_financing_credit_loss_percent: 0,
  equipment_financing_cost_of_capital_percent: 0,
  equipment_financing_repossession_recovery_cost_per_default: 0,
  equipment_monthly_holding_cost_per_truck: 0,
  equipment_minimum_liquidity_reserve: 0,
  equipment_external_funding_available: 0,
  equipment_financing_interest_rate_percent: 0,
  equipment_financing_early_payoff_month: 0
};
const portfolio = projectEquipmentGroupPortfolio(cleanPortfolioInputs, 24);
const portfolioRegression = {
  enabled: portfolio.enabled === true,
  capitalDeployed: portfolio.enabled && portfolio.capitalDeployed === 675000,
  sellingValue: portfolio.enabled && portfolio.totalContractualSellingValue === 806250,
  saleContribution: portfolio.enabled && portfolio.grossEquipmentSaleContribution === 131250,
  principalRecovered: portfolio.enabled && portfolio.principalRecovered === 806250,
  finalPrincipalZero: portfolio.enabled && portfolio.finalPrincipalBalance === 0,
  endingReceivablesZero: portfolio.enabled && portfolio.endingReceivables === 0,
  cohortsReconcile: portfolio.enabled && (portfolio.cohortReconciliations ?? []).every((row) => Math.abs(Number(row.reconciliationDifference)) < 0.01),
  reserveExclusionControl: portfolio.enabled && portfolio.projectionControl.includes('Contractor escrow and refundable maintenance reserves are never available')
};
portfolioRegression.pass = Object.values(portfolioRegression).every((value) => value === true);

const basePayload: ContractTransactionPayload = {
  transactionType: 'accelerated_lease_purchase',
  effectiveDate: '2026-04-01',
  commencementDate: '2026-04-01',
  endDate: '2028-03-31',
  contractorLegalName: 'Synthetic Contractor One LLC',
  contractorEmail: 'contractor@example.invalid',
  contractorPhone: '(555) 010-0100',
  contractorStatus: 'active',
  carrierLegalName: 'Truck Provider LLC',
  carrierAddress: '601 N East St, Gardner, IL 60424',
  carrierEmail: 'info@truckprovider.com',
  carrierUsdot: 'SYNTHETIC-USDOT-000',
  carrierMc: 'SYNTHETIC-MC-000',
  lessorLegalName: 'Synthetic Independent Equipment Lessor LLC',
  lessorAddress: '100 Synthetic Lease Way, Joliet, IL 60435',
  lessorEmail: 'lessor@example.invalid',
  lessorIndependenceConfirmed: true,
  financingProviderType: 'independent_financing_provider',
  relatedPartyRelationshipSummary: 'Independent third-party financing provider; no Equipment Group affiliation represented in this synthetic input.',
  financingChargeCents: 2260100,
  nominalAnnualFinancingRatePercent: 43.5789,
  paymentContinuationIndependentOfCarrier: true,
  tractorUnitId: '00000000-0000-0000-0000-000000000101',
  tractorUnitNumber: 'T-101',
  tractorVin: 'SYNTHETICTRACTOR1',
  tractorYearMakeModel: '2021 Freightliner Cascadia',
  tractorOdometerMiles: 325000,
  trailerUnitId: '00000000-0000-0000-0000-000000000102',
  trailerUnitNumber: 'TR-101',
  trailerVin: 'SYNTHETICTRAILER1',
  trailerYearMakeModel: '2020 Utility Flatbed',
  purchasePriceCents: 4_500_000,
  downPaymentCents: 0,
  weeklyPaymentCents: 65_000,
  paymentTermMonths: 24,
  paymentTermWeeks: 104,
  startupDeferralWeeks: 2,
  purchaseOptionType: 'ownership completion purchase option',
  residualAmountCents: 100,
  businessConfigurationSnapshot: {
    configVersionId: '00000000-0000-0000-0000-000000000201',
    configVersion: 'synthetic-test-config',
    configHash: '0'.repeat(64),
    programCode: 'B_STANDARD',
    programLabel: 'Standard rental',
    contractorPercent: 77,
    grossPoolPercent: 23,
    weeklyTrailerRentCents: 35_000,
    ordinaryTrailerTiresIncluded: true,
    tractorTiresIncluded: false
  },
  compensationProgramCode: 'B_STANDARD',
  contractorPercent: 77,
  carrierPercent: 23,
  weeklyTrailerRentCents: 35_000,
  trailerRentalElection: true,
  insuranceElections: { tractorPhysicalDamage: true, trailerPhysicalDamage: true, occupationalAccident: true, nonTruckingLiability: true },
  escrowReserveElections: { maintenanceReserve: true, tireReserve: false, securityEscrow: true },
  operationalElections: { fuelCardTollAdvances: false },
  ancillaryServiceElections: [],
  applicableFees: [],
  noAdditionalFeesAttested: true,
  governingLaw: 'Illinois law, subject to mandatory federal law and non-waivable protections',
  jurisdiction: 'Illinois jurisdiction input pending counsel review',
  contractualDeadlines: [
    { key: 'payment_due', date: '2026-04-15', description: 'First regular weekly payment due after startup deferral' },
    { key: 'title_submission_deadline', date: '2028-04-15', description: 'Lessor-controlled title submission after cleared final payment' },
    { key: 'escrow_refund_deadline', date: '2028-05-15', description: 'Final escrow/refund accounting completion deadline' }
  ],
  equipmentPurchaseCharacterization: 'counsel_unresolved'
};
const equipmentGroupAsIndependentErrors = validateContractTransactionPayload({ ...basePayload, lessorLegalName: 'Equipment Group LLC' });
const inHouseDisclaimerErrors = validateContractTransactionPayload({
  ...basePayload,
  lessorLegalName: 'Equipment Group LLC',
  lessorIndependenceConfirmed: false,
  financingProviderType: 'equipment_group_in_house',
  relatedPartyRelationshipSummary: 'Independent third-party with no Equipment Group affiliation.'
});
const financingMismatchErrors = validateContractTransactionPayload({ ...basePayload, financingChargeCents: 1 });
const relatedPartyAndFinancingValidation = {
  validIndependentPayloadAccepted: validateContractTransactionPayload(basePayload).length === 0,
  equipmentGroupNotIndependentRejected: equipmentGroupAsIndependentErrors.some((error) => error.includes('Equipment Group must not be labeled as an independent financing provider')),
  inHouseRequiresActualRelatedPartySummary: inHouseDisclaimerErrors.some((error) => error.includes('requires an actual related-party relationship summary')),
  financingChargeExactReconciliationRequired: financingMismatchErrors.some((error) => error.includes('must reconcile exactly')),
  vinLengthBoundaryPresent: validateContractTransactionPayload({ ...basePayload, tractorVin: 'bad' }).some((error) => error.includes('tractorVin must be 8–32 characters'))
};
relatedPartyAndFinancingValidation.pass = Object.values(relatedPartyAndFinancingValidation).every((value) => value === true);

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  scope: 'pure local CO03/CO07 financial-health and capital-formation primitives; no database behavior certified',
  positiveControls: {
    ownershipArithmetic,
    stressAndMissingDataBoundary,
    capitalFormationControls,
    portfolioRegression,
    relatedPartyAndFinancingValidation
  }
};
result.pass = Object.values(result.positiveControls).every((control) => control.pass === true);

fs.writeFileSync('lane-evidence/dana/probe-output/co-financial-health-capital-positive.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co-financial-health-capital-positive.json', pass: result.pass }));
