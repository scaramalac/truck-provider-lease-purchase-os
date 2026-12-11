import '../load-env-helper';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { validateFinancialScenarioPayload } from '@/lib/finance/scenario-validation';
import { permitRegressionInput } from '@/lib/finance/ancillary';

const validPayload = {
  name: 'validation scenario',
  scenarioType: 'custom' as const,
  inputs: {
    annual_freight_revenue_per_truck: 500000,
    indiana_relocation_scenario_enabled: 1,
    ancillary_service_catalog: [permitRegressionInput(1, 1)],
    separately_modeled_cost_entity_allocations: { equipment_recovery_remarketing_cost_annual: 'equipment_owner' as const }
  },
  fleetCounts: { contractor_owned: 0, standard_rental: 5, newer_rental: 5, all_inclusive: 5 }
};

describe('financial scenario server validation and permission separation', () => {
  it('accepts complete ancillary catalog, entity allocation, and Indiana assumptions', () => {
    expect(() => validateFinancialScenarioPayload(validPayload)).not.toThrow();
  });

  it.each([
    [{ inputs: { annual_freight_revenue_per_truck: -1 } }, /nonnegative finite/],
    [{ inputs: { unsupported_input: 1 } }, /unsupported financial input/],
    [{ inputs: { target_operating_profit_margin_percent: 101 } }, /cannot exceed 100%/],
    [{ inputs: { indiana_relocation_scenario_enabled: 2 } }, /0 or 1/],
    [{ fleetCounts: { contractor_owned: -1, standard_rental: 0, newer_rental: 0, all_inclusive: 0 } }, /nonnegative integer/],
    [{ inputs: { ancillary_service_catalog: [{ ...permitRegressionInput(1, 1), contractorPriceCents: 1.5 }] } }, /integer cents/]
  ])('rejects invalid scenario payload %#', (patch, pattern) => {
    const payload = structuredClone(validPayload);
    Object.assign(payload.inputs, (patch as { inputs?: object }).inputs ?? {});
    Object.assign(payload.fleetCounts, (patch as { fleetCounts?: object }).fleetCounts ?? {});
    expect(() => validateFinancialScenarioPayload(payload)).toThrow(pattern);
  });

  it('separates profitability read permission from scenario create/update/approval/archive/delete permissions', async () => {
    await systemDb(async (db) => {
      const rows = await db.query<{ role_code: string; permission_code: string }>(`select role_code,permission_code from role_permissions where permission_code like 'finance.%'`);
      const byRole = new Map<string, Set<string>>();
      for (const row of rows.rows) byRole.set(row.role_code, new Set([...(byRole.get(row.role_code) ?? []), row.permission_code]));
      const auditor = byRole.get('independent_auditor') ?? new Set<string>();
      expect(auditor.has('finance.profitability.read')).toBe(true);
      for (const permission of ['finance.scenario.create','finance.scenario.update','finance.scenario.approve','finance.scenario.archive','finance.scenario.delete']) expect(auditor.has(permission)).toBe(false);
      const controller = byRole.get('financial_controller') ?? new Set<string>();
      expect(controller.has('finance.scenario.create')).toBe(true);
      expect(controller.has('finance.scenario.approve')).toBe(true);
      expect(controller.has('finance.scenario.archive')).toBe(true);
      expect(controller.has('finance.scenario.delete')).toBe(false);
      const owner = byRole.get('company_owner') ?? new Set<string>();
      expect(owner.has('finance.scenario.delete')).toBe(true);
    });
  });

  it('uses serialized scenario version creation and database uniqueness for historical preservation', async () => {
    const source = readFileSync('lib/actions/financial-scenarios.ts', 'utf8');
    expect(source).toContain('pg_advisory_xact_lock');
    expect(source).toContain('finance.scenario.create');
    await systemDb(async (db) => {
      const constraint = await db.query(`select 1 from pg_constraint where conrelid='financial_scenarios'::regclass and pg_get_constraintdef(oid) ilike '%organization_id, name, version%' or pg_get_constraintdef(oid) ilike '%organization_id,name,version%' limit 1`);
      expect(constraint.rows.length).toBeGreaterThan(0);
    });
  });
});
