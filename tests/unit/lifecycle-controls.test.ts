import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { createIsolatedContractorRecord, firstOrganization, suffix } from './helpers';

async function isolatedContractorId(organizationId: string, tag: string) {
  return systemDb(async (db) => (await createIsolatedContractorRecord(db, organizationId, tag, { label: 'lifecycle controls' })).id);
}

describe('synthetic lifecycle database controls', () => {
  it('allows clearly synthetic active purchase schedules while production activation remains counsel-gated', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const contractorId = await isolatedContractorId(organizationId, `lifecycle-control-${tag}`);
    await systemDb(async (db) => {
      const config = await db.query<{ id: string }>(`select id from business_config_versions where organization_id=$1 limit 1`, [organizationId]);
      const equipment = await db.query<{ id: string }>(`insert into equipment_units(organization_id,unit_type,unit_number,model_year,synthetic) values($1,'tractor',$2,2022,true) returning id`, [organizationId, `PSYN-${tag}`]);
      const contract = await db.query<{ id: string }>(`insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,status,synthetic) values($1,$2,$3,'test','executed',true) returning id`, [organizationId, contractorId, config.rows[0]!.id]);
      const schedule = await db.query<{ id: string; status: string; synthetic: boolean }>(
        `insert into purchase_schedules(organization_id,contract_instance_id,equipment_unit_id,agreed_equipment_value_cents,weekly_payment_cents,term_weeks,status,transaction_structure,legal_characterization_status,synthetic)
         values($1,$2,$3,5000000,65000,78,'active','purchase_option_lease','counsel_review_required',true) returning id,status,synthetic`,
        [organizationId, contract.rows[0]!.id, equipment.rows[0]!.id]
      );
      expect(schedule.rows[0]).toMatchObject({ status: 'active', synthetic: true });
    });
  });

  it('blocks non-synthetic active purchase schedules without counsel-approved characterization', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const contractorId = await isolatedContractorId(organizationId, `lifecycle-control-${tag}`);
    await systemDb(async (db) => {
      const config = await db.query<{ id: string }>(`select id from business_config_versions where organization_id=$1 limit 1`, [organizationId]);
      const equipment = await db.query<{ id: string }>(`insert into equipment_units(organization_id,unit_type,unit_number,model_year,synthetic) values($1,'tractor',$2,2022,true) returning id`, [organizationId, `PPROD-${tag}`]);
      const contract = await db.query<{ id: string }>(`insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,status,synthetic) values($1,$2,$3,'test','draft',true) returning id`, [organizationId, contractorId, config.rows[0]!.id]);
      await expect(db.query(
        `insert into purchase_schedules(organization_id,contract_instance_id,equipment_unit_id,agreed_equipment_value_cents,weekly_payment_cents,term_weeks,status,transaction_structure,legal_characterization_status,synthetic)
         values($1,$2,$3,5000000,65000,78,'active','purchase_option_lease','counsel_review_required',false)`,
        [organizationId, contract.rows[0]!.id, equipment.rows[0]!.id]
      )).rejects.toThrow(/transaction characterization requires counsel approval/);
    });
  });

  it('accepts contiguous end-exclusive escrow interest periods and rejects overlapping periods', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const accountId = await systemDb(async (db) => {
      const contractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,synthetic) values($1,$2,true) returning id`, [organizationId, `Escrow Contiguous ${tag}`]);
      const account = await db.query<{ id: string }>(`insert into escrow_accounts(organization_id,contractor_id,account_type) values($1,$2,'maintenance_reserve') returning id`, [organizationId, contractor.rows[0]!.id]);
      await db.query(
        `insert into escrow_interest_periods(organization_id,escrow_account_id,period_start,period_end,applicable_rate_percent,day_count_convention,interest_convention,methodology_status,interest_cents,principal_day_cents,calculation_evidence)
         values($1,$2,date '2026-01-01',date '2026-04-01',5,'actual/actual end-exclusive','simple','provisional',0,0,'{}'::jsonb),
                ($1,$2,date '2026-04-01',date '2026-07-01',5,'actual/actual end-exclusive','simple','provisional',0,0,'{}'::jsonb)`,
        [organizationId, account.rows[0]!.id]
      );
      return account.rows[0]!.id;
    });
    expect(accountId).toBeTruthy();
    await systemDb(async (db) => {
      await expect(db.query(
        `insert into escrow_interest_periods(organization_id,escrow_account_id,period_start,period_end,applicable_rate_percent,day_count_convention,interest_convention,methodology_status,interest_cents,principal_day_cents,calculation_evidence)
         values($1,$2,date '2026-03-31',date '2026-04-02',5,'actual/actual end-exclusive','simple','provisional',0,0,'{}'::jsonb)`,
        [organizationId, accountId]
      )).rejects.toThrow(/overlapping escrow interest period|exclusion constraint/);
    });
  });
});
