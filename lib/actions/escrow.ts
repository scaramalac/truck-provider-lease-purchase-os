'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requirePermission } from '@/lib/auth/guard';
import { getSessionTokenHash } from '@/lib/auth/session';
import { withDbContext } from '@/lib/db';
import { auditLog, objectHash } from '@/lib/audit';
import { addDaysIso } from '@/lib/settlements';
import { PrivilegedStepUpRequiredError, requirePrivilegedStepUp } from '@/lib/step-up';
import { commitDocumentObjectRetention, deleteUncommittedDocumentObject, storeDocumentBytes } from '@/lib/storage';
import { calculateDailyPrincipalBalances, calculateExactSimpleInterestCents } from '@/lib/escrow';
import { isFiniteNumericString, isIsoDateString, isUuidString } from '@/lib/validation-guards';
import { optionalString, requiredPositiveIntegerCents, requiredString } from '@/lib/form-data-validation';
import type { PoolClient } from 'pg';
import { redirectOnEnforcementError } from '@/lib/actions/enforcement-errors';

function escrowDateField(formData: FormData, key: string) {
  const value = requiredString(formData, key);
  if (!isIsoDateString(value)) redirect(`/escrow-reserves?error=invalid-${key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}`);
  return value;
}

async function requiredSessionTokenHash() {
  const sessionTokenHash = await getSessionTokenHash();
  if (!sessionTokenHash) redirect('/escrow-reserves?error=authenticated-session-required');
  return sessionTokenHash;
}

async function ledgerAccountId(db: PoolClient, organizationId: string, legalEntityId: string, code: string) {
  const result = await db.query<{ id: string }>(
    `select la.id from ledger_accounts la join chart_of_accounts ca on ca.id=la.chart_account_id and ca.organization_id=la.organization_id where la.organization_id=$1 and la.legal_entity_id=$2 and ca.code=$3 limit 1`,
    [organizationId, legalEntityId, code]
  );
  const row = result.rows[0];
  if (!row) throw new Error(`missing ledger account ${code}`);
  return row.id;
}

async function postEscrowJournal(
  db: PoolClient,
  context: { organizationId: string; session: { userId: string } },
  input: { accountId: string; transactionId: string; transactionDate: string; transactionType: 'interest_accrual' | 'interest_payment' | 'refund' | 'maintenance_disbursement'; amountCents: number; preparedByUserId: string; postingUserId: string; sessionTokenHash: string; postingSourceReference?: string }
) {
  if (input.postingUserId === context.session.userId || input.preparedByUserId === context.session.userId || input.postingUserId === input.preparedByUserId) redirect('/escrow-reserves?error=separation-of-duties');
  const preparer = await db.query<{ user_id: string }>(
    `select user_id from auth_identity_authority_projection($1,$2,$3::uuid[],$4,null,null) limit 1`,
    [input.sessionTokenHash, context.organizationId, [input.preparedByUserId], 'ledger.prepare']
  );
  if (!preparer.rows[0]) redirect('/escrow-reserves?error=invalid-preparer-user');
  const poster = await db.query<{ user_id: string }>(
    `select user_id from auth_identity_authority_projection($1,$2,$3::uuid[],$4,null,null) limit 1`,
    [input.sessionTokenHash, context.organizationId, [input.postingUserId], 'ledger.post']
  );
  if (!poster.rows[0]) redirect('/escrow-reserves?error=invalid-posting-user');
  const account = await db.query<{ contractor_id: string; account_type: string }>(`select contractor_id,account_type from escrow_accounts where id=$1 and organization_id=$2`, [input.accountId, context.organizationId]);
  const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [context.organizationId]);
  const legalEntityId = entity.rows[0]?.id;
  const contractorId = account.rows[0]?.contractor_id;
  const accountType = account.rows[0]?.account_type;
  if (!legalEntityId || !contractorId || !accountType) throw new Error('missing Truck Provider legal entity or escrow account');
  const period = await db.query<{ id: string }>(`select id from accounting_periods where organization_id=$1 and legal_entity_id=$2 and period_start<=$3 and period_end>=$3 and status='open' limit 1`, [context.organizationId, legalEntityId, input.transactionDate]);
  const accountingPeriodId = period.rows[0]?.id;
  if (!accountingPeriodId) redirect('/escrow-reserves?error=closed-or-missing-period');
  const usesInterestLiability = input.transactionType === 'interest_accrual' || input.transactionType === 'interest_payment';
  const liabilityAccount = await ledgerAccountId(db, context.organizationId, legalEntityId, usesInterestLiability ? '2110' : accountType === 'maintenance_reserve' ? '2120' : accountType === 'tire_reserve' ? '2130' : '2100');
  const cashOrExpenseAccount = await ledgerAccountId(db, context.organizationId, legalEntityId, input.transactionType === 'interest_accrual' ? '6000' : '1000');
  const batch = await db.query<{ id: string }>(
    `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic)
     values($1,$2,'escrow_cash_disbursement',$3,'approved',$5,$4,true) returning id`,
    [context.organizationId, legalEntityId, input.postingSourceReference ?? `escrow-transaction-${input.transactionId}`, context.session.userId, input.preparedByUserId]
  );
  const batchId = batch.rows[0]?.id;
  if (!batchId) throw new Error('posting batch insert failed');
  const lines = input.transactionType === 'interest_accrual' ? [
    { ledger_account_id: cashOrExpenseAccount, contractor_id: null, debit_cents: input.amountCents, credit_cents: 0, memo: 'Synthetic escrow interest expense accrual' },
    { ledger_account_id: liabilityAccount, contractor_id: contractorId, debit_cents: 0, credit_cents: input.amountCents, memo: 'Contractor-owned escrow interest payable' }
  ] : [
    { ledger_account_id: liabilityAccount, contractor_id: contractorId, debit_cents: input.amountCents, credit_cents: 0, memo: `Synthetic escrow ${input.transactionType} liability reduction` },
    { ledger_account_id: cashOrExpenseAccount, contractor_id: null, debit_cents: 0, credit_cents: input.amountCents, memo: `Synthetic escrow ${input.transactionType} cash credit; no real funds moved` }
  ];
  const posted = await db.query<{ post_journal_entry: string }>(
    `select post_journal_entry($1,$2,$3,$4,$5,$6,$7::jsonb,$8,null) as post_journal_entry`,
    [context.organizationId, legalEntityId, batchId, accountingPeriodId, input.transactionDate, `Synthetic escrow ${input.transactionType} ${input.transactionId}`, JSON.stringify(lines), input.postingUserId]
  );
  return posted.rows[0]!.post_journal_entry;
}

