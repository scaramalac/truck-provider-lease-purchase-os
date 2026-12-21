import { calculateAncillaryServiceEconomics, type AncillaryServiceModelInput } from '@/lib/finance/ancillary';
import { validateEquipmentGroupAssumptions } from '@/lib/finance/equipment-group';
import { DEFAULT_FINANCIAL_INPUTS, PROGRAMS, type FinancialInputs, type FleetCounts } from '@/lib/finance/engine';

export type ScenarioInput = {
  name: string;
  scenarioType: 'base' | 'conservative' | 'optimistic' | 'stress' | 'custom';
  inputs: Partial<FinancialInputs>;
  fleetCounts: FleetCounts;
};

const numericInputKeys = new Set(Object.entries(DEFAULT_FINANCIAL_INPUTS).filter(([, value]) => typeof value === 'number').map(([key]) => key));
const costAllocationKeys = new Set(['escrow_interest_expense_annual','onboarding_recruiting_cost_annual','legal_compliance_cost_annual','equipment_recovery_remarketing_cost_annual','defaults_uncollectible_cost_annual','additional_management_cost_annual']);
const entityAllocations = new Set(['carrier','equipment_owner','other']);

function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.entries(value as Record<string, unknown>).filter(([, entry]) => entry !== undefined).sort(([a], [b]) => a.localeCompare(b)).map(([key, entry]) => `${JSON.stringify(key)}:${canonicalJson(entry)}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

function validateService(service: AncillaryServiceModelInput, index: number) {
  if (!service || typeof service !== 'object') throw new Error(`ancillary service ${index + 1} must be an object`);
  calculateAncillaryServiceEconomics({ ...service, fleetSize: 1 });
  if (service.responsibleEntityKey !== undefined && !/^[-a-z0-9_]{1,80}$/.test(service.responsibleEntityKey)) throw new Error(`ancillary service ${service.key}: invalid responsible entity key`);
  if (service.enabled !== undefined && typeof service.enabled !== 'boolean') throw new Error(`ancillary service ${service.key}: enabled must be boolean`);
}

export function validateFinancialScenarioPayload(input: ScenarioInput) {
  if (!['base','conservative','optimistic','stress','custom'].includes(input.scenarioType)) throw new Error('unsupported scenario type');
  const inputs = input.inputs ?? {};
  for (const [key, value] of Object.entries(inputs)) {
    if (key === 'ancillary_service_catalog') {
      if (!Array.isArray(value) || value.length > 500) throw new Error('ancillary service catalog must be an array within supported size');
      value.forEach(validateService);
      continue;
    }
    if (key === 'equipment_group_valuation_evidence') {
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('equipment valuation evidence must be an object');
      continue;
    }
    if (key === 'separately_modeled_cost_entity_allocations') {
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('cost entity allocations must be an object');
      for (const [costKey, entity] of Object.entries(value)) {
        if (!costAllocationKeys.has(costKey)) throw new Error(`unsupported separately modeled cost allocation key ${costKey}`);
        if (!entityAllocations.has(String(entity))) throw new Error(`invalid legal entity allocation for ${costKey}`);
      }
      continue;
    }
    if (!numericInputKeys.has(key)) throw new Error(`unsupported financial input ${key}`);
    if (!Number.isFinite(value) || Number(value) < 0 || Number(value) > 1_000_000_000) throw new Error(`${key} must be a nonnegative finite value within supported range`);
    if (key.endsWith('_percent') && Number(value) > 100) throw new Error(`${key} cannot exceed 100%`);
  }
  if (inputs.indiana_relocation_scenario_enabled !== undefined && ![0, 1].includes(Number(inputs.indiana_relocation_scenario_enabled))) throw new Error('Indiana relocation scenario enabled flag must be 0 or 1');
  if (Number(inputs.indiana_relocation_scenario_enabled ?? 0) === 1) throw new Error('Indiana relocation is not used because Illinois is permanent; scenario enabled flag must be 0');
  if (inputs.equipment_group_enabled !== undefined && ![0, 1].includes(Number(inputs.equipment_group_enabled))) throw new Error('Equipment Group enabled flag must be 0 or 1');
  if (inputs.equipment_financing_enabled !== undefined && ![0, 1].includes(Number(inputs.equipment_financing_enabled))) throw new Error('Equipment financing enabled flag must be 0 or 1');
  validateEquipmentGroupAssumptions({ ...DEFAULT_FINANCIAL_INPUTS, ...inputs });
  const expectedProgramKeys = new Set(Object.keys(PROGRAMS));
  for (const [key, count] of Object.entries(input.fleetCounts ?? {})) {
    if (!expectedProgramKeys.has(key)) throw new Error(`unsupported fleet program ${key}`);
    if (!Number.isSafeInteger(count) || count < 0 || count > 10000) throw new Error(`${key} fleet count must be a nonnegative integer within supported range`);
  }
}

