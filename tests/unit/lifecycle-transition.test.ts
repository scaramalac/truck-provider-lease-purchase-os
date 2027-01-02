import '../load-env-helper';
import { describe, expect, it, vi } from 'vitest';
import type { PoolClient } from 'pg';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { hashToken, randomToken } from '@/lib/crypto';
import { firstOrganization, suffix } from './helpers';
import { recordContractorLifecycleTransitionAction, createPurchaseScheduleAction } from '@/lib/actions/lifecycle';

const sessionState = vi.hoisted(() => ({ token: null as string | null }));

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => name === 'lpos_session' && sessionState.token ? { name, value: sessionState.token } : undefined
  })
}));

vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  }
}));

function form(input: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(input)) data.set(key, value);
  return data;
}

async function createSessionUser(db: PoolClient, input: { organizationId: string; tag: string; roleCode: string }) {
  const user = await db.query<{ id: string }>(
    `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
    [`synthetic.lifecycle.${input.tag}@example.invalid`, `Synthetic lifecycle ${input.tag}`]
  );
  const userId = user.rows[0]!.id;
  await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [input.organizationId, userId]);
  await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`, [input.organizationId, userId, input.roleCode]);
  const token = randomToken(32);
  await db.query(
    `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id)
     values($1,$2,true,now()+interval '2 hours',$3)`,
    [userId, hashToken(token), input.organizationId]
  );
  return { userId, token };
}

