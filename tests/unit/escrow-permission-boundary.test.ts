import '../load-env-helper';
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { PoolClient } from 'pg';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { hashToken, randomToken } from '@/lib/crypto';
import { firstOrganization, recordStepUpFixture, suffix } from './helpers';
import { processEscrowRefundAction, reverseEscrowTransactionAction } from '@/lib/actions/escrow';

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
  revalidatePath: vi.fn()
}));

function form(input: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(input)) data.set(key, value);
  return data;
}

async function createSessionUser(db: PoolClient, input: { organizationId: string; tag: string; label: string; roleCode: string }) {
  const user = await db.query<{ id: string }>(
    `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
    [`synthetic.escrow.${input.label}.${input.tag}@example.invalid`, `Synthetic escrow ${input.label} ${input.tag}`]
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

function useSession(token: string | null) {
  sessionState.token = token;
}

async function createEscrowFixture(tag: string) {
  const organizationId = await firstOrganization();
  return systemDb(async (db) => {
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
      [organizationId, `Synthetic Escrow Boundary Contractor ${tag}`]
    );
    const account = await db.query<{ id: string }>(
      // Documented-termination closing lifecycle: refunds are the terminal disbursement of
      // the closing lifecycle (refund-requires-documented-termination predicate), so the
      // boundary fixture arranges the state the closure ceremony would produce.
      `insert into escrow_accounts(organization_id,contractor_id,account_type,synthetic,status,termination_date,internal_refund_due_date,legal_refund_due_date,refund_status) values($1,$2,'maintenance_reserve',true,'closing',date '2026-01-08',date '2026-02-07',date '2026-02-22','pending') returning id`,
      [organizationId, contractor.rows[0]!.id]
    );
    const contribution = await db.query<{ id: string }>(
      `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,synthetic)
       values($1,$2,date '2026-01-05',1,'contribution',100000,100000,0,'Synthetic escrow boundary principal',true) returning id`,
      [organizationId, account.rows[0]!.id]
    );
    return { organizationId, contractorId: contractor.rows[0]!.id, accountId: account.rows[0]!.id, contributionTransactionId: contribution.rows[0]!.id };
  });
}

async function escrowSnapshot(organizationId: string, accountId: string) {
  const result = await systemDb(async (db) => db.query<{
    account_status: string; refund_status: string; closed: boolean; final_accounting_document_id: string | null; transaction_count: string; reversal_count: string; principal_balance: string; interest_balance: string; posting_batches: string; journal_entries: string; escrow_audit_events: string;
  }>(
    `select ea.status account_status,ea.refund_status,(ea.closed_at is not null) closed,ea.final_accounting_document_id::text,
            (select count(*)::text from escrow_transactions et where et.organization_id=ea.organization_id and et.escrow_account_id=ea.id) transaction_count,
            (select count(*)::text from escrow_transactions et where et.organization_id=ea.organization_id and et.escrow_account_id=ea.id and et.reversal_of_id is not null) reversal_count,
            (select coalesce(sum(et.principal_effect_cents),0)::text from escrow_transactions et where et.organization_id=ea.organization_id and et.escrow_account_id=ea.id) principal_balance,
            (select coalesce(sum(et.interest_effect_cents),0)::text from escrow_transactions et where et.organization_id=ea.organization_id and et.escrow_account_id=ea.id) interest_balance,
            (select count(*)::text
               from posting_batches pb
              where pb.organization_id=ea.organization_id
                and exists (
                  select 1 from escrow_transactions et
                   where et.organization_id=ea.organization_id
                     and et.escrow_account_id=ea.id
                     and pb.source_reference='escrow-transaction-'||et.id::text
                )) posting_batches,
            (select count(*)::text
               from journal_entries je
               join posting_batches pb on pb.organization_id=je.organization_id and pb.id=je.posting_batch_id
              where je.organization_id=ea.organization_id
                and exists (
                  select 1 from escrow_transactions et
                   where et.organization_id=ea.organization_id
                     and et.escrow_account_id=ea.id
                     and pb.source_reference='escrow-transaction-'||et.id::text
                )) journal_entries,
            (select count(*)::text
               from audit_events ae
              where ae.organization_id=ea.organization_id
                and ae.entity_type='escrow_transaction'
                and ae.action in ('escrow.refund_recorded_synthetic','escrow.transaction_reversed')
                and exists (
                  select 1 from escrow_transactions et
                   where et.organization_id=ea.organization_id
                     and et.escrow_account_id=ea.id
                     and ae.entity_id=et.id
                )) escrow_audit_events
       from escrow_accounts ea
      where ea.organization_id=$1 and ea.id=$2`,
    [organizationId, accountId]
  ));
  if (!result.rows[0]) throw new Error('escrow snapshot subject missing');
  return result.rows[0];
}

describe('escrow disbursement and reversal permission boundaries', () => {
  it('rejects missing disbursement/draft permissions before escrow mutation while authorized real-role paths succeed', async () => {
    const tag = suffix();
    const fixture = await createEscrowFixture(tag);
    const actors = await migrationFixtureDb(async (db) => {
      const accountingActor = await createSessionUser(db, { organizationId: fixture.organizationId, tag, label: 'accounting', roleCode: 'accounting' });
      const disbursementApprover = await createSessionUser(db, { organizationId: fixture.organizationId, tag, label: 'approver', roleCode: 'financial_controller' });
      const ledgerPreparer = await createSessionUser(db, { organizationId: fixture.organizationId, tag, label: 'ledgerprepare', roleCode: 'accounting' });
      const ledgerPoster = await createSessionUser(db, { organizationId: fixture.organizationId, tag, label: 'ledgerpost', roleCode: 'accounting' });
      const ledgerIneligible = await createSessionUser(db, { organizationId: fixture.organizationId, tag, label: 'ledgerineligible', roleCode: 'executive_management' });
      const reversalDenied = await createSessionUser(db, { organizationId: fixture.organizationId, tag, label: 'reversaldenied', roleCode: 'executive_management' });
      // P1-SEC-3 fixture modernization: the approver exercises validation-negative and positive
      // gated paths, the accounting actor a positive reversal — both carry step-up evidence in
      // arrangement. Permission-denied actors need none: requirePermission fires before the oracle.
      await recordStepUpFixture(db, fixture.organizationId, disbursementApprover.userId, ['financial_approval']);
      await recordStepUpFixture(db, fixture.organizationId, accountingActor.userId, ['financial_approval']);
      return { accountingActor, disbursementApprover, ledgerPreparer, ledgerPoster, ledgerIneligible, reversalDenied };
    });

    const refundInput = {
      escrowAccountId: fixture.accountId,
      amountCents: '10000',
      refundDate: '2026-01-15',
      preparedByUserId: actors.ledgerPreparer.userId,
      postingUserId: actors.ledgerPoster.userId
    };

    useSession(actors.accountingActor.token);
    const beforeRefundDenied = await escrowSnapshot(fixture.organizationId, fixture.accountId);
    await expect(processEscrowRefundAction(form(refundInput))).rejects.toThrow('redirect:/forbidden');
    expect(await escrowSnapshot(fixture.organizationId, fixture.accountId)).toEqual(beforeRefundDenied);
    expect(beforeRefundDenied).toMatchObject({ account_status: 'closing', refund_status: 'pending', transaction_count: '1', reversal_count: '0', principal_balance: '100000', posting_batches: '0', journal_entries: '0', escrow_audit_events: '0' });

    useSession(actors.disbursementApprover.token);
    const beforeInvalidPreparer = await escrowSnapshot(fixture.organizationId, fixture.accountId);
    await expect(processEscrowRefundAction(form({ ...refundInput, preparedByUserId: actors.ledgerIneligible.userId }))).rejects.toThrow('redirect:/escrow-reserves?error=invalid-preparer-user');
    expect(await escrowSnapshot(fixture.organizationId, fixture.accountId)).toEqual(beforeInvalidPreparer);

    const beforeInvalidPoster = await escrowSnapshot(fixture.organizationId, fixture.accountId);
    await expect(processEscrowRefundAction(form({ ...refundInput, postingUserId: actors.ledgerIneligible.userId }))).rejects.toThrow('redirect:/escrow-reserves?error=invalid-posting-user');
    expect(await escrowSnapshot(fixture.organizationId, fixture.accountId)).toEqual(beforeInvalidPoster);

    await expect(processEscrowRefundAction(form(refundInput))).rejects.toThrow(/redirect:\/escrow-reserves\?refund=[0-9a-f-]{36}/);
    const refunded = await escrowSnapshot(fixture.organizationId, fixture.accountId);
    expect(refunded).toMatchObject({ account_status: 'closing', refund_status: 'pending', transaction_count: '2', principal_balance: '90000', posting_batches: '1', journal_entries: '1', escrow_audit_events: '1' });

    const refundTransaction = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from escrow_transactions where organization_id=$1 and escrow_account_id=$2 and transaction_type='refund' order by sequence_number desc limit 1`,
      [fixture.organizationId, fixture.accountId]
    ));
    const refundTransactionId = refundTransaction.rows[0]!.id;

    useSession(actors.reversalDenied.token);
    const beforeReversalDenied = await escrowSnapshot(fixture.organizationId, fixture.accountId);
    await expect(reverseEscrowTransactionAction(form({ transactionId: refundTransactionId }))).rejects.toThrow('redirect:/forbidden');
    expect(await escrowSnapshot(fixture.organizationId, fixture.accountId)).toEqual(beforeReversalDenied);
    expect(beforeReversalDenied).toMatchObject({ transaction_count: '2', reversal_count: '0', principal_balance: '90000' });

    useSession(actors.accountingActor.token);
    await expect(reverseEscrowTransactionAction(form({ transactionId: refundTransactionId }))).rejects.toThrow(/redirect:\/escrow-reserves\?reversal=[0-9a-f-]{36}/);
    const reversed = await escrowSnapshot(fixture.organizationId, fixture.accountId);
    expect(reversed).toMatchObject({ transaction_count: '3', reversal_count: '1', principal_balance: '100000', escrow_audit_events: '2' });
    useSession(null);
  });

  it('renders posting-user options through the governed authority projection', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const actor = await migrationFixtureDb(async (db) => createSessionUser(db, { organizationId, tag, label: 'pageactor', roleCode: 'financial_controller' }));

    useSession(actor.token);
    const { default: EscrowPage } = await import('@/app/(authenticated)/escrow-reserves/page');
    const page = await EscrowPage({ searchParams: Promise.resolve({}) });
    expect(page).toBeTruthy();

    const source = readFileSync('app/(authenticated)/escrow-reserves/page.tsx', 'utf8');
    expect(source).toContain('auth_identity_authority_projection');
    expect(source).not.toMatch(/from users\b/);
    expect(source).not.toMatch(/join user_roles\b/);
    useSession(null);
  });
});
