import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { Card, DataTable, Pill, inputClass } from '@/components/ui/primitives';

function money(value: unknown) {
  return `$${(Number(value ?? 0) / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function validDateInput(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return '';
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value ? '' : value;
}

export default async function ReportsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const context = await requireManagementContext('audit.read_scoped');
  const params = await searchParams;
  const action = params.action ?? '';
  const entityType = params.entityType ?? '';
  const dateFrom = validDateInput(params.dateFrom ?? '');
  const dateTo = validDateInput(params.dateTo ?? '');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => ({
    events: await db.query(
      `select created_at event_time,actor_type,action,entity_type,entity_id,approval_reference,application_version,business_config_version_id,request_id
       from audit_events
       where organization_id=$3 and ($1='' or action ilike '%'||$1||'%') and ($2='' or entity_type=$2)
         and ($4='' or created_at::date >= nullif($4,'')::date) and ($5='' or created_at::date <= nullif($5,'')::date)
       order by created_at desc limit 100`, [action, entityType, context.organizationId, dateFrom, dateTo]
    ),
    iftaTotals: await db.query(
      `select count(*)::text events,coalesce(sum(government_pass_through_cents),0)::text government,coalesce(sum(administration_revenue_cents),0)::text administration,coalesce(sum(servicing_cost_cents),0)::text servicing,coalesce(sum(refund_cents),0)::text refunds from ifta_compliance_events where organization_id=$1`, [context.organizationId]
    ),
    insuranceTotals: await db.query(
      `select count(*)::text enrollments,coalesce(sum(actual_monthly_premium_cents),0)::text premiums,coalesce(sum(contractor_monthly_charge_cents),0)::text charges,coalesce(sum(cancellation_refund_cents),0)::text refunds from supplemental_insurance_enrollments where organization_id=$1`, [context.organizationId]
    ),
    relocationTotals: await db.query(
      `select count(*)::text total,count(*) filter(where status='completed')::text completed,count(*) filter(where blocks_activation and status not in ('completed','not_applicable'))::text blocking from business_relocation_tasks where organization_id=$1`, [context.organizationId]
    ),
    settlementSummary: await db.query(
      `select status,count(*)::text statements,coalesce(sum(gross_linehaul_cents),0)::text linehaul,coalesce(sum(contractor_compensation_cents),0)::text compensation,coalesce(sum(total_deductions_cents),0)::text deductions,coalesce(sum(net_settlement_cents),0)::text net
       from settlement_statements where organization_id=$1 and ($2='' or period_start >= nullif($2,'')::date) and ($3='' or period_start <= nullif($3,'')::date)
       group by status order by status`, [context.organizationId, dateFrom, dateTo]
    ),
    reserveSummary: await db.query(
      `select ea.account_type,count(distinct ea.id)::text accounts,coalesce(sum(et.principal_effect_cents),0)::text principal,coalesce(sum(et.interest_effect_cents),0)::text interest
       from escrow_accounts ea left join escrow_transactions et on et.escrow_account_id=ea.id and et.organization_id=ea.organization_id and ($2='' or et.transaction_date >= nullif($2,'')::date) and ($3='' or et.transaction_date <= nullif($3,'')::date)
       where ea.organization_id=$1 group by ea.account_type order by ea.account_type`, [context.organizationId, dateFrom, dateTo]
    ),
    ownershipSummary: await db.query(
      `with payment_totals as (
         select organization_id,purchase_schedule_id,sum(principal_cents) principal_cents
         from purchase_payment_events
         where organization_id=$1 and ($2='' or payment_date >= nullif($2,'')::date) and ($3='' or payment_date <= nullif($3,'')::date)
         group by organization_id,purchase_schedule_id
       )
       select ps.status,count(*)::text schedules,coalesce(sum(ps.agreed_equipment_value_cents),0)::text equipment_value,coalesce(sum(pt.principal_cents),0)::text principal_paid
       from purchase_schedules ps left join payment_totals pt on pt.purchase_schedule_id=ps.id and pt.organization_id=ps.organization_id
       where ps.organization_id=$1 group by ps.status order by ps.status`, [context.organizationId, dateFrom, dateTo]
    ),
    integrationSummary: await db.query(
      `select validation_status,count(*)::text rows,count(distinct batch_id)::text batches from integration_import_rows where organization_id=$1 group by validation_status order by validation_status`, [context.organizationId]
    ),
    documentSummary: await db.query(
      `select classification,count(*)::text documents,count(*) filter(where immutable_executed)::text immutable,count(*) filter(where legal_hold)::text legal_holds from document_objects where organization_id=$1 group by classification order by classification`, [context.organizationId]
    ),
    kpiQuality: await db.query(
      `select data_quality_status,count(*)::text snapshots from kpi_snapshots where organization_id=$1 group by data_quality_status order by data_quality_status`, [context.organizationId]
    )
  }));
  const events = data.events;
  const exportQuery = `action=${encodeURIComponent(action)}&entityType=${encodeURIComponent(entityType)}&dateFrom=${encodeURIComponent(dateFrom)}&dateTo=${encodeURIComponent(dateTo)}`;
  return <div className="space-y-6">
    <div><Pill tone="blue">Authorized operational reporting and evidence export</Pill><h1 className="mt-3 text-3xl font-bold">Reports</h1><p className="mt-2 max-w-3xl text-sm text-muted">Reports use genuine synthetic database rows. Empty or insufficient-data states are shown rather than fabricated operating results.</p></div>
    <Card title="Report filters">
      <form className="grid gap-3 md:grid-cols-5">
        <input className={inputClass} name="action" placeholder="Audit action contains" defaultValue={action} aria-label="Audit action contains" />
        <input className={inputClass} name="entityType" placeholder="Entity type exact" defaultValue={entityType} aria-label="Entity type exact" />
        <input className={inputClass} name="dateFrom" type="date" defaultValue={dateFrom} aria-label="Date from" />
        <input className={inputClass} name="dateTo" type="date" defaultValue={dateTo} aria-label="Date to" />
        <button className="rounded-lg bg-primary px-4 py-2 text-white" type="submit">Apply filters</button>
      </form>
      <p className="mt-3 text-xs text-muted">Date filters apply to audit events, settlement summary, reserve activity, and purchase payment activity. Master-data counts remain current-state counts.</p>
    </Card>
    <Card title="Audit event search">
      <p className="mb-4 text-sm"><a className="text-primary" href={`/api/audit/export?${exportQuery}`}>Export filtered audit evidence as CSV</a></p>
      <DataTable headers={['Time', 'Actor', 'Action', 'Entity', 'Entity ID', 'Approval', 'App version', 'Config version', 'Request']} rows={events.rows.length ? events.rows.map((row) => [new Date(row.event_time).toISOString(), row.actor_type, row.action, row.entity_type, row.entity_id, row.approval_reference ?? '—', row.application_version ?? '—', row.business_config_version_id ?? '—', row.request_id ?? '—']) : [['—', 'No audit events matched', '—', '—', '—', '—', '—', '—', '—']]} />
    </Card>
    <div className="grid gap-4 xl:grid-cols-2">
      <Card title="Settlement financial summary"><DataTable headers={['Status', 'Statements', 'Linehaul', 'Compensation', 'Deductions/reserves', 'Net']} rows={data.settlementSummary.rows.length ? data.settlementSummary.rows.map((row) => [row.status, row.statements, money(row.linehaul), money(row.compensation), money(row.deductions), money(row.net)]) : [['No settlements in selected period', '—', '—', '—', '—', '—']]} /></Card>
      <Card title="Contractor-owned reserve/escrow activity"><DataTable headers={['Account type', 'Accounts', 'Principal effect', 'Interest effect']} rows={data.reserveSummary.rows.length ? data.reserveSummary.rows.map((row) => [row.account_type, row.accounts, money(row.principal), money(row.interest)]) : [['No reserve accounts', '—', '—', '—']]} /><p className="mt-3 text-xs text-muted">Positive/negative effects are transaction effects within the selected period, not legal final balances. Contractor-owned funds are liabilities, not carrier revenue.</p></Card>
      <Card title="Ownership portfolio summary"><DataTable headers={['Schedule status', 'Schedules', 'Equipment value', 'Principal paid in period']} rows={data.ownershipSummary.rows.length ? data.ownershipSummary.rows.map((row) => [row.status, row.schedules, money(row.equipment_value), money(row.principal_paid)]) : [['No purchase schedules', '—', '—', '—']]} /></Card>
      <Card title="Integration exception summary"><DataTable headers={['Validation status', 'Rows', 'Batches']} rows={data.integrationSummary.rows.length ? data.integrationSummary.rows.map((row) => [row.validation_status, row.rows, row.batches]) : [['No import rows', '—', '—']]} /></Card>
      <Card title="Document control summary"><DataTable headers={['Classification', 'Documents', 'Immutable', 'Legal hold']} rows={data.documentSummary.rows.length ? data.documentSummary.rows.map((row) => [row.classification, row.documents, row.immutable, row.legal_holds]) : [['No documents', '—', '—', '—']]} /></Card>
      <Card title="KPI data-quality summary"><DataTable headers={['Data quality', 'Snapshots']} rows={data.kpiQuality.rows.length ? data.kpiQuality.rows.map((row) => [row.data_quality_status, row.snapshots]) : [['No KPI snapshots', '—']]} /></Card>
    </div>
    <Card title="Supplemental program control report"><DataTable headers={['Control', 'Synthetic total', 'Status']} rows={[
      ['IFTA events', data.iftaTotals.rows[0]?.events ?? '0', `government pass-through ${money(data.iftaTotals.rows[0]?.government)}; administration ${money(data.iftaTotals.rows[0]?.administration)}; servicing ${money(data.iftaTotals.rows[0]?.servicing)}; refunds ${money(data.iftaTotals.rows[0]?.refunds)}`],
      ['Supplemental insurance enrollments', data.insuranceTotals.rows[0]?.enrollments ?? '0', `monthly premiums ${money(data.insuranceTotals.rows[0]?.premiums)}; modeled charges ${money(data.insuranceTotals.rows[0]?.charges)}; cancellation refunds ${money(data.insuranceTotals.rows[0]?.refunds)}`],
      ['Relocation checklist', `${data.relocationTotals.rows[0]?.completed ?? '0'}/${data.relocationTotals.rows[0]?.total ?? '0'} completed`, `${data.relocationTotals.rows[0]?.blocking ?? '0'} activation-blocking items incomplete`]
    ]} /><p className="mt-3 text-sm"><a className="text-primary" href="/api/reports/ancillary">Export ancillary revenue/entity control report CSV</a></p><p className="mt-3 text-xs text-muted">Synthetic control totals only. Government pass-throughs are not carrier profit and insurance/IFTA charges remain inactive pending required approvals. Ancillary export uses the same posted charge decomposition and entity grouping definitions as the ancillary dashboard.</p></Card>
  </div>;
}
