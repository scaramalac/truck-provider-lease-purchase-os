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
    const manager = await migrationFixtureDb(async (db) => createSessionUser(db, { organizationId: fixture.organizationId, tag, roleCode: 'company_owner' }));

    sessionState.token = manager.token;
    await expect(recordContractorLifecycleTransitionAction(form({
      contractorId: fixture.contractorId,
      transition: 'voluntary_termination',
      notes: 'Synthetic voluntary termination regression notes'
    }))).rejects.toThrow('redirect:/contractors');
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
    const manager = await migrationFixtureDb(async (db) => createSessionUser(db, { organizationId, tag, roleCode: 'company_owner' }));

    sessionState.token = manager.token;
    await expect(createPurchaseScheduleAction(form({
      contractInstanceId: seeds.contractInstanceId,
      equipmentUnitId: seeds.equipmentUnitId,
      agreedEquipmentValueCents: '5200000',
      initialPaymentCents: '0',
      weeklyPaymentCents: '100000',
      termWeeks: '52',
      financingChargeCents: '0'
    }))).rejects.toThrow('redirect:/ownership-progress');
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


  it('rejects nonzero finance charges from canonical program schedule creation', async () => {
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
    const manager = await migrationFixtureDb(async (db) => createSessionUser(db, { organizationId, tag, roleCode: 'company_owner' }));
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
