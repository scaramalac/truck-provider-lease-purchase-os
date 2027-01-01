import { randomUUID } from 'node:crypto';
import { requireManagementContext } from '@/lib/auth/guard';
import { consumeEnforcementFlash } from '@/lib/actions/enforcement-errors';
import { getSessionTokenHash } from '@/lib/auth/session';
import { withDbContext } from '@/lib/db';
import { calculateEscrowInterestAction, closeEscrowAccountAction, payEscrowInterestAction, processEscrowRefundAction, processMaintenanceDisbursementAction, reconcileEscrowAction, recordTreasuryRateAction, reverseEscrowTransactionAction } from '@/lib/actions/escrow';
import { buttonClass, Card, DataTable, Field, Pill, inputClass } from '@/components/ui/primitives';
import { InteractiveTable } from '@/components/ui/interactive-table';
import { ConfirmSubmitButton } from '@/components/ui/confirm-submit-button';
import { isUuidString } from '@/lib/validation-guards';
import { RefusalBanner } from '@/components/refusal-banner';
import { StepUpForm } from '@/components/step-up-form';

function money(value: unknown) {
  return `$${(Number(value ?? 0) / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default async function EscrowPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const context = await requireManagementContext('escrow.read');
  const flashMessage = await consumeEnforcementFlash(typeof params.flash === 'string' ? params.flash : null, '/escrow-reserves', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  const sessionTokenHash = await getSessionTokenHash();
  if (!sessionTokenHash) throw new Error('Authenticated session token is required');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const accounts = await db.query(
      `select ea.id,ea.contractor_id,c.legal_name,ea.account_type,ea.status,ea.refund_status,ea.termination_date::text,ea.internal_refund_due_date::text,ea.legal_refund_due_date::text,ea.synthetic,
        coalesce(sum(et.principal_effect_cents),0)::text principal_cents,
        coalesce(sum(et.interest_effect_cents),0)::text interest_payable_cents,
        coalesce(sum(case when et.transaction_type='interest_payment' then et.amount_cents else 0 end),0)::text interest_paid_cents
       from escrow_accounts ea join contractors c on c.id=ea.contractor_id and c.organization_id=ea.organization_id left join escrow_transactions et on et.escrow_account_id=ea.id and et.organization_id=ea.organization_id
       where ea.organization_id=$1
       group by ea.id,c.legal_name order by c.legal_name,ea.account_type`, [context.organizationId]
    );
    const transactions = await db.query(
      `select et.id,c.legal_name,ea.account_type,et.transaction_date::text,et.transaction_type,et.amount_cents::text,et.principal_effect_cents::text,et.interest_effect_cents::text,et.description
         from escrow_transactions et join escrow_accounts ea on ea.id=et.escrow_account_id and ea.organization_id=et.organization_id join contractors c on c.id=ea.contractor_id and c.organization_id=ea.organization_id
        where et.organization_id=$1 order by et.transaction_date desc,et.sequence_number desc limit 200`, [context.organizationId]
    );
    const transactionsCount = await db.query(
      `select count(*)::text as total
         from escrow_transactions et join escrow_accounts ea on ea.id=et.escrow_account_id and ea.organization_id=et.organization_id join contractors c on c.id=ea.contractor_id and c.organization_id=ea.organization_id
        where et.organization_id=$1`, [context.organizationId]
    );
    const rates = await db.query(`select id,auction_date::text,security_term,yield_percent::text,source_record_identifier,source_url,retrieval_date::text from treasury_rate_records where organization_id=$1 order by auction_date desc limit 50`, [context.organizationId]);
    const ratesCount = await db.query(`select count(*)::text as total from treasury_rate_records where organization_id=$1`, [context.organizationId]);
    const periods = await db.query(`select p.id,p.escrow_account_id,c.legal_name,ea.account_type,p.period_start::text,p.period_end::text,p.applicable_rate_percent::text,p.interest_cents::text,p.methodology_status,p.day_count_convention from escrow_interest_periods p join escrow_accounts ea on ea.id=p.escrow_account_id and ea.organization_id=p.organization_id join contractors c on c.id=ea.contractor_id and c.organization_id=ea.organization_id where p.organization_id=$1 order by p.period_end desc limit 100`, [context.organizationId]);
    const periodsCount = await db.query(`select count(*)::text as total from escrow_interest_periods p join escrow_accounts ea on ea.id=p.escrow_account_id and ea.organization_id=p.organization_id join contractors c on c.id=ea.contractor_id and c.organization_id=ea.organization_id where p.organization_id=$1`, [context.organizationId]);
    const reconciliations = await db.query(`select reconciliation_type,period_start::text,period_end::text,source_control_total_cents::text,ledger_control_total_cents::text,variance_cents::text,status from reconciliation_records where organization_id=$1 and reconciliation_type ilike '%escrow%' order by created_at desc limit 50`, [context.organizationId]);
    const reconciliationsCount = await db.query(`select count(*)::text as total from reconciliation_records where organization_id=$1 and reconciliation_type ilike '%escrow%'`, [context.organizationId]);
    const postingUsers = await db.query(
      `select user_id as id,full_name from auth_identity_authority_projection($1,$2,null,null,$3::text[],null) order by created_at desc limit 8`,
      [sessionTokenHash, context.organizationId, ['company_owner', 'financial_controller', 'accounting']]
    );
    const supportingDocuments = await db.query(
      `select id,contractor_id,original_filename,created_at::text from document_objects where organization_id=$1 and owner_type='contractor' and contractor_id is not null and malware_scan_status in ('clean','not_required') order by created_at desc limit 100`,
      [context.organizationId]
    );
    const parsedTransactionsTotal = Number(transactionsCount.rows[0]?.total ?? 0);
    const parsedRatesTotal = Number(ratesCount.rows[0]?.total ?? 0);
    const parsedPeriodsTotal = Number(periodsCount.rows[0]?.total ?? 0);
    const parsedReconciliationsTotal = Number(reconciliationsCount.rows[0]?.total ?? 0);
    return { accounts, transactions, rates, periods, reconciliations, postingUsers, supportingDocuments, transactionsTotalCount: parsedTransactionsTotal > 0 || transactions.rows.length === 0 ? parsedTransactionsTotal : undefined, ratesTotalCount: parsedRatesTotal > 0 || rates.rows.length === 0 ? parsedRatesTotal : undefined, periodsTotalCount: parsedPeriodsTotal > 0 || periods.rows.length === 0 ? parsedPeriodsTotal : undefined, reconciliationsTotalCount: parsedReconciliationsTotal > 0 || reconciliations.rows.length === 0 ? parsedReconciliationsTotal : undefined };
  });
  const totals = data.accounts.rows.reduce((acc, row) => ({
    principal: acc.principal + Number(row.principal_cents),
    interestPayable: acc.interestPayable + Number(row.interest_payable_cents),
    interestPaid: acc.interestPaid + Number(row.interest_paid_cents),
    pendingRefunds: acc.pendingRefunds + (row.refund_status === 'pending' ? 1 : 0),
    overdueRefunds: acc.overdueRefunds + (row.refund_status === 'pending' && row.legal_refund_due_date && row.legal_refund_due_date < new Date().toISOString().slice(0, 10) ? 1 : 0)
  }), { principal: 0, interestPayable: 0, interestPaid: 0, pendingRefunds: 0, overdueRefunds: 0 });
  const errorMessages: Record<string, string> = {
    'unofficial-rate-source': 'Treasury rate rejected: source URL must be an official treasury.gov record.',
    'duplicate-rate-record': 'Treasury source record already exists.',
    'rate-not-found': 'Treasury rate record was not found in this organization.',
    'overlapping-interest-period': 'Interest calculation rejected: overlapping interest periods are not permitted.',
    'insufficient-interest-payable': 'Interest payment exceeds interest payable; principal cannot be reduced for interest.',
    'invalid-interest-period': 'Interest calculation rejected: the period end precedes the period start.',
    'invalid-rate-dates': 'Treasury rate rejected: the auction or retrieval date is not a valid date.',
    'invalid-yield-percent': 'Treasury rate rejected: the yield percent must be a finite number from 0 up to but not including 10000.',
    'invalid-reconciliation-period': 'Reconciliation rejected: the period end precedes the period start.',
    'cannot-reverse-reversal': 'Reversal rejected: reversal and correction transactions cannot themselves be reversed.',
    'interest-payment-idempotency-conflict': 'Interest payment rejected: this idempotency key was already used with different payment details.',
    'interest-period-not-found': 'Interest payment rejected because the selected accrual period does not belong to the account.',
    'exceeds-period-interest': 'Interest payment exceeds the unpaid amount for the selected accrual period.',
    'interest-payment-required': 'Final principal refund blocked until accrued interest payable is fully paid or corrected.',
    'insufficient-principal': 'Refund exceeds available contractor escrow principal.',
    'refund-requires-documented-termination': 'Refund refused: the closure ceremony documenting the termination must complete first. Escrow refunds are the terminal disbursement of the closing lifecycle — use Close Account to document the termination and compute the refund deadlines before recording any refund.',
    'insufficient-maintenance-principal': 'Maintenance disbursement exceeds available contractor maintenance reserve principal.',
    'not-maintenance-reserve': 'Maintenance disbursements are limited to maintenance reserve accounts.',
    'escrow-account-not-found': 'Escrow account not found in this organization.',
    'supporting-document-not-found': 'Supporting document was not found in this organization.',
    'supporting-document-scope': 'Supporting document must belong to the same contractor as the reserve account.',
    'supporting-document-scan': 'Supporting document must have a clean or not-required malware scan result.',
    'maintenance-disbursement-idempotency-conflict': 'That maintenance disbursement idempotency key was already used with different details.',
    'escrow-journal-not-found': 'The original escrow journal required for reversal was not found.',
    'transaction-not-found': 'Escrow transaction not found.',
    'account-not-found': 'Escrow account not found.',
    'reversal-already-exists': 'A reversal already exists for that escrow transaction.',
    'reversal-would-negative-balance': 'Reversal rejected because it would make principal or interest negative.',
    'separation-of-duties': 'The approving user and posting user must be different people.',
    'invalid-posting-user': 'Posting user must be an active user with ledger posting permission.',
    'invalid-preparer-user': 'Preparer user must be an active user with ledger preparation permission.',
    'closed-or-missing-period': 'No open accounting period exists for that transaction date.'
  };
  const uuidParam = (key: string) => {
    const value = typeof params[key] === 'string' ? params[key] : null;
    return value && isUuidString(value) ? value : null;
  };
  const verification = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const rateId = uuidParam('rate');
    const interestId = uuidParam('interest');
    const interestPaymentId = uuidParam('interest_payment');
    const closingId = uuidParam('closing');
    const refundId = uuidParam('refund');
    const reversalId = uuidParam('reversal');
    const reconciliationId = uuidParam('reconciliation');
    const maintenanceDisbursementId = uuidParam('maintenance_disbursement');
    const [rate, interest, interestPayment, closing, refund, reversal, reconciliation, maintenanceDisbursement] = await Promise.all([
      rateId ? db.query<{ id: string }>(`select id from treasury_rate_records where id=$1 and organization_id=$2 limit 1`, [rateId, context.organizationId]) : Promise.resolve({ rows: [] as { id: string }[] }),
      interestId ? db.query<{ id: string }>(`select id from escrow_interest_periods where id=$1 and organization_id=$2 limit 1`, [interestId, context.organizationId]) : Promise.resolve({ rows: [] as { id: string }[] }),
      interestPaymentId ? db.query<{ id: string }>(`select t.id from escrow_transactions t join escrow_interest_postings ep on ep.escrow_transaction_id=t.id and ep.organization_id=t.organization_id and ep.posting_type='payment' where t.id=$1 and t.organization_id=$2 and t.transaction_type='interest_payment' limit 1`, [interestPaymentId, context.organizationId]) : Promise.resolve({ rows: [] as { id: string }[] }),
      closingId ? db.query<{ id: string }>(`select id from escrow_accounts where id=$1 and organization_id=$2 and status in ('closing','closed') and termination_date is not null and final_accounting_document_id is not null limit 1`, [closingId, context.organizationId]) : Promise.resolve({ rows: [] as { id: string }[] }),
      refundId ? db.query<{ id: string }>(`select id from escrow_transactions where id=$1 and organization_id=$2 and transaction_type='refund' limit 1`, [refundId, context.organizationId]) : Promise.resolve({ rows: [] as { id: string }[] }),
      reversalId ? db.query<{ id: string }>(`select id from escrow_transactions where id=$1 and organization_id=$2 and reversal_of_id is not null and transaction_type in ('interest_accrual_reversal','interest_payment_reversal','correction') limit 1`, [reversalId, context.organizationId]) : Promise.resolve({ rows: [] as { id: string }[] }),
      reconciliationId ? db.query<{ id: string }>(`select id from reconciliation_records where id=$1 and organization_id=$2 and reconciliation_type ilike '%escrow%' limit 1`, [reconciliationId, context.organizationId]) : Promise.resolve({ rows: [] as { id: string }[] }),
      maintenanceDisbursementId ? db.query<{ id: string }>(`select id from escrow_transactions where id=$1 and organization_id=$2 and transaction_type='maintenance_disbursement' limit 1`, [maintenanceDisbursementId, context.organizationId]) : Promise.resolve({ rows: [] as { id: string }[] })
    ]);
    return {
      rate: Boolean(rate.rows[0]),
      interest: Boolean(interest.rows[0]),
      interestPayment: Boolean(interestPayment.rows[0]),
      closing: Boolean(closing.rows[0]),
      refund: Boolean(refund.rows[0]),
      reversal: Boolean(reversal.rows[0]),
      reconciliation: Boolean(reconciliation.rows[0]),
      maintenanceDisbursement: Boolean(maintenanceDisbursement.rows[0])
    };
  });
  const successMessage = verification.maintenanceDisbursement ? 'Synthetic maintenance reserve disbursement recorded; no real funds moved.' : verification.interest ? 'Provisional Treasury-based interest calculated and journal-posted.' : verification.interestPayment ? 'Synthetic interest payment recorded; no real funds moved.' : verification.closing ? 'Synthetic termination refund workflow started.' : verification.refund ? 'Synthetic escrow refund recorded; no real funds moved.' : verification.reversal ? 'Escrow reversal recorded.' : verification.reconciliation ? 'Escrow reconciliation recorded.' : verification.rate ? 'Treasury rate evidence recorded.' : null;
  const transactionRows = data.transactions.rows.map((row) => ({
    id: row.id,
    searchText: [row.legal_name, row.account_type, row.transaction_date, row.transaction_type, row.description].filter(Boolean).join(' '),
    sortValues: [row.legal_name, row.account_type, row.transaction_date, row.transaction_type, Number(row.amount_cents), Number(row.principal_effect_cents), Number(row.interest_effect_cents), row.description ?? '', ''],
    cells: [
      row.legal_name, row.account_type, row.transaction_date, row.transaction_type, money(row.amount_cents), money(row.principal_effect_cents), money(row.interest_effect_cents), row.description ?? '—',
      context.permissions.has('escrow.post_draft') ? <form key={row.id} action={reverseEscrowTransactionAction}><input type="hidden" name="transactionId" value={row.id} /><ConfirmSubmitButton className="text-primary" confirmLabel="Confirm reversal" message="Reverse this escrow transaction? The original transaction remains immutable and a reversal will be recorded only if balances remain valid.">Reverse</ConfirmSubmitButton></form> : '—'
    ]
  }));
  return <div className="space-y-6">
    <div><Pill tone="red">Real escrow contributions and disbursements disabled</Pill><h1 className="mt-3 text-3xl font-bold">Escrow and Reserves</h1><p className="mt-2 max-w-4xl text-sm text-muted">Synthetic contractor-owned escrow/reserve accounting. Principal remains a contractor liability, never carrier revenue. Interest calculations are provisional pending counsel-approved production methodology.</p><RefusalBanner errorKey={params.error} keyedCopy={errorMessages} />{params.error === 'privileged-step-up-required' || params.error === 'step-up-invalid' ? <StepUpForm actionClass="financial_approval" returnPath="/escrow-reserves" /> : null}{params.error === 'enforcement-notice-unavailable' ? <p className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-800">The action was refused by a control, but the detailed refusal notice could not be recorded. Nothing was written.</p> : null}{flashMessage ? <p className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-800">{flashMessage}</p> : null}{successMessage ? <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">{successMessage}</p> : null}</div>

    <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
      <Card title="Escrow principal"><div className="text-2xl font-bold">{money(totals.principal)}</div><p className="text-xs text-muted">synthetic contractor liability</p></Card>
      <Card title="Interest payable"><div className="text-2xl font-bold">{money(totals.interestPayable)}</div><p className="text-xs text-muted">separate from principal</p></Card>
      <Card title="Interest paid"><div className="text-2xl font-bold">{money(totals.interestPaid)}</div><p className="text-xs text-muted">synthetic payment history</p></Card>
      <Card title="Funding status"><div className="text-2xl font-bold">{totals.principal >= 0 ? 'funded' : 'exception'}</div><p className="text-xs text-muted">no negative principal fabricated</p></Card>
      <Card title="Pending refunds"><div className="text-2xl font-bold">{totals.pendingRefunds}</div><p className="text-xs text-muted">termination workflows</p></Card>
      <Card title="Overdue refunds"><div className="text-2xl font-bold">{totals.overdueRefunds}</div><p className="text-xs text-muted">legal deadlines never extended</p></Card>
    </div>

    <div className="grid gap-5 xl:grid-cols-2">
      {context.permissions.has('escrow.verify_interest') ? <Card title="Record official Treasury rate evidence">
        <form action={recordTreasuryRateAction} className="grid gap-3 md:grid-cols-2">
          <Field label="Auction date"><input className={inputClass} name="auctionDate" type="date" required /></Field>
          <Field label="Security term"><input className={inputClass} name="securityTerm" placeholder="13-week Treasury bill" required /></Field>
          <Field label="Yield percent"><input className={inputClass} name="yieldPercent" inputMode="decimal" placeholder="5.000000" required /></Field>
          <Field label="Source record identifier"><input className={inputClass} name="sourceRecordIdentifier" required /></Field>
          <Field label="Official source URL"><input className={inputClass} name="sourceUrl" type="url" required /></Field>
          <Field label="Retrieval date"><input className={inputClass} name="retrievalDate" type="date" required /></Field>
          <div className="flex items-end"><button className={buttonClass} type="submit">Record rate</button></div>
        </form>
      </Card> : null}
      {context.permissions.has('escrow.post_draft') ? <Card title="Calculate provisional Treasury-based interest">
        <form action={calculateEscrowInterestAction} className="grid gap-3 md:grid-cols-2">
          <Field label="Escrow account"><select className={inputClass} name="escrowAccountId" required>{data.accounts.rows.map((row) => <option key={row.id} value={row.id}>{row.legal_name} — {row.account_type}</option>)}</select></Field>
          <Field label="Treasury rate"><select className={inputClass} name="treasuryRateRecordId" required>{data.rates.rows.map((row) => <option key={row.id} value={row.id}>{row.security_term} {row.yield_percent}% ({row.auction_date})</option>)}</select></Field>
          <Field label="Journal preparer"><select className={inputClass} name="preparedByUserId" required>{data.postingUsers.rows.map((user) => <option key={user.id} value={user.id}>{user.full_name}</option>)}</select></Field>
          <Field label="Journal poster"><select className={inputClass} name="postingUserId" required>{data.postingUsers.rows.map((user) => <option key={user.id} value={user.id}>{user.full_name}</option>)}</select></Field>
          <Field label="Period start"><input className={inputClass} name="periodStart" type="date" required /></Field>
          <Field label="Period end exclusive"><input className={inputClass} name="periodEnd" type="date" required /></Field>
          <div className="flex items-end"><button className={buttonClass} type="submit">Calculate interest</button></div>
          <p className="text-xs text-muted md:col-span-2">Actual daily closing principal, actual/actual leap-year denominator, simple interest, exact rational arithmetic, one final half-up cent rounding. Production use remains counsel-gated.</p>
        </form>
      </Card> : null}
    </div>

    {context.permissions.has('escrow.reconcile') ? <Card title="Run escrow ledger reconciliation">
      <form action={reconcileEscrowAction} className="flex flex-wrap items-end gap-3">
        <Field label="Scope"><select className={inputClass} name="escrowAccountId"><option value="">All reserve accounts</option>{data.accounts.rows.map((row) => <option key={row.id} value={row.id}>{row.legal_name} — {row.account_type}</option>)}</select></Field>
        <Field label="Period start"><input className={inputClass} name="periodStart" type="date" required /></Field>
        <Field label="Control as-of/end date"><input className={inputClass} name="periodEnd" type="date" required /></Field>
        <button className={buttonClass} type="submit">Reconcile principal and interest</button>
      </form>
      <p className="mt-2 text-xs text-muted">Compares append-only escrow subledger control totals with posted general-ledger balances. Variances remain visible as exceptions; they are never silently plugged.</p>
    </Card> : null}

    <Card title="Individual escrow and reserve accounts"><DataTable caption="Escrow accounts" tableKey="escrow-accounts" headers={['Contractor', 'Account', 'Status', 'Principal', 'Interest payable', 'Interest paid', 'Refund deadline/status', 'Actions']} rows={data.accounts.rows.length ? data.accounts.rows.map((row) => [
      row.legal_name, row.account_type, <span key={row.id}><Pill tone={row.status === 'closed' ? 'green' : row.status === 'closing' ? 'amber' : 'blue'}>{row.status}</Pill>{row.synthetic ? <><br /><Pill tone="amber">synthetic</Pill></> : null}</span>, money(row.principal_cents), money(row.interest_payable_cents), money(row.interest_paid_cents), <span key={`${row.id}-deadline`}>internal {row.internal_refund_due_date ?? '—'}<br />legal {row.legal_refund_due_date ?? '—'}<br />{row.refund_status}</span>,
      <span key={`${row.id}-actions`} className="text-xs text-muted">Use account actions below</span>
    ]) : [['—', 'No escrow accounts yet', '—', '—', '—', '—', '—', '—']]} /></Card>



    <Card title="Account actions"><div className="grid gap-4 xl:grid-cols-2">
      {data.accounts.rows.map((row) =>           <section key={row.id} className="min-w-0 rounded-lg border border-border p-3"><h3 className="break-words font-semibold">{row.legal_name} — {row.account_type}</h3><div className="mt-2 space-y-2">
        {context.permissions.has('escrow.approve_disbursement') ? <>
          <form data-account-name={row.legal_name} data-action="pay-interest" data-account-type={row.account_type} action={payEscrowInterestAction} className="flex min-w-0 flex-wrap gap-1"><input type="hidden" name="escrowAccountId" value={row.id} /><input type="hidden" name="idempotencyKey" value={randomUUID()} /><select aria-label="Interest period" className="input-compact min-w-0 max-w-full" name="escrowInterestPeriodId" required>{data.periods.rows.filter((period) => period.escrow_account_id === row.id).map((period) => <option key={period.id} value={period.id}>{period.period_start} – {period.period_end}</option>)}</select><select aria-label="Preparer user" className="input-compact min-w-0 max-w-full" name="preparedByUserId" required>{data.postingUsers.rows.map((user) => <option key={user.id} value={user.id}>{user.full_name}</option>)}</select><select aria-label="Posting user" className="input-compact min-w-0 max-w-full" name="postingUserId" required>{data.postingUsers.rows.map((user) => <option key={user.id} value={user.id}>{user.full_name}</option>)}</select><input aria-label="Interest payment cents" className="w-24 input-compact" name="amountCents" placeholder="cents" required /><input aria-label="Interest payment date" className="input-compact" name="paymentDate" type="date" required /><button className="text-primary" type="submit">Pay interest</button></form>
          <form data-account-name={row.legal_name} data-action="refund" data-account-type={row.account_type} action={processEscrowRefundAction} className="flex min-w-0 flex-wrap gap-1"><input type="hidden" name="escrowAccountId" value={row.id} /><select aria-label="Preparer user" className="input-compact min-w-0 max-w-full" name="preparedByUserId" required>{data.postingUsers.rows.map((user) => <option key={user.id} value={user.id}>{user.full_name}</option>)}</select><select aria-label="Posting user" className="input-compact min-w-0 max-w-full" name="postingUserId" required>{data.postingUsers.rows.map((user) => <option key={user.id} value={user.id}>{user.full_name}</option>)}</select><input aria-label="Refund cents" className="w-24 input-compact" name="amountCents" placeholder="cents" required /><input aria-label="Refund date" className="input-compact" name="refundDate" type="date" required /><button className="text-primary" type="submit">Record refund</button></form>
          {row.account_type === 'maintenance_reserve' && row.status === 'open' ? (data.supportingDocuments.rows.filter((document) => document.contractor_id === row.contractor_id).length ? <form data-account-name={row.legal_name} data-action="maintenance-disbursement" data-account-type={row.account_type} action={processMaintenanceDisbursementAction} className="flex min-w-0 flex-wrap gap-1"><input type="hidden" name="escrowAccountId" value={row.id} /><input type="hidden" name="idempotencyKey" value={randomUUID()} /><select aria-label="Supporting document" className="input-compact min-w-0 max-w-full" name="supportingDocumentId" required><option value="">Select supporting document</option>{data.supportingDocuments.rows.filter((document) => document.contractor_id === row.contractor_id).map((document) => <option key={document.id} value={document.id}>{document.original_filename}</option>)}</select><select aria-label="Preparer user" className="input-compact min-w-0 max-w-full" name="preparedByUserId" required>{data.postingUsers.rows.map((user) => <option key={user.id} value={user.id}>{user.full_name}</option>)}</select><select aria-label="Posting user" className="input-compact min-w-0 max-w-full" name="postingUserId" required>{data.postingUsers.rows.map((user) => <option key={user.id} value={user.id}>{user.full_name}</option>)}</select><input aria-label="Maintenance disbursement cents" className="w-24 input-compact" name="amountCents" placeholder="cents" required /><input aria-label="Maintenance disbursement date" className="input-compact" name="disbursementDate" type="date" required /><input aria-label="Maintenance disbursement description" className="input-compact min-w-0 max-w-full" name="description" placeholder="repair invoice/reference" /><button className="text-primary" type="submit">Record maintenance disbursement</button></form> : <p className="text-xs text-muted">No clean contractor-scoped supporting documents are available for maintenance disbursement.</p>) : null}
        </> : null}
        {row.status === 'open' && context.permissions.has('escrow.post_draft') ? <form data-account-name={row.legal_name} data-action="close" data-account-type={row.account_type} action={closeEscrowAccountAction} className="flex min-w-0 flex-wrap gap-1"><input type="hidden" name="escrowAccountId" value={row.id} /><input aria-label="Termination date" className="input-compact" name="terminationDate" type="date" required /><button className="text-primary" type="submit">Start termination refund</button></form> : null}
          </div></section>)}
    </div></Card>

    <div className="grid gap-5 xl:grid-cols-2">
      <Card title="Interest periods and methodology"><DataTable headers={['Contractor', 'Account', 'Period', 'Rate', 'Interest', 'Methodology']} rows={data.periods.rows.length ? data.periods.rows.map((row) => [row.legal_name, row.account_type, `${row.period_start} – ${row.period_end}`, `${row.applicable_rate_percent}% ${row.day_count_convention}`, money(row.interest_cents), row.methodology_status]) : [['—', 'No interest periods yet', '—', '—', '—', '—']]} totalCount={data.periodsTotalCount} /></Card>
      <Card title="Treasury source records"><DataTable headers={['Auction', 'Term', 'Yield', 'Source record', 'Retrieved']} rows={data.rates.rows.length ? data.rates.rows.map((row) => [row.auction_date, row.security_term, `${row.yield_percent}%`, <a key={row.id} className="text-primary" href={row.source_url}>{row.source_record_identifier}</a>, row.retrieval_date]) : [['—', 'No Treasury rates recorded', '—', '—', '—']]} totalCount={data.ratesTotalCount} /></Card>
    </div>

    <Card title="Escrow reconciliation status"><DataTable headers={['Type', 'Period', 'Subledger source', 'General ledger', 'Variance', 'Status']} rows={data.reconciliations.rows.length ? data.reconciliations.rows.map((row) => [row.reconciliation_type, `${row.period_start} – ${row.period_end}`, money(row.source_control_total_cents), money(row.ledger_control_total_cents), money(row.variance_cents), row.status]) : [['—', 'No escrow reconciliation records yet', '—', '—', '—', '—']]} totalCount={data.reconciliationsTotalCount} /></Card>

    <Card title="Account transaction history" subtitle="Search, filter, sort, paginate and review correction controls without hiding financial detail"><InteractiveTable tableKey="escrow-transactions" caption="Escrow account transaction history" headers={['Contractor', 'Account', 'Date', 'Type', 'Amount', 'Principal effect', 'Interest effect', 'Description', 'Correction']} rows={transactionRows} totalCount={data.transactionsTotalCount} emptyMessage="No escrow transactions match the current view" /></Card>
  </div>;
}
