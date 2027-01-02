import '../load-env-helper';
import { describe, expect, it, vi } from 'vitest';
import type { PoolClient } from 'pg';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { hashToken, randomToken } from '@/lib/crypto';
import { firstOrganization, recordStepUpFixture, suffix } from './helpers';
import { recordTitleTransferEventAction } from '@/lib/actions/lifecycle';

// Title-transfer step-up pinning atoms (delta-743 finding, double-corroborated byte-exact
// by security-reviewer + angel/arman step-up-inversion maps): title_transfer_completed
// completion is the terminal economic act of the lease-purchase arc — ownership passes with
// third-party registry effects and the transition function is terminal-absorbing — yet the
// serving action was gated by permission check alone, the highest-value remaining
// session-thief target. The repair pins the terminal completion behind a fresh
// financial_approval step-up verdict, matching the escrow-closure/write-off precedent.
// Non-terminal events remain deliberately unpinned (reversible-in-plane texture).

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

vi.mock('next/cache', () => ({
  revalidatePath: () => undefined
}));

function form(input: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(input)) data.set(key, value);
  return data;
}

async function createTitleManager(db: PoolClient, organizationId: string, tag: string) {
  const user = await db.query<{ id: string }>(
    `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
    [`synthetic.title.${tag}@example.invalid`, `Synthetic Title Manager ${tag}`]
  );
  const userId = user.rows[0]!.id;
  await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [organizationId, userId]);
  await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'executive_management','organization',$1)`, [organizationId, userId]);
  const token = randomToken(32);
  await db.query(
    `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id)
     values($1,$2,true,now()+interval '2 hours',$3)`,
    [userId, hashToken(token), organizationId]
  );
  return { userId, token };
}

// Dedicated per-test schedule clone — the seeded rows are fleet-shared and the completion
// mutation is terminal-absorbing, so atoms never mutate seed state (cross-suite fixture
// contamination genus). Cloned rows carry fresh ids and transfer_ready status.
async function cloneSchedule(db: PoolClient, organizationId: string, tag: string) {
  const source = await db.query<{ id: string; equipment_unit_id: string; unit_type: string }>(
    `select ps.id, ps.equipment_unit_id, eu.unit_type from purchase_schedules ps join equipment_units eu on eu.id=ps.equipment_unit_id and eu.organization_id=ps.organization_id where ps.organization_id=$1 order by ps.created_at limit 1`,
    [organizationId]
  );
  // Distinct equipment unit per clone — the schedule uniqueness key spans
  // (organization, contract_instance, equipment_unit), so a fresh unit key makes the
  // clone collision-free without cloning the contract instance lattice.
  const unit = await db.query<{ id: string }>(
    `insert into equipment_units(organization_id,unit_type,unit_number,synthetic) values($1,$2,$3,true) returning id`,
    [organizationId, source.rows[0]!.unit_type, `TT-${tag}`]
  );
  const clone = await db.query<{ id: string }>(
    `insert into purchase_schedules(organization_id,contract_instance_id,equipment_unit_id,agreed_equipment_value_cents,weekly_payment_cents,term_weeks,purchase_option_cents,prepayment_penalty_cents,status,initial_payment_cents,deferred_payment_weeks,financing_charge_cents,residual_obligation_cents,transaction_structure,legal_characterization_status,contractual_maturity_date,projected_ownership_date,title_transfer_status,synthetic,financing_disclosure_status,contractor_payment_continuation_permitted,related_party_disclosure_required,in_house_financing)
     select organization_id,contract_instance_id,$3,agreed_equipment_value_cents,weekly_payment_cents,term_weeks,purchase_option_cents,prepayment_penalty_cents,status,initial_payment_cents,deferred_payment_weeks,financing_charge_cents,residual_obligation_cents,transaction_structure,legal_characterization_status,contractual_maturity_date,projected_ownership_date,'transfer_ready',true,financing_disclosure_status,contractor_payment_continuation_permitted,related_party_disclosure_required,in_house_financing
       from purchase_schedules where organization_id=$1 and id=$2
     returning id`,
    [organizationId, source.rows[0]!.id, unit.rows[0]!.id]
  );
  return clone.rows[0]!.id;
}

