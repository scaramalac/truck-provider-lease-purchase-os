'use server';

import { redirect } from 'next/navigation';
import { requirePermission } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { auditLog, objectHash } from '@/lib/audit';
import { addDaysIso } from '@/lib/settlements';
import { calculateDailyPrincipalBalances, calculateExactSimpleInterestCents } from '@/lib/escrow';

function requiredString(formData: FormData, key: string) {
  const value = String(formData.get(key) ?? '').trim();
  if (!value) throw new Error(`${key} is required`);
  return value;
}

function optionalString(formData: FormData, key: string) {
  const value = String(formData.get(key) ?? '').trim();
  return value || null;
}

function integerCents(formData: FormData, key: string) {
  const value = Number(String(formData.get(key) ?? '').trim());
  if (!Number.isSafeInteger(value) || value <= 0) throw new Error(`${key} must be positive integer cents`);
  return value;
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
  try {
    await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      const result = await db.query<{ id: string }>(
        `insert into treasury_rate_records(organization_id,auction_date,security_term,yield_percent,source_record_identifier,source_url,retrieval_date,synthetic)
         values($1,$2,$3,$4,$5,$6,$7,true) returning id`,
        [context.organizationId, auctionDate, securityTerm, yieldPercent, sourceRecordIdentifier, sourceUrl, retrievalDate]
      );
      await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'escrow.treasury_rate_recorded', entityType: 'treasury_rate_record', entityId: result.rows[0]!.id, afterHash: objectHash({ sourceRecordIdentifier, yieldPercent }) }, db);
    });
  } catch (error) {
    if (String(error instanceof Error ? error.message : error).includes('duplicate key')) redirect('/escrow-reserves?error=duplicate-rate-record');
    throw error;
  }
  redirect('/escrow-reserves?rate=recorded');
}

export async function calculateEscrowInterestAction(formData: FormData) {
  const context = await requirePermission('escrow.post_draft');
  const accountId = requiredString(formData, 'escrowAccountId');
  const rateRecordId = requiredString(formData, 'treasuryRateRecordId');
  const periodStart = requiredString(formData, 'periodStart');
  const periodEnd = requiredString(formData, 'periodEnd');
  try {
    await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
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
      }
      await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'escrow.interest_calculated', entityType: 'escrow_interest_period', entityId: period.rows[0]!.id, afterHash: objectHash({ interestCents: interest.interestCents.toString(), principalDayCents: interest.principalDayCents.toString() }) }, db);
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('overlapping escrow interest period')) redirect('/escrow-reserves?error=overlapping-interest-period');
    throw error;
  }
  redirect('/escrow-reserves?interest=calculated');
}

export async function payEscrowInterestAction(formData: FormData) {
  const context = await requirePermission('escrow.approve_disbursement');
  const accountId = requiredString(formData, 'escrowAccountId');
  const amountCents = integerCents(formData, 'amountCents');
  const paymentDate = requiredString(formData, 'paymentDate');
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const balance = await db.query<{ interest: string }>(`select coalesce(sum(interest_effect_cents),0)::text interest from escrow_transactions where organization_id=$1 and escrow_account_id=$2`, [context.organizationId, accountId]);
    if (Number(balance.rows[0]!.interest) < amountCents) redirect('/escrow-reserves?error=insufficient-interest-payable');
    const seq = await db.query<{ next: string }>(`select coalesce(max(sequence_number),0)+1 next from escrow_transactions where escrow_account_id=$1 and organization_id=$2`, [accountId, context.organizationId]);
    const result = await db.query<{ id: string }>(
      `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,approved_by,synthetic)
       values($1,$2,$3,$4,'interest_payment',$5,0,-$5,'Synthetic escrow interest payment; no real funds moved',$6,true) returning id`,
      [context.organizationId, accountId, paymentDate, seq.rows[0]!.next, amountCents, context.session.userId]
    );
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'escrow.interest_paid_synthetic', entityType: 'escrow_transaction', entityId: result.rows[0]!.id }, db);
  });
  redirect('/escrow-reserves?interest=paid');
}

export async function closeEscrowAccountAction(formData: FormData) {
  const context = await requirePermission('escrow.post_draft');
  const accountId = requiredString(formData, 'escrowAccountId');
  const terminationDate = requiredString(formData, 'terminationDate');
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    await db.query(
      `update escrow_accounts set status='closing',termination_date=$1,internal_refund_due_date=$2,legal_refund_due_date=$3,refund_status='pending' where id=$4 and organization_id=$5`,
      [terminationDate, addDaysIso(terminationDate, 30), addDaysIso(terminationDate, 45), accountId, context.organizationId]
    );
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'escrow.closing_started', entityType: 'escrow_account', entityId: accountId, afterHash: objectHash({ terminationDate, internalDays: 30, federalDaysWhereApplicable: 45 }) }, db);
  });
  redirect('/escrow-reserves?closing=started');
}

