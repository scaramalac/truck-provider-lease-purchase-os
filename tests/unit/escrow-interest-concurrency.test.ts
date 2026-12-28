import '../load-env-helper';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PoolClient } from 'pg';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { hashToken, randomToken } from '@/lib/crypto';
import { firstOrganization, recordStepUpFixture, suffix } from './helpers';
import { calculateEscrowInterestAction, payEscrowInterestAction } from '@/lib/actions/escrow';

// ROB I-1/I-2 regression coverage — escrow interest payment/calculation races.
// I-1: payEscrowInterestAction previously ran its accrued-interest and
// per-period paid-sum checks without any lock, so two concurrent payments both
// passed and escrow_interest_postings accrued paid > accrued (overdraft), and
// max(sequence_number)+1 raced into a raw 23505 with no catch. The remediation
// mirrors the disbursement sibling exactly: escrow_accounts FOR UPDATE at the
// top of the transaction, a required idempotency key persisted as the posting
// source_reference, exact-retry duplicate short-circuit, and conflict on key
// reuse with different parameters. I-2: calculateEscrowInterestAction takes
// the same account lock, so disjoint-period concurrent calculations serialize
// instead of racing sequence allocation.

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
    [`synthetic.escrow.concurrency.${input.label}.${input.tag}@example.invalid`, `Synthetic escrow concurrency ${input.label} ${input.tag}`]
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
      [organizationId, `Synthetic Interest Concurrency Contractor ${tag}`]
    );
    const account = await db.query<{ id: string }>(
      `insert into escrow_accounts(organization_id,contractor_id,account_type,synthetic) values($1,$2,'maintenance_reserve',true) returning id`,
      [organizationId, contractor.rows[0]!.id]
    );
    // 365000 principal before the period opens — 100 principal-days at 5.00%
    // yields exactly 5000 cents of accrual for a 2026-01-01..2026-04-11 period.
    await db.query(
      `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,synthetic)
       values($1,$2,date '2025-12-01',1,'contribution',365000,365000,0,'Synthetic maintenance reserve principal',true)`,
      [organizationId, account.rows[0]!.id]
    );
    const rate = await db.query<{ id: string }>(
      `insert into treasury_rate_records(organization_id,auction_date,security_term,yield_percent,source_record_identifier,source_url,retrieval_date,synthetic)
       values($1,date '2025-11-20','52-week','5.00',$2,'https://home.treasury.gov/resource-center/data-chart-center/interest-rates',date '2025-11-21',true) returning id`,
      [organizationId, `synthetic-concurrency-rate-${tag}`]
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
    const poster = await createSessionUser(db, { organizationId, tag, label: 'poster', roleCode: 'accounting' });
    // P1-SEC-3 fixture modernization: valid step-up evidence in arrangement for actors
    // performing gated financial actions — enforcement unchanged, exactly as production.
    for (const actor of [approver, approver2, calculator, poster]) {
      await recordStepUpFixture(db, organizationId, actor.userId, ['financial_approval']);
    }
    return { approver, approver2, calculator, poster };
  });
}

async function calculatePeriod(fixture: { accountId: string; rateRecordId: string }, actors: { approver: { userId: string }; approver2: { userId: string }; calculator: { token: string; userId: string }; poster: { userId: string } }, periodStart: string, periodEnd: string) {
  setSession(actors.calculator.token);
  await expect(calculateEscrowInterestAction(form({
    escrowAccountId: fixture.accountId,
    treasuryRateRecordId: fixture.rateRecordId,
    periodStart,
    periodEnd,
    preparedByUserId: actors.approver2.userId,
    postingUserId: actors.poster.userId
  }))).rejects.toThrow(/redirect:\/escrow-reserves\?interest=[0-9a-f-]{36}/);
}

const actionSource = () => readFileSync('lib/actions/escrow.ts', 'utf8');