async function postEscrowReversalJournal(
  db: PoolClient,
  context: { organizationId: string; session: { userId: string } },
  input: { originalTransactionId: string; originalSourceReference: string | null; reversalTransactionId: string; reversalDate: string }
) {
  const originalJournal = await db.query<{ id: string; legal_entity_id: string; posting_batch_id: string; status: string }>(
    `select je.id,je.legal_entity_id,je.posting_batch_id,je.status
       from journal_entries je
       join posting_batches pb on pb.organization_id=je.organization_id and pb.id=je.posting_batch_id
      where je.organization_id=$1 and pb.source_type='escrow_cash_disbursement' and pb.source_reference=coalesce($3,$2)
      order by je.created_at desc limit 1`,
    [context.organizationId, `escrow-transaction-${input.originalTransactionId}`, input.originalSourceReference]
  );
  const journal = originalJournal.rows[0];
  if (!journal || journal.status !== 'posted') redirect('/escrow-reserves?error=escrow-journal-not-found');
  const originalBatch = await db.query<{ prepared_by: string | null; approved_by: string | null }>(`select prepared_by,approved_by from posting_batches where organization_id=$1 and id=$2`, [context.organizationId, journal.posting_batch_id]);
  const actors = originalBatch.rows[0];
  if (!actors?.prepared_by || !actors.approved_by) redirect('/escrow-reserves?error=escrow-journal-not-found');
  if (actors.prepared_by === context.session.userId || actors.approved_by === context.session.userId) redirect('/escrow-reserves?error=separation-of-duties');
  const period = await db.query<{ id: string }>(`select id from accounting_periods where organization_id=$1 and legal_entity_id=$2 and period_start<=$3 and period_end>=$3 and status='open' limit 1`, [context.organizationId, journal.legal_entity_id, input.reversalDate]);
  const accountingPeriodId = period.rows[0]?.id;
  if (!accountingPeriodId) redirect('/escrow-reserves?error=closed-or-missing-period');
  const reversalBatch = await db.query<{ id: string }>(
    `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic)
     values($1,$2,'escrow_cash_disbursement_reversal',$3,'approved',$4,$5,true) returning id`,
    [context.organizationId, journal.legal_entity_id, `escrow-transaction-reversal-${input.reversalTransactionId}`, actors.prepared_by, actors.approved_by]
  );
  const reversalBatchId = reversalBatch.rows[0]?.id;
  if (!reversalBatchId) throw new Error('reversal posting batch insert failed');
  const sourceLines = await db.query<{ ledger_account_id: string; contractor_id: string | null; debit_cents: string; credit_cents: string; memo: string | null }>(
    `select ledger_account_id,contractor_id,debit_cents::text,credit_cents::text,memo from journal_lines where organization_id=$1 and journal_entry_id=$2 order by created_at,id`,
    [context.organizationId, journal.id]
  );
  if (sourceLines.rows.length === 0) throw new Error('original escrow journal lines missing');
  const reversalLines = sourceLines.rows.map((line) => ({
    ledger_account_id: line.ledger_account_id,
    contractor_id: line.contractor_id,
    debit_cents: Number(line.credit_cents),
    credit_cents: Number(line.debit_cents),
    memo: `Reversal: ${line.memo ?? 'escrow journal line'}`
  }));
  const posted = await db.query<{ post_journal_entry: string }>(
    `select post_journal_entry($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9) as post_journal_entry`,
    [context.organizationId, journal.legal_entity_id, reversalBatchId, accountingPeriodId, input.reversalDate, `Reversal of synthetic escrow transaction ${input.originalTransactionId}`, JSON.stringify(reversalLines), context.session.userId, journal.id]
  );
  await db.query(`update journal_entries set status='reversed' where organization_id=$1 and id=$2`, [context.organizationId, journal.id]);
  return posted.rows[0]!.post_journal_entry;
}


export async function recordTreasuryRateAction(formData: FormData) {
  const context = await requirePermission('escrow.verify_interest');
  const auctionDate = requiredString(formData, 'auctionDate');
  const securityTerm = requiredString(formData, 'securityTerm');
  const yieldPercent = requiredString(formData, 'yieldPercent');
  const sourceRecordIdentifier = requiredString(formData, 'sourceRecordIdentifier');
  const sourceUrl = requiredString(formData, 'sourceUrl');
  const retrievalDate = requiredString(formData, 'retrievalDate');
  if (!/^https:\/\/([^/]+\.)?treasury\.gov\//.test(sourceUrl) && !/^https:\/\/home\.treasury\.gov\//.test(sourceUrl)) redirect('/escrow-reserves?error=unofficial-rate-source');
  if (!isIsoDateString(auctionDate) || !isIsoDateString(retrievalDate)) redirect('/escrow-reserves?error=invalid-rate-dates');
  if (!isFiniteNumericString(yieldPercent) || Number(yieldPercent) < 0 || Number(yieldPercent) >= 10000) redirect('/escrow-reserves?error=invalid-yield-percent');
  let rateId = '';
  try {
    rateId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      const result = await db.query<{ id: string }>(
        `insert into treasury_rate_records(organization_id,auction_date,security_term,yield_percent,source_record_identifier,source_url,retrieval_date,synthetic)
         values($1,$2,$3,$4,$5,$6,$7,true) returning id`,
        [context.organizationId, auctionDate, securityTerm, yieldPercent, sourceRecordIdentifier, sourceUrl, retrievalDate]
      );
      await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'escrow.treasury_rate_recorded', entityType: 'treasury_rate_record', entityId: result.rows[0]!.id, afterHash: objectHash({ sourceRecordIdentifier, yieldPercent }) }, db);
      return result.rows[0]!.id;
    });
  } catch (error) {
    if (String(error instanceof Error ? error.message : error).includes('duplicate key')) redirect('/escrow-reserves?error=duplicate-rate-record');
    await redirectOnEnforcementError(error, '/escrow-reserves', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  }
  redirect(`/escrow-reserves?rate=${encodeURIComponent(rateId)}`);
}

