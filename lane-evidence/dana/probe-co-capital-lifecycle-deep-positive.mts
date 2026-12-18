import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { allocateLevelPayment, purchaseScheduleSummary } from '../../lib/lifecycle';
import { calculateComposite, calculateMetric, defaultPerformanceMetricDefinitions, performanceCategoryWeights, type CategoryAssessment, type PerformanceCategory } from '../../lib/performance/scoring';
import { DEFAULT_FINANCIAL_INPUTS } from '../../lib/finance/engine';
import { equipmentAcquisitionModel, equipmentFinancingModel } from '../../lib/finance/equipment-group';
import { validateFinancialScenarioPayload } from '../../lib/finance/scenario-validation';

function category(categoryName: PerformanceCategory, score: number | null, confidenceStatus: CategoryAssessment['confidenceStatus'] = 'complete'): CategoryAssessment {
  return { category: categoryName, weight: performanceCategoryWeights[categoryName], score, confidenceStatus, metricResults: [] };
}

const boolPass = (object: Record<string, unknown>) => Object.values(object).every((value) => value === true);

const ownershipSchedule = {
  agreedEquipmentValueCents: 8_000_000,
  initialPaymentCents: 0,
  weeklyPaymentCents: 100_000,
  termWeeks: 100,
  deferredPaymentWeeks: 0,
  financingChargeCents: 2_000_000,
  purchaseOptionCents: 0,
  residualObligationCents: 0
};
const firstSixtyPayments = Array.from({ length: 60 }, () => ({ amountCents: 100_000, principalCents: 80_000, interestCents: 20_000, feeCents: 0 }));
const beforeSummary = purchaseScheduleSummary(ownershipSchedule, firstSixtyPayments);
const afterSummary = purchaseScheduleSummary(ownershipSchedule, [...firstSixtyPayments, { amountCents: 100_000, principalCents: 80_000, interestCents: 20_000, feeCents: 0 }]);
const allocationRows = allocateLevelPayment(ownershipSchedule);
const finalFortyRows = allocationRows.slice(60);
const canonicalOwnershipVector = {
  originalPrincipalCents: ownershipSchedule.agreedEquipmentValueCents,
  repaidPrincipalCents: beforeSummary.principalPaid,
  outstandingPrincipalCents: beforeSummary.remainingPrincipal,
  computedWeeksAt800Principal: beforeSummary.remainingPrincipal / 80_000,
  sixtyPaymentsExact: beforeSummary.principalPaid === 4_800_000 && beforeSummary.financingPaid === 1_200_000 && beforeSummary.paidAmount === 6_000_000,
  outstandingIs32k: beforeSummary.remainingPrincipal === 3_200_000,
  fortyWeeksExact: beforeSummary.remainingPrincipal / 80_000 === 40,
  paymentSplitPrincipalOnly: afterSummary.remainingPrincipal === beforeSummary.remainingPrincipal - 80_000 && afterSummary.financingPaid === beforeSummary.financingPaid + 20_000 && afterSummary.paidAmount === beforeSummary.paidAmount + 100_000,
  finalFortyScheduleRowsExact: finalFortyRows.length === 40 && finalFortyRows.every((row) => row.principalCents === 80_000 && row.financingChargeCents === 20_000 && row.scheduledAmountCents === 100_000),
  allocationTotalsExact: allocationRows.reduce((sum, row) => sum + row.principalCents, 0) === 8_000_000 && allocationRows.reduce((sum, row) => sum + row.financingChargeCents, 0) === 2_000_000,
  nonVestedEquityBoundaryDisclosed: beforeSummary.ownershipControl.includes('not vested ownership equity')
};
canonicalOwnershipVector.pass = [
  canonicalOwnershipVector.sixtyPaymentsExact,
  canonicalOwnershipVector.outstandingIs32k,
  canonicalOwnershipVector.fortyWeeksExact,
  canonicalOwnershipVector.paymentSplitPrincipalOnly,
  canonicalOwnershipVector.finalFortyScheduleRowsExact,
  canonicalOwnershipVector.allocationTotalsExact,
  canonicalOwnershipVector.nonVestedEquityBoundaryDisclosed
].every((value) => value === true);

const canonicalAcquisitionInputs = {
  ...DEFAULT_FINANCIAL_INPUTS,
  equipment_fair_market_value: 80_000,
  equipment_auction_purchase_price: 56_000,
  equipment_auction_buyer_fees: 1_000,
  equipment_transportation_cost: 2_000,
  equipment_inspection_certification_cost: 0,
  equipment_reconditioning_repairs_cost: 5_000,
  equipment_taxes_title_cost: 0,
  equipment_inventory_holding_cost: 0,
  equipment_depreciation_before_placement: 0
};
const acquisition = equipmentAcquisitionModel(canonicalAcquisitionInputs);
const derivedEstimatedResaleSpread = acquisition.fairMarketValue - acquisition.totalLandedAcquisitionCostPerTruck;
const canonicalAcquisitionCostVector = {
  componentsExact: acquisition.acquisitionCostComponents.auctionPurchasePrice === 56_000
    && acquisition.acquisitionCostComponents.auctionBuyerFees === 1_000
    && acquisition.acquisitionCostComponents.transportation === 2_000
    && acquisition.acquisitionCostComponents.reconditioningRepairs === 5_000
    && acquisition.acquisitionCostComponents.inspectionCertification === 0
    && acquisition.acquisitionCostComponents.taxesTitle === 0
    && acquisition.acquisitionCostComponents.inventoryHolding === 0
    && acquisition.acquisitionCostComponents.depreciationBeforePlacement === 0,
  acquisitionReconditioningTotal64k: acquisition.totalLandedAcquisitionCostPerTruck === 64_000,
  fairMarketEstimate80k: acquisition.fairMarketValue === 80_000,
  derivedPotentialSpread16k: derivedEstimatedResaleSpread === 16_000,
  saleMarginNotRecurringRevenueBoundary: acquisition.profitRecognitionControl.includes('not recurring annual revenue'),
  valuationControlPresent: acquisition.valuationControl.includes('documented market valuation')
};
canonicalAcquisitionCostVector.pass = boolPass(canonicalAcquisitionCostVector);

