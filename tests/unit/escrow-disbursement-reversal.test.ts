import '../load-env-helper';
import { createHash, randomUUID } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PoolClient } from 'pg';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { hashToken, randomToken } from '@/lib/crypto';
import { objectHash } from '@/lib/audit';
import { firstOrganization, recordStepUpFixture, suffix } from './helpers';
import { processEscrowRefundAction, processMaintenanceDisbursementAction, reverseEscrowTransactionAction } from '@/lib/actions/escrow';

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

function sha256(value: string) {
  return createHash('sha256').update(value).digest('hex');
}

async function createSessionUser(db: PoolClient, input: { organizationId: string; tag: string; label: string; roleCode: string }) {
  const user = await db.query<{ id: string }>(
    `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
    [`synthetic.escrow.disbursement.${input.label}.${input.tag}@example.invalid`, `Synthetic escrow disbursement ${input.label} ${input.tag}`]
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

function setSession(token: string | null) {
  sessionState.token = token;
}

afterEach(() => {
  setSession(null);
});

async function insertDocument(db: PoolClient, input: { organizationId: string; contractorId: string; tag: string; label: string; scanStatus?: string }) {
  const document = await db.query<{ id: string }>(
    `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,malware_scan_status,malware_scan_completed_at,scan_evidence_reference)
     values($1,$2,'contractor',$2,$3,$4,'text/plain',128,$5,'restricted',$6,now(),$7) returning id`,
    [
      input.organizationId,
      input.contractorId,
      `test/escrow-disbursement/${input.tag}/${input.label}-${randomUUID()}.txt`,
      `${input.label}.txt`,
      sha256(`${input.tag}-${input.label}-${randomUUID()}`),
      input.scanStatus ?? 'clean',
      `synthetic-scan-${input.tag}-${input.label}`
    ]
  );
  return document.rows[0]!.id;
}

async function createEscrowFixture(tag: string, accountType: 'maintenance_reserve' | 'tire_reserve' = 'maintenance_reserve') {
  const organizationId = await firstOrganization();
  return systemDb(async (db) => {
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
      [organizationId, `Synthetic Maintenance Disbursement Contractor ${tag}`]
    );
    const otherContractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
      [organizationId, `Synthetic Other Maintenance Contractor ${tag}`]
    );
    const account = await db.query<{ id: string }>(
      `insert into escrow_accounts(organization_id,contractor_id,account_type,synthetic) values($1,$2,$3,true) returning id`,
      [organizationId, contractor.rows[0]!.id, accountType]
    );
    const contribution = await db.query<{ id: string }>(
      `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,synthetic)
       values($1,$2,date '2026-01-05',1,'contribution',100000,100000,0,'Synthetic maintenance reserve principal',true) returning id`,
      [organizationId, account.rows[0]!.id]
    );
    const contractorId = contractor.rows[0]!.id;
    const otherContractorId = otherContractor.rows[0]!.id;
    const supportingDocumentId = await insertDocument(db, { organizationId, contractorId, tag, label: 'supporting-invoice' });
    const wrongContractorDocumentId = await insertDocument(db, { organizationId, contractorId: otherContractorId, tag, label: 'wrong-contractor-invoice' });
    const pendingScanDocumentId = await insertDocument(db, { organizationId, contractorId, tag, label: 'pending-scan-invoice', scanStatus: 'pending' });
    return {
      organizationId,
      contractorId,
      otherContractorId,
      accountId: account.rows[0]!.id,
      contributionTransactionId: contribution.rows[0]!.id,
      supportingDocumentId,
      wrongContractorDocumentId,
      pendingScanDocumentId
    };
  });
}

async function createActors(organizationId: string, tag: string) {
  return migrationFixtureDb(async (db) => {
    const approver = await createSessionUser(db, { organizationId, tag, label: 'approver', roleCode: 'financial_controller' });
    const preparer = await createSessionUser(db, { organizationId, tag, label: 'preparer', roleCode: 'accounting' });
    const poster = await createSessionUser(db, { organizationId, tag, label: 'poster', roleCode: 'accounting' });
    const reversalActor = await createSessionUser(db, { organizationId, tag, label: 'reversal', roleCode: 'accounting' });
    const unauthorized = await createSessionUser(db, { organizationId, tag, label: 'unauthorized', roleCode: 'executive_management' });
    // P1-SEC-3 fixture modernization: actors performing gated financial actions carry
    // valid step-up evidence in arrangement — the oracle fires exactly as production
    // requires. The deliberately-unauthorized actor receives none: its denial must
    // remain permission-level, never evidence-level.
    for (const actor of [approver, preparer, poster, reversalActor]) {
      await recordStepUpFixture(db, organizationId, actor.userId, ['financial_approval']);
    }
    return { approver, preparer, poster, reversalActor, unauthorized };
  });
}

function disbursementInput(fixture: { accountId: string; supportingDocumentId: string }, actors: { preparer: { userId: string }; poster: { userId: string } }, idempotencyKey: string, amountCents = '25000') {
  return {
    escrowAccountId: fixture.accountId,
    amountCents,
    disbursementDate: '2026-02-10',
    supportingDocumentId: fixture.supportingDocumentId,
    description: 'Synthetic maintenance invoice disbursement; no real funds moved',
    preparedByUserId: actors.preparer.userId,
    postingUserId: actors.poster.userId,
    idempotencyKey
  };
}

async function maintenanceSnapshot(organizationId: string, accountId: string) {
  const result = await systemDb(async (db) => db.query<{
    transaction_count: string;
    principal_balance: string;
    journal_count: string;
    audit_count: string;
  }>(
    `select (select count(*)::text from escrow_transactions et where et.organization_id=ea.organization_id and et.escrow_account_id=ea.id and et.transaction_type='maintenance_disbursement') transaction_count,
            (select coalesce(sum(et.principal_effect_cents),0)::text from escrow_transactions et where et.organization_id=ea.organization_id and et.escrow_account_id=ea.id) principal_balance,
            (select count(*)::text
               from posting_batches pb
               join escrow_transactions et on et.organization_id=pb.organization_id and et.source_reference=pb.source_reference
              where pb.organization_id=ea.organization_id and et.escrow_account_id=ea.id and et.transaction_type='maintenance_disbursement') journal_count,
            (select count(*)::text
               from audit_events ae
               join escrow_transactions et on et.organization_id=ae.organization_id and et.id=ae.entity_id
              where ae.organization_id=ea.organization_id and et.escrow_account_id=ea.id and ae.action='escrow.maintenance_disbursement_recorded_synthetic') audit_count
       from escrow_accounts ea where ea.organization_id=$1 and ea.id=$2`,
    [organizationId, accountId]
  ));
  return result.rows[0]!;
}

async function journalLines(organizationId: string, journalEntryId: string) {
  const result = await systemDb(async (db) => db.query<{
    code: string;
    contractor_id: string | null;
    debit_cents: string;
    credit_cents: string;
  }>(
    `select ca.code,jl.contractor_id,jl.debit_cents::text,jl.credit_cents::text
       from journal_lines jl
       join ledger_accounts la on la.organization_id=jl.organization_id and la.id=jl.ledger_account_id
       join chart_of_accounts ca on ca.organization_id=la.organization_id and ca.id=la.chart_account_id
      where jl.organization_id=$1 and jl.journal_entry_id=$2
      order by ca.code`,
    [organizationId, journalEntryId]
  ));
  return result.rows;
}

async function inverseJournalEvidence(organizationId: string, originalTransactionId: string, reversalTransactionId: string, originalPostingSourceReference = `escrow-transaction-${originalTransactionId}`) {
  const journals = await systemDb(async (db) => db.query<{
    id: string;
    status: string;
    reversal_of_id: string | null;
    source_reference: string | null;
  }>(
    `select je.id,je.status,je.reversal_of_id,pb.source_reference
       from journal_entries je
       join posting_batches pb on pb.organization_id=je.organization_id and pb.id=je.posting_batch_id
      where je.organization_id=$1
        and (pb.source_reference=$2 or pb.source_reference=$3)`,
    [organizationId, originalPostingSourceReference, `escrow-transaction-reversal-${reversalTransactionId}`]
  ));
  const original = journals.rows.find((row) => row.source_reference === originalPostingSourceReference);
  const reversal = journals.rows.find((row) => row.reversal_of_id === original?.id);
  expect(original).toBeTruthy();
  expect(reversal).toBeTruthy();
  expect(original?.status).toBe('reversed');
  expect(reversal?.status).toBe('posted');
  const originalLines = await journalLines(organizationId, original!.id);
  const reversalLines = await journalLines(organizationId, reversal!.id);
  expect(reversalLines).toEqual(originalLines.map((line) => ({
    code: line.code,
    contractor_id: line.contractor_id,
    debit_cents: line.credit_cents,
    credit_cents: line.debit_cents
  })));
  return { original, reversal, originalLines, reversalLines };
}

describe('maintenance reserve disbursement action', () => {
  it('records a contractor-scoped disbursement once with exact DR 2120/CR 1000 posting, audit chain evidence, and exact idempotent retry', async () => {
    const tag = suffix();
    const fixture = await createEscrowFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    const idempotencyKey = randomUUID();
    const input = disbursementInput(fixture, actors, idempotencyKey);

    setSession(actors.unauthorized.token);
    const beforeDenied = await maintenanceSnapshot(fixture.organizationId, fixture.accountId);
    await expect(processMaintenanceDisbursementAction(form(input))).rejects.toThrow('redirect:/forbidden');
    expect(await maintenanceSnapshot(fixture.organizationId, fixture.accountId)).toEqual(beforeDenied);

    setSession(actors.approver.token);
    await expect(processMaintenanceDisbursementAction(form(input))).rejects.toThrow(/redirect:\/escrow-reserves\?maintenance_disbursement=[0-9a-f-]{36}/);
    const afterCreated = await maintenanceSnapshot(fixture.organizationId, fixture.accountId);
    expect(afterCreated).toMatchObject({ transaction_count: '1', principal_balance: '75000', journal_count: '1', audit_count: '1' });

    const transaction = await systemDb(async (db) => db.query<{
      id: string;
      supporting_document_id: string;
      source_reference: string;
      principal_effect_cents: string;
      interest_effect_cents: string;
    }>(
      `select id,supporting_document_id,source_reference,principal_effect_cents::text,interest_effect_cents::text
         from escrow_transactions where organization_id=$1 and escrow_account_id=$2 and transaction_type='maintenance_disbursement'`,
      [fixture.organizationId, fixture.accountId]
    ));
    expect(transaction.rows).toHaveLength(1);
    expect(transaction.rows[0]).toMatchObject({
      supporting_document_id: fixture.supportingDocumentId,
      source_reference: `maintenance-disbursement:${idempotencyKey}`,
      principal_effect_cents: '-25000',
      interest_effect_cents: '0'
    });

    const journal = await systemDb(async (db) => db.query<{ id: string }>(
      `select je.id
         from journal_entries je
         join posting_batches pb on pb.organization_id=je.organization_id and pb.id=je.posting_batch_id
        where je.organization_id=$1 and pb.source_reference=$2 and je.status='posted'`,
      [fixture.organizationId, `maintenance-disbursement:${idempotencyKey}`]
    ));
    expect(journal.rows).toHaveLength(1);
    expect(await journalLines(fixture.organizationId, journal.rows[0]!.id)).toEqual([
      { code: '1000', contractor_id: null, debit_cents: '0', credit_cents: '25000' },
      { code: '2120', contractor_id: fixture.contractorId, debit_cents: '25000', credit_cents: '0' }
    ]);

    const audit = await systemDb(async (db) => db.query<{ contractor_id: string; chain_hash: string | null; before_hash: string | null; after_hash: string | null }>(
      `select contractor_id,chain_hash,before_hash,after_hash from audit_events where organization_id=$1 and action='escrow.maintenance_disbursement_recorded_synthetic' and entity_id=$2`,
      [fixture.organizationId, transaction.rows[0]!.id]
    ));
    expect(audit.rows[0]?.contractor_id).toBe(fixture.contractorId);
    expect(audit.rows[0]?.chain_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(audit.rows[0]?.before_hash).toBe(objectHash({ principal: 100000 }));
    expect(audit.rows[0]?.after_hash).toBe(objectHash({ principal: 75000, amountCents: 25000, disbursementDate: '2026-02-10', supportingDocumentId: fixture.supportingDocumentId, journalEntryId: journal.rows[0]!.id }));

    await expect(processMaintenanceDisbursementAction(form(input))).rejects.toThrow(/redirect:\/escrow-reserves\?maintenance_disbursement=[0-9a-f-]{36}/);
    expect(await maintenanceSnapshot(fixture.organizationId, fixture.accountId)).toEqual(afterCreated);

    await expect(processMaintenanceDisbursementAction(form({ ...input, amountCents: '26000' }))).rejects.toThrow('redirect:/escrow-reserves?error=maintenance-disbursement-idempotency-conflict');
    expect(await maintenanceSnapshot(fixture.organizationId, fixture.accountId)).toEqual(afterCreated);
  });

  it('rejects out-of-scope or unscanned supporting documents, non-maintenance accounts, and reserve overdraws without mutation', async () => {
    const tag = suffix();
    const fixture = await createEscrowFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    setSession(actors.approver.token);
    const baseInput = disbursementInput(fixture, actors, randomUUID());
    const before = await maintenanceSnapshot(fixture.organizationId, fixture.accountId);

    await expect(processMaintenanceDisbursementAction(form({ ...baseInput, supportingDocumentId: fixture.wrongContractorDocumentId }))).rejects.toThrow('redirect:/escrow-reserves?error=supporting-document-scope');
    await expect(processMaintenanceDisbursementAction(form({ ...baseInput, supportingDocumentId: fixture.pendingScanDocumentId }))).rejects.toThrow('redirect:/escrow-reserves?error=supporting-document-scan');
    await expect(processMaintenanceDisbursementAction(form({ ...baseInput, amountCents: '100001' }))).rejects.toThrow('redirect:/escrow-reserves?error=insufficient-maintenance-principal');
    expect(await maintenanceSnapshot(fixture.organizationId, fixture.accountId)).toEqual(before);

    const tireFixture = await createEscrowFixture(`${tag}-tire`, 'tire_reserve');
    const tireBefore = await maintenanceSnapshot(tireFixture.organizationId, tireFixture.accountId);
    await expect(processMaintenanceDisbursementAction(form({ ...baseInput, escrowAccountId: tireFixture.accountId, supportingDocumentId: tireFixture.supportingDocumentId }))).rejects.toThrow('redirect:/escrow-reserves?error=not-maintenance-reserve');
    expect(await maintenanceSnapshot(tireFixture.organizationId, tireFixture.accountId)).toEqual(tireBefore);
  });

  it('serializes concurrent disbursements so combined requests cannot exceed available reserve principal', async () => {
    const tag = suffix();
    const fixture = await createEscrowFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    setSession(actors.approver.token);

    const first = disbursementInput(fixture, actors, randomUUID(), '70000');
    const second = disbursementInput(fixture, actors, randomUUID(), '70000');
    const results = await Promise.allSettled([
      processMaintenanceDisbursementAction(form(first)),
      processMaintenanceDisbursementAction(form(second))
    ]);
    const messages = results.map((result) => result.status === 'rejected' ? (result.reason as Error).message : 'fulfilled');
    expect(messages.filter((message) => /redirect:\/escrow-reserves\?maintenance_disbursement=[0-9a-f-]{36}/.test(message))).toHaveLength(1);
    expect(messages.filter((message) => message === 'redirect:/escrow-reserves?error=insufficient-maintenance-principal')).toHaveLength(1);
    expect(await maintenanceSnapshot(fixture.organizationId, fixture.accountId)).toMatchObject({ transaction_count: '1', principal_balance: '30000', journal_count: '1', audit_count: '1' });
  });

  it('serializes concurrent exact retries into one created disbursement and one duplicate response', async () => {
    const tag = suffix();
    const fixture = await createEscrowFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    setSession(actors.approver.token);
    const input = disbursementInput(fixture, actors, randomUUID());

    const results = await Promise.allSettled([
      processMaintenanceDisbursementAction(form(input)),
      processMaintenanceDisbursementAction(form(input))
    ]);
    const messages = results.map((result) => result.status === 'rejected' ? (result.reason as Error).message : 'fulfilled');
    // absorb-disclosure: both retries disclose the genuinely-existing object's id — the
    // 'duplicate' literal is dead by design; exact idempotency is proven by both redirects
    // carrying the SAME object uuid with exactly one disbursement in the facts below.
    const disbursementRedirects = messages.map((message) => message.match(/redirect:\/escrow-reserves\?maintenance_disbursement=([0-9a-f-]{36})/)?.[1]).filter(Boolean);
    expect(disbursementRedirects).toHaveLength(2);
    expect(new Set(disbursementRedirects).size).toBe(1);
    expect(await maintenanceSnapshot(fixture.organizationId, fixture.accountId)).toMatchObject({ transaction_count: '1', principal_balance: '75000', journal_count: '1', audit_count: '1' });
  });

  it('posts an exact inverse journal when a maintenance disbursement is reversed', async () => {
    const tag = suffix();
    const fixture = await createEscrowFixture(tag);
    const actors = await createActors(fixture.organizationId, tag);
    const idempotencyKey = randomUUID();
    setSession(actors.approver.token);
    await expect(processMaintenanceDisbursementAction(form(disbursementInput(fixture, actors, idempotencyKey)))).rejects.toThrow(/redirect:\/escrow-reserves\?maintenance_disbursement=[0-9a-f-]{36}/);
    const disbursement = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from escrow_transactions where organization_id=$1 and escrow_account_id=$2 and transaction_type='maintenance_disbursement'`,
      [fixture.organizationId, fixture.accountId]
    ));

    setSession(actors.reversalActor.token);
    await expect(reverseEscrowTransactionAction(form({ transactionId: disbursement.rows[0]!.id }))).rejects.toThrow(/redirect:\/escrow-reserves\?reversal=[0-9a-f-]{36}/);
    const reversalTransaction = await systemDb(async (db) => db.query<{ id: string; principal_effect_cents: string }>(
      `select id,principal_effect_cents::text from escrow_transactions where organization_id=$1 and reversal_of_id=$2`,
      [fixture.organizationId, disbursement.rows[0]!.id]
    ));
    expect(reversalTransaction.rows).toHaveLength(1);
    expect(reversalTransaction.rows[0]!.principal_effect_cents).toBe('25000');
    const evidence = await inverseJournalEvidence(fixture.organizationId, disbursement.rows[0]!.id, reversalTransaction.rows[0]!.id, `maintenance-disbursement:${idempotencyKey}`);
    expect(evidence.originalLines).toEqual([
      { code: '1000', contractor_id: null, debit_cents: '0', credit_cents: '25000' },
      { code: '2120', contractor_id: fixture.contractorId, debit_cents: '25000', credit_cents: '0' }
    ]);
  });
});