export async function calculateEscrowInterestAction(formData: FormData) {
  const context = await requirePermission('escrow.post_draft');
  const accountId = requiredString(formData, 'escrowAccountId');
  const rateRecordId = requiredString(formData, 'treasuryRateRecordId');
  if (!isUuidString(accountId)) redirect('/escrow-reserves?error=account-not-found');
  if (!isUuidString(rateRecordId)) redirect('/escrow-reserves?error=rate-not-found');
  const periodStart = escrowDateField(formData, 'periodStart');
  const periodEnd = escrowDateField(formData, 'periodEnd');
  if (periodEnd < periodStart) redirect('/escrow-reserves?error=invalid-interest-period');
  const preparedByUserId = requiredString(formData, 'preparedByUserId');
  const postingUserId = requiredString(formData, 'postingUserId');
  if (!isUuidString(preparedByUserId) || !isUuidString(postingUserId)) redirect('/escrow-reserves?error=invalid-ledger-user');
  const sessionTokenHash = await requiredSessionTokenHash();
  let periodId = '';
  try {
    periodId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {

      // ROB I-2 remediation: the account row lock serializes every writer on
      // this account — concurrent calculations for disjoint periods can no
      // longer race max(sequence_number)+1 into a raw 23505, and the lock
      // ordering matches the disbursement/refund/payment siblings exactly.
      const accountLock = await db.query<{ id: string }>(`select id from escrow_accounts where id=$1 and organization_id=$2 for update`, [accountId, context.organizationId]);
      if (!accountLock.rows[0]) redirect('/escrow-reserves?error=account-not-found');
      const rate = await db.query<{ yield_percent: string }>(`select yield_percent::text from treasury_rate_records where id=$1 and organization_id=$2`, [rateRecordId, context.organizationId]);
      if (!rate.rows[0]) redirect('/escrow-reserves?error=rate-not-found');
      const transactions = await db.query<{ transaction_date: string; principal_effect_cents: string }>(
        `select transaction_date::text,principal_effect_cents::text from escrow_transactions where organization_id=$1 and escrow_account_id=$2 and transaction_date<$3 order by transaction_date,sequence_number`,
        [context.organizationId, accountId, periodEnd]
      );
      const daily = calculateDailyPrincipalBalances(transactions.rows, periodStart, periodEnd);
      const interest = calculateExactSimpleInterestCents(daily, rate.rows[0].yield_percent);
      const period = await db.query<{ id: string }>(
        `insert into escrow_interest_periods(organization_id,escrow_account_id,period_start,period_end,treasury_rate_record_id,treasury_rate_percent,applicable_rate_percent,day_count_convention,interest_convention,methodology_status,interest_cents,principal_day_cents,calculation_evidence)
         values($1,$2,$3,$4,$5,$6,$6,'actual/actual leap-year','simple','provisional',$7,$8,$9::jsonb) returning id`,
        [context.organizationId, accountId, periodStart, periodEnd, rateRecordId, rate.rows[0].yield_percent, Number(interest.interestCents), Number(interest.principalDayCents), JSON.stringify({ roundingRule: interest.roundingRule, legalStatus: 'provisional synthetic calculation; production methodology requires counsel approval', dailyRows: daily.length })]
      );
      for (const row of daily) {
        await db.query(
          `insert into escrow_daily_balances(organization_id,escrow_account_id,balance_date,closing_principal_cents,source_transaction_count)
           values($1,$2,$3,$4,$5) on conflict do nothing`,
          [context.organizationId, accountId, row.balanceDate, row.closingPrincipalCents.toString(), row.sourceTransactionCount]
        );
      }
      if (interest.interestCents > 0n) {
        const seq = await db.query<{ next: string }>(`select coalesce(max(sequence_number),0)+1 next from escrow_transactions where escrow_account_id=$1 and organization_id=$2`, [accountId, context.organizationId]);
        const transaction = await db.query<{ id: string }>(
          `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,authorized_by,approved_by,synthetic)
           values($1,$2,$3,$4,'interest_accrual',$5,0,$5,'Provisional Treasury-based synthetic interest accrual',$6,null,true) returning id`,
          [context.organizationId, accountId, periodEnd, seq.rows[0]!.next, interest.interestCents.toString(), context.session.userId]
        );
        await db.query(
          `insert into escrow_interest_postings(organization_id,escrow_interest_period_id,escrow_transaction_id,posting_type,amount_cents)
           values($1,$2,$3,'accrual',$4)`,
          [context.organizationId, period.rows[0]!.id, transaction.rows[0]!.id, interest.interestCents.toString()]
        );
        await postEscrowJournal(db, context, { accountId, transactionId: transaction.rows[0]!.id, transactionDate: periodEnd, transactionType: 'interest_accrual', amountCents: Number(interest.interestCents), preparedByUserId, postingUserId, sessionTokenHash });
      }
      await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'escrow.interest_calculated', entityType: 'escrow_interest_period', entityId: period.rows[0]!.id, afterHash: objectHash({ interestCents: interest.interestCents.toString(), principalDayCents: interest.principalDayCents.toString() }) }, db);

      return period.rows[0]!.id;
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('overlapping escrow interest period')) redirect('/escrow-reserves?error=overlapping-interest-period');
    await redirectOnEnforcementError(error, '/escrow-reserves', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  }
  revalidatePath('/escrow-reserves');
  redirect(`/escrow-reserves?interest=${encodeURIComponent(periodId)}`);
}