async function createFixture(tag: string) {
  const organizationId = await firstOrganization();
  return systemDb(async (db) => {
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,email,phone,status,synthetic)
       values($1,$2,$3,null,'active',true) returning id`,
      [organizationId, `Lifecycle Transition ${tag} LLC`, `synthetic.lifecycle.${tag}@example.invalid`]
    );
    const contractorId = contractor.rows[0]!.id;
    const unit = await db.query<{ id: string }>(
      `insert into equipment_units(organization_id,unit_type,unit_number,model_year,status,synthetic)
       values($1,'tractor',$2,2020,'assigned',true) returning id`,
      [organizationId, `LT-${tag}`]
    );
    const assignment = await db.query<{ id: string }>(
      `insert into equipment_assignments(organization_id,equipment_unit_id,contractor_id,status,assignment_reason,synthetic)
       values($1,$2,$3,'active','synthetic lifecycle transition fixture',true) returning id`,
      [organizationId, unit.rows[0]!.id, contractorId]
    );
    return { organizationId, contractorId, equipmentUnitId: unit.rows[0]!.id, assignmentId: assignment.rows[0]!.id };
  });
}

describe('recordContractorLifecycleTransitionAction', () => {
  it('voluntary termination flips status, timestamps, and ends active equipment assignments', async () => {
    const tag = suffix();
    const fixture = await createFixture(tag);
    const manager = await migrationFixtureDb(async (db) => createSessionUser(db, { organizationId: fixture.organizationId, tag, roleCode: 'executive_management' }));

    sessionState.token = manager.token;
    await expect(recordContractorLifecycleTransitionAction(form({
      contractorId: fixture.contractorId,
      transition: 'voluntary_termination',
      notes: 'Synthetic voluntary termination regression notes'
    }))).rejects.toThrow(/^redirect:\/contractors\?lifecycleEvent=[0-9a-f-]{36}$/);
    sessionState.token = null;

    const after = await systemDb(async (db) => db.query<{ status: string; terminated_at: string | null; open_assignments: string; events: string }>(
      `select c.status,c.terminated_at::text,
         (select count(*) from equipment_assignments ea where ea.contractor_id=c.id and ea.organization_id=c.organization_id and ea.status='active')::text open_assignments,
         (select count(*) from contractor_lifecycle_events e where e.contractor_id=c.id and e.organization_id=c.organization_id and e.event_type='voluntary_termination')::text events
       from contractors c where c.organization_id=$1 and c.id=$2`,
      [fixture.organizationId, fixture.contractorId]
    ));
    expect(after.rows[0]!.status).toBe('terminated');
    expect(after.rows[0]!.terminated_at).toBeTruthy();
    expect(after.rows[0]!.open_assignments).toBe('0');

    const assignment = await systemDb(async (db) => db.query<{ status: string; ended_at: string | null }>(
      `select status,ended_at::text from equipment_assignments where organization_id=$1 and id=$2`,
      [fixture.organizationId, fixture.assignmentId]
    ));
    expect(assignment.rows[0]!.status).toBe('ended');
    expect(assignment.rows[0]!.ended_at).toBeTruthy();
    expect(Number(after.rows[0]!.events)).toBeGreaterThanOrEqual(1);
  });
});

describe('createPurchaseScheduleAction', () => {
  it('creates a schedule and installments without unbound parameter errors', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const seeds = await systemDb(async (db) => {
      const contract = await db.query<{ id: string }>(
        `select id from contract_instances where organization_id=$1 and synthetic=true order by created_at desc limit 1`,
        [organizationId]
      );
      // fresh unit per run: purchase_schedules is unique on (org, contract_instance, equipment_unit)
      const unit = await db.query<{ id: string }>(
        `insert into equipment_units(organization_id,unit_type,unit_number,model_year,status,synthetic)
         values($1,'tractor',$2,2020,'available',true) returning id`,
        [organizationId, `LTS-${tag}`]
      );
      return { contractInstanceId: contract.rows[0]!.id, equipmentUnitId: unit.rows[0]!.id };
    });
    const manager = await migrationFixtureDb(async (db) => createSessionUser(db, { organizationId, tag, roleCode: 'executive_management' }));

    sessionState.token = manager.token;
    await expect(createPurchaseScheduleAction(form({
      contractInstanceId: seeds.contractInstanceId,
      equipmentUnitId: seeds.equipmentUnitId,
      agreedEquipmentValueCents: '5200000',
      initialPaymentCents: '0',
      weeklyPaymentCents: '100000',
      termWeeks: '52',
      financingChargeCents: '0'
    }))).rejects.toThrow(/^redirect:\/ownership-progress\?schedule=[0-9a-f-]{36}$/);
    sessionState.token = null;

    const schedule = await systemDb(async (db) => db.query<{ id: string; status: string; installments: string; maturity: string | null }>(
      `select ps.id,ps.status,
         (select count(*) from purchase_schedule_installments i where i.purchase_schedule_id=ps.id and i.organization_id=ps.organization_id)::text installments,
         ps.contractual_maturity_date::text maturity
       from purchase_schedules ps where ps.organization_id=$1 and ps.equipment_unit_id=$2 order by ps.created_at desc limit 1`,
      [organizationId, seeds.equipmentUnitId]
    ));
    expect(schedule.rows[0]!.status).toBe('draft');
    expect(schedule.rows[0]!.installments).toBe('52');
    expect(schedule.rows[0]!.maturity).toBeTruthy();
  });


  it('PURCH-C2-SCHEDULE (negative): rejects nonzero finance charges from canonical program schedule creation', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const seeds = await systemDb(async (db) => {
      const contract = await db.query<{ id: string }>(`select id from contract_instances where organization_id=$1 and synthetic=true order by created_at desc limit 1`, [organizationId]);
      const unit = await db.query<{ id: string }>(
        `insert into equipment_units(organization_id,unit_type,unit_number,model_year,status,synthetic)
         values($1,'tractor',$2,2020,'available',true) returning id`,
        [organizationId, `LTL-${tag}`]
      );
      return { contractInstanceId: contract.rows[0]!.id, equipmentUnitId: unit.rows[0]!.id };
    });
    const manager = await migrationFixtureDb(async (db) => createSessionUser(db, { organizationId, tag, roleCode: 'executive_management' }));
    sessionState.token = manager.token;
    await expect(createPurchaseScheduleAction(form({
      contractInstanceId: seeds.contractInstanceId,
      equipmentUnitId: seeds.equipmentUnitId,
      agreedEquipmentValueCents: '5200000',
      initialPaymentCents: '0',
      weeklyPaymentCents: '100000',
      termWeeks: '52',
      financingChargeCents: '1'
    }))).rejects.toThrow('redirect:/ownership-progress?error=nonzero-finance-charge-legacy-only');
    sessionState.token = null;
    const count = await systemDb(async (db) => db.query<{ count: string }>(`select count(*)::text count from purchase_schedules where organization_id=$1 and contract_instance_id=$2 and equipment_unit_id=$3`, [organizationId, seeds.contractInstanceId, seeds.equipmentUnitId]));
    expect(count.rows[0]!.count).toBe('0');
  });
});

describe('createPurchaseScheduleAction canonical program enforcement (C2-R5)', () => {
  // Canonical numbers: documented purchase cost 4,160,000 + reconditioning 0 = basis 4,160,000;
  // markup exactly 25% = 1,040,000; canonical cash price 5,200,000; 104 weeks x 50,000 = 5,200,000 exactly.
  async function canonicalFixture(tag: string) {
    const organizationId = await firstOrganization();
    return systemDb(async (db) => {
      await db.query(
        `insert into legal_entities(organization_id,legal_name,entity_type,independence_evidence_status,status)
         values($1,'Equipment Group LLC','equipment_financing','pending_review','active')
         on conflict do nothing`,
        [organizationId]
      );
      const contract = await db.query<{ id: string }>(
        `select id from contract_instances where organization_id=$1 and synthetic=true order by created_at desc limit 1`,
        [organizationId]
      );
      const unit = await db.query<{ id: string }>(
        `insert into equipment_units(organization_id,unit_type,unit_number,model_year,status,synthetic)
         values($1,'tractor',$2,2020,'available',true) returning id`,
        [organizationId, `C2R5-${tag}`]
      );
      const valuation = await db.query<{ id: string }>(
        `insert into equipment_market_valuations(organization_id,equipment_unit_id,valuation_date,fair_market_value_cents,comparable_equipment_description,mileage,condition_summary,specifications_summary,valuation_source,synthetic)
         values($1,$2,current_date,4160000,'synthetic comparable',250000,'good','synthetic specs','synthetic auction lane data',true) returning id`,
        [organizationId, unit.rows[0]!.id]
      );
      const acquisition = await db.query<{ id: string }>(
        `insert into equipment_acquisition_records(organization_id,equipment_unit_id,market_valuation_id,acquisition_date,auction_source,fair_market_value_cents,auction_discount_percent,auction_purchase_price_cents,reconditioning_repairs_cents,total_landed_cost_cents,status,synthetic,vehicle_purchase_evidence_reference,vehicle_purchase_evidence_date)
         values($1,$2,$3,current_date,'synthetic auction',4160000,0,4160000,0,4160000,'ready_for_placement',true,$4,current_date) returning id`,
        [organizationId, unit.rows[0]!.id, valuation.rows[0]!.id, `INV-${tag}`]
      );
      return { organizationId, contractInstanceId: contract.rows[0]!.id, equipmentUnitId: unit.rows[0]!.id, acquisitionRecordId: acquisition.rows[0]!.id };
    });
  }

  function canonicalForm(fixture: { contractInstanceId: string; equipmentUnitId: string; acquisitionRecordId: string }, overrides: Record<string, string> = {}) {
    return form({
      contractInstanceId: fixture.contractInstanceId,
      equipmentUnitId: fixture.equipmentUnitId,
      agreedEquipmentValueCents: '5200000',
      initialPaymentCents: '0',
      weeklyPaymentCents: '50000',
      termWeeks: '104',
      deferredPaymentWeeks: '2',
      financingChargeCents: '0',
      equipmentAcquisitionRecordId: fixture.acquisitionRecordId,
      inHouseFinancing: 'true',
      ...overrides
    });
  }

  it('PURCH-C2-SCHEDULE: creates a canonical program schedule when economics close exactly against evidence-bound acquisition cost', async () => {
    const tag = suffix();
    const fixture = await canonicalFixture(tag);
    const manager = await migrationFixtureDb(async (db) => createSessionUser(db, { organizationId: fixture.organizationId, tag, roleCode: 'executive_management' }));
    sessionState.token = manager.token;
    await expect(createPurchaseScheduleAction(canonicalForm(fixture))).rejects.toThrow(/^redirect:\/ownership-progress\?schedule=[0-9a-f-]{36}$/);
    sessionState.token = null;
    const schedule = await systemDb(async (db) => db.query<{ installments: string; residual: string; purchase_option: string }>(
      `select (select count(*) from purchase_schedule_installments i where i.purchase_schedule_id=ps.id and i.organization_id=ps.organization_id)::text installments,
         ps.residual_obligation_cents::text residual, ps.purchase_option_cents::text purchase_option
       from purchase_schedules ps where ps.organization_id=$1 and ps.equipment_unit_id=$2 order by ps.created_at desc limit 1`,
      [fixture.organizationId, fixture.equipmentUnitId]
    ));
    expect(schedule.rows[0]!.installments).toBe('104');
    expect(schedule.rows[0]!.residual).toBe('0');
    expect(schedule.rows[0]!.purchase_option).toBe('0');
  }, 60_000);

  it.each([
    ['purchaseOptionCents', { purchaseOptionCents: '1' }, 'redirect:/ownership-progress?error=canonical-purchase-option-nonzero'],
    ['residualObligationCents', { residualObligationCents: '1' }, 'redirect:/ownership-progress?error=canonical-residual-obligation-nonzero'],
    ['non-2 deferral', { deferredPaymentWeeks: '0' }, 'redirect:/ownership-progress?error=canonical-startup-deferral-invalid'],
    ['non-canonical agreed value', { agreedEquipmentValueCents: '5304000', weeklyPaymentCents: '51000' }, 'redirect:/ownership-progress?error=canonical-cash-price-mismatch'],
    ['payment stream mismatch', { weeklyPaymentCents: '50001' }, 'redirect:/ownership-progress?error=inconsistent-schedule']
  ])('rejects %s', async (_label, overrides, message) => {
    const tag = suffix();
    const fixture = await canonicalFixture(tag);
    const manager = await migrationFixtureDb(async (db) => createSessionUser(db, { organizationId: fixture.organizationId, tag, roleCode: 'executive_management' }));
    sessionState.token = manager.token;
    await expect(createPurchaseScheduleAction(canonicalForm(fixture, overrides))).rejects.toThrow(message as string);
    sessionState.token = null;
    const count = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from purchase_schedules where organization_id=$1 and equipment_unit_id=$2`,
      [fixture.organizationId, fixture.equipmentUnitId]
    ));
    expect(count.rows[0]!.count).toBe('0');
  }, 60_000);

  it('PURCH-C2-SCHEDULE (evidence-negative): rejects a canonical schedule whose acquisition record lacks vehicle purchase evidence', async () => {
    const tag = suffix();
    const fixture = await canonicalFixture(tag);
    await systemDb(async (db) => db.query(
      `update equipment_acquisition_records set vehicle_purchase_evidence_reference=null, vehicle_purchase_evidence_date=null where organization_id=$1 and id=$2`,
      [fixture.organizationId, fixture.acquisitionRecordId]
    ));
    const manager = await migrationFixtureDb(async (db) => createSessionUser(db, { organizationId: fixture.organizationId, tag, roleCode: 'executive_management' }));
    sessionState.token = manager.token;
    await expect(createPurchaseScheduleAction(canonicalForm(fixture))).rejects.toThrow('redirect:/ownership-progress?error=vehicle-purchase-evidence-required');
    const count = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from purchase_schedules where organization_id=$1 and equipment_unit_id=$2`,
      [fixture.organizationId, fixture.equipmentUnitId]
    ));
    expect(count.rows[0]!.count).toBe('0');
    sessionState.token = null;
  }, 60_000);
});
