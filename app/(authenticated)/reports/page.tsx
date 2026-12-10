import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { Card, DataTable, Pill } from '@/components/ui/primitives';

export default async function ReportsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const context = await requireManagementContext('audit.read_scoped');
  const params = await searchParams;
  const action = params.action ?? '';
  const entityType = params.entityType ?? '';
  const events = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query(
    `select created_at event_time,actor_type,action,entity_type,entity_id,approval_reference,application_version,business_config_version_id,request_id
     from audit_events
     where organization_id=$3 and ($1='' or action ilike '%'||$1||'%') and ($2='' or entity_type=$2)
     order by created_at desc limit 100`, [action, entityType, context.organizationId]
  ));
  return <div className="space-y-6">
    <div><Pill tone="blue">Authorized audit search and evidence export</Pill><h1 className="mt-3 text-3xl font-bold">Reports</h1></div>
    <Card title="Audit event search">
      <form className="mb-5 grid gap-3 md:grid-cols-3"><input className="rounded-lg border border-border px-3 py-2" name="action" placeholder="Action contains" defaultValue={action} /><input className="rounded-lg border border-border px-3 py-2" name="entityType" placeholder="Entity type exact" defaultValue={entityType} /><button className="rounded-lg bg-primary px-4 py-2 text-white" type="submit">Search</button></form>
      <p className="mb-4 text-sm"><a className="text-primary" href={`/api/audit/export?action=${encodeURIComponent(action)}&entityType=${encodeURIComponent(entityType)}`}>Export filtered audit evidence as CSV</a></p>
      <DataTable headers={['Time', 'Actor', 'Action', 'Entity', 'Entity ID', 'Approval', 'App version', 'Config version', 'Request']} rows={events.rows.length ? events.rows.map((row) => [new Date(row.event_time).toISOString(), row.actor_type, row.action, row.entity_type, row.entity_id, row.approval_reference ?? '—', row.application_version ?? '—', row.business_config_version_id ?? '—', row.request_id ?? '—']) : [['—', 'No audit events matched', '—', '—', '—', '—', '—', '—', '—']]} />
    </Card>
    <Card title="Operational reports"><Pill tone="amber">Not yet implemented</Pill><p className="mt-3 text-sm text-muted">Financial, settlement, escrow, compliance, and profitability reports will be implemented after operational workflows and authoritative data exist. No simulated outcomes are shown.</p></Card>
  </div>;
}