export async function payEscrowInterestAction(formData: FormData) {
  const context = await requirePermission('escrow.approve_disbursement');
  const accountId = requiredString(formData, 'escrowAccountId');
  const amountCents = requiredPositiveIntegerCents(formData, 'amountCents');
  const paymentDate = escrowDateField(formData, 'paymentDate');
  const interestPeriodId = requiredString(formData, 'escrowInterestPeriodId');
  if (!isUuidString(accountId)) redirect('/escrow-reserves?error=account-not-found');
  if (!isUuidString(interestPeriodId)) redirect('/escrow-reserves?error=interest-period-not-found');
  const preparedByUserId = requiredString(formData, 'preparedByUserId');
  const postingUserId = requiredString(formData, 'postingUserId');
  if (!isUuidString(preparedByUserId) || !isUuidString(postingUserId)) redirect('/escrow-reserves?error=invalid-ledger-user');
  const idempotencyKey = requiredString(formData, 'idempotencyKey');
  if (!/^[A-Za-z0-9_-]{16,128}$/.test(idempotencyKey)) redirect('/escrow-reserves?error=invalid-interest-payment-idempotency-key');
  const sessionTokenHash = await requiredSessionTokenHash();
  const sourceReference = `interest-payment:${idempotencyKey}`;
  let paymentId = '';
  try {
    paymentId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'financial_approval');
    // ROB I-1 remediation: the account row lock (same shape as the
    // disbursement/refund siblings) makes the accrued-interest and per-period
    // paid-sum checks atomic — two concurrent payments can no longer both
    // pass and accrue paid > accrued — and serializes sequence allocation so
    // the loser never surfaces a raw 23505.
    const accountLock = await db.query<{ id: string }>(`select id from escrow_accounts where id=$1 and organization_id=$2 for update`, [accountId, context.organizationId]);
    if (!accountLock.rows[0]) redirect('/escrow-reserves?error=account-not-found');
    // Posting-source dedup mirrors the maintenance-disbursement pattern: an
    // exact retry of a committed payment short-circuits as a duplicate, and a
    // key reused with different parameters is a conflict — both decided under
    // the account lock so concurrent identical submissions cannot both insert.
    const existing = await db.query<{ id: string; escrow_account_id: string; transaction_date: string; amount_cents: string; escrow_interest_period_id: string | null }>(
      `select t.id,t.escrow_account_id,t.transaction_date::text,t.amount_cents::text,ep.escrow_interest_period_id
         from escrow_transactions t
         left join escrow_interest_postings ep on ep.escrow_transaction_id=t.id and ep.organization_id=t.organization_id and ep.posting_type='payment'
        where t.organization_id=$1 and t.transaction_type='interest_payment' and t.source_reference=$2
        order by t.created_at limit 1`,
      [context.organizationId, sourceReference]
    );
    const existingRow = existing.rows[0];
    if (existingRow) {
      const exactRetry = existingRow.escrow_account_id === accountId
        && existingRow.transaction_date === paymentDate
        && Number(existingRow.amount_cents) === amountCents
        && existingRow.escrow_interest_period_id === interestPeriodId;
      redirect(exactRetry ? `/escrow-reserves?interest_payment=${encodeURIComponent(existingRow.id)}` : '/escrow-reserves?error=interest-payment-idempotency-conflict');
    }
    const balance = await db.query<{ interest: string }>(`select coalesce(sum(interest_effect_cents),0)::text interest from escrow_transactions where organization_id=$1 and escrow_account_id=$2`, [context.organizationId, accountId]);
    if (Number(balance.rows[0]!.interest) < amountCents) redirect('/escrow-reserves?error=insufficient-interest-payable');
    const period = await db.query<{ interest_cents: string; paid: string }>(
      `select p.interest_cents::text,coalesce(sum(case when ep.posting_type='payment' then ep.amount_cents when ep.posting_type='reversal' then -ep.amount_cents else 0 end),0)::text paid
         from escrow_interest_periods p left join escrow_interest_postings ep on ep.escrow_interest_period_id=p.id and ep.organization_id=p.organization_id
        where p.id=$1 and p.organization_id=$2 and p.escrow_account_id=$3 group by p.id`,
      [interestPeriodId, context.organizationId, accountId]
    );
    if (!period.rows[0]) redirect('/escrow-reserves?error=interest-period-not-found');
    if (Number(period.rows[0].interest_cents) - Number(period.rows[0].paid) < amountCents) redirect('/escrow-reserves?error=exceeds-period-interest');
    const seq = await db.query<{ next: string }>(`select coalesce(max(sequence_number),0)+1 next from escrow_transactions where escrow_account_id=$1 and organization_id=$2`, [accountId, context.organizationId]);
    const result = await db.query<{ id: string }>(
      `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,approved_by,synthetic,source_reference)
       values($1,$2,$3,$4,'interest_payment',$5,0,(-1 * $5::bigint),'Synthetic escrow interest payment; no real funds moved',$6,true,$7) returning id`,
      [context.organizationId, accountId, paymentDate, seq.rows[0]!.next, amountCents, context.session.userId, sourceReference]
    );
    await db.query(`insert into escrow_interest_postings(organization_id,escrow_interest_period_id,escrow_transaction_id,posting_type,amount_cents) values($1,$2,$3,'payment',$4)`, [context.organizationId, interestPeriodId, result.rows[0]!.id, amountCents]);
    await postEscrowJournal(db, context, { accountId, transactionId: result.rows[0]!.id, transactionDate: paymentDate, transactionType: 'interest_payment', amountCents, preparedByUserId, postingUserId, sessionTokenHash, postingSourceReference: sourceReference });
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'escrow.interest_paid_synthetic', entityType: 'escrow_transaction', entityId: result.rows[0]!.id }, db);
    return result.rows[0]!.id;
  });
  } catch (error) {
    if (error instanceof PrivilegedStepUpRequiredError) redirect('/escrow-reserves?error=privileged-step-up-required');
    // The posting_batches (organization_id, legal_entity_id, source_type,
    // source_reference) unique constraint is the ledger-layer idempotency
    // backstop. It is reachable only when one key is reused concurrently across
    // different accounts: both writers pass the application dedup under their
    // own account locks before either commits. Same-account reuse can never
    // reach it because the account lock serializes the dedup decision. Map the
    // violation to the same conflict redirect the disbursement sibling uses —
    // a raw 23505 must never surface.
    const pgError = error as { code?: string; constraint?: string };
    if (pgError.code === '23505' && pgError.constraint === 'posting_batches_source_unique') redirect('/escrow-reserves?error=interest-payment-idempotency-conflict');
    await redirectOnEnforcementError(error, '/escrow-reserves', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  }
  revalidatePath('/escrow-reserves');
  redirect(`/escrow-reserves?interest_payment=${encodeURIComponent(paymentId)}`);
}

