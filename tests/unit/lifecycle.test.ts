import '../load-env-helper';
import { describe, expect, it, vi } from 'vitest';
import { allocateLevelPayment, newerModelEligibility, purchaseScheduleSummary } from '@/lib/lifecycle';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { arrangeAndActivateActorSession, suffix } from './helpers';

// 0307-genus harness completion: the contractor audit-write atom exercises the direct
// lane exactly as production request serving does — with a real auth_sessions binding and
// the raw cookie token serving the real getSessionTokenHash derivation.
vi.mock('next/headers', async () => (await import('./helpers')).sessionHarnessNextHeadersMock());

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

describe('ownership and lifecycle calculations', () => {
  it('allocates level installments exactly without cumulative rounding drift', () => {
    const rows = allocateLevelPayment(schedule);
    expect(rows).toHaveLength(52);
    expect(rows.reduce((sum, row) => sum + row.principalCents, 0)).toBe(5_000_000);
    expect(rows.reduce((sum, row) => sum + row.financingChargeCents, 0)).toBe(200_000);
    expect(rows.reduce((sum, row) => sum + row.scheduledAmountCents, 0)).toBe(5_200_000);
  });

  it('distributes the financing-charge remainder to the earliest installments — direction pin (mutant-probe target: back-loaded flip)', () => {
    // 200,000 / 52 = 3846 remainder 8: the integer partition is base 3846 with 8 remainder cents.
    // Direction doctrine: the module's ratified allocationMethod is actuarial — financing income
    // accrues weekly on outstanding (declining) principal, so the income concentration is
    // earliest-heavy by construction. Distributing remainder cents to the earliest installments
    // is the actuarially-coherent direction; a back-loaded flip inverts the income-concentration
    // shape the allocation doctrine describes. Canonical-program severity note: canonical
    // schedules carry zero financing charge (remainder zero — regime inert); this regime lives
    // in the counsel-gated modeling surface.
    const rows = allocateLevelPayment(schedule);
    const base = Math.floor(200_000 / 52);
    const remainder = 200_000 - base * 52;
    expect(remainder).toBe(8);
    rows.forEach((row, index) => {
      expect(row.financingChargeCents).toBe(index < remainder ? base + 1 : base);
    });
  });

  it('rejects internally inconsistent level payment schedules', () => {
    expect(() => allocateLevelPayment({ ...schedule, weeklyPaymentCents: 90_000 })).toThrow(/inconsistent/);
  });

  it('computes remaining purchase balances without calling progress vested equity', () => {
    const summary = purchaseScheduleSummary(schedule, [
      { amountCents: 100_000, principalCents: 96_154, interestCents: 3_846, feeCents: 0 },
      { amountCents: 100_000, principalCents: 96_153, interestCents: 3_847, feeCents: 0 }
    ]);
    expect(summary.paidAmount).toBe(200_000);
    expect(summary.principalPaid).toBe(192_307);
    expect(summary.remainingPrincipal).toBe(4_807_693);
    expect(summary.totalContractualObligation).toBe(5_300_000);
    expect(summary.remainingContractualObligation).toBe(5_100_000);
    expect(summary.fullyPaid).toBe(false);
    expect(summary.ownershipControl).toContain('not vested ownership equity');
  });

  it('excludes voided installments from remaining contractual obligations', () => {
    const summary = purchaseScheduleSummary({ ...schedule, voidedInstallmentCents: 1_000_000 }, [
      { amountCents: 100_000, principalCents: 96_154, interestCents: 3_846, feeCents: 0 }
    ]);
    expect(summary.totalContractualObligation).toBe(5_300_000);
    expect(summary.adjustedContractualObligation).toBe(4_300_000);
    expect(summary.remainingContractualObligation).toBe(4_200_000);
  });

  it('locks newer-trailer eligibility to the contract effective year and condition', () => {
    const eligible = newerModelEligibility({ modelYear: 2024, contractEffectiveDate: '2026-06-01T00:00:00Z', conditionStatus: 'serviceable', inspectionPassed: true });
    expect(eligible.eligible).toBe(true);
    expect(eligible.oldestEligibleModelYear).toBe(2024);
    expect(newerModelEligibility({ modelYear: 2023, contractEffectiveDate: '2026-06-01T00:00:00Z', conditionStatus: 'serviceable', inspectionPassed: true }).eligible).toBe(false);
    expect(newerModelEligibility({ modelYear: 2024, contractEffectiveDate: '2026-06-01T00:00:00Z', conditionStatus: 'inspection_required', inspectionPassed: false }).eligible).toBe(false);
    expect(eligible.rule).toContain('not retroactively downgraded');
  });
});

