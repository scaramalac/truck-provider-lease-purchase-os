import fs from 'node:fs';
import { execSync } from 'node:child_process';
import {
  actualVsProjected,
  calculateAllPrograms,
  calculateProgram,
  fleetMix,
  type FinancialInputs
} from '../../lib/finance/engine';
import { validateFinancialScenarioPayload, type ScenarioInput } from '../../lib/finance/scenario-validation';
import { canonicalFinancialScenarioJson, financialScenarioHash } from '../../lib/finance/scenario-store';
import {
  controlledExportRateLimits,
  controlledExportScopeCaps,
  evaluateControlledExportGuard,
  fingerprintExportContent
} from '../../lib/export-governance';

const passObject = (object: Record<string, unknown>) => Object.values(object).every((value) => value === true);
const legacySupplementalOff: Partial<FinancialInputs> = {
  ifta_participation_rate_percent: 0,
  tractor_physical_damage_participation_rate_percent: 0,
  trailer_physical_damage_participation_rate_percent: 0,
  equipment_group_enabled: 0
};
const throwsMatching = (fn: () => unknown, pattern: RegExp) => {
  try {
    fn();
    return false;
  } catch (error) {
    return pattern.test(error instanceof Error ? error.message : String(error));
  }
};

const baselinePrograms = calculateAllPrograms(legacySupplementalOff);
const baselineFleet = fleetMix({ contractor_owned: 0, standard_rental: 5, newer_rental: 5, all_inclusive: 5 }, legacySupplementalOff);
const catalogService = {
  key: 'oversize_overweight_permits', name: 'Oversize permits', category: 'compliance_permit', fleetSize: 1,
  participationRatePercent: 100, eventsPerTruckPerYear: 12, contractorPriceCents: 3000, actualCostCents: 1000,
  billingFrequency: 'per_transaction' as const, pricingMode: 'fixed_selling_price' as const, legalApprovalStatus: 'approved' as const, responsibleEntityKey: 'truck_provider'
};
const integrated = calculateProgram('standard_rental', { ...legacySupplementalOff, ancillary_service_catalog: [catalogService] });
const legacyDuplicate = calculateProgram('standard_rental', { ...legacySupplementalOff, ancillary_service_catalog: [{ ...catalogService, key: 'ifta_administration' }] });
const equipmentOwnerService = calculateProgram('standard_rental', { ...legacySupplementalOff, ancillary_service_catalog: [{ ...catalogService, responsibleEntityKey: 'equipment_group' }] });
const sharedFinanceEngine = {
  canonicalProgramBaselinesExact: baselinePrograms.contractor_owned.profitBeforeSeparatelyModeledCostsAnnual === 66483.85
    && baselinePrograms.standard_rental.profitBeforeSeparatelyModeledCostsAnnual === 74283.85
    && baselinePrograms.newer_rental.profitBeforeSeparatelyModeledCostsAnnual === 76883.85
    && baselinePrograms.all_inclusive.profitBeforeSeparatelyModeledCostsAnnual === 89083.85,
  fleetSeparationBaselinesExact: baselineFleet.annualFreightRevenue === 7500000
    && baselineFleet.annualCombinedEconomicContributionBeforeEntityAllocation === 1201257.75
    && baselineFleet.annualCarrierOnlyModeledProfitIndependentEquipmentScenario === 997257.75
    && baselineFleet.annualEquipmentLessorNetIndependentScenario === 204000
    && baselineFleet.workingCapitalRequirement === 1356000,
  catalogIntegratedWithoutLegacyDoubleCount: integrated.ancillaryCatalog.totalNetAnnual === 240 && legacyDuplicate.profitBeforeSeparatelyModeledCostsAnnual === 74283.85,
  entityNetSeparatedFromCarrier: equipmentOwnerService.carrierOperatingProfitAfterIncrementalExpensesAnnual === 66483.85
    && equipmentOwnerService.equipmentLessorNetIndependentScenarioAnnual === 8040
    && equipmentOwnerService.ancillaryCatalog.equipmentOwnerNetAnnual === 240,
  unresolvedEntityAllocationDisclosed: baselinePrograms.standard_rental.entityAllocationStatus.includes('COUNSEL/ACCOUNTING ALLOCATION UNRESOLVED')
};
sharedFinanceEngine.pass = passObject(sharedFinanceEngine);