export async function reconcileEscrowAction(formData: FormData) {
  const context = await requirePermission('escrow.reconcile');
  const periodStart = escrowDateField(formData, 'periodStart');
  const periodEnd = escrowDateField(formData, 'periodEnd');
  if (periodEnd < periodStart) redirect('/escrow-reserves?error=invalid-reconciliation-period');
  const escrowAccountId = optionalString(formData, 'escrowAccountId');
  if (escrowAccountId && !isUuidString(escrowAccountId)) redirect('/escrow-reserves?error=account-not-found');
  let reconciliationId = '';
  reconciliationId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [context.organizationId]);
    if (!entity.rows[0]) throw new Error('Truck Provider legal entity missing');
    const scopedAccount = escrowAccountId ? (await db.query<{ contractor_id: string; account_type: string }>(`select contractor_id,account_type from escrow_accounts where id=$1 and organization_id=$2`, [escrowAccountId, context.organizationId])).rows[0] : null;
    if (escrowAccountId && !scopedAccount) redirect('/escrow-reserves?error=account-not-found');
    const subledger = await db.query<{ principal: string; interest: string }>(
      `select coalesce(sum(principal_effect_cents),0)::text principal,coalesce(sum(interest_effect_cents),0)::text interest
         from escrow_transactions where organization_id=$1 and transaction_date<=$2 ${escrowAccountId ? 'and escrow_account_id=$3' : ''}`,
      escrowAccountId ? [context.organizationId, periodEnd, escrowAccountId] : [context.organizationId, periodEnd]
    );
    const ledgerBalances = async (codes: string[], contractorId?: string) => {
      const params: unknown[] = [context.organizationId, codes, periodEnd];
      if (contractorId) params.push(contractorId);
      const result = await db.query<{ balance: string }>(
        `select coalesce(sum(jl.credit_cents-jl.debit_cents),0)::text balance
           from journal_lines jl
           join journal_entries je on je.id=jl.journal_entry_id and je.organization_id=jl.organization_id and je.status in ('posted','reversed')
           join ledger_accounts la on la.id=jl.ledger_account_id and la.organization_id=jl.organization_id
           join chart_of_accounts ca on ca.id=la.chart_account_id and ca.organization_id=la.organization_id
          where jl.organization_id=$1 and ca.code=any($2::text[]) and je.entry_date<=$3${contractorId ? ' and jl.contractor_id=$4' : ''}`,
        params
      );
      return Number(result.rows[0]?.balance ?? 0);
    };
    const principalCodes = scopedAccount ? [scopedAccount.account_type === 'maintenance_reserve' ? '2120' : scopedAccount.account_type === 'tire_reserve' ? '2130' : '2100'] : ['2100', '2120', '2130'];
    const controlPrefix = scopedAccount ? 'escrow_account' : 'escrow';
    const controls = [
      [`${controlPrefix}_principal_control`, Number(subledger.rows[0]!.principal), await ledgerBalances(principalCodes, scopedAccount?.contractor_id)],
      [`${controlPrefix}_interest_control`, Number(subledger.rows[0]!.interest), await ledgerBalances(['2110'], scopedAccount?.contractor_id)]
    ] as const;
    let firstId = '';
    for (const [type, source, ledger] of controls) {
      const inserted = await db.query<{ id: string }>(
        `insert into reconciliation_records(organization_id,legal_entity_id,reconciliation_type,period_start,period_end,source_control_total_cents,ledger_control_total_cents,status)
         values($1,$2,$3,$4,$5,$6,$7,$8) returning id`,
        [context.organizationId, entity.rows[0]!.id, type, periodStart, periodEnd, source, ledger, source === ledger ? 'matched' : 'exception']
      );
      if (!firstId) firstId = inserted.rows[0]!.id;
      await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'escrow.reconciled', entityType: 'reconciliation_record', entityId: inserted.rows[0]!.id, afterHash: objectHash({ type, source, ledger, variance: ledger - source }) }, db);
    }
    return firstId;
  });
  revalidatePath('/escrow-reserves');
  redirect(`/escrow-reserves?reconciliation=${encodeURIComponent(reconciliationId)}`);
}

export async function closeEscrowAccountAction(formData: FormData) {
  const context = await requirePermission('escrow.post_draft');
  const accountId = requiredString(formData, 'escrowAccountId');
  if (!isUuidString(accountId)) redirect('/escrow-reserves?error=account-not-found');
  const terminationDate = escrowDateField(formData, 'terminationDate');
  try {
    await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    // Step-up inversion repair (CTO wave-2B composition adjudication, independent track):
    // the closure ceremony starts the statutory compliance clock — termination_date is
    // documented and refund deadlines computed from it — an irreversible lifecycle act
    // that was unpinned while the reversible refund carrying the same financial_approval
    // class was pinned. The ceremony now requires the same step-up altitude.
    await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'financial_approval');
    const account = await db.query<{ contractor_id: string; legal_name: string; account_type: string; final_accounting_document_id: string | null }>(
      `select a.contractor_id,c.legal_name,a.account_type,a.final_accounting_document_id from escrow_accounts a join contractors c on c.id=a.contractor_id and c.organization_id=a.organization_id where a.id=$1 and a.organization_id=$2`,
      [accountId, context.organizationId]
    );
    const escrowAccount = account.rows[0];
    if (!escrowAccount) redirect('/escrow-reserves?error=account-not-found');
    let finalDocumentId = escrowAccount.final_accounting_document_id;
    if (!finalDocumentId) {
      const balances = await db.query<{ principal: string; interest: string }>(`select coalesce(sum(principal_effect_cents),0)::text principal,coalesce(sum(interest_effect_cents),0)::text interest from escrow_transactions where organization_id=$1 and escrow_account_id=$2`, [context.organizationId, accountId]);
      const history = await db.query<{ transaction_date: string; transaction_type: string; amount_cents: string; principal_effect_cents: string; interest_effect_cents: string }>(`select transaction_date::text,transaction_type,amount_cents::text,principal_effect_cents::text,interest_effect_cents::text from escrow_transactions where organization_id=$1 and escrow_account_id=$2 order by transaction_date,sequence_number`, [context.organizationId, accountId]);
      const statementText = [
        'TRUCK PROVIDER LLC — SYNTHETIC ESCROW FINAL ACCOUNTING',
        `Contractor: ${escrowAccount.legal_name}`,
        `Account type: ${escrowAccount.account_type}`,
        `Original termination date: ${terminationDate}`,
        `Internal refund target: ${addDaysIso(terminationDate, 30)}`,
        `Applicable legal refund deadline: ${addDaysIso(terminationDate, 45)}`,
        `Principal balance cents: ${balances.rows[0]!.principal}`,
        `Interest payable cents: ${balances.rows[0]!.interest}`,
        '',
        'Transaction history:',
        ...history.rows.map((row) => `${row.transaction_date} | ${row.transaction_type} | amount ${row.amount_cents} | principal effect ${row.principal_effect_cents} | interest effect ${row.interest_effect_cents}`),
        '',
        'Synthetic development record only; no real funds are moved by this document.'
      ].join('\n');
      const statementBytes = Buffer.from(statementText, 'utf8');
      const stored = await storeDocumentBytes(context.organizationId!, statementBytes);
      // R5-1 retention-first commit (CTO-adjudicated Option A, documents.ts template):
      // compliance-mode retention attaches before the referencing insert below and
      // strictly before this transaction commits, so a crash can never leave a
      // committed-reference-but-unretained object. A throw here rolls the transaction
      // back fail-closed; a later rollback yields an adjudicated-benign retained orphan.
      try {
        await commitDocumentObjectRetention(stored.storageKey, stored.sha256);
      } catch (error) {
        await deleteUncommittedDocumentObject(stored.storageKey, stored.sha256).catch(() => undefined);
        throw error;
      }
      const document = await db.query<{ id: string }>(
        `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,immutable_executed,uploaded_by,malware_scan_status,malware_scan_completed_at,scan_evidence_reference)
         values($1,$2,'contractor',$2,$3,$4,'text/plain',$5,$6,'confidential',false,$7,'not_required',now(),'system-generated-artifact-scan-not-required-v1') returning id`,
        [context.organizationId, escrowAccount.contractor_id, stored.storageKey, `synthetic-final-escrow-accounting-${accountId}.txt`, statementBytes.byteLength, stored.sha256, context.session.userId]
      );
      finalDocumentId = document.rows[0]!.id;
    }
    await db.query(
      `update escrow_accounts set status='closing',termination_date=$1,internal_refund_due_date=$2,legal_refund_due_date=$3,refund_status='pending',final_accounting_document_id=$4 where id=$5 and organization_id=$6`,
      [terminationDate, addDaysIso(terminationDate, 30), addDaysIso(terminationDate, 45), finalDocumentId, accountId, context.organizationId]
    );
    await auditLog({ organizationId: context.organizationId, contractorId: escrowAccount.contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'escrow.closing_started', entityType: 'escrow_account', entityId: accountId, afterHash: objectHash({ terminationDate, internalDays: 30, federalDaysWhereApplicable: 45, finalDocumentId }) }, db);
  });
  } catch (error) {
    if (error instanceof PrivilegedStepUpRequiredError) redirect('/escrow-reserves?error=privileged-step-up-required');
    await redirectOnEnforcementError(error, '/escrow-reserves', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  }
  revalidatePath('/escrow-reserves');
  redirect(`/escrow-reserves?closing=${encodeURIComponent(accountId)}`);
}

