import Link from 'next/link';
import { ArrowLeft, FileText, LockKeyhole, ShieldCheck } from 'lucide-react';
import { requireContractorContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { Card, DataTable, MetricCard, Pill, secondaryButtonClass } from '@/components/ui/primitives';

function tone(status: string) {
  if (['fully_executed', 'executed_copy_delivered', 'active', 'complete'].includes(status)) return 'green' as const;
  if (['blocked', 'awaiting_information', 'awaiting_internal_approval', 'awaiting_countersignature'].includes(status)) return 'amber' as const;
  if (['declined', 'voided', 'expired', 'disputed'].includes(status)) return 'red' as const;
  return 'blue' as const;
}

function stageSort(stageCode: string) {
  const order = ['application_screening', 'program_selection', 'equipment_assignment', 'precontract_disclosures', 'binding_agreements', 'optional_services', 'insurance_authority', 'equipment_delivery', 'activation_ongoing', 'incident_default', 'payoff_transfer', 'termination_closeout'];
  return order.indexOf(stageCode) === -1 ? 99 : order.indexOf(stageCode);
}

export default async function ContractorAgreementsPage() {
  const context = await requireContractorContext('legal.workflow.read_self');
  const data = await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId: context.contractorId }, async (db) => {
    const workflows = await db.query<{ id: string; status: string; current_stage: string; blocking_reason: string; transaction_facts: Record<string, unknown>; updated_at: string }>(
      `select id,status,current_stage,blocking_reason,transaction_facts,updated_at::text from legal_workflow_instances where organization_id=$1 and contractor_id=$2 order by updated_at desc`,
      [context.organizationId, context.contractorId]
    );
    const workflowId = workflows.rows[0]?.id;
    if (!workflowId) return { workflows: workflows.rows, workflow: null, stages: [], documents: [], counts: null };
    const stages = await db.query<{ stage_code: string; status: string; entered_at: string | null; completed_at: string | null }>(
      `select stage_code,status,entered_at::text,completed_at::text from legal_workflow_stage_instances where organization_id=$1 and workflow_instance_id=$2`,
      [context.organizationId, workflowId]
    );
    const documents = await db.query<{ id: string; document_identifier: string; title: string; category: string; lifecycle_stage: string; requirement_status: string; state: string; applicability_reason: string; not_applicable_reason: string | null; signature_requirement: string; electronic_signature_eligibility: string; execution_blocking_effect: string }>(
      `select rdi.id,me.document_identifier,me.title,me.category,me.lifecycle_stage,rdi.requirement_status,rdi.state,rdi.applicability_reason,rdi.not_applicable_reason,me.signature_requirement,me.electronic_signature_eligibility,me.execution_blocking_effect
       from legal_required_document_instances rdi join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
       where rdi.organization_id=$1 and rdi.workflow_instance_id=$2 and me.required_status <> 'internal_only'
       order by me.document_identifier`,
      [context.organizationId, workflowId]
    );
    const counts = await db.query<{ required: string; completed: string; optional: string; notApplicable: string; notYetApplicable: string; awaiting: string }>(
      `select count(*) filter(where rdi.requirement_status='required' and me.required_status <> 'internal_only')::text required,
        count(*) filter(where rdi.state in ('fully_executed','executed_copy_delivered') and me.required_status <> 'internal_only')::text completed,
        count(*) filter(where rdi.requirement_status='optional' and me.required_status <> 'internal_only')::text optional,
        count(*) filter(where rdi.requirement_status='not_applicable' and me.required_status <> 'internal_only')::text "notApplicable",
        count(*) filter(where rdi.requirement_status='not_yet_applicable' and me.required_status <> 'internal_only')::text "notYetApplicable",
        count(*) filter(where rdi.requirement_status='awaiting_information' and me.required_status <> 'internal_only')::text awaiting
       from legal_required_document_instances rdi join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
       where rdi.organization_id=$1 and rdi.workflow_instance_id=$2`,
      [context.organizationId, workflowId]
    );
    return { workflows: workflows.rows, workflow: workflows.rows[0], stages: stages.rows, documents: documents.rows, counts: counts.rows[0]! };
  });

  const required = Number(data.counts?.required ?? 0);
  const completed = Number(data.counts?.completed ?? 0);
  const completionPercent = required > 0 ? Math.round(completed / required * 100) : 0;
  const orderedStages = [...data.stages].sort((a, b) => stageSort(a.stage_code) - stageSort(b.stage_code));

  return <main className="min-h-screen p-4 md:p-8">
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0"><Pill tone="blue">Secure contractor legal profile</Pill><h1 className="mt-3 text-3xl font-bold">Agreements and signing readiness</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-muted">This page shows the agreements applicable to your synthetic transaction, why each applies, and what is blocked. Internal legal research and management-only documents are excluded.</p></div>
        <Link href="/portal" className={secondaryButtonClass}><ArrowLeft className="h-4 w-4" />Portal home</Link>
      </div>

      {!data.workflow ? <Card title="No legal workflow"><Pill tone="amber">insufficient data</Pill><p className="mt-3 text-sm text-muted">No deterministic legal workflow exists for this contractor yet. Missing workflow data is not treated as approval or completion.</p></Card> : <>
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <MetricCard label="Completion progress" value={`${completionPercent}%`} detail={`${completed} of ${required} required documents completed`} tone="blue" icon={<ShieldCheck className="h-5 w-5" />} />
          <MetricCard label="Workflow status" value={data.workflow.status} detail={data.workflow.current_stage.replaceAll('_', ' ')} tone="amber" icon={<FileText className="h-5 w-5" />} />
          <MetricCard label="Awaiting information" value={data.counts?.awaiting ?? '0'} detail="missing information is shown explicitly" tone="cyan" icon={<FileText className="h-5 w-5" />} />
          <MetricCard label="Not applicable" value={data.counts?.notApplicable ?? '0'} detail="permanent exclusions have reasons" tone="gray" icon={<FileText className="h-5 w-5" />} />
          <MetricCard label="Not yet applicable" value={data.counts?.notYetApplicable ?? '0'} detail="reserved for future lifecycle events" tone="blue" icon={<FileText className="h-5 w-5" />} />
        </section>

        <section className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
          <div className="flex items-start gap-3"><LockKeyhole className="mt-1 h-5 w-5 text-warning" /><div><h2 className="font-bold">Signing is not available yet</h2><p className="mt-2 text-sm leading-6 text-muted">{data.workflow.blocking_reason} This protects you from being asked to sign incomplete, unapproved or transaction-inconsistent documents. No click, login, account creation, stored image or management action is a signature.</p></div></div>
        </section>

        <Card title="Agreement lifecycle progress" subtitle="A stage is not complete merely because a document exists; required consent, identity, signature, countersignature and delivery evidence must exist.">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {orderedStages.map((stage) => <div key={stage.stage_code} className="rounded-xl border border-border bg-panel/60 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-bold">{stage.stage_code.replaceAll('_', ' ')}</h3><Pill tone={tone(stage.status)}>{stage.status.replaceAll('_', ' ')}</Pill></div>
              <p className="mt-2 text-xs text-muted">entered {stage.entered_at?.slice(0, 10) ?? '—'} · completed {stage.completed_at?.slice(0, 10) ?? '—'}</p>
            </div>)}
          </div>
        </Card>

        <Card title="Your document checklist" subtitle="Not-applicable and future-event documents remain visible with reasons so nothing is silently omitted.">
          <DataTable
            tableKey="contractor-legal-agreements"
            caption="Contractor document checklist"
            headers={['Document', 'Category/stage', 'Status', 'Why it applies or does not apply', 'Signature readiness']}
            rows={data.documents.map((document) => [
              <span key={document.id}><strong>{document.document_identifier}</strong><br />{document.title}</span>,
              `${document.category} / ${document.lifecycle_stage.replaceAll('_', ' ')}`,
              <span key={`${document.id}-state`} className="flex flex-wrap gap-1"><Pill tone={tone(document.requirement_status)}>{document.requirement_status.replaceAll('_', ' ')}</Pill><Pill tone={tone(document.state)}>{document.state.replaceAll('_', ' ')}</Pill></span>,
              document.not_applicable_reason ?? document.applicability_reason,
              document.requirement_status === 'not_applicable' ? 'not required for this transaction' : document.requirement_status === 'not_yet_applicable' ? 'not required yet — becomes applicable only after the documented lifecycle event occurs' : <span key={`${document.id}-sign`} className="block max-w-md text-xs leading-5"><span className="font-semibold text-warning">blocked</span> — {document.execution_blocking_effect.replaceAll('_', ' ')}. Signature requirement: {document.signature_requirement.replaceAll('_', ' ')}.</span>
            ])}
          />
        </Card>
      </>}
    </div>
  </main>;
}
