import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { formatCents, purchaseScheduleSummary } from '@/lib/lifecycle';
import { Card, DataTable, MetricCard, PageHeader, Pill, secondaryButtonClass } from '@/components/ui/primitives';
import { AlertTriangle, Banknote, ClipboardCheck, FileText, ShieldCheck, Truck, UserRound, Wrench } from 'lucide-react';

function dateText(value: unknown) {
  if (!value) return '—';
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function statusTone(status: string) {
  if (['active', 'executed', 'verified', 'completed', 'resolved', 'posted'].includes(status)) return 'green' as const;
  if (['terminated', 'defaulted', 'void', 'rejected'].includes(status)) return 'red' as const;
  if (['draft', 'pending_review', 'pending_counsel', 'submitted', 'under_review', 'onboarding', 'elected_pending_activation'].includes(status)) return 'amber' as const;
  return 'blue' as const;
}

export default async function ContractorProfilePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { id } = await params;
  const query = await searchParams;
  const context = await requireManagementContext('contractor.read');
  const hasFinancialOverride = context.permissions.has('contractor.financial_sensitive.read');
  const canReadSettlements = hasFinancialOverride || context.permissions.has('settlement.read');
  const canReadEscrow = hasFinancialOverride || context.permissions.has('escrow.read');
  const canReadPurchase = hasFinancialOverride || context.permissions.has('purchase.read');
  const canReadFinancialSensitive = canReadSettlements && canReadEscrow && canReadPurchase;
  const canReadContracts = context.permissions.has('contracts.read') || canReadFinancialSensitive;
  const canReadDocuments = context.permissions.has('documents.read');
  const canReadDisputes = context.permissions.has('dispute.read');
  const canReadServices = context.permissions.has('ancillary.read');
  const canReadLifecycleEvents = canReadFinancialSensitive || canReadDisputes || context.permissions.has('contractor.onboarding.manage') || context.permissions.has('governance.read');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const emptyResult = { rows: [] as never[] };
    const contractor = await db.query(`select id,legal_name,email::text,phone,status,synthetic,onboarding_started_at::text,activated_at::text,terminated_at::text,created_at::text from contractors where organization_id=$1 and id=$2`, [context.organizationId, id]);
    if (!contractor.rows[0]) return null;
    const applications = await db.query(`select id,application_number,status,business_entity_type,dot_number,mc_number,years_experience,program_interest,submitted_at::text,reviewed_at::text from contractor_applications where organization_id=$1 and contractor_id=$2 order by submitted_at desc limit 10`, [context.organizationId, id]);
    const assignments = await db.query(`select ea.status,ea.assigned_at::text,ea.ended_at::text,eu.unit_type,eu.unit_number,eu.vin,eu.model_year,eu.make,eu.model,eu.condition_status,eu.title_status from equipment_assignments ea join equipment_units eu on eu.id=ea.equipment_unit_id and eu.organization_id=ea.organization_id where ea.organization_id=$1 and ea.contractor_id=$2 order by ea.assigned_at desc limit 30`, [context.organizationId, id]);
    const contracts = canReadContracts ? await db.query(`select ci.id,ci.status,ci.transaction_type,ci.executable,ci.executed_at::text,ci.created_at::text,po.label program_label,po.contractor_percent,po.weekly_trailer_rent_cents,po.ordinary_trailer_tires_included from contract_instances ci join program_options po on po.config_version_id=ci.config_version_id and po.organization_id=ci.organization_id and po.code=ci.program_option_code where ci.organization_id=$1 and ci.contractor_id=$2 order by ci.created_at desc limit 30`, [context.organizationId, id]) : emptyResult;
    const schedules = canReadPurchase ? await db.query(`select ps.*,eu.unit_number,eu.unit_type from purchase_schedules ps join equipment_units eu on eu.id=ps.equipment_unit_id and eu.organization_id=ps.organization_id join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id where ps.organization_id=$1 and ci.contractor_id=$2 order by ps.created_at desc limit 30`, [context.organizationId, id]) : emptyResult;
    const payments = canReadPurchase ? await db.query(`select ppe.* from purchase_payment_events ppe join purchase_schedules ps on ps.id=ppe.purchase_schedule_id and ps.organization_id=ppe.organization_id join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id where ppe.organization_id=$1 and ci.contractor_id=$2 order by ppe.payment_date desc limit 300`, [context.organizationId, id]) : emptyResult;
    const paymentTotals = canReadPurchase ? await db.query(`select ppe.purchase_schedule_id,coalesce(sum(ppe.amount_cents),0)::text amount_cents,coalesce(sum(ppe.principal_cents),0)::text principal_cents,coalesce(sum(ppe.interest_cents),0)::text interest_cents,coalesce(sum(ppe.fee_cents),0)::text fee_cents from purchase_payment_events ppe join purchase_schedules ps on ps.id=ppe.purchase_schedule_id and ps.organization_id=ppe.organization_id join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id where ppe.organization_id=$1 and ci.contractor_id=$2 group by ppe.purchase_schedule_id`, [context.organizationId, id]) : emptyResult;
    const installmentAdjustments = canReadPurchase ? await db.query(`select psi.purchase_schedule_id,coalesce(sum(psi.scheduled_amount_cents) filter(where psi.status='void'),0)::text voided_installment_cents from purchase_schedule_installments psi join purchase_schedules ps on ps.id=psi.purchase_schedule_id and ps.organization_id=psi.organization_id join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id where psi.organization_id=$1 and ci.contractor_id=$2 group by psi.purchase_schedule_id`, [context.organizationId, id]) : emptyResult;
    const settlements = canReadSettlements ? await db.query(`select id,period_start::text,period_end::text,status,gross_linehaul_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,created_at::text from settlement_statements where organization_id=$1 and contractor_id=$2 order by period_end desc limit 52`, [context.organizationId, id]) : emptyResult;
    const escrowAccounts = canReadEscrow ? await db.query(`select id,account_type,status,opened_at::text from escrow_accounts where organization_id=$1 and contractor_id=$2`, [context.organizationId, id]) : emptyResult;
    const escrowTransactions = canReadEscrow ? await db.query(`select t.*,a.account_type from escrow_transactions t join escrow_accounts a on a.id=t.escrow_account_id and a.organization_id=t.organization_id where t.organization_id=$1 and a.contractor_id=$2 order by t.transaction_date desc,t.sequence_number desc limit 300`, [context.organizationId, id]) : emptyResult;
    const escrowBalances = canReadEscrow ? await db.query(`select t.escrow_account_id,coalesce(sum(t.principal_effect_cents),0)::text principal,coalesce(sum(t.interest_effect_cents),0)::text interest_payable,coalesce(sum(t.amount_cents) filter(where t.transaction_type='interest_payment'),0)::text interest_paid from escrow_transactions t join escrow_accounts a on a.id=t.escrow_account_id and a.organization_id=t.organization_id where t.organization_id=$1 and a.contractor_id=$2 group by t.escrow_account_id`, [context.organizationId, id]) : emptyResult;
    const compliance = await db.query(`select id,record_type,status,identifier,effective_date::text,expiration_date::text,verified_at::text,(expiration_date is not null and expiration_date <= current_date + interval '45 days') expires_within_45_days from contractor_compliance_records where organization_id=$1 and contractor_id=$2 order by expiration_date nulls last,created_at desc limit 100`, [context.organizationId, id]);
    const tasks = await db.query(`select id,task_type,title,status,required_document_type,due_at::text,completed_at::text from contractor_onboarding_tasks where organization_id=$1 and contractor_id=$2 order by due_at nulls last,created_at desc limit 100`, [context.organizationId, id]);
    const documents = canReadDocuments ? await db.query(`select id,original_filename,content_type,classification,created_at::text from document_objects where organization_id=$1 and contractor_id=$2 order by created_at desc limit 100`, [context.organizationId, id]) : emptyResult;
    const disputes = canReadDisputes ? await db.query(`select id,category,subject,status,priority,resolution_summary,created_at::text,resolved_at::text from contractor_disputes where organization_id=$1 and contractor_id=$2 order by created_at desc limit 100`, [context.organizationId, id]) : emptyResult;
    const services = canReadServices ? await db.query(`select e.status,e.elected_at::text,e.effective_start::text,e.cancellation_refund_cents,c.name service_name,c.category,c.contractor_display_price_cents,c.contractor_display_billing_frequency from contractor_service_elections e join ancillary_service_catalog c on c.id=e.service_catalog_id and c.organization_id=e.organization_id where e.organization_id=$1 and e.contractor_id=$2 order by e.created_at desc limit 100`, [context.organizationId, id]) : emptyResult;
    const maintenance = canReadServices ? await db.query(`select invoice_number,service_category,description,status,selling_price_cents,covered_by_agreement,created_at::text from maintenance_service_orders where organization_id=$1 and contractor_id=$2 order by created_at desc limit 100`, [context.organizationId, id]) : emptyResult;
    const events = canReadLifecycleEvents ? await db.query(`select event_type,occurred_at::text,payload from contractor_lifecycle_events where organization_id=$1 and contractor_id=$2 order by occurred_at desc limit 100`, [context.organizationId, id]) : emptyResult;
    return { contractor: contractor.rows[0], applications: applications.rows, assignments: assignments.rows, contracts: contracts.rows, schedules: schedules.rows, payments: payments.rows, paymentTotals: paymentTotals.rows, installmentAdjustments: installmentAdjustments.rows, settlements: settlements.rows, escrowAccounts: escrowAccounts.rows, escrowTransactions: escrowTransactions.rows, escrowBalances: escrowBalances.rows, compliance: compliance.rows, tasks: tasks.rows, documents: documents.rows, disputes: disputes.rows, services: services.rows, maintenance: maintenance.rows, events: events.rows };
  });
  if (!data) notFound();

  const paymentTotalsByScheduleId = new Map(data.paymentTotals.map((row) => [row.purchase_schedule_id, row]));
  const voidedInstallmentByScheduleId = new Map(data.installmentAdjustments.map((row) => [row.purchase_schedule_id, Number(row.voided_installment_cents)]));
  const scheduleRows = data.schedules.map((schedule) => {
    const totals = paymentTotalsByScheduleId.get(schedule.id);
    const payments = totals ? [{ amountCents: Number(totals.amount_cents), principalCents: Number(totals.principal_cents), interestCents: Number(totals.interest_cents), feeCents: Number(totals.fee_cents) }] : [];
    const summary = purchaseScheduleSummary({
      agreedEquipmentValueCents: Number(schedule.agreed_equipment_value_cents), initialPaymentCents: Number(schedule.initial_payment_cents), weeklyPaymentCents: Number(schedule.weekly_payment_cents), termWeeks: Number(schedule.term_weeks), deferredPaymentWeeks: Number(schedule.deferred_payment_weeks), financingChargeCents: Number(schedule.financing_charge_cents), purchaseOptionCents: Number(schedule.purchase_option_cents), residualObligationCents: Number(schedule.residual_obligation_cents), contractualMaturityDate: dateText(schedule.contractual_maturity_date) === '—' ? null : dateText(schedule.contractual_maturity_date), projectedOwnershipDate: dateText(schedule.projected_ownership_date) === '—' ? null : dateText(schedule.projected_ownership_date), voidedInstallmentCents: voidedInstallmentByScheduleId.get(schedule.id) ?? 0
    }, payments);
    return { schedule, summary };
  });
  const principalFinanced = scheduleRows.reduce((sum, row) => sum + Math.max(0, Number(row.schedule.agreed_equipment_value_cents) - Number(row.schedule.initial_payment_cents)), 0);
  const principalPaid = scheduleRows.reduce((sum, row) => sum + row.summary.principalPaid, 0);
  const principalProgress = principalFinanced > 0 ? Math.min(100, Math.round(principalPaid / principalFinanced * 100)) : 0;
  const escrowPrincipal = data.escrowBalances.reduce((sum, row) => sum + Number(row.principal), 0);
  const escrowInterest = data.escrowBalances.reduce((sum, row) => sum + Number(row.interest_payable), 0);
  const escrowBalanceByAccountId = new Map(data.escrowBalances.map((row) => [row.escrow_account_id, row]));
  const openDisputes = data.disputes.filter((row) => ['open','under_review','resolution_proposed'].includes(row.status)).length;
  const incompleteTasks = data.tasks.filter((row) => row.status !== 'completed').length;
  const expiringCompliance = data.compliance.filter((row) => row.expires_within_45_days).length;
  const latestSettlement = data.settlements[0];
  const activeAssignments = data.assignments.filter((row) => row.status === 'active').length;
  const selectedTab = query.tab ?? 'overview';
  const tabs = [
    ['overview', 'Overview'], ['financial', 'Financial'], ['ownership', 'Ownership'], ['compliance', 'Compliance'], ['services', 'Services'], ['documents', 'Documents'], ['activity', 'Activity']
  ] as const;

  return <div className="space-y-6">
    <PageHeader
      eyebrow={<div className="flex flex-wrap items-center gap-2"><Pill tone={statusTone(data.contractor.status)}>{data.contractor.status}</Pill>{data.contractor.synthetic ? <Pill tone="amber">synthetic contractor</Pill> : null}</div>}
      title={data.contractor.legal_name}
      description={`${data.contractor.email ?? 'No email'}${data.contractor.phone ? ` · ${data.contractor.phone}` : ''} · onboarded ${dateText(data.contractor.onboarding_started_at)} · activated ${dateText(data.contractor.activated_at)}`}
      actions={<Link href="/contractors" className={secondaryButtonClass}>Back to directory</Link>}
    />

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
      <MetricCard label="Active equipment" value={activeAssignments} detail="current synthetic assignments" tone="blue" icon={<Truck className="h-5 w-5" />} />
      <MetricCard label="Latest net settlement" value={!canReadSettlements ? 'Restricted' : latestSettlement ? formatCents(latestSettlement.net_settlement_cents) : 'Insufficient data'} detail={!canReadSettlements ? 'settlement permission required' : latestSettlement ? `${latestSettlement.period_start} – ${latestSettlement.period_end}` : 'no posted or draft settlement rows'} tone="green" icon={<Banknote className="h-5 w-5" />} />
      <MetricCard label="Principal reduced" value={canReadPurchase ? formatCents(principalPaid) : 'Restricted'} detail={canReadPurchase ? `${principalProgress}% contractual progress; not vested equity` : 'purchase permission required'} tone="violet" icon={<ShieldCheck className="h-5 w-5" />} />
      <MetricCard label="Escrow principal / interest" value={canReadEscrow ? formatCents(escrowPrincipal) : 'Restricted'} detail={canReadEscrow ? `${formatCents(escrowInterest)} interest effect` : 'escrow permission required'} tone="cyan" icon={<Banknote className="h-5 w-5" />} />
      <MetricCard label="Open disputes" value={canReadDisputes ? openDisputes : 'Restricted'} detail={canReadDisputes ? 'confidential lifecycle dispute records' : 'dispute permission required'} tone="red" icon={<AlertTriangle className="h-5 w-5" />} />
      <MetricCard label="Open obligations" value={incompleteTasks + expiringCompliance} detail={`${incompleteTasks} tasks · ${expiringCompliance} compliance expiring`} tone="amber" icon={<ClipboardCheck className="h-5 w-5" />} />
    </div>

    <nav aria-label="Contractor profile sections" className="flex gap-2 overflow-x-auto rounded-2xl border border-border bg-card p-2">
      {tabs.map(([key, label]) => <Link key={key} href={`/contractors/${id}?tab=${key}`} aria-current={selectedTab === key ? 'page' : undefined} className={`whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold transition ${selectedTab === key ? 'bg-primary text-white shadow-sm' : 'text-muted hover:bg-panel hover:text-foreground'}`}>{label}</Link>)}
    </nav>

    {selectedTab === 'overview' ? <div className="grid gap-5 xl:grid-cols-2">
      <Card title="Identity, applications and program interest" subtitle="Synthetic lifecycle and qualification records"><DataTable headers={['Application','Status','Entity','DOT/MC','Experience','Program','Submitted']} rows={data.applications.length ? data.applications.map((row) => [row.application_number,<Pill key={row.id} tone={statusTone(row.status)}>{row.status}</Pill>,row.business_entity_type ?? '—',`${row.dot_number ?? '—'} / ${row.mc_number ?? '—'}`,row.years_experience ?? '—',row.program_interest ?? 'undecided',dateText(row.submitted_at)]) : [['No applications','insufficient data','—','—','—','—','—']]} /></Card>
      <Card title="Assigned equipment" subtitle="Assignments and title state"><DataTable headers={['Equipment','Unit','VIN/year','Condition','Assignment','Title']} rows={data.assignments.length ? data.assignments.map((row) => [row.unit_type,row.unit_number,`${row.vin ?? '—'} / ${row.model_year ?? '—'}`,row.condition_status,<Pill key={`${row.unit_number}-${row.assigned_at}`} tone={statusTone(row.status)}>{row.status}</Pill>,row.title_status]) : [['No assignment','—','—','—','—','—']]} /></Card>
      {canReadContracts ? <Card title="Agreements" subtitle="Executed state does not imply production authorization"><DataTable headers={['Program','Status','Share','Rent/week','Tires','Executed']} rows={data.contracts.length ? data.contracts.map((row) => [row.program_label,<Pill key={row.id} tone={statusTone(row.status)}>{row.status}</Pill>,`${row.contractor_percent}%`,formatCents(row.weekly_trailer_rent_cents),row.ordinary_trailer_tires_included ? 'included' : 'excluded',dateText(row.executed_at)]) : [['No agreements','—','—','—','—','—']]} /></Card> : <Card title="Agreements" subtitle="Restricted contract economics"><p className="text-sm text-muted">Contract or financial permission is required to view agreement economics.</p></Card>}
      <Card title="Upcoming obligations" subtitle="Onboarding and compliance attention"><DataTable headers={['Type','Item','Status','Due/expires']} rows={[...data.tasks.filter((row) => row.status !== 'completed').slice(0, 10).map((row) => ['onboarding',row.title,row.status,dateText(row.due_at)]),...data.compliance.filter((row) => row.expiration_date).slice(0, 10).map((row) => [row.record_type,row.identifier ?? 'record',row.status,dateText(row.expiration_date)])]} /></Card>
    </div> : null}

    {selectedTab === 'financial' ? (canReadSettlements || canReadEscrow) ? <div className="space-y-5">
      {canReadSettlements ? <Card title="Settlement history" subtitle="Authoritative settlement rows; no missing earnings are fabricated"><DataTable headers={['Period','Status','Gross linehaul','Compensation','Deductions','Net settlement']} rows={data.settlements.length ? data.settlements.map((row) => [`${row.period_start} – ${row.period_end}`,<Pill key={row.id} tone={statusTone(row.status)}>{row.status}</Pill>,formatCents(row.gross_linehaul_cents),formatCents(row.contractor_compensation_cents),formatCents(row.total_deductions_cents),formatCents(row.net_settlement_cents)]) : [['No settlements','insufficient data','—','—','—','—']]} /></Card> : <Card title="Settlement history" subtitle="Settlement permission required"><p className="text-sm text-muted">Settlement amounts and deduction detail are restricted for this role.</p></Card>}
      {canReadEscrow ? <div className="grid gap-5 xl:grid-cols-2">
        <Card title="Escrow and reserve accounts" subtitle="Contractor-owned principal and interest effects remain separated"><DataTable headers={['Account','Status','Principal','Interest effect','Opened']} rows={data.escrowAccounts.length ? data.escrowAccounts.map((account) => { const balance = escrowBalanceByAccountId.get(account.id); return [account.account_type,account.status,formatCents(Number(balance?.principal ?? 0)),formatCents(Number(balance?.interest_payable ?? 0)),dateText(account.opened_at)]; }) : [['No accounts','insufficient data','—','—','—']]} /></Card>
        <Card title="Recent escrow transactions" subtitle="Append-only accounting evidence"><DataTable headers={['Date','Type','Amount','Principal effect','Interest effect']} rows={data.escrowTransactions.slice(0, 20).map((row) => [dateText(row.transaction_date),row.transaction_type,formatCents(row.amount_cents),formatCents(row.principal_effect_cents),formatCents(row.interest_effect_cents)])} /></Card>
      </div> : <Card title="Escrow and reserve accounts" subtitle="Escrow permission required"><p className="text-sm text-muted">Escrow principal, interest and transaction records are restricted for this role.</p></Card>}
    </div> : <Card title="Restricted financial records" subtitle="Financial permission required"><p className="text-sm text-muted">Settlement, escrow, reserve and purchase-ledger records are restricted for this role.</p></Card> : null}

    {selectedTab === 'ownership' ? canReadPurchase ? <div className="space-y-5">
      <Card title="Contractual ownership progress" subtitle="Payment progress only; not represented as legally vested ownership equity unless approved transaction structure supports it">
        <div className="mb-4 rounded-2xl border border-border bg-panel/60 p-4"><div className="flex flex-wrap justify-between gap-2 text-sm"><span className="font-semibold">Principal reduction progress</span><span>{principalProgress}% · {formatCents(principalPaid)} of {formatCents(principalFinanced)}</span></div><div className="mt-3 h-3 overflow-hidden rounded-full bg-card" role="img" aria-label={`${principalProgress}% contractual principal reduction progress`}><div className="h-full rounded-full bg-gradient-to-r from-violet-600 via-blue-600 to-emerald-500" style={{ width: `${principalProgress}%` }} /></div></div>
        <DataTable headers={['Equipment','Price','Principal paid','Remaining principal','Remaining obligation','Projected payoff','Schedule']} rows={scheduleRows.length ? scheduleRows.map(({ schedule, summary }) => [schedule.unit_number,formatCents(schedule.agreed_equipment_value_cents),formatCents(summary.principalPaid),formatCents(summary.remainingPrincipal),formatCents(summary.remainingContractualObligation),summary.projectedOwnershipDate?.slice(0,10) ?? '—',<Pill key={schedule.id} tone={statusTone(schedule.status)}>{schedule.status}</Pill>]) : [['No schedules','—','—','—','—','—','—']]} />
      </Card>
      <Card title="Purchase payment history" subtitle="Principal, financing income and fees remain decomposed"><DataTable headers={['Date','Amount','Principal','Financing income','Fees','Source']} rows={data.payments.length ? data.payments.slice(0, 100).map((row) => [dateText(row.payment_date),formatCents(row.amount_cents),formatCents(row.principal_cents),formatCents(row.interest_cents),formatCents(row.fee_cents),row.source_reference ?? '—']) : [['No payments','—','—','—','—','—']]} /></Card>
    </div> : <Card title="Restricted ownership ledger" subtitle="Financial permission required"><p className="text-sm text-muted">Purchase balances, payment history and financing allocation are restricted for this role.</p></Card> : null}

    {selectedTab === 'compliance' ? <div className="grid gap-5 xl:grid-cols-2">
      <Card title="Compliance records" subtitle="Insurance, registration, authority, tax, safety and disclosures"><DataTable headers={['Type','Status','Identifier','Effective','Expires','Verified']} rows={data.compliance.length ? data.compliance.map((row) => [row.record_type,<Pill key={row.id} tone={statusTone(row.status)}>{row.status}</Pill>,row.identifier ?? '—',dateText(row.effective_date),dateText(row.expiration_date),dateText(row.verified_at)]) : [['No records','insufficient data','—','—','—','—']]} /></Card>
      <Card title="Onboarding checklist" subtitle="Operational activation controls remain enforced"><DataTable headers={['Task','Type','Status','Due','Completed']} rows={data.tasks.length ? data.tasks.map((row) => [row.title,row.task_type,<Pill key={row.id} tone={statusTone(row.status)}>{row.status}</Pill>,dateText(row.due_at),dateText(row.completed_at)]) : [['No tasks','—','—','—','—']]} /></Card>
    </div> : null}

    {selectedTab === 'services' ? canReadServices ? <div className="grid gap-5 xl:grid-cols-2">
      <Card title="Optional service elections" subtitle="Contractor-facing prices; internal margins excluded from this profile summary"><DataTable headers={['Service','Category','Status','Price/frequency','Elected','Refund']} rows={data.services.length ? data.services.map((row) => [row.service_name,row.category,<Pill key={`${row.service_name}-${row.elected_at}`} tone={statusTone(row.status)}>{row.status}</Pill>,`${formatCents(row.contractor_display_price_cents)} / ${row.contractor_display_billing_frequency}`,dateText(row.elected_at),formatCents(row.cancellation_refund_cents)]) : [['No elections','—','—','—','—','—']]} /></Card>
      <Card title="Maintenance service orders" subtitle="Agreement-covered and separately charged services remain distinct"><DataTable headers={['Invoice','Service','Price','Status','Created']} rows={data.maintenance.length ? data.maintenance.map((row) => [row.invoice_number,`${row.service_category} — ${row.description}`,row.covered_by_agreement ? 'included/no separate charge' : formatCents(row.selling_price_cents),row.status,dateText(row.created_at)]) : [['No maintenance orders','—','—','—','—']]} /></Card>
    </div> : <Card title="Restricted service records" subtitle="Ancillary-service permission required"><p className="text-sm text-muted">Optional service elections, prices and maintenance service orders are restricted for this role.</p></Card> : null}

    {selectedTab === 'documents' ? <div className="grid gap-5 xl:grid-cols-2">
      {canReadDocuments ? <Card title="Document vault" subtitle="Secure contractor-owned document objects"><DataTable headers={['Document','Type','Classification','Uploaded','Download']} rows={data.documents.length ? data.documents.map((row) => [row.original_filename,row.content_type,row.classification,dateText(row.created_at),<Link key={row.id} className="font-semibold text-primary" href={`/api/documents/${row.id}/download`}>secure download</Link>]) : [['No documents','—','—','—','—']]} /></Card> : <Card title="Document vault" subtitle="Document permission required"><p className="text-sm text-muted">Document metadata and download links are restricted for this role.</p></Card>}
      {canReadDisputes ? <Card title="Disputes" subtitle="Confidential contractor dispute tracking"><DataTable headers={['Subject','Category','Priority','Status','Resolution']} rows={data.disputes.length ? data.disputes.map((row) => [row.subject,row.category,row.priority,<Pill key={row.id} tone={statusTone(row.status)}>{row.status}</Pill>,row.resolution_summary ?? '—']) : [['No disputes','—','—','—','—']]} /></Card> : <Card title="Disputes" subtitle="Confidential records restricted"><p className="text-sm text-muted">Dispute permission is required to view confidential dispute records.</p></Card>}
    </div> : null}

    {selectedTab === 'activity' ? canReadLifecycleEvents ? <Card title="Lifecycle activity timeline" subtitle="Append-only synthetic lifecycle events"><div className="space-y-3">{data.events.length ? data.events.map((row, index) => <div key={`${row.event_type}-${row.occurred_at}-${index}`} className="flex gap-3 rounded-2xl border border-border bg-panel/50 p-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><UserRound className="h-4 w-4" /></div><div className="min-w-0"><div className="text-sm font-bold">{row.event_type}</div><div className="text-xs text-muted">{dateText(row.occurred_at)}</div>{row.payload && Object.keys(row.payload).length ? <pre className="mt-2 max-w-full overflow-x-auto rounded-lg bg-card p-2 text-[11px] text-muted" tabIndex={0}>{JSON.stringify(row.payload, null, 2)}</pre> : null}</div></div>) : <p className="text-sm text-muted">No lifecycle events are available.</p>}</div></Card> : <Card title="Restricted lifecycle activity" subtitle="Lifecycle-event permission required"><p className="text-sm text-muted">Lifecycle event payloads are restricted for this role.</p></Card> : null}
  </div>;
}