export async function processEscrowRefundAction(formData: FormData) {
  const context = await requirePermission('escrow.approve_disbursement');
  const accountId = requiredString(formData, 'escrowAccountId');
  if (!isUuidString(accountId)) redirect('/escrow-reserves?error=account-not-found');
  const amountCents = requiredPositiveIntegerCents(formData, 'amountCents');
  const refundDate = escrowDateField(formData, 'refundDate');
  const description = optionalString(formData, 'description') ?? 'Synthetic escrow refund; no real funds moved';
  const preparedByUserId = requiredString(formData, 'preparedByUserId');
  const postingUserId = requiredString(formData, 'postingUserId');
  if (!isUuidString(preparedByUserId) || !isUuidString(postingUserId)) redirect('/escrow-reserves?error=invalid-ledger-user');
  const sessionTokenHash = await requiredSessionTokenHash();
  let refundId = '';
  try {
    refundId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'financial_approval');
    const accountLock = await db.query<{ id: string }>(`select id from escrow_accounts where id=$1 and organization_id=$2 for update`, [accountId, context.organizationId]);
    if (!accountLock.rows[0]) redirect('/escrow-reserves?error=insufficient-principal');
    const balance = await db.query<{ principal: string; interest: string; legal_due: string | null; account_status: string }>(`select (select coalesce(sum(principal_effect_cents),0) from escrow_transactions t where t.escrow_account_id=a.id and t.organization_id=a.organization_id)::text principal,(select coalesce(sum(interest_effect_cents),0) from escrow_transactions t where t.escrow_account_id=a.id and t.organization_id=a.organization_id)::text interest,a.legal_refund_due_date::text legal_due,a.status account_status from escrow_accounts a where a.id=$1 and a.organization_id=$2`, [accountId, context.organizationId]);
    const row = balance.rows[0];
    // Refund-before-termination repair (CTO wave-2B composition adjudication, independent
    // track): refund is the terminal disbursement of the closing lifecycle — it requires
    // the documented termination the closure ceremony records. Absent the predicate, a
    // full refund on an active account minted status=closed with no termination documented,
    // and the final accounting carried 'not recorded' — closure-without-termination.
    // Partial refunds remain coherent inside the single closing lifecycle; once closed,
    // further refunds refuse because the lifecycle is terminal.
    if (row && row.account_status !== 'closing') redirect('/escrow-reserves?error=refund-requires-documented-termination');
    if (!row || Number(row.principal) < amountCents) redirect('/escrow-reserves?error=insufficient-principal');
    const seq = await db.query<{ next: string }>(`select coalesce(max(sequence_number),0)+1 next from escrow_transactions where escrow_account_id=$1 and organization_id=$2`, [accountId, context.organizationId]);
    const result = await db.query<{ id: string }>(
      `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,approved_by,synthetic)
       values($1,$2,$3,$4,'refund',$5,(-1 * $5::bigint),0,$6,$7,true) returning id`,
      [context.organizationId, accountId, refundDate, seq.rows[0]!.next, amountCents, description, context.session.userId]
    );
    await postEscrowJournal(db, context, { accountId, transactionId: result.rows[0]!.id, transactionDate: refundDate, transactionType: 'refund', amountCents, preparedByUserId, postingUserId, sessionTokenHash });
    const remaining = Number(row.principal) - amountCents;
    if (remaining === 0 && Number(row.interest) !== 0) redirect('/escrow-reserves?error=interest-payment-required');
    let finalDocumentId: string | null = null;
    if (remaining === 0) {
      const account = await db.query<{ contractor_id: string; legal_name: string; account_type: string; termination_date: string | null }>(`select a.contractor_id,c.legal_name,a.account_type,a.termination_date::text from escrow_accounts a join contractors c on c.id=a.contractor_id and c.organization_id=a.organization_id where a.id=$1 and a.organization_id=$2`, [accountId, context.organizationId]);
      const history = await db.query<{ transaction_date: string; transaction_type: string; amount_cents: string; principal_effect_cents: string; interest_effect_cents: string }>(`select transaction_date::text,transaction_type,amount_cents::text,principal_effect_cents::text,interest_effect_cents::text from escrow_transactions where organization_id=$1 and escrow_account_id=$2 order by transaction_date,sequence_number`, [context.organizationId, accountId]);
      const statementText = [
        'TRUCK PROVIDER LLC — SYNTHETIC FINAL ESCROW ACCOUNTING AFTER REFUND',
        `Contractor: ${account.rows[0]?.legal_name ?? 'unknown'}`,
        `Account type: ${account.rows[0]?.account_type ?? 'unknown'}`,
        `Original termination date: ${account.rows[0]?.termination_date ?? 'not recorded'}`,
        `Refund date: ${refundDate}`,
        'Final principal balance cents: 0',
        '',
        'Complete transaction history:',
        ...history.rows.map((line) => `${line.transaction_date} | ${line.transaction_type} | amount ${line.amount_cents} | principal effect ${line.principal_effect_cents} | interest effect ${line.interest_effect_cents}`),
        '',
        'Synthetic development record only; no real funds are moved by this document.'
      ].join('\n');
      const bytes = Buffer.from(statementText, 'utf8');
      const stored = await storeDocumentBytes(context.organizationId!, bytes);
      // R5-1 retention-first commit (CTO-adjudicated Option A, documents.ts template):
      // compliance-mode retention attaches before the referencing insert below and
      // strictly before this transaction commits, so a crash can never leave a
      // committed-reference-but-unretained object. A throw here rolls the transaction
      // back fail-closed; a later rollback yields an adjudicated-benign retained orphan.
      try {
        await commitDocumentObjectRetention(stored.storageKey, stored.sha256);
      } catch (error) {
        await deleteUncommittedDocumentObject(stored.storageKey, stored.sha256).catch(() => undefined);
        throw error;
      }
      const document = await db.query<{ id: string }>(
        `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,immutable_executed,uploaded_by,malware_scan_status,malware_scan_completed_at,scan_evidence_reference)
         values($1,$2,'contractor',$2,$3,$4,'text/plain',$5,$6,'confidential',false,$7,'not_required',now(),'system-generated-artifact-scan-not-required-v1') returning id`,
        [context.organizationId, account.rows[0]!.contractor_id, stored.storageKey, `synthetic-final-refund-accounting-${accountId}.txt`, bytes.byteLength, stored.sha256, context.session.userId]
      );
      finalDocumentId = document.rows[0]!.id;
    }
    await db.query(`update escrow_accounts set refund_status=$1,status=case when $2=0 then 'closed' else status end,closed_at=case when $2=0 then now() else closed_at end,final_accounting_document_id=coalesce($5,final_accounting_document_id) where id=$3 and organization_id=$4`, [remaining === 0 ? 'paid' : 'pending', remaining, accountId, context.organizationId, finalDocumentId]);
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'escrow.refund_recorded_synthetic', entityType: 'escrow_transaction', entityId: result.rows[0]!.id, afterHash: objectHash({ remaining, finalDocumentId }) }, db);
    return result.rows[0]!.id;
  });
  } catch (error) {
    if (error instanceof PrivilegedStepUpRequiredError) redirect('/escrow-reserves?error=privileged-step-up-required');
    await redirectOnEnforcementError(error, '/escrow-reserves', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  }
  revalidatePath('/escrow-reserves');
  redirect(`/escrow-reserves?refund=${encodeURIComponent(refundId)}`);
}