describe('escrow interest concurrency wiring pins', () => {
  it('payEscrowInterestAction locks the account row FOR UPDATE before any balance evaluation', () => {
    const source = actionSource();
    const actionStart = source.indexOf('export async function payEscrowInterestAction');
    const actionEnd = source.indexOf('export async function', actionStart + 10);
    const body = source.slice(actionStart, actionEnd);
    const lockIndex = body.indexOf('from escrow_accounts where id=$1 and organization_id=$2 for update');
    const balanceIndex = body.indexOf('sum(interest_effect_cents)');
    expect(lockIndex, 'payment must take the escrow_accounts row lock').toBeGreaterThan(-1);
    expect(balanceIndex, 'payment must evaluate the interest balance').toBeGreaterThan(-1);
    expect(lockIndex, 'the lock must precede the balance evaluation').toBeLessThan(balanceIndex);
  });

  it('payEscrowInterestAction requires a well-formed idempotency key persisted as the posting source_reference', () => {
    const source = actionSource();
    const actionStart = source.indexOf('export async function payEscrowInterestAction');
    const actionEnd = source.indexOf('export async function', actionStart + 10);
    const body = source.slice(actionStart, actionEnd);
    expect(body).toContain("requiredString(formData, 'idempotencyKey')");
    expect(body).toContain('interest-payment:${idempotencyKey}');
    expect(body).toContain('source_reference');
    expect(body, 'exact retry must short-circuit by disclosing the genuinely-existing payment object (absorb-disclosure)').toContain('interest_payment=${encodeURIComponent(existingRow.id)}');
    expect(body, 'key reuse with different parameters must conflict').toContain('error=interest-payment-idempotency-conflict');
  });

  it('payEscrowInterestAction maps the posting_batches unique backstop to the idempotency-conflict redirect like the disbursement sibling', () => {
    const source = actionSource();
    const actionStart = source.indexOf('export async function payEscrowInterestAction');
    const actionEnd = source.indexOf('export async function', actionStart + 10);
    const body = source.slice(actionStart, actionEnd);
    // Cross-account concurrent reuse of one key is the single reachable path to
    // the posting_batches (organization_id, legal_entity_id, source_type,
    // source_reference) unique backstop: both writers pass the application dedup
    // under different account locks before either commits. The disbursement
    // sibling maps exactly this constraint violation to the conflict redirect;
    // the payment must not surface a raw 23505 either.
    expect(body, 'payment must catch the posting_batches unique violation').toContain('posting_batches_source_unique');
    expect(body, 'the backstop violation must map to the idempotency-conflict redirect').toContain('error=interest-payment-idempotency-conflict');
    expect(body.indexOf('catch'), 'the catch must exist').toBeGreaterThan(-1);
  });

  it('calculateEscrowInterestAction locks the account row FOR UPDATE before calculation writes', () => {
    const source = actionSource();
    const actionStart = source.indexOf('export async function calculateEscrowInterestAction');
    const actionEnd = source.indexOf('export async function', actionStart + 10);
    const body = source.slice(actionStart, actionEnd);
    const lockIndex = body.indexOf('from escrow_accounts where id=$1 and organization_id=$2 for update');
    const periodInsertIndex = body.indexOf('insert into escrow_interest_periods');
    expect(lockIndex, 'calculation must take the escrow_accounts row lock').toBeGreaterThan(-1);
    expect(periodInsertIndex).toBeGreaterThan(-1);
    expect(lockIndex, 'the lock must precede the period insert').toBeLessThan(periodInsertIndex);
  });
});