const zeroInterestFinancing = equipmentFinancingModel({ ...DEFAULT_FINANCIAL_INPUTS, equipment_financing_interest_rate_percent: 0 });
const financingPrincipalSeparation = {
  zeroInterestChargesExact: zeroInterestFinancing.totalFinancingCharges === 0,
  finalPrincipalZero: zeroInterestFinancing.finalOutstandingPrincipal === 0,
  principalNotProfitBoundary: zeroInterestFinancing.allocationMethod.includes('Principal repayment is never profit'),
  unapprovedProductionTermsBoundary: zeroInterestFinancing.legalControl.includes('UNAPPROVED MODELING INPUT')
};
financingPrincipalSeparation.pass = boolPass(financingPrincipalSeparation);

const roadsideDefinition = defaultPerformanceMetricDefinitions.find((definition) => definition.code === 'roadside_violations_weighted');
if (!roadsideDefinition) throw new Error('missing roadside metric definition');
const metricAt5k = calculateMetric(roadsideDefinition, { numerator: 5, denominator: 5000 });
const metricAt10k = calculateMetric(roadsideDefinition, { numerator: 10, denominator: 10000 });
const missingMetric = calculateMetric(roadsideDefinition, { numerator: null, denominator: 1000 });
const disputedMetric = calculateMetric(roadsideDefinition, { numerator: 1, denominator: 1000, confidenceStatus: 'disputed' });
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
const safetyCappedComposite = calculateComposite({
  categories: [
    category('safety', 100),
    category('compliance', 100),
    category('reliability', 100),
    category('equipment', 100),
    category('productivity', 100),
    category('financial', 100),
    category('conduct', 100)
  ],
  activeSafetyCeiling: 39
});
const performanceFairnessAdjacentControls = {
  exposureNormalized: metricAt5k.metricScore === metricAt10k.metricScore && metricAt5k.metricScore === 90,
  missingMetricWithheld: missingMetric.metricScore === null && missingMetric.confidenceStatus === 'missing_source_data',
  disputedMetricWithheld: disputedMetric.metricScore === null && disputedMetric.confidenceStatus === 'disputed',
  sparseCompositeInsufficient: sparseComposite.ratingStatus === 'insufficient_data' && sparseComposite.classification === 'insufficient_data',
  missingNotPerfectBoundary: sparseComposite.explanation.missingDataRule.includes('missing data is never treated as zero violations or perfect performance'),
  adverseActionBoundary: sparseComposite.explanation.prohibitedUseRule.includes('must not be the sole basis for termination'),
  criticalCeilingStillVisible: safetyCappedComposite.finalScore === 39 && safetyCappedComposite.ratingStatus === 'safety_review_required'
};
performanceFairnessAdjacentControls.pass = boolPass(performanceFairnessAdjacentControls);

const validScenarioAccepted = validateFinancialScenarioPayload({
  name: 'deep-verification-adjacent-scenario',
  scenarioType: 'custom',
  inputs: { equipment_group_enabled: 1 },
  fleetCounts: { contractor_owned: 0, standard_rental: 1, newer_rental: 0, all_inclusive: 0 }
}) === undefined;
let unsupportedProjectCashFlowRejected = false;
try {
  validateFinancialScenarioPayload({
    name: 'unsupported-project-flow-probe',
    scenarioType: 'custom',
    inputs: { project_cash_flows: [-100000, 30000, 30000, 30000, 30000, 40000] } as never,
    fleetCounts: { contractor_owned: 0, standard_rental: 1, newer_rental: 0, all_inclusive: 0 }
  });
} catch (error) {
  unsupportedProjectCashFlowRejected = error instanceof Error && /unsupported financial input/.test(error.message);
}

const observations = {
  estimatedResaleSpreadFirstClassFieldPresent: Object.hasOwn(acquisition, 'estimatedResaleSpread') || Object.hasOwn(acquisition, 'potentialResaleSpread'),
  genericAnnualProjectCashFlowInputRejectedAsUnsupported: unsupportedProjectCashFlowRejected,
  note: 'The rejection of an unsupported project_cash_flows input is fail-closed schema behavior, not positive evidence of the required generic project NPV/IRR/payback implementation.'
};

const adjacentScenarioRegistryBoundary = {
  validScenarioAccepted,
  unsupportedUnknownInputFailsClosed: unsupportedProjectCashFlowRejected
};
adjacentScenarioRegistryBoundary.pass = boolPass(adjacentScenarioRegistryBoundary);

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  scope: 'pure local CO03/CO07 deep primitives; no database/runtime behavior certified',
  positiveControls: {
    canonicalOwnershipVector,
    canonicalAcquisitionCostVector,
    financingPrincipalSeparation,
    performanceFairnessAdjacentControls,
    adjacentScenarioRegistryBoundary
  },
  observations
};
result.pass = Object.values(result.positiveControls).every((control) => control.pass === true);

fs.writeFileSync('lane-evidence/dana/probe-output/co-capital-lifecycle-deep-positive.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co-capital-lifecycle-deep-positive.json', pass: result.pass }));