export async function processMaintenanceDisbursementAction(formData: FormData) {
  const context = await requirePermission('escrow.approve_disbursement');
  const accountId = requiredString(formData, 'escrowAccountId');
  const amountCents = requiredPositiveIntegerCents(formData, 'amountCents');
  const disbursementDate = requiredString(formData, 'disbursementDate');
  const supportingDocumentId = requiredString(formData, 'supportingDocumentId');
  const description = optionalString(formData, 'description') ?? 'Synthetic maintenance reserve disbursement; no real funds moved';
  const preparedByUserId = requiredString(formData, 'preparedByUserId');
  const postingUserId = requiredString(formData, 'postingUserId');
  const idempotencyKey = requiredString(formData, 'idempotencyKey');
  if (!/^[A-Za-z0-9_-]{16,128}$/.test(idempotencyKey)) redirect('/escrow-reserves?error=invalid-maintenance-disbursement-idempotency-key');
  const sessionTokenHash = await requiredSessionTokenHash();
  const sourceReference = `maintenance-disbursement:${idempotencyKey}`;
  let disbursementId = '';
  try {
    disbursementId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'financial_approval');
      const account = await db.query<{ contractor_id: string; account_type: string }>(
        `select contractor_id,account_type from escrow_accounts where id=$1 and organization_id=$2 for update`,
        [accountId, context.organizationId]
      );
      const accountRow = account.rows[0];
      if (!accountRow) redirect('/escrow-reserves?error=escrow-account-not-found');
      if (accountRow.account_type !== 'maintenance_reserve') redirect('/escrow-reserves?error=not-maintenance-reserve');
      const balance = await db.query<{ principal: string }>(
        `select coalesce(sum(principal_effect_cents),0)::text principal from escrow_transactions where escrow_account_id=$1 and organization_id=$2`,
        [accountId, context.organizationId]
      );
      const principalBefore = Number(balance.rows[0]!.principal);
      const existing = await db.query<{ id: string; escrow_account_id: string; transaction_date: string; amount_cents: string; supporting_document_id: string; description: string }>(
        `select id,escrow_account_id,transaction_date::text,amount_cents::text,supporting_document_id,description
           from escrow_transactions
          where organization_id=$1 and transaction_type='maintenance_disbursement' and source_reference=$2
          order by created_at limit 1`,
        [context.organizationId, sourceReference]
      );
      const existingRow = existing.rows[0];
      if (existingRow) {
        const exactRetry = existingRow.escrow_account_id === accountId
          && existingRow.transaction_date === disbursementDate
          && Number(existingRow.amount_cents) === amountCents
          && existingRow.supporting_document_id === supportingDocumentId
          && existingRow.description === description;
        redirect(exactRetry ? `/escrow-reserves?maintenance_disbursement=${encodeURIComponent(existingRow.id)}` : '/escrow-reserves?error=maintenance-disbursement-idempotency-conflict');
      }
      const document = await db.query<{ contractor_id: string | null; malware_scan_status: string }>(
        `select contractor_id,malware_scan_status from document_objects where organization_id=$1 and id=$2`,
        [context.organizationId, supportingDocumentId]
      );
      const documentRow = document.rows[0];
      if (!documentRow) redirect('/escrow-reserves?error=supporting-document-not-found');
      if (documentRow.contractor_id !== accountRow.contractor_id) redirect('/escrow-reserves?error=supporting-document-scope');
      if (!['clean', 'not_required'].includes(documentRow.malware_scan_status)) redirect('/escrow-reserves?error=supporting-document-scan');
      if (principalBefore < amountCents) redirect('/escrow-reserves?error=insufficient-maintenance-principal');
      const seq = await db.query<{ next: string }>(`select coalesce(max(sequence_number),0)+1 next from escrow_transactions where escrow_account_id=$1 and organization_id=$2`, [accountId, context.organizationId]);
      const result = await db.query<{ id: string }>(
        `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,supporting_document_id,authorized_by,approved_by,source_reference,synthetic)
         values($1,$2,$3,$4,'maintenance_disbursement',$5,(-1 * $5::bigint),0,$6,$7,null,$8,$9,true) returning id`,
        [context.organizationId, accountId, disbursementDate, seq.rows[0]!.next, amountCents, description, supportingDocumentId, context.session.userId, sourceReference]
      );
      const journalEntryId = await postEscrowJournal(db, context, { accountId, transactionId: result.rows[0]!.id, transactionDate: disbursementDate, transactionType: 'maintenance_disbursement', amountCents, preparedByUserId, postingUserId, sessionTokenHash, postingSourceReference: sourceReference });
      await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', contractorId: accountRow.contractor_id, action: 'escrow.maintenance_disbursement_recorded_synthetic', entityType: 'escrow_transaction', entityId: result.rows[0]!.id, beforeHash: objectHash({ principal: principalBefore }), afterHash: objectHash({ principal: principalBefore - amountCents, amountCents, disbursementDate, supportingDocumentId, journalEntryId }) }, db);
      return result.rows[0]!.id;
    });
  } catch (error) {
    if (error instanceof PrivilegedStepUpRequiredError) redirect('/escrow-reserves?error=privileged-step-up-required');
    const pgError = error as { code?: string; constraint?: string };
    if (pgError.code === '23505' && pgError.constraint === 'posting_batches_source_unique') redirect('/escrow-reserves?error=maintenance-disbursement-idempotency-conflict');
    await redirectOnEnforcementError(error, '/escrow-reserves', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  }
  revalidatePath('/escrow-reserves');
  redirect(`/escrow-reserves?maintenance_disbursement=${encodeURIComponent(disbursementId)}`);
}

