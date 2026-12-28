import '../load-env-helper';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { validateFinancialScenarioPayload } from '@/lib/finance/scenario-validation';
import { permitRegressionInput } from '@/lib/finance/ancillary';
import { saveFinancialScenarioRecord } from '@/lib/finance/scenario-store';

const validPayload = {
  name: 'validation scenario',
  scenarioType: 'custom' as const,
  inputs: {
    annual_freight_revenue_per_truck: 500000,
    indiana_relocation_scenario_enabled: 0,
    ancillary_service_catalog: [permitRegressionInput(1, 1)],
    separately_modeled_cost_entity_allocations: { equipment_recovery_remarketing_cost_annual: 'equipment_owner' as const }
  },
  fleetCounts: { contractor_owned: 0, standard_rental: 5, newer_rental: 5, all_inclusive: 5 }
};

describe('financial scenario server validation and permission separation', () => {
  it('accepts complete ancillary catalog, entity allocation, and dormant Indiana assumptions', () => {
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
    await migrationFixtureDb(async (db) => {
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
    const source = readFileSync('lib/finance/scenario-store.ts', 'utf8');
    expect(source).toContain('pg_advisory_xact_lock');
    await systemDb(async (db) => {
      const constraint = await db.query(`select 1 from pg_constraint where conrelid='financial_scenarios'::regclass and pg_get_constraintdef(oid) ilike '%organization_id, name, version%' or pg_get_constraintdef(oid) ilike '%organization_id,name,version%' limit 1`);
      expect(constraint.rows.length).toBeGreaterThan(0);
    });
  });

  it('serializes concurrent scenario version creation while preserving every historical version', async () => {
    const organizationId = (await systemDb(async (db) => db.query<{ id: string }>(`select id from organizations order by created_at asc limit 1`))).rows[0]!.id;
    const userId = (await migrationFixtureDb(async (db) => db.query<{ id: string }>(`select id from users where status='active' order by created_at asc limit 1`))).rows[0]!.id;
    const name = `concurrency-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const permissions = new Set(['finance.scenario.create', 'finance.scenario.update']);
    const first = structuredClone(validPayload);
    const second = structuredClone(validPayload);
    first.inputs.annual_freight_revenue_per_truck = 500000;
    second.inputs.annual_freight_revenue_per_truck = 501000;
    const [a, b] = await Promise.all([
      withDbContext({ actorType: 'management', organizationId }, (db) => saveFinancialScenarioRecord(db, { organizationId, userId, managementPermissions: permissions }, first, name)),
      withDbContext({ actorType: 'management', organizationId }, (db) => saveFinancialScenarioRecord(db, { organizationId, userId, managementPermissions: permissions }, second, name))
    ]);
    expect([a.version, b.version].sort()).toEqual([1, 2]);
    const rows = await systemDb(async (db) => db.query<{ version: number; status: string; scenario_hash: string }>(`select version,status,scenario_hash from financial_scenarios where organization_id=$1 and name=$2 order by version`, [organizationId, name]));
    expect(rows.rows.map((row) => row.version)).toEqual([1, 2]);
    expect(rows.rows[0]!.status).toBe('superseded');
    expect(rows.rows[1]!.status).toBe('active');
    expect(rows.rows[0]!.scenario_hash).not.toBe(rows.rows[1]!.scenario_hash);
    const parsed = rows.rows.map((row) => row.scenario_hash);
    expect(new Set(parsed).size).toBe(2);
  });


  it('keeps financial permission migrations self-contained for clean databases', () => {
    const permissionMigration = readFileSync('db/migrations/0077_financial_scenario_permissions.sql', 'utf8');
    expect(permissionMigration.indexOf('insert into roles')).toBeLessThan(permissionMigration.indexOf('insert into role_permissions'));
    expect(permissionMigration).toContain("'company_owner'");
    expect(permissionMigration).toContain("'financial_controller'");
    const auditorMigration = readFileSync('db/migrations/0079_readonly_financial_auditor.sql', 'utf8');
    expect(auditorMigration.indexOf('insert into permissions')).toBeLessThan(auditorMigration.indexOf('insert into role_permissions'));
  });

  it('rejects any enabled Indiana relocation scenario because Illinois is permanent', () => {
    const payload = structuredClone(validPayload);
    payload.inputs.indiana_relocation_scenario_enabled = 1;
    expect(() => validateFinancialScenarioPayload(payload)).toThrow(/Indiana relocation is not used/);
  });

});
