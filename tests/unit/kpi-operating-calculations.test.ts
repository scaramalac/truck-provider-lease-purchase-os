import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { computeOperatingKpis } from '@/lib/kpi';
import { suffix } from './helpers';

describe('operating KPI calculations from qualifying synthetic source records', () => {
  it('calculates ownership, earnings, decline, deadhead, reserve, refund, and retention metrics from an isolated cohort', async () => {
    const tag = suffix();
    const organizationId = await systemDb(async (db) => {
      const org = await db.query<{ id: string }>(`insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`, [`KPI Fixture ${tag}`]);
      const organizationId = org.rows[0]!.id;
      const contractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`, [organizationId, `KPI Contractor ${tag}`]);
      const contractorId = contractor.rows[0]!.id;
      const config = await db.query<{ id: string }>(`insert into business_config_versions(organization_id,version,effective_from,status,terms,config_hash,created_at) values($1,'kpi-fixture',date '1999-12-01','approved_for_modeling','{}','0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',timestamptz '1999-12-01 00:00:00+00') returning id`, [organizationId]);
      const contract = await db.query<{ id: string }>(`insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,executed_at,synthetic) values($1,$2,$3,'kpi-fixture','counsel_unresolved','executed',timestamptz '2000-01-01 00:00:00+00',true) returning id`, [organizationId, contractorId, config.rows[0]!.id]);
      const equipment = await db.query<{ id: string }>(`insert into equipment_units(organization_id,unit_type,unit_number,model_year,status,synthetic) values($1,'tractor',$2,1999,'assigned',true) returning id`, [organizationId, `KPI-${tag}`]);
      const schedule = await db.query<{ id: string }>(
        `insert into purchase_schedules(organization_id,contract_instance_id,equipment_unit_id,agreed_equipment_value_cents,weekly_payment_cents,term_weeks,status,transaction_structure,legal_characterization_status,contractual_maturity_date,synthetic)
         values($1,$2,$3,1000000,25000,52,'completed','purchase_option_lease','counsel_review_required',date '2000-12-25',true) returning id`,
        [organizationId, contract.rows[0]!.id, equipment.rows[0]!.id]
      );
      const scheduleId = schedule.rows[0]!.id;
      for (const [type, date] of [['final_payment_confirmed','2000-12-15'],['title_transfer_completed','2000-12-23']] as const) {
        await db.query(`insert into title_transfer_events(organization_id,purchase_schedule_id,event_type,status,event_date,synthetic) values($1,$2,$3,'completed',$4::date,true)`, [organizationId, scheduleId, type, date]);
      }
      for (const type of ['post_title_retention_6m_verified','post_title_retention_12m_verified']) {
        await db.query(`insert into contractor_lifecycle_events(organization_id,contractor_id,event_type,payload,occurred_at) values($1,$2,$3,'{"stillOperating":true}',timestamptz '2001-07-01 00:00:00+00')`, [organizationId, contractorId, type]);
      }

      const weekly = [
        ['2000-01-03', 250000, 70000, 2500, 2200, 300],
        ['2000-01-10', 200000, 60000, 2500, 2300, 200],
        ['2000-01-17', 260000, 40000, 2500, 2400, 100]
      ] as const;
      for (const [weekStart, cash, expense, qualified, loaded, empty] of weekly) {
        await db.query(
          `insert into contractor_weekly_operating_records(organization_id,contractor_id,week_start,week_end,active,settlement_cash_cents,outside_business_expense_cents,qualified_miles,loaded_miles,empty_miles,expense_record_complete,synthetic)
           values($1,$2,$3::date,($3::date+6)::date,true,$4,$5,$6,$7,$8,true,true)`,
          [organizationId, contractorId, weekStart, cash, expense, qualified, loaded, empty]
        );
      }
      await db.query(
        `insert into contractor_weekly_operating_records(organization_id,contractor_id,week_start,week_end,active,settlement_cash_cents,outside_business_expense_cents,qualified_miles,loaded_miles,empty_miles,expense_record_complete,source_quality,synthetic)
         values($1,$2,date '2000-01-24',date '2000-01-30',true,300000,null,2500,2300,200,false,'synthetic_incomplete',true)`,
        [organizationId, contractorId]
      );

      for (const [key, outcome, validity] of [['a','accepted','valid'],['b','accepted','valid'],['c','accepted','valid'],['d','declined','valid'],['dupe','declined','duplicate'],['withdrawn','declined','withdrawn'],['unavailable','declined','unavailable']] as const) {
        await db.query(`insert into freight_offer_records(organization_id,contractor_id,offer_key,offer_date,outcome,validity_status,synthetic) values($1,$2,$3,date '2000-01-05',$4,$5,true)`, [organizationId, contractorId, `${tag}-${key}`, outcome, validity]);
      }

      const maintenanceAccount = await db.query<{ id: string }>(`insert into escrow_accounts(organization_id,contractor_id,account_type,synthetic) values($1,$2,'maintenance_reserve',true) returning id`, [organizationId, contractorId]);
      await db.query(`insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,synthetic) values($1,$2,date '2000-01-02',1,'contribution',20000,20000,0,true)`, [organizationId, maintenanceAccount.rows[0]!.id]);
      await db.query(`insert into maintenance_projected_obligations(organization_id,contractor_id,equipment_unit_id,obligation_key,projected_date,projected_amount_cents,description,synthetic) values($1,$2,$3,'fixture-obligation',date '2000-06-01',10000,'fixture projected maintenance',true)`, [organizationId, contractorId, equipment.rows[0]!.id]);

      const securityAccount = await db.query<{ id: string }>(`insert into escrow_accounts(organization_id,contractor_id,account_type,status,termination_date,refund_status,synthetic) values($1,$2,'security_escrow','closed',date '2000-01-01','paid',true) returning id`, [organizationId, contractorId]);
      await db.query(`insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,synthetic) values($1,$2,date '2000-01-02',1,'contribution',10000,10000,0,true)`, [organizationId, securityAccount.rows[0]!.id]);
      await db.query(`insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,synthetic) values($1,$2,date '2000-01-10',2,'refund',10000,-10000,0,true)`, [organizationId, securityAccount.rows[0]!.id]);

      for (const [week, net] of [['2000-01-03', 100000],['2000-01-10', -5000]] as const) {
        await db.query(
          `insert into settlement_statements(organization_id,contractor_id,contract_instance_id,period_start,period_end,status,net_settlement_cents,source_type,source_reference,synthetic)
           values($1,$2,$3,$4::date,($4::date+6)::date,'posted',$5,'fixture',$6,true)`,
          [organizationId, contractorId, contract.rows[0]!.id, week, net, `${tag}-settlement-${week}`]
        );
      }
      return organizationId;
    });

    const results = await withDbContext({ actorType: 'management', organizationId }, async (db) => computeOperatingKpis(db, organizationId, '1999-12-01', '2002-01-31'));
    const byKey = new Map(results.map((row) => [row.metricKey, row]));
    expect(byKey.get('lease_completion_rate')?.numerator).toBe(1);
    expect(byKey.get('lease_completion_rate')?.denominator).toBe(1);
    expect(byKey.get('lease_completion_rate')?.value).toBe(100);
    expect(byKey.get('early_exit_rate')?.numerator).toBe(0);
    expect(byKey.get('median_weekly_contractor_net')?.value).toBe(1800);
    expect(byKey.get('median_weekly_contractor_net')?.denominator).toBe(3);
    expect(byKey.get('median_weekly_contractor_net')?.sourceSummary.missingOutsideExpenseRecordsExcluded).toBe(1);
    expect(byKey.get('negative_settlement_frequency')?.value).toBe(50);
    expect(byKey.get('maintenance_reserve_sufficiency')?.value).toBe(200);
    expect(byKey.get('maintenance_reserve_sufficiency')?.numerator).toBe(1);
    expect(byKey.get('load_decline_rate')?.value).toBe(25);
    expect(byKey.get('average_deadhead_percent')?.value).toBeCloseTo(600 / 7500 * 100, 6);
    expect(byKey.get('time_to_ownership_months')?.value).toBeGreaterThan(11);
    expect(byKey.get('time_to_ownership_months')?.value).toBeLessThan(12);
    expect(byKey.get('title_administration_days')?.value).toBe(8);
    expect(byKey.get('escrow_refund_cycle_days')?.value).toBe(9);
    expect(byKey.get('post_title_retention_6m')?.value).toBe(100);
    expect(byKey.get('post_title_retention_12m')?.value).toBe(100);
  });

  it('keeps genuinely missing source records insufficient rather than zero', async () => {
    const tag = suffix();
    const organizationId = await systemDb(async (db) => (await db.query<{ id: string }>(`insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`, [`Empty KPI Fixture ${tag}`])).rows[0]!.id);
    const results = await withDbContext({ actorType: 'management', organizationId }, async (db) => computeOperatingKpis(db, organizationId, '1999-12-01', '2002-01-31'));
    for (const row of results) {
      expect(row.dataQualityStatus, row.metricKey).toBe('insufficient_data');
      expect(row.value).toBeNull();
    }
  });
});