export async function reverseEscrowTransactionAction(formData: FormData) {
  const context = await requirePermission('escrow.post_draft');
  const transactionId = requiredString(formData, 'transactionId');
  if (!isUuidString(transactionId)) redirect('/escrow-reserves?error=transaction-not-found');
  let reversalId = '';
  // R1 census-obligation discharge, restored post-merge (apw2-canon composition execution):
  // escrow.post_draft holders structurally cannot complete the reversal posting chain under
  // the post-0279 enumeration; enforcement refusals must convert to the server-verified
  // flash idiom, never crash the money plane. the merge-test resolution took the canon
  // event-echo rewrite without the conversion wrap -- this restores it in composed shape.
  try {
  reversalId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const original = await db.query<{ escrow_account_id: string; amount_cents: string; principal_effect_cents: string; interest_effect_cents: string; transaction_type: string; source_reference: string | null; reversal_of_id: string | null }>(
      `select escrow_account_id,amount_cents::text,principal_effect_cents::text,interest_effect_cents::text,transaction_type,source_reference,reversal_of_id from escrow_transactions where id=$1 and organization_id=$2`,
      [transactionId, context.organizationId]
    );
    const row = original.rows[0];
    if (!row) redirect('/escrow-reserves?error=transaction-not-found');
    await db.query(`select id from escrow_accounts where id=$1 and organization_id=$2 for update`, [row.escrow_account_id, context.organizationId]);
    const existing = await db.query<{ id: string }>(`select id from escrow_transactions where reversal_of_id=$1 and organization_id=$2 order by created_at limit 1`, [transactionId, context.organizationId]);
    if (existing.rows[0]) redirect(`/escrow-reserves?reversal=${encodeURIComponent(existing.rows[0].id)}`);
    if (['interest_accrual_reversal', 'interest_payment_reversal', 'correction'].includes(row.transaction_type) || row.reversal_of_id) redirect('/escrow-reserves?error=cannot-reverse-reversal');
    const balances = await db.query<{ principal: string; interest: string }>(`select coalesce(sum(principal_effect_cents),0)::text principal,coalesce(sum(interest_effect_cents),0)::text interest from escrow_transactions where escrow_account_id=$1 and organization_id=$2`, [row.escrow_account_id, context.organizationId]);
    if (Number(balances.rows[0]!.principal) - Number(row.principal_effect_cents) < 0 || Number(balances.rows[0]!.interest) - Number(row.interest_effect_cents) < 0) redirect('/escrow-reserves?error=reversal-would-negative-balance');
    const seq = await db.query<{ next: string }>(`select coalesce(max(sequence_number),0)+1 next from escrow_transactions where escrow_account_id=$1 and organization_id=$2`, [row.escrow_account_id, context.organizationId]);
    const reversalType = row.transaction_type === 'interest_accrual' ? 'interest_accrual_reversal' : row.transaction_type === 'interest_payment' ? 'interest_payment_reversal' : 'correction';
    const result = await db.query<{ id: string; transaction_date: string }>(
      `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,authorized_by,approved_by,reversal_of_id,synthetic)
       values($1,$2,current_date,$3,$4,$5,$6,$7,'Reversal/correction of prior escrow transaction',$8,null,$9,true) returning id,transaction_date::text`,
      [context.organizationId, row.escrow_account_id, seq.rows[0]!.next, reversalType, row.amount_cents, -Number(row.principal_effect_cents), -Number(row.interest_effect_cents), context.session.userId, transactionId]
    );
    if (row.transaction_type === 'interest_payment') {
      const paidPosting = await db.query<{ escrow_interest_period_id: string; amount_cents: string }>(
        `select escrow_interest_period_id,amount_cents::text from escrow_interest_postings where organization_id=$1 and escrow_transaction_id=$2 and posting_type='payment' order by created_at`,
        [context.organizationId, transactionId]
      );
      for (const posting of paidPosting.rows) {
        await db.query(
          `insert into escrow_interest_postings(organization_id,escrow_interest_period_id,escrow_transaction_id,posting_type,amount_cents) values($1,$2,$3,'reversal',$4)`,
          [context.organizationId, posting.escrow_interest_period_id, result.rows[0]!.id, posting.amount_cents]
        );
      }
    }
    let reversalJournalEntryId: string | null = null;
    if (['interest_accrual', 'interest_payment', 'refund', 'maintenance_disbursement', 'authorized_deduction', 'withdrawal'].includes(row.transaction_type)) {
      reversalJournalEntryId = await postEscrowReversalJournal(db, context, { originalTransactionId: transactionId, originalSourceReference: row.source_reference, reversalTransactionId: result.rows[0]!.id, reversalDate: result.rows[0]!.transaction_date });
    }
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'escrow.transaction_reversed', entityType: 'escrow_transaction', entityId: result.rows[0]!.id, beforeHash: objectHash(row), afterHash: objectHash({ reversalJournalEntryId }) }, db);
    return result.rows[0]!.id;
  });
  } catch (error) {
    await redirectOnEnforcementError(error, '/escrow-reserves', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  }
  revalidatePath('/escrow-reserves');
  redirect(`/escrow-reserves?reversal=${encodeURIComponent(reversalId)}`);
}
