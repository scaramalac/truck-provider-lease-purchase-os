import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { firstOrganization, suffix } from './helpers';

describe('Phase 11 legal execution operational gates', () => {
  it('blocks consequential mutations without verified legal execution and does not block nonwaivable credits', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();

    const fixture = await systemDb(async (db) => {
      const contractor = await db.query<{ id: string }>(
        `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'prospect',true) returning id`,
        [organizationId, `Legal Gate Contractor ${tag}`]
      );
      const contractorId = contractor.rows[0]!.id;
      const equipment = await db.query<{ id: string }>(
        `insert into equipment_units(organization_id,unit_type,unit_number,status,synthetic) values($1,'tractor',$2,'available',true) returning id`,
        [organizationId, `LG-${tag}`]
      );
      const statement = await db.query<{ id: string }>(
        `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_reference,synthetic)
         values($1,$2,date '2026-12-01',date '2026-12-07','draft',$3,true) returning id`,
        [organizationId, contractorId, `legal-gate-${tag}`]
      );
      return { contractorId, equipmentId: equipment.rows[0]!.id, statementId: statement.rows[0]!.id };
    });

    await expect(systemDb(async (db) => {
      await db.query(`select set_config('app.enforce_synthetic_legal_gates','true',true)`);
      await db.query(`update contractors set status='active' where organization_id=$1 and id=$2`, [organizationId, fixture.contractorId]);
    })).rejects.toThrow(/legal execution lifecycle/);

    await expect(systemDb(async (db) => {
      await db.query(`select set_config('app.enforce_synthetic_legal_gates','true',true)`);
      await db.query(
        `insert into equipment_assignments(organization_id,equipment_unit_id,contractor_id,status,synthetic) values($1,$2,$3,'active',true)`,
        [organizationId, fixture.equipmentId, fixture.contractorId]
      );
    })).rejects.toThrow(/equipment activation blocked/);

    await expect(systemDb(async (db) => {
      await db.query(`select set_config('app.enforce_synthetic_legal_gates','true',true)`);
      await db.query(
        `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,waterfall_tier)
         values($1,$2,'authorized_deduction','unverified deduction',-100,'unverified test basis','chargebacks_and_other_debits')`,
        [organizationId, fixture.statementId]
      );
    })).rejects.toThrow(/settlement deduction blocked/);

    await systemDb(async (db) => {
      await db.query(`select set_config('app.enforce_synthetic_legal_gates','true',true)`);
      await db.query(
        `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents)
         values($1,$2,'linehaul_revenue','nonwaivable revenue credit',1000)`,
        [organizationId, fixture.statementId]
      );
    });

    await expect(systemDb(async (db) => {
      await db.query(`select set_config('app.enforce_synthetic_legal_gates','true',true)`);
      await db.query(`update settlement_statements set status='posted' where organization_id=$1 and id=$2`, [organizationId, fixture.statementId]);
    })).rejects.toThrow(/settlement posting blocked/);
  });

  it('keeps synthetic fixtures unblocked unless synthetic legal-gate enforcement is explicitly enabled', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    await systemDb(async (db) => {
      const contractor = await db.query<{ id: string }>(
        `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
        [organizationId, `Synthetic Exempt Contractor ${tag}`]
      );
      expect(contractor.rows[0]!.id).toBeTruthy();
    });
  });
});
