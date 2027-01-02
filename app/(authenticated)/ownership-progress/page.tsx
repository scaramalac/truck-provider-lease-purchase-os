import { randomUUID } from 'node:crypto';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { createPurchaseScheduleAction, recordPurchasePaymentAction, recordTitleTransferEventAction } from '@/lib/actions/lifecycle';
import { formatCents, purchaseScheduleSummary } from '@/lib/lifecycle';
import { buttonClass, Card, DataTable, Field, inputClass, MetricCard, PageHeader, Pill } from '@/components/ui/primitives';
import { BadgeDollarSign, FileCheck2, ShieldCheck, Truck } from 'lucide-react';
import { RefusalBanner } from '@/components/refusal-banner';
import { StepUpForm } from '@/components/step-up-form';
import { isUuidString } from '@/lib/validation-guards';

export default async function OwnershipProgressPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const context = await requireManagementContext('purchase.read');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const contracts = await db.query(`select ci.id,c.legal_name,ci.status,ci.transaction_type from contract_instances ci join contractors c on c.id=ci.contractor_id and c.organization_id=ci.organization_id order by ci.created_at desc limit 100`);
    const equipment = await db.query(`select id,unit_type,unit_number,model_year,condition_status from equipment_units order by unit_number`);
    const schedules = await db.query(`select ps.*,c.legal_name,eu.unit_number,eu.unit_type,ci.status contract_status from purchase_schedules ps join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id join contractors c on c.id=ci.contractor_id and c.organization_id=ci.organization_id join equipment_units eu on eu.id=ps.equipment_unit_id and eu.organization_id=ps.organization_id order by ps.created_at desc`);
    const payments = await db.query(`select * from purchase_payment_events order by payment_date desc,created_at desc limit 100`);
    const paymentsCountResult = await db.query(`select count(*)::text as total from purchase_payment_events`);
    const paymentsParsedTotal = Number(paymentsCountResult.rows[0]?.total ?? 0);
    const paymentsTotalCount = paymentsParsedTotal > 0 || payments.rows.length === 0 ? paymentsParsedTotal : undefined;
    const paymentTotals = await db.query(`select purchase_schedule_id,coalesce(sum(amount_cents),0)::text amount_cents,coalesce(sum(principal_cents),0)::text principal_cents,coalesce(sum(interest_cents),0)::text interest_cents,coalesce(sum(fee_cents),0)::text fee_cents from purchase_payment_events group by purchase_schedule_id`);
    const installments = await db.query(`select * from purchase_schedule_installments order by purchase_schedule_id,installment_number limit 100`);
    const installmentsCountResult = await db.query(`select count(*)::text as total from purchase_schedule_installments`);
    const installmentsParsedTotal = Number(installmentsCountResult.rows[0]?.total ?? 0);
    const installmentsTotalCount = installmentsParsedTotal > 0 || installments.rows.length === 0 ? installmentsParsedTotal : undefined;
    const installmentAdjustments = await db.query(`select purchase_schedule_id,coalesce(sum(scheduled_amount_cents) filter(where status='void'),0)::text voided_installment_cents from purchase_schedule_installments group by purchase_schedule_id`);
    const acquisitions = await db.query(`select a.id,eu.unit_number,a.acquisition_date::text,a.total_landed_cost_cents,a.status from equipment_acquisition_records a left join equipment_units eu on eu.id=a.equipment_unit_id and eu.organization_id=a.organization_id order by a.created_at desc limit 100`);
    const titleEvents = await db.query(`select t.*,c.legal_name,eu.unit_number from title_transfer_events t join purchase_schedules ps on ps.id=t.purchase_schedule_id and ps.organization_id=t.organization_id join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id join contractors c on c.id=ci.contractor_id and c.organization_id=ci.organization_id join equipment_units eu on eu.id=ps.equipment_unit_id and eu.organization_id=ps.organization_id order by t.created_at desc limit 100`);
    const titleEventsCountResult = await db.query(`select count(*)::text as total from title_transfer_events t join purchase_schedules ps on ps.id=t.purchase_schedule_id and ps.organization_id=t.organization_id join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id join contractors c on c.id=ci.contractor_id and c.organization_id=ci.organization_id join equipment_units eu on eu.id=ps.equipment_unit_id and eu.organization_id=ps.organization_id`);
    const titleEventsParsedTotal = Number(titleEventsCountResult.rows[0]?.total ?? 0);
    const titleEventsTotalCount = titleEventsParsedTotal > 0 || titleEvents.rows.length === 0 ? titleEventsParsedTotal : undefined;
    const uuidParam = (key: string) => typeof params[key] === 'string' && isUuidString(params[key]) ? params[key]! : null;
    const scheduleRef = uuidParam('schedule');
    const paymentRef = uuidParam('payment');
    const titleEventRef = uuidParam('titleEvent');
    const scheduleVerified = scheduleRef ? (await db.query(`select id from purchase_schedules where id=$1 and organization_id=$2 limit 1`, [scheduleRef, context.organizationId])).rows.length > 0 : false;
    const paymentVerified = paymentRef ? (await db.query(`select id from purchase_payment_events where id=$1 and organization_id=$2 limit 1`, [paymentRef, context.organizationId])).rows.length > 0 : false;
    const titleEventVerified = titleEventRef ? (await db.query(`select id from title_transfer_events where id=$1 and organization_id=$2 limit 1`, [titleEventRef, context.organizationId])).rows.length > 0 : false;
    return { contracts: contracts.rows, equipment: equipment.rows, schedules: schedules.rows, payments: payments.rows, paymentsTotalCount, paymentTotals: paymentTotals.rows, installments: installments.rows, installmentsTotalCount, installmentAdjustments: installmentAdjustments.rows, titleEvents: titleEvents.rows, titleEventsTotalCount, acquisitions: acquisitions.rows, scheduleVerified, paymentVerified, titleEventVerified };
  });
  const paymentTotalsByScheduleId = new Map(data.paymentTotals.map((row) => [row.purchase_schedule_id, row]));
  const voidedInstallmentByScheduleId = new Map(data.installmentAdjustments.map((row) => [row.purchase_schedule_id, Number(row.voided_installment_cents)]));
  const summaryForSchedule = (row: (typeof data.schedules)[number]) => {
    const totals = paymentTotalsByScheduleId.get(row.id);
    const payments = totals ? [{ amountCents: Number(totals.amount_cents), principalCents: Number(totals.principal_cents), interestCents: Number(totals.interest_cents), feeCents: Number(totals.fee_cents) }] : [];
    return purchaseScheduleSummary({ agreedEquipmentValueCents: Number(row.agreed_equipment_value_cents), initialPaymentCents: Number(row.initial_payment_cents), weeklyPaymentCents: Number(row.weekly_payment_cents), termWeeks: Number(row.term_weeks), deferredPaymentWeeks: Number(row.deferred_payment_weeks), financingChargeCents: Number(row.financing_charge_cents), purchaseOptionCents: Number(row.purchase_option_cents), residualObligationCents: Number(row.residual_obligation_cents), contractualMaturityDate: row.contractual_maturity_date?.toISOString?.() ?? row.contractual_maturity_date, projectedOwnershipDate: row.projected_ownership_date?.toISOString?.() ?? row.projected_ownership_date, voidedInstallmentCents: voidedInstallmentByScheduleId.get(row.id) ?? 0 }, payments);
  };
  const ownershipMetrics = data.schedules.reduce((summary, row) => {
    const scheduleSummary = summaryForSchedule(row);
    summary.outstandingPrincipal += scheduleSummary.remainingPrincipal;
    summary.principalPaid += scheduleSummary.principalPaid;
    summary.active += row.status === 'active' ? 1 : 0;
    summary.completed += row.status === 'completed' ? 1 : 0;
    return summary;
  }, { outstandingPrincipal: 0, principalPaid: 0, active: 0, completed: 0 });
  const refusalCopy: Record<string, string> = {
    'payment-allocation': 'Payment rejected: principal + financing/interest + fees must exactly equal the payment amount.',
    'duplicate-purchase-schedule': 'Schedule rejected: a purchase schedule already exists for that contract.',
    'invalid-schedule-reference': 'Schedule rejected: the schedule references a record that does not exist — refresh and retry.',
    'nonzero-finance-charge-legacy-only': 'Schedule rejected: a nonzero financing charge is permitted only on legacy financing schedules.',
    'inconsistent-schedule': 'Schedule rejected: weekly payment × term must exactly equal financed principal plus financing charges.',
    'payment-idempotency-conflict': 'Payment rejected: this one-time request key was already used with different payment details.',
    'payment-conflict': 'Payment rejected: the payment conflicts with an existing source reference or one-time request. No duplicate accounting effect was created.',
    'payment-invalid': 'Payment rejected: use a valid ISO date, safe integer cent amounts, an allowed source reference, and a valid one-time request key.',
    'title-event-idempotency-conflict': 'Title-transfer milestone rejected: this one-time request key was already used with different event details.',
    'title-event-invalid': 'Title-transfer milestone rejected: check the schedule, event type, status, notes, and one-time request key.',
    'purchase-schedule-not-found': 'Title-transfer milestone rejected because the purchase schedule was not found in this organization.',
  };
  return <div className="space-y-6">
    <PageHeader eyebrow={<Pill tone="amber">Synthetic purchase-progress modeling only</Pill>} title="Ownership and purchase balance management" description="Tracks purchase price, schedule, deferrals, installments, actual payment allocation, remaining obligations, payoff, lien release and title-transfer status. Payment progress is not characterized as vested ownership equity unless the counsel-approved transaction structure supports it." />
    <RefusalBanner errorKey={params.error} keyedCopy={refusalCopy} className="rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-foreground" />
    {params.error === 'privileged-step-up-required' || params.error === 'step-up-invalid' ? <StepUpForm actionClass="financial_approval" returnPath="/ownership-progress" /> : null}
    
    {params.duplicate === 'payment' ? <p className="rounded-2xl border border-primary/30 bg-primary/10 p-3 text-sm text-foreground">Duplicate payment retry recognized. The original append-only payment was preserved and no second accounting effect was created.</p> : null}

    {params.duplicate === 'title-event' ? <p className="rounded-2xl border border-primary/30 bg-primary/10 p-3 text-sm text-foreground">Duplicate title-transfer milestone retry recognized. The original event and any credit resolution were preserved without a second effect.</p> : null}

    {data.scheduleVerified ? <p className="rounded-2xl border border-success/30 bg-success/10 p-3 text-sm text-foreground">Purchase schedule created with its installment stream.</p> : null}
    {data.paymentVerified ? <p className="rounded-2xl border border-success/30 bg-success/10 p-3 text-sm text-foreground">Purchase payment recorded with exact installment allocation.</p> : null}
    {data.titleEventVerified ? <p className="rounded-2xl border border-success/30 bg-success/10 p-3 text-sm text-foreground">Title-transfer milestone recorded.</p> : null}

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Active schedules" value={ownershipMetrics.active} detail={`${data.schedules.length} total synthetic schedules`} tone="blue" icon={<Truck className="h-5 w-5" />} />
      <MetricCard label="Principal reduced" value={formatCents(ownershipMetrics.principalPaid)} detail="capital recovery allocation, not profit" tone="green" icon={<BadgeDollarSign className="h-5 w-5" />} />
      <MetricCard label="Outstanding principal" value={formatCents(ownershipMetrics.outstandingPrincipal)} detail="remaining contractual principal" tone="cyan" icon={<ShieldCheck className="h-5 w-5" />} />
      <MetricCard label="Completed schedules" value={ownershipMetrics.completed} detail="title controls still apply" tone="violet" icon={<FileCheck2 className="h-5 w-5" />} />
    </div>

    <Card title="Create synthetic purchase schedule — zero prepayment penalty preserved">
      <form action={createPurchaseScheduleAction} className="grid gap-3 md:grid-cols-4 xl:grid-cols-6">
        <Field label="Contract"><select className={inputClass} name="contractInstanceId">{data.contracts.map((row) => <option key={row.id} value={row.id}>{row.legal_name} — {row.status}</option>)}</select></Field>
        <Field label="Equipment"><select className={inputClass} name="equipmentUnitId">{data.equipment.map((row) => <option key={row.id} value={row.id}>{row.unit_number} ({row.unit_type})</option>)}</select></Field>
        <Field label="Agreed value cents"><input className={inputClass} name="agreedEquipmentValueCents" type="number" min="0" required /></Field>
        <Field label="Initial payment cents"><input className={inputClass} name="initialPaymentCents" type="number" min="0" defaultValue="0" /></Field>
        <Field label="Weekly payment cents"><input className={inputClass} name="weeklyPaymentCents" type="number" min="0" required /></Field>
        <Field label="Term weeks"><input className={inputClass} name="termWeeks" type="number" min="1" max="260" required /></Field>
        <Field label="Deferred weeks"><input className={inputClass} name="deferredPaymentWeeks" type="number" min="0" defaultValue="0" /></Field>
        <Field label="Financing charge cents"><input className={inputClass} name="financingChargeCents" type="number" min="0" defaultValue="0" /></Field>
        <Field label="Purchase option cents"><input className={inputClass} name="purchaseOptionCents" type="number" min="0" defaultValue="0" /></Field>
        <Field label="Residual obligation cents"><input className={inputClass} name="residualObligationCents" type="number" min="0" defaultValue="0" /></Field>
        <Field label="Transaction structure"><select className={inputClass} name="transactionStructure"><option value="counsel_unresolved">Counsel unresolved</option><option value="true_lease">True lease</option><option value="purchase_option_lease">Purchase-option lease</option><option value="secured_financing">Secured financing</option></select></Field>
        <Field label="Equipment Group acquisition"><select className={inputClass} name="equipmentAcquisitionRecordId"><option value="">Not linked</option>{data.acquisitions.map((row) => <option key={row.id} value={row.id}>{row.unit_number ?? 'unassigned unit'} — {formatCents(row.total_landed_cost_cents)} landed</option>)}</select></Field>
        <label className="flex items-end gap-2 pb-2 text-sm font-medium"><input type="checkbox" name="inHouseFinancing" /> Equipment Group in-house financing</label>
        <div className="flex items-end"><button className={buttonClass} type="submit">Create schedule</button></div>
      </form>
    </Card>

    <Card title="Purchase schedules and ownership balances">
      <DataTable headers={['Contractor/equipment', 'Structure/legal status', 'Purchase price', 'Required obligation', 'Paid/principal', 'Remaining principal', 'Remaining obligation', 'Progress', 'Projected ownership', 'Title status']} rows={data.schedules.map((row) => {
        const summary = summaryForSchedule(row);
        return [
          `${row.legal_name} / ${row.unit_number}`, `${row.transaction_structure} / ${row.legal_characterization_status}${row.in_house_financing ? ` / EG in-house rate-eq ${(Number(row.effective_annual_rate_equivalent_bps ?? 0) / 100).toFixed(2)}%` : ''}`, formatCents(row.agreed_equipment_value_cents), <span key={`${row.id}-obligation`}>{formatCents(summary.adjustedContractualObligation)}{summary.voidedInstallmentCents ? <span className="block text-[11px] text-muted">original {formatCents(summary.totalContractualObligation)} · voided {formatCents(summary.voidedInstallmentCents)}</span> : null}</span>, `${formatCents(summary.paidAmount)} / ${formatCents(summary.principalPaid)}`, formatCents(summary.remainingPrincipal), formatCents(summary.remainingContractualObligation), `${summary.paymentProgressPercent}% contractual / ${summary.ownershipProgressPercent}% principal`, summary.projectedOwnershipDate?.slice(0, 10) ?? '—', row.title_transfer_status
        ];
      })} />
    </Card>

    <div className="grid gap-4 xl:grid-cols-2">
      <Card title="Record synthetic actual payment — append-only allocation">
        <form action={recordPurchasePaymentAction} className="grid gap-3 md:grid-cols-3">
          <input type="hidden" name="idempotencyKey" value={randomUUID()} />
          <select className={inputClass} name="purchaseScheduleId" aria-label="Purchase schedule">{data.schedules.map((row) => <option key={row.id} value={row.id}>{row.legal_name} — {row.unit_number}</option>)}</select>
          <input className={inputClass} name="paymentDate" type="date" required aria-label="Payment date" />
          <input aria-label="Payment amount cents" className={inputClass} name="amountCents" type="number" min="0" placeholder="Amount cents" required />
          <input aria-label="Payment principal cents" className={inputClass} name="principalCents" type="number" min="0" placeholder="Principal cents" required />
          <input aria-label="Payment financing or interest cents" className={inputClass} name="interestCents" type="number" min="0" defaultValue="0" placeholder="Financing/interest cents" />
          <input aria-label="Payment fee cents" className={inputClass} name="feeCents" type="number" min="0" defaultValue="0" placeholder="Fee cents" />
          <input aria-label="Synthetic source reference" className={inputClass} name="sourceReference" placeholder="Synthetic source reference" />
          <button className={buttonClass} type="submit">Record payment</button>
          <p className="text-xs text-muted md:col-span-3">Refreshing or re-rendering this form creates a new one-time request key for a deliberate new payment. To retry an uncertain submission, use the browser retry/back action so the original key is reused; exact retries do not create a second payment or accounting effect.</p>
        </form>
      </Card>
      <Card title="Record title-transfer milestone — production transfer remains disabled">
        <form action={recordTitleTransferEventAction} className="grid gap-3 md:grid-cols-3">
          <input type="hidden" name="titleEventKey" value={randomUUID()} />
          <select className={inputClass} name="purchaseScheduleId" aria-label="Purchase schedule">{data.schedules.map((row) => <option key={row.id} value={row.id}>{row.legal_name} — {row.unit_number}</option>)}</select>
          <select className={inputClass} name="eventType" aria-label="Title event">{['legal_review','final_payment_confirmed','documentation_started','lien_release','title_submitted','title_transfer_completed','title_issue'].map((value) => <option key={value} value={value}>{value}</option>)}</select>
          <select className={inputClass} name="status" aria-label="Event status">{['open','completed','blocked','rejected'].map((value) => <option key={value} value={value}>{value}</option>)}</select>
          <input aria-label="Synthetic notes or evidence reference" className={inputClass} name="notes" placeholder="Synthetic notes/evidence reference" />
          <button className={buttonClass} type="submit">Record milestone</button>
        </form>
      </Card>
    </div>

    <div className="grid gap-4 xl:grid-cols-2">
      <Card title="Payment schedule installments">
        <DataTable headers={['Schedule', '#', 'Due date', 'Scheduled', 'Principal', 'Financing', 'Status']} rows={data.installments.map((row) => { const schedule = data.schedules.find((item) => item.id === row.purchase_schedule_id); return [schedule ? `${schedule.legal_name} / ${schedule.unit_number}` : '—', row.installment_number, row.due_date?.toISOString?.().slice(0, 10) ?? String(row.due_date).slice(0, 10), formatCents(row.scheduled_amount_cents), formatCents(row.principal_cents), formatCents(row.financing_charge_cents), row.status]; })} totalCount={data.installmentsTotalCount} />
      </Card>
      <Card title="Append-only payment events">
        <DataTable headers={['Schedule', 'Date', 'Amount', 'Principal', 'Financing', 'Fees', 'Source']} rows={data.payments.map((row) => { const schedule = data.schedules.find((item) => item.id === row.purchase_schedule_id); return [schedule ? `${schedule.legal_name} / ${schedule.unit_number}` : '—', row.payment_date?.toISOString?.().slice(0, 10) ?? String(row.payment_date).slice(0, 10), formatCents(row.amount_cents), formatCents(row.principal_cents), formatCents(row.interest_cents), formatCents(row.fee_cents), row.source_reference ?? '—']; })} totalCount={data.paymentsTotalCount} />
      </Card>
    </div>

    <Card title="Title-transfer milestone history">
      <DataTable headers={['Contractor/equipment', 'Event', 'Status', 'Date', 'Notes']} rows={data.titleEvents.map((row) => [`${row.legal_name} / ${row.unit_number}`, row.event_type, row.status, row.event_date?.toISOString?.().slice(0, 10) ?? String(row.event_date).slice(0, 10), row.notes ?? '—'])} totalCount={data.titleEventsTotalCount} />
    </Card>
  </div>;
}
