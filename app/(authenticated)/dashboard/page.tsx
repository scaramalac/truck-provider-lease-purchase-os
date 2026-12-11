import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext, query } from '@/lib/db';
import { Card, DataTable, Pill } from '@/components/ui/primitives';

const modules = [
  ['Application shell/auth/RBAC', 'foundation implemented'],
  ['PostgreSQL persistence/migrations', 'foundation implemented'],
  ['Organization/contractor/equipment masters', 'foundation implemented'],
  ['Contractor lifecycle/onboarding/disputes', 'synthetic application, qualification, onboarding, compliance, activation, manual termination/default/completion transitions implemented'],
  ['Equipment lifecycle/assignments', 'master data, overlap-protected assignments, acquisition/condition/title metadata, append-only history implemented'],
  ['Business configuration versioning', 'foundation implemented'],
  ['Private document metadata/storage', 'foundation implemented'],
  ['Audit logging/workflow foundation', 'foundation implemented'],
  ['Double-entry ledger', 'synthetic settlement, escrow, ancillary recognition, reversal and reconciliation workflows implemented'],
  ['Settlements', 'synthetic settlement generation, deduction basis enforcement, three-person posting separation, disputes, reversals and reconciliation implemented'],
  ['Escrow/reserves', 'synthetic account ledgers, daily interest, funding/refund tracking, journal linkage and reconciliation implemented'],
  ['Ownership progress/title', 'synthetic schedules, installments, payment allocation, balances, legal blockers, and title milestones implemented; production transfer disabled'],
  ['Legal document lifecycle', '37-template library (32 core + 5 supplemental), immutable versions, decisions, approvals, packages implemented; counsel approval still required'],
  ['Profitability analytics', 'interactive synthetic scenario dashboard implemented'],
  ['Operating KPIs/compliance operations', 'synthetic KPI scorecards, governance register, workflow engine, notifications, corrective actions and evidence-gated verification implemented'],
  ['Datatruck integration', 'CSV foundation only; live API disabled']
];

export default async function DashboardPage() {
  const context = await requireManagementContext('dashboard.executive.read');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const contractors = await db.query<{ count: string }>('select count(*)::text count from contractors where synthetic=true');
    const equipment = await db.query<{ count: string }>('select count(*)::text count from equipment_units where synthetic=true');
    const users = await db.query<{ count: string }>('select count(*)::text count from organization_memberships');
    const config = await db.query<{ version: string; status: string; config_hash: string; terms: Record<string, unknown> }>('select version,status,config_hash,terms from business_config_versions order by created_at desc limit 1');
    const integrations = await db.query<{ provider: string; status: string; environment: string }>('select provider,status,environment from integration_connections order by created_at desc limit 1');
    const gates = await db.query<{ status: string; count: string }>('select status,count(*)::text count from launch_gates group by status order by status');
    const documents = await db.query<{ count: string }>('select count(*)::text count from document_objects');
    const notifications = await db.query<{ count: string }>('select count(*)::text count from notifications where recipient_user_id=$1 and read_at is null', [context.session.userId]);
    const openWorkflows = await db.query<{ count: string }>(`select count(*)::text count from workflow_instances where status in ('open','in_progress','blocked')`);
    return { contractors, equipment, users, config: config.rows[0], integration: integrations.rows[0], gates: gates.rows, documents, notifications, openWorkflows };
  });
  const migrations = await query<{ filename: string; applied_at: string }>('select filename,applied_at::text from schema_migrations order by filename desc limit 1');
  return <div className="space-y-6">
    <div>
      <Pill tone="amber">Synthetic development data — not production operations</Pill>
      <h1 className="mt-3 text-3xl font-bold">Executive Dashboard</h1>
      <p className="mt-2 max-w-3xl text-sm text-muted">This dashboard reads genuine rows from the development PostgreSQL database. It does not fabricate contractor earnings, escrow balances, compliance outcomes, or production KPIs.</p>
    </div>
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <Card title="Organization"><div className="text-xl font-semibold">{context.organizationName}</div><div className="mt-1 text-sm text-muted">Environment: {process.env.APP_ENV ?? 'development'}</div></Card>
      <Card title="Synthetic contractors"><div className="text-3xl font-bold">{data.contractors.rows[0]!.count}</div><div className="text-sm text-muted">development records only</div></Card>
      <Card title="Synthetic equipment"><div className="text-3xl font-bold">{data.equipment.rows[0]!.count}</div><div className="text-sm text-muted">tractors and trailers</div></Card>
      <Card title="User administration"><div className="text-3xl font-bold">{data.users.rows[0]!.count}</div><div className="text-sm text-muted">active organization memberships</div></Card>
      <Card title="Unread notifications"><div className="text-3xl font-bold">{data.notifications.rows[0]!.count}</div><div className="text-sm text-muted">in-app only; external delivery not configured</div></Card>
      <Card title="Open workflows"><div className="text-3xl font-bold">{data.openWorkflows.rows[0]!.count}</div><div className="text-sm text-muted">synthetic workflow instances</div></Card>
    </div>
    <div className="grid gap-4 xl:grid-cols-2">
      <Card title="Release and configuration identity">
        <DataTable headers={['Item', 'Value']} rows={[
          ['Application release', process.env.APP_VERSION ?? '0.1.0-foundation'],
          ['Database migration', migrations.rows[0]?.filename ?? 'none'],
          ['Business configuration', data.config ? `${data.config.version} (${data.config.status})` : 'not seeded'],
          ['Configuration hash', data.config?.config_hash?.slice(0, 16) ?? '—'],
          ['Contract package version', data.config?.terms?.contract_package_version_reference ? `${String(data.config.terms.contract_package_version_reference)} (${String(data.config.terms.contract_package_activation_status)})` : 'not configured'],
          ['Private documents', data.documents.rows[0]!.count]
        ]} />
      </Card>
      <Card title="Security, integration, and launch gates">
        <DataTable headers={['Control', 'Status']} rows={[
          ['Authentication/MFA', context.session.mfaEnabled ? 'enabled for current user' : 'required setup/enrollment state'],
          ['Datatruck integration', data.integration ? `${data.integration.provider}: ${data.integration.status} (${data.integration.environment})` : 'not configured'],
          ['Launch gates', data.gates.length ? data.gates.map((gate) => `${gate.status}: ${gate.count}`).join('; ') : 'none seeded'],
          ['Production enrollment/execution/posting', <Pill key="blocked" tone="red">disabled by launch gates</Pill>],
          ['Object storage mode', 'private local development storage outside public assets']
        ]} />
      </Card>
    </div>
    <Card title="Implementation progress by module">
      <DataTable headers={['Module', 'Actual implementation status']} rows={modules.map(([name, status]) => [name, status])} />
    </Card>
  </div>;
}
