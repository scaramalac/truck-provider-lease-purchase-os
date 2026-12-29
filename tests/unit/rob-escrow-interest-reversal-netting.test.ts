import '../load-env-helper';
import { randomUUID } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PoolClient } from 'pg';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { hashToken, randomToken } from '@/lib/crypto';
import { firstOrganization, recordStepUpFixture, suffix } from './helpers';
import { calculateEscrowInterestAction, payEscrowInterestAction, reverseEscrowTransactionAction } from '@/lib/actions/escrow';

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

async function createSessionUser(db: PoolClient, input: { organizationId: string; tag: string; label: string; roleCode: string | string[] }) {
  const user = await db.query<{ id: string }>(
    `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
    [`synthetic.escrow.netting.${input.label}.${input.tag}@example.invalid`, `Synthetic escrow netting ${input.label} ${input.tag}`]
  );
  const userId = user.rows[0]!.id;
  await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [input.organizationId, userId]);
  for (const roleCode of [input.roleCode].flat()) {
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`, [input.organizationId, userId, roleCode]);
  }
  const token = randomToken(32);
  await db.query(
    `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id)
     values($1,$2,true,now()+interval '2 hours',$3)`,
    [userId, hashToken(token), input.organizationId]
  );
  return { userId, token };
}

function setSession(token: string | null) {
  sessionState.token = token;
}

afterEach(() => {
  setSession(null);
});

async function createFixture(tag: string) {
  const organizationId = await firstOrganization();
  return systemDb(async (db) => {
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
      [organizationId, `Synthetic Interest Netting Contractor ${tag}`]
    );
    const account = await db.query<{ id: string }>(
      `insert into escrow_accounts(organization_id,contractor_id,account_type,synthetic) values($1,$2,'maintenance_reserve',true) returning id`,
      [organizationId, contractor.rows[0]!.id]
    );
    // 365000 principal present before the period opens -> 100 principal-days x 365000 at 5.00% -> exactly 5000 cents (period end is exclusive).
    await db.query(
      `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,synthetic)
       values($1,$2,date '2025-12-01',1,'contribution',365000,365000,0,'Synthetic security escrow principal',true)`,
      [organizationId, account.rows[0]!.id]
    );
    const rate = await db.query<{ id: string }>(
      `insert into treasury_rate_records(organization_id,auction_date,security_term,yield_percent,source_record_identifier,source_url,retrieval_date,synthetic)
       values($1,date '2025-11-20','52-week','5.00',$2,'https://home.treasury.gov/resource-center/data-chart-center/interest-rates',date '2025-11-21',true) returning id`,
      [organizationId, `synthetic-netting-rate-${tag}`]
    );
    return { organizationId, contractorId: contractor.rows[0]!.id, accountId: account.rows[0]!.id, rateRecordId: rate.rows[0]!.id };
  });
}

async function createActors(organizationId: string, tag: string) {
  return migrationFixtureDb(async (db) => {
    const approver = await createSessionUser(db, { organizationId, tag, label: 'approver', roleCode: 'financial_controller' });
    // Ratified enumeration texture: this actor is passed as preparedByUserId throughout — the
    // preparation role in the ratified enumeration (ledger.prepare=accounting, D2). FC canonically
    // cannot prepare; the pre-canon seed granted FC prepare+approve jointly, masking the genus.
    const approver2 = await createSessionUser(db, { organizationId, tag, label: 'approver2', roleCode: 'accounting' });
    const calculator = await createSessionUser(db, { organizationId, tag, label: 'calculator', roleCode: ['accounting', 'financial_controller'] });
    const reversalActor = await createSessionUser(db, { organizationId, tag, label: 'reversal', roleCode: 'accounting' });
    const poster = await createSessionUser(db, { organizationId, tag, label: 'poster', roleCode: 'accounting' });
    // Dedicated preparation principal: ledger.prepare=accounting ratified (D2); distinct user from
    // poster per SoD. Neither approver (FC) nor approver2-as-session can coherently prepare.
    const batchPreparer = await createSessionUser(db, { organizationId, tag, label: 'batchpreparer', roleCode: 'accounting' });
    // P1-SEC-3 fixture modernization: valid step-up evidence in arrangement for actors
    // performing gated financial actions — enforcement unchanged, exactly as production.
    for (const actor of [approver, approver2, calculator, reversalActor, poster, batchPreparer]) {
      await recordStepUpFixture(db, organizationId, actor.userId, ['financial_approval']);
    }
    return { approver, approver2, calculator, reversalActor, poster, batchPreparer };
  });
}