const validScenario: ScenarioInput = {
  name: 'CO05 prerequisite verification synthetic scenario',
  scenarioType: 'custom',
  inputs: { annual_freight_revenue_per_truck: 500000 },
  fleetCounts: { contractor_owned: 1, standard_rental: 2, newer_rental: 3, all_inclusive: 4 }
};
const reorderedScenario: ScenarioInput = {
  name: 'different name must not affect hash',
  scenarioType: 'custom',
  fleetCounts: { all_inclusive: 4, newer_rental: 3, standard_rental: 2, contractor_owned: 1 },
  inputs: { annual_freight_revenue_per_truck: 500000 }
};
const scenarioRegistryContractPure = {
  validPayloadAccepted: throwsMatching(() => validateFinancialScenarioPayload(validScenario), /.*/) === false,
  exactCanonicalHash: financialScenarioHash(validScenario) === '53a292fdf8bf35f61b866e34ae6124575b65ac90ba390734d0de5cee82d1f1dd',
  hashIndependentOfKeyOrderAndName: financialScenarioHash(validScenario) === financialScenarioHash(reorderedScenario),
  canonicalJsonSortsKeys: canonicalFinancialScenarioJson({ b: 2, a: { z: true, y: null } }) === canonicalFinancialScenarioJson({ a: { y: null, z: true }, b: 2 }),
  unsupportedInputRejected: throwsMatching(() => validateFinancialScenarioPayload({ ...validScenario, inputs: { unsupported_profit_input: 1 } as never }), /unsupported financial input/),
  negativeInputRejected: throwsMatching(() => validateFinancialScenarioPayload({ ...validScenario, inputs: { annual_freight_revenue_per_truck: -1 } }), /nonnegative finite/),
  prematureIndianaScenarioRejected: throwsMatching(() => validateFinancialScenarioPayload({ ...validScenario, inputs: { indiana_relocation_scenario_enabled: 1 } }), /Illinois is permanent/),
  invalidEntityAllocationRejected: throwsMatching(() => validateFinancialScenarioPayload({ ...validScenario, inputs: { separately_modeled_cost_entity_allocations: { escrow_interest_expense_annual: 'contractor' } } as never }), /invalid legal entity allocation/),
  unsupportedFleetProgramRejected: throwsMatching(() => validateFinancialScenarioPayload({ ...validScenario, fleetCounts: { ...validScenario.fleetCounts, unsupported_program: 1 } as never }), /unsupported fleet program/),
  fractionalFleetCountRejected: throwsMatching(() => validateFinancialScenarioPayload({ ...validScenario, fleetCounts: { ...validScenario.fleetCounts, standard_rental: 1.5 } }), /nonnegative integer/)
};
scenarioRegistryContractPure.pass = passObject(scenarioRegistryContractPure);

const favorable = actualVsProjected(1200000, 1250000);
const unfavorable = actualVsProjected(1200000, 1150000);
const missing = actualVsProjected(1200000, null);
const actualVsForecastAndBoundary = {
  favorableExact: favorable.status === 'complete' && favorable.variance === 50000 && favorable.variancePercent === 4.17 && favorable.result === 'favorable_above_forecast',
  unfavorableExact: unfavorable.variance === -50000 && unfavorable.result === 'unfavorable_below_forecast',
  missingActualNeverZero: missing.status === 'insufficient_data' && !('variance' in missing),
  invalidFleetCountFailsClosed: throwsMatching(() => fleetMix({ contractor_owned: -1, standard_rental: 0, newer_rental: 0, all_inclusive: 0 }, legacySupplementalOff), /nonnegative integer/)
    && throwsMatching(() => fleetMix({ contractor_owned: 1.5, standard_rental: 0, newer_rental: 0, all_inclusive: 0 }, legacySupplementalOff), /nonnegative integer/)
};
actualVsForecastAndBoundary.pass = passObject(actualVsForecastAndBoundary);

const validManagementExport = evaluateControlledExportGuard({ actorType: 'management', grain: 'record', rowCount: 1, recentExportCount: 0 });
const contractorOrganizationExport = evaluateControlledExportGuard({ actorType: 'contractor', grain: 'organization', rowCount: 1, recentExportCount: 0 });
const overScope = evaluateControlledExportGuard({ actorType: 'management', grain: 'record', rowCount: controlledExportScopeCaps.management.record! + 1, recentExportCount: 0 });
const rateLimited = evaluateControlledExportGuard({ actorType: 'management', grain: 'record', rowCount: 1, recentExportCount: controlledExportRateLimits.management.maxExports });
const controlledExportEvidenceBoundary = {
  exactFingerprint: fingerprintExportContent('a,b,c\n1,2,3\n') === '9284ed4fd7fe1346904656f329db6cc49c0e7ae5b8279bff37f96bc6eb59baad',
  validExportAllowed: validManagementExport.allowed === true,
  contractorOrganizationForbidden: contractorOrganizationExport.allowed === false && contractorOrganizationExport.code === 'grain_forbidden',
  overScopeRejected: overScope.allowed === false && overScope.code === 'scope_exceeded',
  rateLimitRejected: rateLimited.allowed === false && rateLimited.code === 'rate_limited' && rateLimited.status === 429
};
controlledExportEvidenceBoundary.pass = passObject(controlledExportEvidenceBoundary);

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  scope: 'pure synthetic CO05 prerequisite-interface controls; no DB persistence/RLS/browser behavior and no deferred opportunity-engine execution certified',
  positiveControls: {
    sharedFinanceEngine,
    scenarioRegistryContractPure,
    actualVsForecastAndBoundary,
    controlledExportEvidenceBoundary
  },
  observations: {
    interpretationBoundary: 'These controls verify existing prerequisite substrate only: shared finance calculations, scenario validation/hash contract, actual-vs-forecast missing-data behavior, and controlled export governance. They do not implement or certify the later CO05 opportunity engine, revenue-leakage detectors, portfolio optimization, or digital twin.',
    deferredCanonObjects: ['business opportunity engine', 'revenue leakage detectors', 'transportation decision intelligence', 'portfolio optimization', 'digital twin']
  }
};
result.pass = Object.values(result.positiveControls).every((control) => control.pass === true);

fs.writeFileSync('lane-evidence/dana/probe-output/co05-prerequisite-positive.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co05-prerequisite-positive.json', pass: result.pass }));
