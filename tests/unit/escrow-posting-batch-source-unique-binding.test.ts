import '../load-env-helper';
import { readFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import type { PoolClient } from 'pg';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { randomToken, hashToken } from '@/lib/crypto';
import { firstOrganization, recordStepUpFixture, suffix } from './helpers';
import { calculateEscrowInterestAction, payEscrowInterestAction, processMaintenanceDisbursementAction } from '@/lib/actions/escrow';

// Migration 0248 catch-binding proof (CTO ruling
// lane-evidence/cto/pin-defect-ruling-and-repair-directive-2026-12-16.md):
// the posting_batches (organization_id, legal_entity_id, source_type,
// source_reference) unique constraint now carries the governed name
// posting_batches_source_unique, so the escrow catch mapping 23505 to the
// idempotency-conflict redirect is live-bound. Source-text evidence is
// rejected as a class for this fix — these probes fire the constraint live:
// (1) deterministically, by pre-seeding the exact conflicting batch shape a
// committed cross-account payment leaves behind, proving the redirect
// surfaces instead of raw 23505; (2) concurrently, two accounts sharing one
// idempotency key racing the backstop, proving no raw 23505 escapes either
// lane and exactly one payment commits.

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

function setSession(token: string | null) {
  sessionState.token = token;
}

async function createSessionUser(db: PoolClient, input: { organizationId: string; tag: string; label: string; roleCode: string | string[] }) {
  const user = await db.query<{ id: string }>(
    `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
    [`synthetic.escrow.binding.${input.label}.${input.tag}@example.invalid`, `Synthetic escrow binding ${input.label} ${input.tag}`]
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

async function createEscrowAccount(db: PoolClient, input: { organizationId: string; contractorId: string; tag: string; label: string; accountType?: string }) {
  const account = await db.query<{ id: string }>(
    `insert into escrow_accounts(organization_id,contractor_id,account_type,synthetic) values($1,$2,$3,true) returning id`,
    [input.organizationId, input.contractorId, input.accountType ?? 'maintenance_reserve']
  );
  const accountId = account.rows[0]!.id;
  // 365000 principal before the period opens — 100 principal-days at 5.00%
  // yields exactly 5000 cents of accrual for a 2026-01-01..2026-04-11 period.
  await db.query(
    `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,synthetic)
     values($1,$2,date '2025-12-01',1,'contribution',365000,365000,0,'Synthetic maintenance reserve principal',true)`,
    [input.organizationId, accountId]
  );
  return accountId;
}

async function createFixture(tag: string) {
  return migrationFixtureDb(async (db) => {
    const organizationId = await firstOrganization();
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,email,status,synthetic) values($1,$2,$3,'active',true) returning id`,
      [organizationId, `Synthetic Binding Contractor ${tag}`, `synthetic.binding.${tag}@example.invalid`]
    );
    const rate = await db.query<{ id: string }>(
      `insert into treasury_rate_records(organization_id,auction_date,security_term,yield_percent,source_record_identifier,source_url,retrieval_date,synthetic)
       values($1,date '2025-11-20','52-week','5.00',$2,'https://home.treasury.gov/resource-center/data-chart-center/interest-rates',date '2025-11-21',true) returning id`,
      [organizationId, `synthetic-binding-rate-${tag}`]
    );
    const accountA = await createEscrowAccount(db, { organizationId, contractorId: contractor.rows[0]!.id, tag, label: 'a' });
    const accountB = await createEscrowAccount(db, { organizationId, contractorId: contractor.rows[0]!.id, tag, label: 'b', accountType: 'tire_reserve' });
    return { organizationId, contractorId: contractor.rows[0]!.id, accountA, accountB, rateRecordId: rate.rows[0]!.id };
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

async function periodIdFor(organizationId: string, accountId: string) {
  const period = await systemDb(async (db) => db.query<{ id: string }>(
    `select id from escrow_interest_periods where organization_id=$1 and escrow_account_id=$2`,
    [organizationId, accountId]
  ));
  return period.rows[0]!.id;
}

describe('posting_batches_source_unique catch binding (migration 0248)', () => {
  it('catalog: the governed constraint name and exact key definition exist and the generated name is gone', async () => {
    const rows = await systemDb(async (db) => db.query<{ conname: string; definition: string }>(
      `select conname,pg_get_constraintdef(oid) definition from pg_constraint where conrelid='posting_batches'::regclass and contype='u' order by 1`
    ));
    const names = rows.rows.map((row) => row.conname);
    expect(names).toContain('posting_batches_source_unique');
    expect(names).not.toContain('posting_batches_organization_id_legal_entity_id_source_type_key');
    expect(rows.rows.find((row) => row.conname === 'posting_batches_source_unique')?.definition)
      .toBe('UNIQUE (organization_id, legal_entity_id, source_type, source_reference)');
  });

  it('deterministic live firing: a conflicting committed batch redirects idempotency-conflict, never raw 23505', async () => {
    const tag = suffix();
    const fixture = await createFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    await calculatePeriod({ accountId: fixture.accountA, rateRecordId: fixture.rateRecordId }, actors, '2026-01-01', '2026-04-11');
    const periodId = await periodIdFor(fixture.organizationId, fixture.accountA);
    const key = `bindingprobe${tag}aaaaaaaaaaaaaaaa`;
    // Arrange the exact residue a committed cross-account payment leaves in
    // the ledger: a posting batch carrying the payment source reference with
    // no visible escrow transaction in the dedup surface. The action's own
    // journal insert must hit posting_batches_source_unique live.
    await migrationFixtureDb(async (db) => {
      const legalEntity = await db.query<{ id: string }>(
        `select id from legal_entities where organization_id=$1 order by created_at limit 1`,
        [fixture.organizationId]
      );
      await db.query(
        `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic)
         values($1,$2,'escrow_cash_disbursement',$3,'posted',$4,$5,true)`,
        [fixture.organizationId, legalEntity.rows[0]!.id, `interest-payment:${key}`, actors.poster.userId, actors.approver.userId]
      );
    });
    setSession(actors.approver.token);
    let outcome = 'fulfilled';
    try {
      await payEscrowInterestAction(form({
        escrowAccountId: fixture.accountA,
        amountCents: '3000',
        paymentDate: '2026-04-11',
        escrowInterestPeriodId: periodId,
        preparedByUserId: actors.approver2.userId,
        postingUserId: actors.poster.userId,
        idempotencyKey: key
      }));
    } catch (error) {
      outcome = String(error);
    }
    expect(outcome).toContain('redirect:/escrow-reserves?error=interest-payment-idempotency-conflict');
    expect(outcome).not.toContain('23505');
    expect(outcome).not.toContain('duplicate key value');
    // Vacuity guard: the redirect is constraint-driven, not a broken action —
    // the identical payment under a fresh key succeeds.
    setSession(actors.approver.token);
    await expect(payEscrowInterestAction(form({
      escrowAccountId: fixture.accountA,
      amountCents: '3000',
      paymentDate: '2026-04-11',
      escrowInterestPeriodId: periodId,
      preparedByUserId: actors.approver2.userId,
      postingUserId: actors.poster.userId,
      idempotencyKey: `freshkey${tag}aaaaaaaaaaaaaaaaaaaa`
    }))).rejects.toThrow(/redirect:\/escrow-reserves\?interest_payment=[0-9a-f-]{36}/);
  }, 90_000);

  it('live concurrency: cross-account same-key payments race the backstop and no raw 23505 escapes', async () => {
    const tag = suffix();
    const fixture = await createFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    await calculatePeriod({ accountId: fixture.accountA, rateRecordId: fixture.rateRecordId }, actors, '2026-01-01', '2026-04-11');
    await calculatePeriod({ accountId: fixture.accountB, rateRecordId: fixture.rateRecordId }, actors, '2026-01-01', '2026-04-11');
    const periodA = await periodIdFor(fixture.organizationId, fixture.accountA);
    const periodB = await periodIdFor(fixture.organizationId, fixture.accountB);
    const key = `raceprobe${tag}aaaaaaaaaaaaaaaaaa`;
    // Distinct accounts take distinct locks, so both writers pass the
    // application dedup under their own account serialization before either
    // commits — the posting_batches unique constraint is the only remaining
    // backstop, exactly the reachability shape the catch exists for.
    const inputFor = (accountId: string, escrowInterestPeriodId: string) => ({
      escrowAccountId: accountId,
      amountCents: '3000',
      paymentDate: '2026-04-11',
      escrowInterestPeriodId,
      preparedByUserId: actors.approver2.userId,
      postingUserId: actors.poster.userId,
      idempotencyKey: key
    });
    setSession(actors.approver.token);
    const outcomes = await Promise.allSettled([
      payEscrowInterestAction(form(inputFor(fixture.accountA, periodA))),
      payEscrowInterestAction(form(inputFor(fixture.accountB, periodB)))
    ]);
    const messages = outcomes.map((outcome) => outcome.status === 'rejected' ? String(outcome.reason) : 'fulfilled-no-redirect');
    for (const message of messages) {
      expect(message).not.toContain('23505');
      expect(message).not.toContain('duplicate key value');
    }
    expect(messages.filter((message) => /redirect:\/escrow-reserves\?interest_payment=[0-9a-f-]{36}/.test(message))).toHaveLength(1);
    expect(
      messages.filter((message) => message.includes('interest-payment-idempotency-conflict') || message.includes('interest-payment=duplicate'))
    ).toHaveLength(1);
    const committed = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from escrow_transactions where organization_id=$1 and transaction_type='interest_payment' and source_reference=$2`,
      [fixture.organizationId, `interest-payment:${key}`]
    ));
    expect(committed.rows[0]!.count).toBe('1');
  }, 90_000);

  it('deterministic live firing: disbursement-site collision redirects idempotency-conflict, never raw 23505', async () => {
    // Noe c2aef12 requirement: the maintenance-disbursement catch site needs
    // the same deterministic collision evidence the payment site carries —
    // the constraint is shared, but the catch mapping is site-local code and
    // must be proven live for THIS site, not inferred from the other.
    const tag = suffix();
    const fixture = await createFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    const key = `disbprobe${tag}aaaaaaaaaaaaaaaaaa`;
    const supportingDocumentId = await migrationFixtureDb(async (db) => {
      const document = await db.query<{ id: string }>(
        `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,malware_scan_status,malware_scan_completed_at,scan_evidence_reference)
         values($1,$2,'contractor',$2,$3,$4,'text/plain',128,$5,'restricted','clean',now(),$6) returning id`,
        [
          fixture.organizationId,
          fixture.contractorId,
          `test/escrow-binding/${tag}/support-${randomUUID()}.txt`,
          'support.txt',
          createHash('sha256').update(`${tag}-support-${randomUUID()}`).digest('hex'),
          `synthetic-scan-${tag}`
        ]
      );
      return document.rows[0]!.id;
    });
    // Arrange the exact residue a committed disbursement leaves in the ledger:
    // a posting batch carrying the disbursement source reference with no
    // visible escrow transaction in the dedup surface. The action's own
    // journal insert must hit posting_batches_source_unique live.
    await migrationFixtureDb(async (db) => {
      const legalEntity = await db.query<{ id: string }>(
        `select id from legal_entities where organization_id=$1 order by created_at limit 1`,
        [fixture.organizationId]
      );
      await db.query(
        `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic)
         values($1,$2,'escrow_cash_disbursement',$3,'posted',$4,$5,true)`,
        [fixture.organizationId, legalEntity.rows[0]!.id, `maintenance-disbursement:${key}`, actors.poster.userId, actors.approver.userId]
      );
    });
    setSession(actors.approver.token);
    let outcome = 'fulfilled';
    try {
      await processMaintenanceDisbursementAction(form({
        escrowAccountId: fixture.accountA,
        amountCents: '25000',
        disbursementDate: '2026-02-10',
        supportingDocumentId,
        description: 'Synthetic binding probe disbursement; no real funds moved',
        preparedByUserId: actors.approver2.userId,
        postingUserId: actors.poster.userId,
        idempotencyKey: key
      }));
    } catch (error) {
      outcome = String(error);
    }
    expect(outcome).toContain('redirect:/escrow-reserves?error=maintenance-disbursement-idempotency-conflict');
    expect(outcome).not.toContain('23505');
    expect(outcome).not.toContain('duplicate key value');
    // Vacuity guard: the redirect is constraint-driven, not a broken action —
    // the identical disbursement under a fresh key succeeds.
    setSession(actors.approver.token);
    await expect(processMaintenanceDisbursementAction(form({
      escrowAccountId: fixture.accountA,
      amountCents: '25000',
      disbursementDate: '2026-02-10',
      supportingDocumentId,
      description: 'Synthetic binding probe disbursement; no real funds moved',
      preparedByUserId: actors.approver2.userId,
      postingUserId: actors.poster.userId,
      idempotencyKey: `freshdisb${tag}aaaaaaaaaaaaaaaaaa`
    }))).rejects.toThrow(/redirect:\/escrow-reserves\?maintenance_disbursement=[0-9a-f-]{36}/);
  }, 90_000);

  it('wiring: the catch literal matches the constraint the catalog actually carries', () => {
    // Supplementary only — the live probes above are the evidence class the
    // ruling requires; this pin exists so a future regression of the literal
    // is caught even without the database.
    const source = readFileSync('lib/actions/escrow.ts', 'utf8');
    const catchBindings = source.match(/pgError\.constraint === 'posting_batches_source_unique'/g) ?? [];
    expect(catchBindings).toHaveLength(2);
    expect(source).toContain('error=interest-payment-idempotency-conflict');
    expect(source).toContain('error=maintenance-disbursement-idempotency-conflict');
  });
});
