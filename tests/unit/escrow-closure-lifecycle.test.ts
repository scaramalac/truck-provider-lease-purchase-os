import '../load-env-helper';
import { describe, expect, it, vi } from 'vitest';
import type { PoolClient } from 'pg';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { hashToken, randomToken } from '@/lib/crypto';
import { firstOrganization, recordStepUpFixture, suffix } from './helpers';
import { closeEscrowAccountAction, processEscrowRefundAction } from '@/lib/actions/escrow';

// Escrow closure lifecycle enforcement atoms (CTO wave-2B composition adjudication,
// independent track): F-byte-1 refund-requires-documented-termination predicate and
// F-byte-2 closure-ceremony step-up pinning. Both repairs close execution-proven
// lifecycle-bypass shapes measured by transport-primary (31/31 census, delta-733).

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

function setSession(token: string | null) {
  sessionState.token = token;
}

async function createSessionUser(db: PoolClient, input: { organizationId: string; tag: string; label: string; roleCode: string }) {
  const user = await db.query<{ id: string }>(
    `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
    [`synthetic.closure.${input.tag}.${input.label}@example.invalid`, `Synthetic closure ${input.label} ${input.tag}`]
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

async function createOpenEscrowFixture(tag: string) {
  const organizationId = await firstOrganization();
  return systemDb(async (db) => {
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
      [organizationId, `Synthetic Closure Lifecycle Contractor ${tag}`]
    );
    const account = await db.query<{ id: string }>(
      `insert into escrow_accounts(organization_id,contractor_id,account_type,synthetic) values($1,$2,'maintenance_reserve',true) returning id`,
      [organizationId, contractor.rows[0]!.id]
    );
    await db.query(
      `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,synthetic)
       values($1,$2,date '2026-01-05',1,'contribution',100000,100000,0,'Synthetic closure lifecycle principal',true)`,
      [organizationId, account.rows[0]!.id]
    );
    return { organizationId, contractorId: contractor.rows[0]!.id, accountId: account.rows[0]!.id };
  });
}

async function accountState(organizationId: string, accountId: string) {
  return systemDb(async (db) => db.query<{ status: string; termination_date: string | null; refund_status: string; transaction_count: string }>(
    `select a.status,a.termination_date::text,a.refund_status,(select count(*)::text from escrow_transactions t where t.escrow_account_id=a.id and t.organization_id=a.organization_id) transaction_count from escrow_accounts a where a.organization_id=$1 and a.id=$2`,
    [organizationId, accountId]
  ).then((result) => result.rows[0]));
}

describe('escrow closure lifecycle enforcement (F-byte-1/F-byte-2 repairs)', () => {
  it('F-byte-1: refund on an open account is refused with the keyed predicate and mutates nothing', async () => {
    const tag = suffix();
    const fixture = await createOpenEscrowFixture(tag);
    const actors = await migrationFixtureDb(async (db) => {
      const approver = await createSessionUser(db, { organizationId: fixture.organizationId, tag, label: 'approver', roleCode: 'financial_controller' });
      const preparer = await createSessionUser(db, { organizationId: fixture.organizationId, tag, label: 'preparer', roleCode: 'accounting' });
      const poster = await createSessionUser(db, { organizationId: fixture.organizationId, tag, label: 'poster', roleCode: 'accounting' });
      await recordStepUpFixture(db, fixture.organizationId, approver.userId, ['financial_approval']);
      return { approver, preparer, poster };
    });

    setSession(actors.approver.token);
    const before = await accountState(fixture.organizationId, fixture.accountId);
    await expect(processEscrowRefundAction(form({
      escrowAccountId: fixture.accountId,
      amountCents: '100000',
      refundDate: '2026-01-15',
      preparedByUserId: actors.preparer.userId,
      postingUserId: actors.poster.userId
    }))).rejects.toThrow('redirect:/escrow-reserves?error=refund-requires-documented-termination');
    expect(await accountState(fixture.organizationId, fixture.accountId)).toEqual(before);
    expect(before).toMatchObject({ status: 'open', transaction_count: '1' });
    setSession(null);
  });

  it('F-byte-2: closure ceremony without step-up is refused at the pinned altitude and mutates nothing', async () => {
    const tag = suffix();
    const fixture = await createOpenEscrowFixture(tag);
    const actor = await migrationFixtureDb(async (db) => createSessionUser(db, { organizationId: fixture.organizationId, tag, label: 'closurenostepup', roleCode: 'accounting' }));

    setSession(actor.token);
    const before = await accountState(fixture.organizationId, fixture.accountId);
    await expect(closeEscrowAccountAction(form({
      escrowAccountId: fixture.accountId,
      terminationDate: '2026-01-20'
    }))).rejects.toThrow('redirect:/escrow-reserves?error=privileged-step-up-required');
    expect(await accountState(fixture.organizationId, fixture.accountId)).toEqual(before);
    expect(before).toMatchObject({ status: 'open', termination_date: null });
    setSession(null);
  });

  it('closure with step-up proceeds: termination documented, deadlines computed, then refund coherent inside the closing lifecycle', async () => {
    const tag = suffix();
    const fixture = await createOpenEscrowFixture(tag);
    const actors = await migrationFixtureDb(async (db) => {
      const closureActor = await createSessionUser(db, { organizationId: fixture.organizationId, tag, label: 'closureactor', roleCode: 'accounting' });
      const approver = await createSessionUser(db, { organizationId: fixture.organizationId, tag, label: 'refundapprover', roleCode: 'financial_controller' });
      const preparer = await createSessionUser(db, { organizationId: fixture.organizationId, tag, label: 'refundpreparer', roleCode: 'accounting' });
      const poster = await createSessionUser(db, { organizationId: fixture.organizationId, tag, label: 'refundposter', roleCode: 'accounting' });
      await recordStepUpFixture(db, fixture.organizationId, closureActor.userId, ['financial_approval']);
      await recordStepUpFixture(db, fixture.organizationId, approver.userId, ['financial_approval']);
      return { closureActor, approver, preparer, poster };
    });

    // positive control for the step-up pinning: the same ceremony succeeds at the pinned altitude
    setSession(actors.closureActor.token);
    await expect(closeEscrowAccountAction(form({
      escrowAccountId: fixture.accountId,
      terminationDate: '2026-01-20'
    }))).rejects.toThrow(`redirect:/escrow-reserves?closing=${fixture.accountId}`);
    const closing = await accountState(fixture.organizationId, fixture.accountId);
    expect(closing).toMatchObject({ status: 'closing', termination_date: '2026-01-20', refund_status: 'pending' });

    // the closing lifecycle then carries the refund coherently — the F-byte-1 predicate
    // admits documented-termination accounts and the partial refund keeps the lifecycle open
    setSession(actors.approver.token);
    await expect(processEscrowRefundAction(form({
      escrowAccountId: fixture.accountId,
      amountCents: '40000',
      refundDate: '2026-01-25',
      preparedByUserId: actors.preparer.userId,
      postingUserId: actors.poster.userId
    }))).rejects.toThrow(/redirect:\/escrow-reserves\?refund=[0-9a-f-]{36}/);
    const refunded = await accountState(fixture.organizationId, fixture.accountId);
    expect(refunded).toMatchObject({ status: 'closing', transaction_count: '2' });
    setSession(null);
  });
});