async function postings(organizationId: string, periodId: string) {
  const result = await systemDb(async (db) => db.query<{ posting_type: string; amount_cents: string; escrow_transaction_id: string }>(
    `select posting_type,amount_cents::text,escrow_transaction_id from escrow_interest_postings where organization_id=$1 and escrow_interest_period_id=$2 order by created_at,id`,
    [organizationId, periodId]
  ));
  return result.rows;
}

async function accountInterestBalance(organizationId: string, accountId: string) {
  const result = await systemDb(async (db) => db.query<{ interest: string }>(
    `select coalesce(sum(interest_effect_cents),0)::text interest from escrow_transactions where organization_id=$1 and escrow_account_id=$2`,
    [organizationId, accountId]
  ));
  return result.rows[0]!.interest;
}

describe('escrow interest payment reversal netting', () => {
  it('nets a reversed interest payment so the full accrued interest remains payable', async () => {
    const tag = suffix();
    const fixture = await createFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);

    setSession(actors.calculator.token);
    await expect(calculateEscrowInterestAction(form({
      escrowAccountId: fixture.accountId,
      treasuryRateRecordId: fixture.rateRecordId,
      periodStart: '2026-01-01',
      periodEnd: '2026-04-11',
      preparedByUserId: actors.batchPreparer.userId,
      postingUserId: actors.poster.userId
    }))).rejects.toThrow(/redirect:\/escrow-reserves\?interest=[0-9a-f-]{36}/);

    const period = await systemDb(async (db) => db.query<{ id: string; interest_cents: string }>(
      `select id,interest_cents::text from escrow_interest_periods where organization_id=$1 and escrow_account_id=$2`,
      [fixture.organizationId, fixture.accountId]
    ));
    expect(period.rows).toHaveLength(1);
    expect(period.rows[0]!.interest_cents).toBe('5000');
    const periodId = period.rows[0]!.id;
    expect(await postings(fixture.organizationId, periodId)).toMatchObject([{ posting_type: 'accrual', amount_cents: '5000' }]);
    expect(await accountInterestBalance(fixture.organizationId, fixture.accountId)).toBe('5000');

    const payInput = (amountCents: string) => ({
      escrowAccountId: fixture.accountId,
      amountCents,
      paymentDate: '2026-04-11',
      escrowInterestPeriodId: periodId,
      preparedByUserId: actors.batchPreparer.userId,
      postingUserId: actors.poster.userId,
      idempotencyKey: randomUUID()
    });
    setSession(actors.approver.token);
    await expect(payEscrowInterestAction(form(payInput('2000')))).rejects.toThrow(/redirect:\/escrow-reserves\?interest_payment=[0-9a-f-]{36}/);
    expect(await accountInterestBalance(fixture.organizationId, fixture.accountId)).toBe('3000');
    expect((await postings(fixture.organizationId, periodId)).map((row) => `${row.posting_type}:${row.amount_cents}`)).toEqual(['accrual:5000', 'payment:2000']);

    const payment = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from escrow_transactions where organization_id=$1 and escrow_account_id=$2 and transaction_type='interest_payment'`,
      [fixture.organizationId, fixture.accountId]
    ));
    expect(payment.rows).toHaveLength(1);

    setSession(actors.reversalActor.token);
    await expect(reverseEscrowTransactionAction(form({ transactionId: payment.rows[0]!.id }))).rejects.toThrow(/redirect:\/escrow-reserves\?reversal=[0-9a-f-]{36}/);
    expect(await accountInterestBalance(fixture.organizationId, fixture.accountId)).toBe('5000');
    expect((await postings(fixture.organizationId, periodId)).map((row) => `${row.posting_type}:${row.amount_cents}`)).toEqual(['accrual:5000', 'payment:2000', 'reversal:2000']);

    // The reversed 2000 payment must not block re-paying the full accrued 5000.
    setSession(actors.approver.token);
    await expect(payEscrowInterestAction(form(payInput('5000')))).rejects.toThrow(/redirect:\/escrow-reserves\?interest_payment=[0-9a-f-]{36}/);
    expect(await accountInterestBalance(fixture.organizationId, fixture.accountId)).toBe('0');
    expect((await postings(fixture.organizationId, periodId)).map((row) => `${row.posting_type}:${row.amount_cents}`)).toEqual(['accrual:5000', 'payment:2000', 'reversal:2000', 'payment:5000']);
  });

  it('rejects reversal-of-reversal for interest_accrual_reversal, interest_payment_reversal, and correction rows', async () => {
    const tag = suffix();
    const fixture = await createFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);

    setSession(actors.calculator.token);
    await expect(calculateEscrowInterestAction(form({
      escrowAccountId: fixture.accountId,
      treasuryRateRecordId: fixture.rateRecordId,
      periodStart: '2026-01-01',
      periodEnd: '2026-04-11',
      preparedByUserId: actors.batchPreparer.userId,
      postingUserId: actors.poster.userId
    }))).rejects.toThrow(/redirect:\/escrow-reserves\?interest=[0-9a-f-]{36}/);
    const period = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from escrow_interest_periods where organization_id=$1 and escrow_account_id=$2`,
      [fixture.organizationId, fixture.accountId]
    ));
    const periodId = period.rows[0]!.id;

    const payInput = {
      escrowAccountId: fixture.accountId,
      amountCents: '2000',
      paymentDate: '2026-04-11',
      escrowInterestPeriodId: periodId,
      preparedByUserId: actors.batchPreparer.userId,
      postingUserId: actors.poster.userId,
      idempotencyKey: randomUUID()
    };
    setSession(actors.approver.token);
    await expect(payEscrowInterestAction(form(payInput))).rejects.toThrow(/redirect:\/escrow-reserves\?interest_payment=[0-9a-f-]{36}/);
    const payment = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from escrow_transactions where organization_id=$1 and escrow_account_id=$2 and transaction_type='interest_payment'`,
      [fixture.organizationId, fixture.accountId]
    ));
    setSession(actors.reversalActor.token);
    await expect(reverseEscrowTransactionAction(form({ transactionId: payment.rows[0]!.id }))).rejects.toThrow(/redirect:\/escrow-reserves\?reversal=[0-9a-f-]{36}/);
    const paymentReversal = await systemDb(async (db) => db.query<{ id: string; transaction_type: string }>(
      `select id,transaction_type from escrow_transactions where organization_id=$1 and reversal_of_id=$2`,
      [fixture.organizationId, payment.rows[0]!.id]
    ));
    expect(paymentReversal.rows).toMatchObject([{ transaction_type: 'interest_payment_reversal' }]);
    await expect(reverseEscrowTransactionAction(form({ transactionId: paymentReversal.rows[0]!.id }))).rejects.toThrow('redirect:/escrow-reserves?error=cannot-reverse-reversal');

    const accrual = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from escrow_transactions where organization_id=$1 and escrow_account_id=$2 and transaction_type='interest_accrual'`,
      [fixture.organizationId, fixture.accountId]
    ));
    expect(accrual.rows).toHaveLength(1);
    await expect(reverseEscrowTransactionAction(form({ transactionId: accrual.rows[0]!.id }))).rejects.toThrow(/redirect:\/escrow-reserves\?reversal=[0-9a-f-]{36}/);
    const accrualReversal = await systemDb(async (db) => db.query<{ id: string; transaction_type: string }>(
      `select id,transaction_type from escrow_transactions where organization_id=$1 and reversal_of_id=$2`,
      [fixture.organizationId, accrual.rows[0]!.id]
    ));
    expect(accrualReversal.rows).toMatchObject([{ transaction_type: 'interest_accrual_reversal' }]);
    await expect(reverseEscrowTransactionAction(form({ transactionId: accrualReversal.rows[0]!.id }))).rejects.toThrow('redirect:/escrow-reserves?error=cannot-reverse-reversal');

    const contribution = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from escrow_transactions where organization_id=$1 and escrow_account_id=$2 and transaction_type='contribution'`,
      [fixture.organizationId, fixture.accountId]
    ));
    await expect(reverseEscrowTransactionAction(form({ transactionId: contribution.rows[0]!.id }))).rejects.toThrow(/redirect:\/escrow-reserves\?reversal=[0-9a-f-]{36}/);
    const correction = await systemDb(async (db) => db.query<{ id: string; transaction_type: string }>(
      `select id,transaction_type from escrow_transactions where organization_id=$1 and reversal_of_id=$2`,
      [fixture.organizationId, contribution.rows[0]!.id]
    ));
    expect(correction.rows).toMatchObject([{ transaction_type: 'correction' }]);
    await expect(reverseEscrowTransactionAction(form({ transactionId: correction.rows[0]!.id }))).rejects.toThrow('redirect:/escrow-reserves?error=cannot-reverse-reversal');

    const txnCount = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from escrow_transactions where organization_id=$1 and escrow_account_id=$2`,
      [fixture.organizationId, fixture.accountId]
    ));
    expect(txnCount.rows[0]!.count).toBe('6');
  });
});
