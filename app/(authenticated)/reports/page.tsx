import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { Card, DataTable, Pill } from '@/components/ui/primitives';

export default async function ReportsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const context = await requireManagementContext('audit.read_scoped');
  const params = await searchParams;
  const action = params.action ?? '';
  const entityType = params.entityType ?? '';
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => ({
    events: await db.query(
      `select created_at event_time,actor_type,action,entity_type,entity_id,approval_reference,application_version,business_config_version_id,request_id
       from audit_events
       where organization_id=$3 and ($1='' or action ilike '%'||$1||'%') and ($2='' or entity_type=$2)
       order by created_at desc limit 100`, [action, entityType, context.organizationId]
    ),
    iftaTotals: await db.query(
      `select count(*)::text events,coalesce(sum(government_pass_through_cents),0)::text government,coalesce(sum(administration_revenue_cents),0)::text administration,coalesce(sum(servicing_cost_cents),0)::text servicing,coalesce(sum(refund_cents),0)::text refunds from ifta_compliance_events where organization_id=$1`, [context.organizationId]
    ),
    insuranceTotals: await db.query(
      `select count(*)::text enrollments,coalesce(sum(actual_monthly_premium_cents),0)::text premiums,coalesce(sum(contractor_monthly_charge_cents),0)::text charges,coalesce(sum(cancellation_refund_cents),0)::text refunds from supplemental_insurance_enrollments where organization_id=$1`, [context.organizationId]
    ),
    relocationTotals: await db.query(
      `select count(*)::text total,count(*) filter(where status='completed')::text completed,count(*) filter(where blocks_activation and status not in ('completed','not_applicable'))::text blocking from business_relocation_tasks where organization_id=$1`, [context.organizationId]
    )
  }));
  const events = data.events;
  return <div className="space-y-6">
    <div><Pill tone="blue">Authorized audit search and evidence export</Pill><h1 className="mt-3 text-3xl font-bold">Reports</h1></div>
    <Card title="Audit event search">
      <form className="mb-5 grid gap-3 md:grid-cols-3"><input className="rounded-lg border border-border px-3 py-2" name="action" placeholder="Action contains" defaultValue={action} /><input className="rounded-lg border border-border px-3 py-2" name="entityType" placeholder="Entity type exact" defaultValue={entityType} /><button className="rounded-lg bg-primary px-4 py-2 text-white" type="submit">Search</button></form>
      <p className="mb-4 text-sm"><a className="text-primary" href={`/api/audit/export?action=${encodeURIComponent(action)}&entityType=${encodeURIComponent(entityType)}`}>Export filtered audit evidence as CSV</a></p>
      <DataTable headers={['Time', 'Actor', 'Action', 'Entity', 'Entity ID', 'Approval', 'App version', 'Config version', 'Request']} rows={events.rows.length ? events.rows.map((row) => [new Date(row.event_time).toISOString(), row.actor_type, row.action, row.entity_type, row.entity_id, row.approval_reference ?? '—', row.application_version ?? '—', row.business_config_version_id ?? '—', row.request_id ?? '—']) : [['—', 'No audit events matched', '—', '—', '—', '—', '—', '—', '—']]} />
    </Card>
    <Card title="Supplemental program control report"><DataTable headers={['Control', 'Synthetic total', 'Status']} rows={[
      ['IFTA events', data.iftaTotals.rows[0]?.events ?? '0', `government pass-through $${(Number(data.iftaTotals.rows[0]?.government ?? 0) / 100).toFixed(2)}; administration $${(Number(data.iftaTotals.rows[0]?.administration ?? 0) / 100).toFixed(2)}; servicing $${(Number(data.iftaTotals.rows[0]?.servicing ?? 0) / 100).toFixed(2)}; refunds $${(Number(data.iftaTotals.rows[0]?.refunds ?? 0) / 100).toFixed(2)}`],
      ['Supplemental insurance enrollments', data.insuranceTotals.rows[0]?.enrollments ?? '0', `monthly premiums $${(Number(data.insuranceTotals.rows[0]?.premiums ?? 0) / 100).toFixed(2)}; modeled charges $${(Number(data.insuranceTotals.rows[0]?.charges ?? 0) / 100).toFixed(2)}; cancellation refunds $${(Number(data.insuranceTotals.rows[0]?.refunds ?? 0) / 100).toFixed(2)}`],
      ['Relocation checklist', `${data.relocationTotals.rows[0]?.completed ?? '0'}/${data.relocationTotals.rows[0]?.total ?? '0'} completed`, `${data.relocationTotals.rows[0]?.blocking ?? '0'} activation-blocking items incomplete`]
    ]} /><p className="mt-3 text-sm"><a className="text-primary" href="/api/reports/ancillary">Export ancillary revenue/entity control report CSV</a></p><p className="mt-3 text-xs text-muted">Synthetic control totals only. Government pass-throughs are not carrier profit and insurance/IFTA charges remain inactive pending required approvals. Ancillary export uses the same posted charge decomposition and entity grouping definitions as the ancillary dashboard.</p></Card>
    <Card title="Operational reports"><Pill tone="amber">Partially implemented</Pill><p className="mt-3 text-sm text-muted">Supplemental control totals above use genuine synthetic database rows. Broader financial, settlement, escrow, compliance, and profitability operational reports remain limited to implemented workflows; no simulated production outcomes are shown.</p></Card>
  </div>;
}
