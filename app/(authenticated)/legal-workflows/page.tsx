import Link from 'next/link';
import { consumeEnforcementFlash } from '@/lib/actions/enforcement-errors';
import { AlertTriangle, FileWarning, Landmark, LockKeyhole, Scale, ShieldCheck } from 'lucide-react';
import { requirePermission } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { loadLegalManifest } from '@/lib/legal-workflow/persistence';
import { Card, DataTable, MetricCard, PageHeader, Pill } from '@/components/ui/primitives';

function statusTone(status: string) {
  if (['fully_executed', 'executed_copy_delivered', 'active', 'complete'].includes(status)) return 'green' as const;
  if (['blocked', 'awaiting_information', 'awaiting_internal_approval', 'awaiting_countersignature'].includes(status)) return 'amber' as const;
  if (['declined', 'voided', 'expired', 'disputed'].includes(status)) return 'red' as const;
  return 'blue' as const;
}

function matrixCell(status: string) {
  if (status === 'required') return ['REQ', 'bg-blue-600 text-white'] as const;
  if (status === 'conditionally_required') return ['COND', 'bg-cyan-600 text-white'] as const;
  if (status === 'optional') return ['OPT', 'bg-violet-600 text-white'] as const;
  if (status === 'awaiting_information') return ['INFO', 'bg-amber-500 text-slate-950'] as const;
  if (status === 'not_yet_applicable') return ['FUT', 'bg-indigo-600 text-white'] as const;
  if (status === 'internal_only') return ['INT', 'bg-slate-500 text-white'] as const;
  if (status === 'informational') return ['INFO', 'bg-slate-300 text-slate-900'] as const;
  return ['N/A', 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'] as const;
}

export default async function LegalWorkflowCommandCenterPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const context = await requirePermission('legal.workflow.read');
  const flashMessage = await consumeEnforcementFlash(typeof params.flash === 'string' ? params.flash : null, '/legal-workflows', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  const { manifest } = loadLegalManifest();
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const summary = await db.query<{
      workflows: string; blockedWorkflows: string; requiredDocuments: string; conditionalDocuments: string; awaitingInformation: string; blockedDocuments: string; openExceptions: string; openDeadlines: string;
    }>(
      `select
        (select count(*)::text from legal_workflow_instances where organization_id=$1) workflows,
        (select count(*)::text from legal_workflow_instances where organization_id=$1 and status='blocked') "blockedWorkflows",
        (select count(*)::text from legal_required_document_instances where organization_id=$1 and requirement_status='required') "requiredDocuments",
        (select count(*)::text from legal_required_document_instances where organization_id=$1 and requirement_status='conditionally_required') "conditionalDocuments",
        (select count(*)::text from legal_required_document_instances where organization_id=$1 and requirement_status='awaiting_information') "awaitingInformation",
        (select count(*)::text from legal_required_document_instances where organization_id=$1 and execution_blocked=true) "blockedDocuments",
        (select count(*)::text from legal_document_exceptions where organization_id=$1 and status='open') "openExceptions",
        (select count(*)::text from legal_deadlines where organization_id=$1 and status='open') "openDeadlines"`,
      [context.organizationId]
    );
    const workflows = await db.query<{
      id: string; contractor_id: string; legal_name: string; status: string; current_stage: string; program_code: string | null; jurisdiction: string | null; updated_at: string; required_count: string; conditional_count: string; optional_count: string; not_applicable_count: string; not_yet_applicable_count: string; awaiting_count: string; blocked_count: string;
    }>(
      `select wi.id,wi.contractor_id,c.legal_name,wi.status,wi.current_stage,wi.transaction_facts->>'programCode' program_code,wi.transaction_facts->>'jurisdiction' jurisdiction,wi.updated_at::text,
        count(rdi.id) filter(where rdi.requirement_status='required')::text required_count,
        count(rdi.id) filter(where rdi.requirement_status='conditionally_required')::text conditional_count,
        count(rdi.id) filter(where rdi.requirement_status='optional')::text optional_count,
        count(rdi.id) filter(where rdi.requirement_status='not_applicable')::text not_applicable_count,
        count(rdi.id) filter(where rdi.requirement_status='not_yet_applicable')::text not_yet_applicable_count,
        count(rdi.id) filter(where rdi.requirement_status='awaiting_information')::text awaiting_count,
        count(rdi.id) filter(where rdi.execution_blocked=true)::text blocked_count
       from legal_workflow_instances wi
       join contractors c on c.id=wi.contractor_id and c.organization_id=wi.organization_id
       left join legal_required_document_instances rdi on rdi.workflow_instance_id=wi.id and rdi.organization_id=wi.organization_id
       where wi.organization_id=$1
       group by wi.id,c.legal_name
       order by c.legal_name`,
      [context.organizationId]
    );
    const documents = await db.query<{ id: string; document_identifier: string; title: string; category: string }>(
      `select id,document_identifier,title,category from legal_document_manifest_entries where organization_id=$1 order by document_identifier`,
      [context.organizationId]
    );
    const matrixRows = await db.query<{ workflow_instance_id: string; document_identifier: string; requirement_status: string; state: string }>(
      `select rdi.workflow_instance_id,me.document_identifier,rdi.requirement_status,rdi.state
       from legal_required_document_instances rdi join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
       where rdi.organization_id=$1`,
      [context.organizationId]
    );
    return { summary: summary.rows[0]!, workflows: workflows.rows, documents: documents.rows, matrixRows: matrixRows.rows };
  });

  const matrix = new Map<string, Map<string, { requirementStatus: string; state: string }>>();
  for (const row of data.matrixRows) {
    if (!matrix.has(row.workflow_instance_id)) matrix.set(row.workflow_instance_id, new Map());
    matrix.get(row.workflow_instance_id)!.set(row.document_identifier, { requirementStatus: row.requirement_status, state: row.state });
  }

  return <main className="space-y-6">
    <PageHeader
      eyebrow={<><Pill tone="blue">Phase 11 legal lifecycle</Pill><Pill tone="amber">synthetic / execution blocked</Pill></>}
      title="Legal Command Center"
      description={`Deterministic contractor-specific legal checklists across all ${data.documents.length} inventory documents. Execution remains blocked pending counsel, missing consent/screening documents, transaction facts and production authorization.`}
    />

    {params.error === 'enforcement-notice-unavailable' ? <p className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-800">The action was refused by a control, but the detailed refusal notice could not be recorded. Nothing was written.</p> : null}{flashMessage ? <p className="rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-foreground">{flashMessage}</p> : null}

    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
      <MetricCard label="Workflows" value={data.summary.workflows} detail={`${data.summary.blockedWorkflows} blocked`} tone="blue" icon={<Scale className="h-5 w-5" />} />
      <MetricCard label="Required docs" value={data.summary.requiredDocuments} detail={`${data.summary.conditionalDocuments} conditional`} tone="cyan" icon={<ShieldCheck className="h-5 w-5" />} />
      <MetricCard label="Awaiting facts" value={data.summary.awaitingInformation} detail="missing facts never silently skip documents" tone="amber" icon={<AlertTriangle className="h-5 w-5" />} />
      <MetricCard label="Execution blocked" value={data.summary.blockedDocuments} detail="counsel/business approval required" tone="red" icon={<LockKeyhole className="h-5 w-5" />} />
      <MetricCard label="Exceptions" value={data.summary.openExceptions} detail="open workflow exceptions" tone="violet" icon={<FileWarning className="h-5 w-5" />} />
      <MetricCard label="Deadlines" value={data.summary.openDeadlines} detail="deadline engine foundation present" tone="green" icon={<Landmark className="h-5 w-5" />} />
    </section>

    <Card title="Mandatory missing workflow documents" subtitle="These are explicit blockers, not omissions. No production execution may proceed until counsel-approved artifacts exist.">
      <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-5">
        {manifest.missingWorkflowDocumentTypes.map((gap) => <div key={gap.gapId} className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
          <Pill tone="amber">{gap.gapId}</Pill>
          <h3 className="mt-3 text-sm font-bold">{gap.documentType.replaceAll('_', ' ')}</h3>
          <p className="mt-2 text-xs leading-5 text-muted">{gap.reason}</p>
          <p className="mt-2 text-xs font-semibold text-warning">{gap.blockingEffect.replaceAll('_', ' ')}</p>
        </div>)}
      </div>
    </Card>

    <Card title="Controlled legal exports" subtitle="Permission-controlled synthetic compliance evidence. CSV/XLSX/PDF exports are access-logged and do not represent attorney approval or production execution authority.">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {(['inventory','dependency_matrix','readiness','audit'] as const).map((report) => <div key={report} className="rounded-xl border border-border bg-panel/60 p-4">
          <h3 className="font-bold capitalize">{report.replaceAll('_', ' ')}</h3>
          <p className="mt-1 text-xs leading-5 text-muted">Synthetic evidence export with mandatory nonapproval boundary.</p>
          <div className="mt-3 flex flex-wrap gap-2">{(['csv','xlsx','pdf'] as const).map((format) => <Link key={format} href={`/api/legal-workflows/${report}/${format}`} className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-bold uppercase text-primary hover:bg-primary/10">{format}</Link>)}</div>
        </div>)}
      </div>
    </Card>

    <Card title="Contractor legal workflows" subtitle="Deterministic checklist counts by transaction facts. Select a workflow for document-level reasons, blockers and evidence.">
      <DataTable
        tableKey="legal-workflows"
        caption="Contractor legal workflow checklist summary"
        headers={['Contractor', 'Program/jurisdiction', 'Stage/status', 'Required', 'Conditional', 'Optional', 'N/A', 'Future', 'Awaiting', 'Blocked', 'Updated']}
        rows={data.workflows.map((workflow) => [
          <Link key={workflow.id} href={`/legal-workflows/${workflow.id}`} className="font-semibold text-primary hover:underline">{workflow.legal_name}</Link>,
          `${workflow.program_code ?? 'missing'} / ${workflow.jurisdiction ?? 'missing'}`,
          <span key={`${workflow.id}-status`} className="flex flex-wrap gap-1"><Pill tone={statusTone(workflow.status)}>{workflow.status}</Pill><span className="text-xs text-muted">{workflow.current_stage.replaceAll('_', ' ')}</span></span>,
          workflow.required_count,
          workflow.conditional_count,
          workflow.optional_count,
          workflow.not_applicable_count,
          workflow.not_yet_applicable_count,
          workflow.awaiting_count,
          workflow.blocked_count,
          workflow.updated_at.slice(0, 10)
        ])}
      />
    </Card>

    <Card title="Contractor-by-document completion matrix" subtitle={`REQ required · COND conditional · OPT optional · FUT not yet applicable · INFO awaiting/informational · INT internal-only · N/A permanently not applicable. Horizontal scrolling preserves all ${data.documents.length} documents.`}>
      <div className="max-w-full overflow-x-auto rounded-xl border border-border" role="region" aria-label="Contractor by legal document matrix" tabIndex={0}>
        <table className="min-w-[2400px] border-collapse text-xs">
          <thead><tr className="bg-panel"><th className="sticky left-0 z-[1] min-w-56 border-b border-border bg-panel px-3 py-2 text-left font-bold">Contractor</th>{data.documents.map((document) => <th key={document.id} className="border-b border-border px-2 py-2 text-left font-bold" title={`${document.document_identifier} — ${document.title}`}>{document.document_identifier.replace('TP-LP-', '')}</th>)}</tr></thead>
          <tbody>{data.workflows.map((workflow) => <tr key={workflow.id} className="border-b border-border/70 last:border-0">
            <th className="sticky left-0 z-[1] bg-card px-3 py-2 text-left font-semibold"><Link href={`/legal-workflows/${workflow.id}`} className="text-primary hover:underline">{workflow.legal_name}</Link></th>
            {data.documents.map((document) => {
              const cell = matrix.get(workflow.id)?.get(document.document_identifier);
              const [label, className] = matrixCell(cell?.requirementStatus ?? 'not_applicable');
              return <td key={document.id} className="px-1 py-1 text-center" title={`${document.document_identifier}: ${cell?.requirementStatus ?? 'not_applicable'} / ${cell?.state ?? 'not_applicable'}`}><span className={`inline-flex min-w-11 justify-center rounded px-1.5 py-1 text-[10px] font-bold ${className}`}>{label}</span></td>;
            })}
          </tr>)}</tbody>
        </table>
      </div>
    </Card>
  </main>;
}