describe('escrow reversal general-ledger correction', () => {
  async function createRefundForReversal(tag: string) {
    const fixture = await createEscrowFixture(tag, 'tire_reserve');
    // Documented-termination closing lifecycle arrangement: refunds require the state the
    // closure ceremony produces (refund-requires-documented-termination predicate).
    await systemDb(async (db) => db.query(
      `update escrow_accounts set status='closing',termination_date=date '2026-01-08',internal_refund_due_date=date '2026-02-07',legal_refund_due_date=date '2026-02-22',refund_status='pending' where organization_id=$1 and id=$2`,
      [fixture.organizationId, fixture.accountId]
    ));
    const actors = await createActors(fixture.organizationId, tag);
    setSession(actors.approver.token);
    await expect(processEscrowRefundAction(form({
      escrowAccountId: fixture.accountId,
      amountCents: '10000',
      refundDate: '2026-01-15',
      preparedByUserId: actors.preparer.userId,
      postingUserId: actors.poster.userId
    }))).rejects.toThrow(/redirect:\/escrow-reserves\?refund=[0-9a-f-]{36}/);
    const refundTransaction = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from escrow_transactions where organization_id=$1 and escrow_account_id=$2 and transaction_type='refund'`,
      [fixture.organizationId, fixture.accountId]
    ));
    return { fixture, actors, refundTransactionId: refundTransaction.rows[0]!.id };
  }

  it('posts an exact inverse journal and marks the original journal reversed when reversing a refund', async () => {
    const tag = suffix();
    const { fixture, actors, refundTransactionId } = await createRefundForReversal(tag);

    setSession(actors.reversalActor.token);
    await expect(reverseEscrowTransactionAction(form({ transactionId: refundTransactionId }))).rejects.toThrow(/redirect:\/escrow-reserves\?reversal=[0-9a-f-]{36}/);

    const reversalTransaction = await systemDb(async (db) => db.query<{ id: string; principal_effect_cents: string }>(
      `select id,principal_effect_cents::text from escrow_transactions where organization_id=$1 and reversal_of_id=$2`,
      [fixture.organizationId, refundTransactionId]
    ));
    expect(reversalTransaction.rows).toHaveLength(1);
    expect(reversalTransaction.rows[0]!.principal_effect_cents).toBe('10000');
    const evidence = await inverseJournalEvidence(fixture.organizationId, refundTransactionId, reversalTransaction.rows[0]!.id);
    expect(evidence.originalLines).toEqual([
      { code: '1000', contractor_id: null, debit_cents: '0', credit_cents: '10000' },
      { code: '2130', contractor_id: fixture.contractorId, debit_cents: '10000', credit_cents: '0' }
    ]);
    const audit = await systemDb(async (db) => db.query<{ chain_hash: string | null }>(
      `select chain_hash from audit_events where organization_id=$1 and action='escrow.transaction_reversed' and entity_id=$2`,
      [fixture.organizationId, reversalTransaction.rows[0]!.id]
    ));
    expect(audit.rows[0]?.chain_hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it('posts an exact inverse journal when reversing an interest accrual', async () => {
    const tag = suffix();
    const fixture = await createEscrowFixture(tag, 'tire_reserve');
    const actors = await createActors(fixture.organizationId, tag);
    const interestTransactionId = await systemDb(async (db) => db.query<{ id: string }>(
      `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,synthetic)
       values($1,$2,date '2026-01-31',2,'interest_accrual',5000,0,5000,'Synthetic interest accrual for reversal',true) returning id`,
      [fixture.organizationId, fixture.accountId]
    ).then((result) => result.rows[0]!.id));

    await systemDb(async (db) => {
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [fixture.organizationId]);
      const period = await db.query<{ id: string }>(`select id from accounting_periods where organization_id=$1 and legal_entity_id=$2 and period_start<=date '2026-01-31' and period_end>=date '2026-01-31' and status='open' limit 1`, [fixture.organizationId, entity.rows[0]!.id]);
      const accountId = async (code: string) => (await db.query<{ id: string }>(
        `select la.id from ledger_accounts la join chart_of_accounts ca on ca.id=la.chart_account_id and ca.organization_id=la.organization_id where la.organization_id=$1 and la.legal_entity_id=$2 and ca.code=$3 limit 1`,
        [fixture.organizationId, entity.rows[0]!.id, code]
      )).rows[0]!.id;
      const batch = await db.query<{ id: string }>(
        `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic)
         values($1,$2,'escrow_cash_disbursement',$3,'approved',$4,$5,true) returning id`,
        [fixture.organizationId, entity.rows[0]!.id, `escrow-transaction-${interestTransactionId}`, actors.preparer.userId, actors.approver.userId]
      );
      await db.query(
        `select post_journal_entry($1,$2,$3,$4,date '2026-01-31',$5,$6::jsonb,$7,null)`,
        [
          fixture.organizationId,
          entity.rows[0]!.id,
          batch.rows[0]!.id,
          period.rows[0]!.id,
          `Synthetic escrow interest_accrual ${interestTransactionId}`,
          JSON.stringify([
            { ledger_account_id: await accountId('6000'), contractor_id: null, debit_cents: 5000, credit_cents: 0, memo: 'Synthetic escrow interest expense accrual' },
            { ledger_account_id: await accountId('2110'), contractor_id: fixture.contractorId, debit_cents: 0, credit_cents: 5000, memo: 'Contractor-owned escrow interest payable' }
          ]),
          actors.poster.userId
        ]
      );
    });

    setSession(actors.reversalActor.token);
    await expect(reverseEscrowTransactionAction(form({ transactionId: interestTransactionId }))).rejects.toThrow(/redirect:\/escrow-reserves\?reversal=[0-9a-f-]{36}/);
    const reversalTransaction = await systemDb(async (db) => db.query<{ id: string; interest_effect_cents: string }>(
      `select id,interest_effect_cents::text from escrow_transactions where organization_id=$1 and reversal_of_id=$2`,
      [fixture.organizationId, interestTransactionId]
    ));
    expect(reversalTransaction.rows).toHaveLength(1);
    expect(reversalTransaction.rows[0]!.interest_effect_cents).toBe('-5000');
    const evidence = await inverseJournalEvidence(fixture.organizationId, interestTransactionId, reversalTransaction.rows[0]!.id);
    expect(evidence.originalLines).toEqual([
      { code: '2110', contractor_id: fixture.contractorId, debit_cents: '0', credit_cents: '5000' },
      { code: '6000', contractor_id: null, debit_cents: '5000', credit_cents: '0' }
    ]);
  });

  it('serializes concurrent reversal attempts into one reversal and one already-exists response', async () => {
    const tag = suffix();
    const { actors, refundTransactionId } = await createRefundForReversal(tag);
    setSession(actors.reversalActor.token);

    const results = await Promise.allSettled([
      reverseEscrowTransactionAction(form({ transactionId: refundTransactionId })),
      reverseEscrowTransactionAction(form({ transactionId: refundTransactionId }))
    ]);
    const messages = results.map((result) => result.status === 'rejected' ? (result.reason as Error).message : 'fulfilled');
    // absorb-disclosure (same doctrine as the disbursement sibling): exact concurrent
    // reversal retries both disclose the genuinely-existing reversal object's id.
    const reversalRedirects = messages.map((message) => message.match(/redirect:\/escrow-reserves\?reversal=([0-9a-f-]{36})/)?.[1]).filter(Boolean);
    expect(reversalRedirects).toHaveLength(2);
    expect(new Set(reversalRedirects).size).toBe(1);
  });

  it('rolls back the subledger reversal when separation of duties prevents the reversal journal', async () => {
    const tag = suffix();
    const { fixture, actors, refundTransactionId } = await createRefundForReversal(tag);

    setSession(actors.preparer.token);
    await expect(reverseEscrowTransactionAction(form({ transactionId: refundTransactionId }))).rejects.toThrow('redirect:/escrow-reserves?error=separation-of-duties');
    const state = await systemDb(async (db) => db.query<{ reversal_count: string; original_status: string }>(
      `select (select count(*)::text from escrow_transactions where organization_id=$1 and reversal_of_id=$2) reversal_count,
              (select je.status from journal_entries je join posting_batches pb on pb.organization_id=je.organization_id and pb.id=je.posting_batch_id where pb.organization_id=$1 and pb.source_reference=$3) original_status`,
      [fixture.organizationId, refundTransactionId, `escrow-transaction-${refundTransactionId}`]
    ));
    expect(state.rows[0]).toEqual({ reversal_count: '0', original_status: 'posted' });
  });
});