async function scheduleStatus(organizationId: string, purchaseScheduleId: string) {
  return systemDb(async (db) => db.query<{ title_transfer_status: string; event_count: string }>(
    `select ps.title_transfer_status,(select count(*)::text from title_transfer_events e where e.organization_id=ps.organization_id and e.purchase_schedule_id=ps.id) event_count
       from purchase_schedules ps where ps.organization_id=$1 and ps.id=$2`,
    [organizationId, purchaseScheduleId]
  ).then((result) => result.rows[0]));
}

describe('title-transfer terminal completion step-up pinning (delta-743 repair)', () => {
  it('terminal completion without a fresh step-up verdict refuses at the pinned altitude and mutates nothing', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const { purchaseScheduleId, token } = await migrationFixtureDb(async (db) => {
      const manager = await createTitleManager(db, organizationId, tag);
      const scheduleId = await cloneSchedule(db, organizationId, tag);
      return { purchaseScheduleId: scheduleId, token: manager.token };
    });
    sessionState.token = token;

    const before = await scheduleStatus(organizationId, purchaseScheduleId);
    await expect(recordTitleTransferEventAction(form({
      purchaseScheduleId,
      eventType: 'title_transfer_completed',
      status: 'completed',
      titleEventKey: `tt-nostepup-${tag}`
    }))).rejects.toThrow('redirect:/ownership-progress?error=privileged-step-up-required');
    expect(await scheduleStatus(organizationId, purchaseScheduleId)).toEqual(before);
    expect(before).toMatchObject({ title_transfer_status: 'transfer_ready', event_count: '0' });
    sessionState.token = null;
  });

  it('terminal completion with a fresh verdict proceeds to the absorbing transferred state', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const { purchaseScheduleId, token } = await migrationFixtureDb(async (db) => {
      const manager = await createTitleManager(db, organizationId, tag);
      await recordStepUpFixture(db, organizationId, manager.userId, ['financial_approval']);
      const scheduleId = await cloneSchedule(db, organizationId, tag);
      return { purchaseScheduleId: scheduleId, token: manager.token };
    });
    sessionState.token = token;

    await expect(recordTitleTransferEventAction(form({
      purchaseScheduleId,
      eventType: 'title_transfer_completed',
      status: 'completed',
      titleEventKey: `tt-stepup-${tag}`
    }))).rejects.toThrow(/^redirect:\/ownership-progress\?titleEvent=[0-9a-f-]{36}$/);
    const after = await scheduleStatus(organizationId, purchaseScheduleId);
    expect(after).toMatchObject({ title_transfer_status: 'transferred', event_count: '1' });
    sessionState.token = null;
  });

  it('non-terminal events remain deliberately unpinned: documentation texture proceeds without a verdict', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const { purchaseScheduleId, token } = await migrationFixtureDb(async (db) => {
      const manager = await createTitleManager(db, organizationId, tag);
      const scheduleId = await cloneSchedule(db, organizationId, tag);
      return { purchaseScheduleId: scheduleId, token: manager.token };
    });
    sessionState.token = token;

    await expect(recordTitleTransferEventAction(form({
      purchaseScheduleId,
      eventType: 'documentation_started',
      status: 'open',
      titleEventKey: `tt-docstart-${tag}`
    }))).rejects.toThrow(/^redirect:\/ownership-progress\?titleEvent=[0-9a-f-]{36}$/);
    const after = await scheduleStatus(organizationId, purchaseScheduleId);
    expect(after).toMatchObject({ event_count: '1' });
    expect(after!.title_transfer_status).not.toBe('transferred');
    sessionState.token = null;
  });
});