describe('escrow interest concurrency regression (live database)', () => {
  it('concurrent duplicate payments with one idempotency key produce exactly one payment row', async () => {
    const tag = suffix();
    const fixture = await createFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    await calculatePeriod(fixture, actors, '2026-01-01', '2026-04-11');
    const period = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from escrow_interest_periods where organization_id=$1 and escrow_account_id=$2`,
      [fixture.organizationId, fixture.accountId]
    ));
    const periodId = period.rows[0]!.id;

    const key = randomUUID();
    const input = {
      escrowAccountId: fixture.accountId,
      amountCents: '2000',
      paymentDate: '2026-04-11',
      escrowInterestPeriodId: periodId,
      preparedByUserId: actors.approver2.userId,
      postingUserId: actors.poster.userId,
      idempotencyKey: key
    };
    setSession(actors.approver.token);
    const outcomes = await Promise.allSettled([payEscrowInterestAction(form(input)), payEscrowInterestAction(form(input))]);
    const messages = outcomes.map((outcome) => outcome.status === 'rejected' ? String(outcome.reason) : 'fulfilled');
    expect(messages.filter((message) => /redirect:\/escrow-reserves\?interest_payment=[0-9a-f-]{36}/.test(message))).toHaveLength(2);
    const payments = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from escrow_transactions where organization_id=$1 and escrow_account_id=$2 and transaction_type='interest_payment'`,
      [fixture.organizationId, fixture.accountId]
    ));
    expect(payments.rows[0]!.count).toBe('1');
    const balance = await systemDb(async (db) => db.query<{ interest: string }>(
      `select coalesce(sum(interest_effect_cents),0)::text interest from escrow_transactions where organization_id=$1 and escrow_account_id=$2`,
      [fixture.organizationId, fixture.accountId]
    ));
    expect(balance.rows[0]!.interest).toBe('3000');
  });

  it('concurrent payments with independent keys can never overdraw the accrued interest', async () => {
    const tag = suffix();
    const fixture = await createFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    await calculatePeriod(fixture, actors, '2026-01-01', '2026-04-11');
    const period = await systemDb(async (db) => db.query<{ id: string; interest_cents: string }>(
      `select id,interest_cents::text from escrow_interest_periods where organization_id=$1 and escrow_account_id=$2`,
      [fixture.organizationId, fixture.accountId]
    ));
    const periodId = period.rows[0]!.id;
    // 5000 accrued; three concurrent 3000 payments would total 9000 if the
    // accrued/paid checks were non-atomic. Under the lock exactly one wins.
    const payAttempt = () => {
      setSession(actors.approver.token);
      return payEscrowInterestAction(form({
        escrowAccountId: fixture.accountId,
        amountCents: '3000',
        paymentDate: '2026-04-11',
        escrowInterestPeriodId: periodId,
        preparedByUserId: actors.approver2.userId,
        postingUserId: actors.poster.userId,
        idempotencyKey: randomUUID()
      }));
    };
    const outcomes = await Promise.allSettled([payAttempt(), payAttempt(), payAttempt()]);
    const messages = outcomes.map((outcome) => outcome.status === 'rejected' ? String(outcome.reason) : 'fulfilled');
    expect(messages.filter((message) => /redirect:\/escrow-reserves\?interest_payment=[0-9a-f-]{36}/.test(message))).toHaveLength(1);
    expect(messages.filter((message) => message.includes('exceeds-period-interest') || message.includes('insufficient-interest-payable')).length).toBe(2);
    const totals = await systemDb(async (db) => db.query<{ paid: string }>(
      `select coalesce(sum(case when ep.posting_type='payment' then ep.amount_cents when ep.posting_type='reversal' then -ep.amount_cents else 0 end),0)::text paid
         from escrow_interest_postings ep where ep.organization_id=$1 and ep.escrow_interest_period_id=$2`,
      [fixture.organizationId, periodId]
    ));
    expect(Number(totals.rows[0]!.paid)).toBeLessThanOrEqual(Number(period.rows[0]!.interest_cents));
    expect(totals.rows[0]!.paid).toBe('3000');
  });

  it('concurrent disjoint-period calculations serialize without raw 23505 and allocate distinct sequences', async () => {
    const tag = suffix();
    const fixture = await createFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    const calc = (periodStart: string, periodEnd: string) => {
      setSession(actors.calculator.token);
      return calculateEscrowInterestAction(form({
        escrowAccountId: fixture.accountId,
        treasuryRateRecordId: fixture.rateRecordId,
        periodStart,
        periodEnd,
        preparedByUserId: actors.approver2.userId,
        postingUserId: actors.poster.userId
      }));
    };
    const outcomes = await Promise.allSettled([calc('2026-01-01', '2026-02-11'), calc('2026-02-11', '2026-03-21')]);
    const messages = outcomes.map((outcome) => outcome.status === 'rejected' ? String(outcome.reason) : 'fulfilled');
    for (const message of messages) {
      expect(message, 'no calculation may surface a raw unique-violation').not.toContain('23505');
      expect(message, 'no calculation may surface a raw duplicate key message').not.toContain('duplicate key');
    }
    expect(messages.filter((message) => /redirect:\/escrow-reserves\?interest=[0-9a-f-]{36}/.test(message))).toHaveLength(2);
    const sequences = await systemDb(async (db) => db.query<{ sequence_number: string }>(
      `select sequence_number::text from escrow_transactions where organization_id=$1 and escrow_account_id=$2 and transaction_type='interest_accrual' order by sequence_number`,
      [fixture.organizationId, fixture.accountId]
    ));
    expect(sequences.rows.map((row) => row.sequence_number)).toEqual(['2', '3']);
  });

  it('idempotency key reuse with different parameters is a conflict, never a second posting', async () => {
    const tag = suffix();
    const fixture = await createFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    await calculatePeriod(fixture, actors, '2026-01-01', '2026-04-11');
    const period = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from escrow_interest_periods where organization_id=$1 and escrow_account_id=$2`,
      [fixture.organizationId, fixture.accountId]
    ));
    const key = randomUUID();
    const input = (amountCents: string) => ({
      escrowAccountId: fixture.accountId,
      amountCents,
      paymentDate: '2026-04-11',
      escrowInterestPeriodId: period.rows[0]!.id,
      preparedByUserId: actors.approver2.userId,
      postingUserId: actors.poster.userId,
      idempotencyKey: key
    });
    setSession(actors.approver.token);
    await expect(payEscrowInterestAction(form(input('2000')))).rejects.toThrow(/redirect:\/escrow-reserves\?interest_payment=[0-9a-f-]{36}/);
    await expect(payEscrowInterestAction(form(input('2500')))).rejects.toThrow('redirect:/escrow-reserves?error=interest-payment-idempotency-conflict');
    await expect(payEscrowInterestAction(form(input('2000')))).rejects.toThrow(/redirect:\/escrow-reserves\?interest_payment=[0-9a-f-]{36}/);
    const payments = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from escrow_transactions where organization_id=$1 and escrow_account_id=$2 and transaction_type='interest_payment'`,
      [fixture.organizationId, fixture.accountId]
    ));
    expect(payments.rows[0]!.count).toBe('1');
  });
});