export async function processEscrowRefundAction(formData: FormData) {
  const context = await requirePermission('escrow.approve_disbursement');
  const accountId = requiredString(formData, 'escrowAccountId');
  const amountCents = integerCents(formData, 'amountCents');
  const refundDate = requiredString(formData, 'refundDate');
  const description = optionalString(formData, 'description') ?? 'Synthetic escrow refund; no real funds moved';
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const balance = await db.query<{ principal: string; legal_due: string | null }>(`select (select coalesce(sum(principal_effect_cents),0) from escrow_transactions t where t.escrow_account_id=a.id and t.organization_id=a.organization_id)::text principal,a.legal_refund_due_date::text legal_due from escrow_accounts a where a.id=$1 and a.organization_id=$2`, [accountId, context.organizationId]);
    const row = balance.rows[0];
    if (!row || Number(row.principal) < amountCents) redirect('/escrow-reserves?error=insufficient-principal');
    const seq = await db.query<{ next: string }>(`select coalesce(max(sequence_number),0)+1 next from escrow_transactions where escrow_account_id=$1 and organization_id=$2`, [accountId, context.organizationId]);
    const result = await db.query<{ id: string }>(
      `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,approved_by,synthetic)
       values($1,$2,$3,$4,'refund',$5,-$5,0,$6,$7,true) returning id`,
      [context.organizationId, accountId, refundDate, seq.rows[0]!.next, amountCents, description, context.session.userId]
    );
    const remaining = Number(row.principal) - amountCents;
    await db.query(`update escrow_accounts set refund_status=$1,status=case when $2=0 then 'closed' else status end,closed_at=case when $2=0 then now() else closed_at end where id=$3 and organization_id=$4`, [remaining === 0 ? 'paid' : 'pending', remaining, accountId, context.organizationId]);
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'escrow.refund_recorded_synthetic', entityType: 'escrow_transaction', entityId: result.rows[0]!.id }, db);
  });
  redirect('/escrow-reserves?refund=recorded');
}

export async function reverseEscrowTransactionAction(formData: FormData) {
  const context = await requirePermission('escrow.post_draft');
  const transactionId = requiredString(formData, 'transactionId');
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const original = await db.query<{ escrow_account_id: string; amount_cents: string; principal_effect_cents: string; interest_effect_cents: string; transaction_type: string }>(
      `select escrow_account_id,amount_cents::text,principal_effect_cents::text,interest_effect_cents::text,transaction_type from escrow_transactions where id=$1 and organization_id=$2`,
      [transactionId, context.organizationId]
    );
    const row = original.rows[0];
    if (!row) redirect('/escrow-reserves?error=transaction-not-found');
    const existing = await db.query<{ count: string }>(`select count(*)::text count from escrow_transactions where reversal_of_id=$1 and organization_id=$2`, [transactionId, context.organizationId]);
    if (Number(existing.rows[0]!.count) > 0) redirect('/escrow-reserves?error=reversal-already-exists');
    const seq = await db.query<{ next: string }>(`select coalesce(max(sequence_number),0)+1 next from escrow_transactions where escrow_account_id=$1 and organization_id=$2`, [row.escrow_account_id, context.organizationId]);
    const reversalType = row.transaction_type === 'interest_accrual' ? 'interest_accrual_reversal' : row.transaction_type === 'interest_payment' ? 'interest_payment_reversal' : 'correction';
    const result = await db.query<{ id: string }>(
      `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,authorized_by,approved_by,reversal_of_id,synthetic)
       values($1,$2,current_date,$3,$4,$5,$6,$7,'Reversal/correction of prior escrow transaction',$8,null,$9,true) returning id`,
      [context.organizationId, row.escrow_account_id, seq.rows[0]!.next, reversalType, row.amount_cents, -Number(row.principal_effect_cents), -Number(row.interest_effect_cents), context.session.userId, transactionId]
    );
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'escrow.transaction_reversed', entityType: 'escrow_transaction', entityId: result.rows[0]!.id, beforeHash: objectHash(row) }, db);
  });
  redirect('/escrow-reserves?reversal=recorded');
}