describe('lifecycle schema controls', () => {
  it('has lifecycle tables and contractor-scoped RLS enabled', async () => {
    await systemDb(async (db) => {
      const tables = await db.query<{ count: string }>(`select count(*)::text count from information_schema.tables where table_schema='public' and table_name in ('contractor_applications','contractor_onboarding_tasks','contractor_compliance_records','contractor_lifecycle_events','contractor_disputes','equipment_history_events','purchase_schedule_installments','title_transfer_events')`);
      expect(tables.rows[0]!.count).toBe('8');
      const rls = await db.query<{ count: string }>(`select count(*)::text count from pg_tables t join pg_class c on c.relname=t.tablename join pg_namespace n on n.oid=c.relnamespace and n.nspname=t.schemaname where t.schemaname='public' and t.rowsecurity=true and c.relforcerowsecurity=true and t.tablename in ('contractor_applications','contractor_disputes','equipment_history_events','purchase_schedule_installments','title_transfer_events')`);
      expect(rls.rows[0]!.count).toBe('5');
    });
  });


  it('blocks purchase activation without counsel-approved transaction characterization', async () => {
    await systemDb(async (db) => {
      const org = await db.query<{ id: string }>(`select id from organizations limit 1`);
      const contractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,status,synthetic) values($1,'Purchase Gate Test Contractor ' || gen_random_uuid()::text,'prospect',true) returning id`, [org.rows[0]!.id]);
      const config = await db.query<{ id: string }>(`select id from business_config_versions where organization_id=$1 limit 1`, [org.rows[0]!.id]);
      const contract = await db.query<{ id: string }>(`insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,synthetic) values($1,$2,$3,'test','counsel_unresolved','draft',true) returning id`, [org.rows[0]!.id, contractor.rows[0]!.id, config.rows[0]!.id]);
      const equipment = await db.query<{ id: string }>(`insert into equipment_units(organization_id,unit_type,unit_number,model_year,status,synthetic) values($1,'tractor','PURCHASE-GATE-' || substring(gen_random_uuid()::text for 8),2024,'available',true) returning id`, [org.rows[0]!.id]);
      const schedule = await db.query<{ id: string }>(`insert into purchase_schedules(organization_id,contract_instance_id,equipment_unit_id,agreed_equipment_value_cents,weekly_payment_cents,term_weeks,status,transaction_structure,legal_characterization_status,synthetic) values($1,$2,$3,100000,25000,4,'draft','counsel_unresolved','counsel_review_required',false) returning id`, [org.rows[0]!.id, contract.rows[0]!.id, equipment.rows[0]!.id]);
      await expect(db.query(`update purchase_schedules set status='active' where id=$1`, [schedule.rows[0]!.id])).rejects.toThrow(/transaction characterization requires counsel approval/);
    });
  });

  it('blocks non-synthetic title-transfer events without launch-gate approval', async () => {
    const schedule = await systemDb(async (db) => (await db.query<{ id: string; organization_id: string }>(`select id,organization_id from purchase_schedules limit 1`)).rows[0]);
    if (!schedule) return;
    await expect(systemDb(async (db) => db.query(`insert into title_transfer_events(organization_id,purchase_schedule_id,event_type,status,synthetic) values($1,$2,'documentation_started','open',false)`, [schedule.organization_id, schedule.id]))).rejects.toThrow(/title-transfer workflow blocked/);
    await systemDb(async (db) => db.query(`insert into title_transfer_events(organization_id,purchase_schedule_id,event_type,status,synthetic) values($1,$2,'documentation_started','open',true)`, [schedule.organization_id, schedule.id]));
  });

  it('allows contractor-owned audit evidence inserts without exposing internal audit reads', async () => {
    const fixture = await systemDb(async (db) => {
      const org = await db.query<{ id: string }>(`select id from organizations limit 1`);
      const contractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,status,synthetic) values($1,'Contractor Audit Test ' || gen_random_uuid()::text,'prospect',true) returning id`, [org.rows[0]!.id]);
      return { organizationId: org.rows[0]!.id, contractorId: contractor.rows[0]!.id };
    });
    const contractorUserId = await migrationFixtureDb(async (db) => {
      const tag = suffix();
      const user = await db.query<{ id: string }>(
        `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
        [`synthetic.contractor-audit.${tag}@example.invalid`, `Synthetic contractor audit ${tag}`]
      );
      await db.query(
        `insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`,
        [fixture.organizationId, fixture.contractorId, user.rows[0]!.id]
      );
      return user.rows[0]!.id;
    });
    await arrangeAndActivateActorSession(fixture.organizationId, contractorUserId);
    await withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, contractorId: fixture.contractorId, userId: contractorUserId }, async (scoped) => {
      await scoped.query(`insert into audit_events(organization_id,contractor_id,actor_user_id,actor_type,action,entity_type) values($1,$2,$3,'contractor','portal.test','contractor_portal')`, [fixture.organizationId, fixture.contractorId, contractorUserId]);
      const read = await scoped.query(`select id from audit_events where organization_id=$1`, [fixture.organizationId]);
      expect(read.rows).toHaveLength(0);
    });
  });


  it('enforces contractor-scoped equipment and purchase child record visibility', async () => {
    const ids = await systemDb(async (db) => {
      const org = await db.query<{ id: string }>(`select id from organizations limit 1`);
      const contractor = await db.query<{ id: string }>(`select id from contractors where organization_id=$1 and legal_name='Synthetic Contractor 1 LLC' limit 1`, [org.rows[0]!.id]);
      const config = await db.query<{ id: string }>(`select id from business_config_versions where organization_id=$1 limit 1`, [org.rows[0]!.id]);
      const witnessTag = suffix();
      const otherContractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'prospect',true) returning id`, [org.rows[0]!.id, `RLS Outside Contractor ${witnessTag}`]);
      const otherContract = await db.query<{ id: string }>(`insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,synthetic) values($1,$2,$3,'rls-witness','counsel_unresolved','draft',true) returning id`, [org.rows[0]!.id, otherContractor.rows[0]!.id, config.rows[0]!.id]);
      const otherEquipment = await db.query<{ id: string }>(`insert into equipment_units(organization_id,unit_type,unit_number,model_year,status,synthetic) values($1,'tractor',$2,2024,'available',true) returning id`, [org.rows[0]!.id, `RLS-WIT-${witnessTag}`]);
      const otherSchedule = await db.query<{ id: string }>(`insert into purchase_schedules(organization_id,contract_instance_id,equipment_unit_id,agreed_equipment_value_cents,weekly_payment_cents,term_weeks,status,transaction_structure,legal_characterization_status,synthetic) values($1,$2,$3,100000,25000,4,'draft','counsel_unresolved','counsel_review_required',true) returning id`, [org.rows[0]!.id, otherContract.rows[0]!.id, otherEquipment.rows[0]!.id]);
      const witnessInstallment = await db.query<{ id: string }>(`insert into purchase_schedule_installments(organization_id,purchase_schedule_id,installment_number,due_date,scheduled_amount_cents,principal_cents,financing_charge_cents,fee_cents,status) values($1,$2,1,current_date+7,1000,1000,0,0,'scheduled') returning id`, [org.rows[0]!.id, otherSchedule.rows[0]!.id]);
      const systemWitnessControl = await db.query<{ count: string }>(`select count(*)::text count from purchase_schedule_installments where organization_id=$1 and id=$2`, [org.rows[0]!.id, witnessInstallment.rows[0]!.id]);
      expect(systemWitnessControl.rows[0]!.count).toBe('1');
      return { organizationId: org.rows[0]!.id, contractorId: contractor.rows[0]!.id, witnessInstallmentId: witnessInstallment.rows[0]!.id };
    });
    await withDbContext({ actorType: 'contractor', organizationId: ids.organizationId, contractorId: ids.contractorId }, async (db) => {
      const equipment = await db.query<{ unit_number: string }>(`select unit_number from equipment_units where organization_id=$1`, [ids.organizationId]);
      expect(equipment.rows.map((row) => row.unit_number)).toContain('TR-SYN-1');
      expect(equipment.rows.map((row) => row.unit_number)).not.toContain('TR-SYN-2');
      const ownedInstallments = await db.query<{ count: string }>(
        `select count(*)::text count from purchase_schedule_installments i
         where i.organization_id=$1 and exists(
           select 1 from purchase_schedules ps join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id
           where ps.id=i.purchase_schedule_id and ps.organization_id=i.organization_id and ci.contractor_id=$2
         )`, [ids.organizationId, ids.contractorId]
      );
      expect(Number(ownedInstallments.rows[0]!.count)).toBeGreaterThan(0);
      const witnessInstallments = await db.query<{ count: string }>(
        `select count(*)::text count from purchase_schedule_installments where organization_id=$1 and id=$2`,
        [ids.organizationId, ids.witnessInstallmentId]
      );
      expect(witnessInstallments.rows[0]!.count).toBe('0');
      const installments = await db.query<{ count: string }>(
        `select count(*)::text count from purchase_schedule_installments i
         where i.organization_id=$1 and not exists(
           select 1 from purchase_schedules ps join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id
           where ps.id=i.purchase_schedule_id and ps.organization_id=i.organization_id and ci.contractor_id=$2
         )`, [ids.organizationId, ids.contractorId]
      );
      expect(installments.rows[0]!.count).toBe('0');
    });
  });

  it('prevents duplicate onboarding task types for the same application', async () => {
    await systemDb(async (db) => {
      const org = await db.query<{ id: string }>(`select id from organizations limit 1`);
      const contractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,status,synthetic) values($1,'RLS Lifecycle Test Contractor','prospect',true) returning id`, [org.rows[0]!.id]);
      const app = await db.query<{ id: string }>(`insert into contractor_applications(organization_id,contractor_id,application_number,synthetic) values($1,$2,'RLS-LIFECYCLE-TEST',true) returning id`, [org.rows[0]!.id, contractor.rows[0]!.id]);
      await db.query(`insert into contractor_onboarding_tasks(organization_id,contractor_id,contractor_application_id,task_type,title) values($1,$2,$3,'insurance','Insurance')`, [org.rows[0]!.id, contractor.rows[0]!.id, app.rows[0]!.id]);
      await expect(db.query(`insert into contractor_onboarding_tasks(organization_id,contractor_id,contractor_application_id,task_type,title) values($1,$2,$3,'insurance','Insurance duplicate')`, [org.rows[0]!.id, contractor.rows[0]!.id, app.rows[0]!.id])).rejects.toThrow();
    });
  });
});
