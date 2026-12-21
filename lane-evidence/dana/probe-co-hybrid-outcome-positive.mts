import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { actualVsProjected, calculateProgram, fleetMix } from '../../lib/finance/engine';
import { estimatePerformanceBenefit, pearsonCorrelation, correlationLabel, type PerformanceCorrelationInput } from '../../lib/performance/analytics';

const legacySupplementalOff = {
  ifta_participation_rate_percent: 0,
  tractor_physical_damage_participation_rate_percent: 0,
  trailer_physical_damage_participation_rate_percent: 0,
  equipment_group_enabled: 0
};

const actualProjectedControls = {
  missingActualIsInsufficient: actualVsProjected(1200000, null).status === 'insufficient_data',
  missingProjectedIsInsufficient: actualVsProjected(null, 1200000).status === 'insufficient_data',
  missingNeverZeroControl: actualVsProjected(undefined, 0).control === 'missing actual or projected data is never treated as zero',
  favorableExact: actualVsProjected(1200000, 1250000).result === 'favorable_above_forecast',
  unfavorableExact: actualVsProjected(1200000, 1150000).result === 'unfavorable_below_forecast',
  onForecastExact: actualVsProjected(1200000, 1200000).result === 'on_forecast'
};
actualProjectedControls.pass = Object.values(actualProjectedControls).every((value) => value === true);

function row(safety: number, repair: number): PerformanceCorrelationInput {
  return { safetyScore: safety, reliabilityScore: 90, productivityScore: 80, equipmentScore: safety, grossLinehaulCents: 1000000, netSettlementCents: 500000, repairCostCents: repair, overdueCents: 0 };
}
const inverse = [row(100, 0), row(90, 10000), row(80, 20000), row(70, 30000), row(60, 40000)];
const correlationControls = {
  inversePearsonExact: Math.abs((pearsonCorrelation(inverse, 'safetyScore', 'repairCostCents') ?? 0) + 1) < 0.000001,
  fourRowsInsufficient: pearsonCorrelation(inverse.slice(0, 4), 'safetyScore', 'repairCostCents') === null,
  zeroVarianceInsufficient: pearsonCorrelation([row(90, 1), row(90, 2), row(90, 3), row(90, 4), row(90, 5)], 'safetyScore', 'repairCostCents') === null,
  insufficientLabel: correlationLabel(null) === 'insufficient comparable data'
};
correlationControls.pass = Object.values(correlationControls).every((value) => value === true);

const benefit = estimatePerformanceBenefit({
  verifiedGrossCents: 100000000,
  verifiedRepairCostCents: 5000000,
  estimatedClaimExposureCents: 8000000,
  administrativeCostCents: 2000000,
  preventableDamageReductionPercent: 20,
  claimExpenseReductionPercent: 10,
  onTimeImprovementPercent: 5,
  deadheadReductionPercent: 10,
  productivityImprovementPercent: 5,
  retentionImprovementPercent: 15
});
const benefitKeys = Object.keys(benefit).sort();
const forecastBenefitControls = {
  damageExact: benefit.damageBenefit === 1000000,
  claimExact: benefit.claimBenefit === 800000,
  serviceExact: benefit.serviceBenefit === 100000,
  deadheadExact: benefit.deadheadBenefit === 150000,
  productivityExact: benefit.productivityBenefit === 150000,
  retentionExact: benefit.retentionBenefit === 300000,
  totalExact: benefit.totalBenefit === 2500000,
  noRealizedProfitField: !benefitKeys.some((key) => /actual|realized|profit/i.test(key))
};
forecastBenefitControls.pass = Object.values(forecastBenefitControls).every((value) => value === true);

const catalogService = {
  key: 'oversize_overweight_permits', name: 'Oversize permits', category: 'compliance_permit', fleetSize: 1,
  participationRatePercent: 100, eventsPerTruckPerYear: 12, contractorPriceCents: 3000, actualCostCents: 1000,
  billingFrequency: 'per_transaction' as const, pricingMode: 'fixed_selling_price' as const, legalApprovalStatus: 'approved' as const, responsibleEntityKey: 'truck_provider'
};
const integrated = calculateProgram('standard_rental', { ...legacySupplementalOff, ancillary_service_catalog: [catalogService] });
const equipmentOwnerService = calculateProgram('standard_rental', { ...legacySupplementalOff, ancillary_service_catalog: [{ ...catalogService, responsibleEntityKey: 'equipment_group' }] });
const entitySeparationControls = {
  truckProviderServiceNetExact: integrated.ancillaryCatalog.totalNetAnnual === 240,
  contractorCostExact: integrated.contractorModeledAncillaryServiceCostAnnual === 360,
  equipmentOwnerAttributionChangesEquipmentNet: equipmentOwnerService.equipmentLessorNetIndependentScenarioAnnual === 8040,
  equipmentOwnerAttributionDoesNotInflateCarrierProfit: equipmentOwnerService.carrierOperatingProfitAfterIncrementalExpensesAnnual === 66483.85,
  equipmentOwnerServiceNetExact: equipmentOwnerService.ancillaryCatalog.equipmentOwnerNetAnnual === 240
};
entitySeparationControls.pass = Object.values(entitySeparationControls).every((value) => value === true);

let negativeFleetRejected = false;
try { fleetMix({ contractor_owned: -1, standard_rental: 0, newer_rental: 0, all_inclusive: 0 }, legacySupplementalOff); } catch (error) { negativeFleetRejected = error instanceof Error && /nonnegative integer/.test(error.message); }
let fractionalFleetRejected = false;
try { fleetMix({ contractor_owned: 1.5, standard_rental: 0, newer_rental: 0, all_inclusive: 0 }, legacySupplementalOff); } catch (error) { fractionalFleetRejected = error instanceof Error && /nonnegative integer/.test(error.message); }
const projectionBoundaryControls = {
  negativeFleetRejected,
  fractionalFleetRejected
};
projectionBoundaryControls.pass = Object.values(projectionBoundaryControls).every((value) => value === true);

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  scope: 'pure local CO12/CO14/CO19 adjacent financial-truth and outcome-evidence primitives; no canonical hybrid implementation or database behavior certified',
  positiveControls: {
    actualProjectedControls,
    correlationControls,
    forecastBenefitControls,
    entitySeparationControls,
    projectionBoundaryControls
  }
};
result.pass = Object.values(result.positiveControls).every((control) => control.pass === true);

fs.writeFileSync('lane-evidence/dana/probe-output/co-hybrid-outcome-positive.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co-hybrid-outcome-positive.json', pass: result.pass }));
