import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AlertTriangle, ArrowLeft, FileText, LockKeyhole, Scale, ShieldCheck } from 'lucide-react';
import { requirePermission } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { approveDocumentsForPresentationAction, beginManagementCountersignAction, cancelSyntheticPackageAction, prepareSyntheticSigningPackageAction, recalculateLegalWorkflowAction, submitManualExecutionAction, verifyManualExecutionAction } from '@/lib/actions/legal-workflow';
import { signingOperatorMessage } from '@/lib/legal-workflow/signing-action-errors';
import { StepUpForm } from '@/components/step-up-form';
import { buttonClass, Card, DataTable, inputClass, MetricCard, PageHeader, Pill, secondaryButtonClass } from '@/components/ui/primitives';
import { isUuid } from '@/lib/uuid';

function listText(value: unknown): string {
  if (!Array.isArray(value) || value.length === 0) return '—';
  return value.map((entry) => String(entry).replaceAll('_', ' ')).join('; ');
}

function tone(status: string) {
  if (['fully_executed', 'executed_copy_delivered', 'active', 'complete'].includes(status)) return 'green' as const;
  if (['blocked', 'awaiting_information', 'awaiting_internal_approval', 'awaiting_countersignature'].includes(status)) return 'amber' as const;
  if (['declined', 'voided', 'expired', 'disputed'].includes(status)) return 'red' as const;
  return 'blue' as const;
}

export default async function LegalWorkflowDetailPage({ params, searchParams }: { params: Promise<{ workflowId: string }>; searchParams: Promise<{ signing_error?: string }> }) {
  const [{ workflowId }, query] = await Promise.all([params, searchParams]);
  const signingErrorMessage = signingOperatorMessage(query.signing_error);
  const intentInvalid = query.signing_error === 'signature-intent-required';
  const inputInvalid = query.signing_error === 'signing-input-invalid';
  const errorAssociation = signingErrorMessage ? 'signing-error-feedback' : undefined;
  const context = await requirePermission('legal.workflow.read');
  if (!isUuid(workflowId)) notFound();
  const canManage = context.permissions.has('legal.workflow.manage');
  const canManageSignatures = context.permissions.has('legal.signature.manage');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const workflow = await db.query<{
      id: string; contractor_id: string; contract_instance_id: string | null; status: string; current_stage: string; transaction_facts: Record<string, unknown>; transaction_facts_hash: string; activation_blocked: boolean; blocking_reason: string; updated_at: string; legal_name: string; contractor_status: string;
    }>(
      `select wi.id,wi.contractor_id,wi.contract_instance_id,wi.status,wi.current_stage,wi.transaction_facts,wi.transaction_facts_hash,wi.activation_blocked,wi.blocking_reason,wi.updated_at::text,c.legal_name,c.status contractor_status
       from legal_workflow_instances wi join contractors c on c.id=wi.contractor_id and c.organization_id=wi.organization_id
       where wi.organization_id=$1 and wi.id=$2`,
      [context.organizationId, workflowId]
    );
    if (!workflow.rows[0]) return null;
    const counts = await db.query<{ required: string; conditional: string; optional: string; notApplicable: string; notYetApplicable: string; awaiting: string; blocked: string }>(
      `select count(*) filter(where requirement_status='required')::text required,
        count(*) filter(where requirement_status='conditionally_required')::text conditional,
        count(*) filter(where requirement_status='optional')::text optional,
        count(*) filter(where requirement_status='not_applicable')::text "notApplicable",
        count(*) filter(where requirement_status='not_yet_applicable')::text "notYetApplicable",
        count(*) filter(where requirement_status='awaiting_information')::text awaiting,
        count(*) filter(where execution_blocked=true)::text blocked
       from legal_required_document_instances where organization_id=$1 and workflow_instance_id=$2`,
      [context.organizationId, workflowId]
    );
    const stages = await db.query<{ stage_code: string; status: string; blocking_reasons: unknown; entered_at: string | null; completed_at: string | null }>(
      `select stage_code,status,blocking_reasons,entered_at::text,completed_at::text from legal_workflow_stage_instances where organization_id=$1 and workflow_instance_id=$2 order by stage_code`,
      [context.organizationId, workflowId]
    );
    const documents = await db.query<{
      id: string; document_identifier: string; slug: string; title: string; category: string; lifecycle_stage: string; required_manifest_status: string; requirement_status: string; state: string; applicability_reason: string; not_applicable_reason: string | null; signature_requirement: string; electronic_signature_eligibility: string; blocking_exceptions: unknown; execution_blocking_effect: string; generated_document_id: string | null;
    }>(
      `select rdi.id,me.document_identifier,me.slug,me.title,me.category,me.lifecycle_stage,me.required_status required_manifest_status,rdi.requirement_status,rdi.state,rdi.applicability_reason,rdi.not_applicable_reason,me.signature_requirement,me.electronic_signature_eligibility,rdi.blocking_exceptions,me.execution_blocking_effect,rdi.generated_document_id
       from legal_required_document_instances rdi join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
       where rdi.organization_id=$1 and rdi.workflow_instance_id=$2
       order by me.document_identifier`,
      [context.organizationId, workflowId]
    );
    const dependencies = await db.query<{ document_identifier: string; depends_on: string | null; external_reference: string | null; dependency_type: string; required: boolean }>(
      `select me.document_identifier,depme.document_identifier depends_on,dr.external_reference,dr.dependency_type,dr.required
       from legal_document_dependency_rules dr
       join legal_document_manifest_entries me on me.id=dr.manifest_entry_id and me.organization_id=dr.organization_id
       left join legal_document_manifest_entries depme on depme.id=dr.depends_on_manifest_entry_id and depme.organization_id=dr.organization_id
       where dr.organization_id=$1 order by me.document_identifier,depme.document_identifier limit 200`,
      [context.organizationId]
    );
    const events = await db.query<{ event_type: string; actor_type: string; created_at: string; event_payload: unknown }>(
      `select event_type,actor_type,created_at::text,event_payload from legal_workflow_events where organization_id=$1 and workflow_instance_id=$2 order by created_at desc limit 30`,
      [context.organizationId, workflowId]
    );
    const signaturePackages = await db.query<{ id: string; status: string; created_at: string; documents: string; signers_completed: string; signer_count: string }>(
      `select se.id,se.status,se.created_at::text,count(distinct sed.id)::text documents,count(distinct ser.id) filter(where ser.status='signed')::text signers_completed,count(distinct ser.id)::text signer_count
         from signature_envelopes se
         left join signature_envelope_documents sed on sed.signature_envelope_id=se.id and sed.organization_id=se.organization_id
         left join signature_envelope_recipients ser on ser.signature_envelope_id=se.id and ser.organization_id=se.organization_id
        where se.organization_id=$1 and se.workflow_instance_id=$2
        group by se.id,se.status,se.created_at order by se.created_at desc`,
      [context.organizationId, workflowId]
    );
    const signatureRecipients = await db.query<{ id: string; signature_envelope_id: string; recipient_role: string; full_name: string; email: string; status: string }>(
      `select ser.id,ser.signature_envelope_id,ser.recipient_role,ser.full_name,ser.email,ser.status
         from signature_envelope_recipients ser join signature_envelopes se on se.id=ser.signature_envelope_id and se.organization_id=ser.organization_id
        where ser.organization_id=$1 and se.workflow_instance_id=$2 order by ser.signing_order,ser.recipient_role`,
      [context.organizationId, workflowId]
    );
    const manualExecutions = await db.query<{ id: string; required_document_instance_id: string; document_identifier: string; title: string; execution_method: string; verification_status: string; original_filename: string | null; created_at: string }>(
      `select mer.id,mer.required_document_instance_id,me.document_identifier,me.title,mer.execution_method,mer.verification_status,d.original_filename,mer.created_at::text
         from manual_execution_records mer
         join legal_required_document_instances rdi on rdi.id=mer.required_document_instance_id and rdi.organization_id=mer.organization_id
         join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
         left join document_objects d on d.id=mer.received_document_object_id and d.organization_id=mer.organization_id
        where mer.organization_id=$1 and mer.workflow_instance_id=$2 order by mer.created_at desc`,
      [context.organizationId, workflowId]
    );
    return { workflow: workflow.rows[0], counts: counts.rows[0]!, stages: stages.rows, documents: documents.rows, dependencies: dependencies.rows, events: events.rows, signaturePackages: signaturePackages.rows, signatureRecipients: signatureRecipients.rows, manualExecutions: manualExecutions.rows };
  });
  if (!data) notFound();
  const { workflow } = data;

  return <div className="space-y-6">
    <PageHeader
      eyebrow={<><Pill tone="blue">Legal workflow</Pill><Pill tone="amber">synthetic nonbinding</Pill><Pill tone="red">execution blocked</Pill></>}
      title={workflow.legal_name}
      description="Document-level applicability, missing facts, legal blockers, dependencies and immutable workflow evidence. No document shown here is approved for production execution."
      actions={<><Link href="/legal-workflows" className={secondaryButtonClass}><ArrowLeft className="h-4 w-4" />Command center</Link>{canManage ? <form action={recalculateLegalWorkflowAction}><input type="hidden" name="workflowInstanceId" value={workflow.id} /><input type="hidden" name="returnPath" value={`/legal-workflows/${workflow.id}`} /><button className={buttonClass} type="submit">Recalculate checklist</button></form> : null}</>}
    />

    {signingErrorMessage ? <p id="signing-error-feedback" role="alert" aria-live="assertive" className="rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-foreground">{signingErrorMessage}</p> : null}
    {query.signing_error === 'privileged-step-up-required' || query.signing_error === 'step-up-invalid' ? <StepUpForm actionClass="legal_execution" returnPath={`/legal-workflows/${workflowId}`} errorParam="signing_error" /> : null}

    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-7">
      <MetricCard label="Required" value={data.counts.required} detail="mandatory applicable documents" tone="blue" icon={<FileText className="h-5 w-5" />} />
      <MetricCard label="Conditional" value={data.counts.conditional} detail="condition satisfied" tone="cyan" icon={<Scale className="h-5 w-5" />} />
      <MetricCard label="Optional" value={data.counts.optional} detail="optional/service elections" tone="violet" icon={<ShieldCheck className="h-5 w-5" />} />
      <MetricCard label="Not applicable" value={data.counts.notApplicable} detail="permanent exclusion with reason" tone="gray" icon={<FileText className="h-5 w-5" />} />
      <MetricCard label="Not yet applicable" value={data.counts.notYetApplicable} detail="future lifecycle event reserved" tone="blue" icon={<FileText className="h-5 w-5" />} />
      <MetricCard label="Awaiting facts" value={data.counts.awaiting} detail="no silent omission" tone="amber" icon={<AlertTriangle className="h-5 w-5" />} />
      <MetricCard label="Blocked" value={data.counts.blocked} detail="counsel/business approval required" tone="red" icon={<LockKeyhole className="h-5 w-5" />} />
    </section>

    <Card title="Synthetic signature package" subtitle="Creates a nonbinding embedded-signing simulation from generated transaction-specific artifacts. This acknowledgement is not legal approval, not production execution and not provider sandbox evidence.">
      {canManageSignatures ? <form action={approveDocumentsForPresentationAction} className="mb-4 grid gap-3 rounded-xl border border-border bg-panel/40 p-3">
        <input type="hidden" name="workflowInstanceId" value={workflow.id} />
        <p className="text-xs text-muted">Presentation approval is a harness-fidelity control only: it records actor, decision, artifact hashes, template snapshot identity, and the unresolved-field certification for each generated document. It is not independent attorney approval.</p>
        <label className="flex items-start gap-3 text-sm leading-6"><input name="presentationApprovalDecision" type="checkbox" required className="mt-1 h-4 w-4" />I certify I reviewed the generated artifact hashes and unresolved-field state of each document awaiting approval, and approve them for contractor presentation.</label>
        <div><button type="submit" className={secondaryButtonClass}>Approve documents for presentation</button></div>
      </form> : null}
      {canManageSignatures ? <form action={prepareSyntheticSigningPackageAction} className="grid gap-3">
        <input type="hidden" name="workflowInstanceId" value={workflow.id} />
        <label className="flex items-start gap-3 text-sm leading-6"><input name="syntheticReadinessAcknowledgment" type="checkbox" required className="mt-1 h-4 w-4"  aria-invalid={intentInvalid || undefined} aria-describedby={intentInvalid ? errorAssociation : undefined} />I acknowledge this is only synthetic lifecycle validation; it does not approve template language, legal effectiveness, production signing or provider activation.</label>
        <div><button type="submit" className={buttonClass}>Prepare synthetic signing package</button></div>
      </form> : <p className="text-sm text-muted">You do not have permission to prepare signing packages.</p>}
      {data.signaturePackages.length > 0 ? <div className="mt-4 grid gap-3">{data.signaturePackages.map((signaturePackage) => {
        const recipients = data.signatureRecipients.filter((recipient) => recipient.signature_envelope_id === signaturePackage.id);
        const carrierRecipient = recipients.find((recipient) => recipient.recipient_role === 'carrier' && recipient.email.toLowerCase() === context.session.email.toLowerCase());
        return <div key={signaturePackage.id} className="rounded-xl border border-border bg-panel/60 p-3">
          <div className="flex flex-wrap items-center justify-between gap-3"><span className="text-sm"><strong>{signaturePackage.documents} documents</strong> · {signaturePackage.signers_completed}/{signaturePackage.signer_count} signers · created {signaturePackage.created_at.slice(0, 10)}</span><Pill tone={tone(signaturePackage.status)}>{signaturePackage.status}</Pill></div>
          <div className="mt-3 flex flex-wrap gap-2">{recipients.map((recipient) => <Pill key={recipient.id} tone={recipient.status === 'signed' ? 'green' : 'amber'}>{recipient.recipient_role}: {recipient.status}</Pill>)}</div>
          {canManageSignatures && !['completed','declined','voided','expired','failed','cancelled'].includes(signaturePackage.status) ? <form action={cancelSyntheticPackageAction} className="mt-3 flex flex-col gap-2 rounded-xl border border-red-500/20 bg-red-500/5 p-3 sm:flex-row sm:items-end">
            <input type="hidden" name="signatureEnvelopeId" value={signaturePackage.id} />
            <input type="hidden" name="workflowInstanceId" value={workflow.id} />
            <label className="grid flex-1 gap-1 text-xs font-semibold">Cancellation/correction reason<input name="cancellationReason" required minLength={5} className="rounded-lg border border-border bg-background px-3 py-2" placeholder="Reason package must be voided or corrected" /></label>
            <button type="submit" className={secondaryButtonClass}>Cancel synthetic package</button>
          </form> : null}
          {carrierRecipient && carrierRecipient.status !== 'signed' ? <form action={beginManagementCountersignAction} className="mt-4 grid gap-3 rounded-xl border border-primary/20 bg-primary/5 p-3">
            <input type="hidden" name="signatureEnvelopeRecipientId" value={carrierRecipient.id} />
            <input type="hidden" name="workflowInstanceId" value={workflow.id} />
            <label className="grid gap-2 text-sm font-semibold">Type your legal name for carrier countersignature<input name="typedLegalName" required minLength={2} className="rounded-xl border border-border bg-background px-3 py-2" autoComplete="name" aria-invalid={inputInvalid || undefined} aria-describedby={inputInvalid ? errorAssociation : undefined} /></label>
            <label className="flex items-start gap-3 text-sm leading-6"><input name="packageIntent" type="checkbox" required className="mt-1 h-4 w-4" aria-invalid={intentInvalid || undefined} aria-describedby={intentInvalid ? errorAssociation : undefined} />I have reviewed this exact package and affirmatively intend to countersign it.</label>
            <label className="flex items-start gap-3 text-sm leading-6"><input name="identityAssertion" type="checkbox" required className="mt-1 h-4 w-4" aria-invalid={intentInvalid || undefined} aria-describedby={intentInvalid ? errorAssociation : undefined} />I affirm my identity and synthetic signatory authority.</label>
            <div><button type="submit" className={buttonClass}>Begin carrier countersignature</button></div>
          </form> : null}
        </div>;
      })}</div> : null}
    </Card>

    <Card title="Workflow gate position" subtitle="Operational activation remains blocked even if individual synthetic document states later progress.">
      <div className="flex flex-wrap items-center gap-3"><Pill tone={tone(workflow.status)}>{workflow.status}</Pill><Pill tone="amber">{workflow.current_stage.replaceAll('_', ' ')}</Pill><Pill tone={workflow.activation_blocked ? 'red' : 'green'}>{workflow.activation_blocked ? 'activation blocked' : 'activation not blocked'}</Pill></div>
      <p className="mt-3 text-sm text-muted">{workflow.blocking_reason}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Object.entries(workflow.transaction_facts).map(([key, value]) => <div key={key} className="rounded-xl border border-border bg-panel/60 p-3"><div className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{key.replace(/([A-Z])/g, ' $1')}</div><div className="mt-1 break-words text-sm font-semibold">{Array.isArray(value) ? value.join(', ') || 'none' : String(value)}</div></div>)}
      </div>
    </Card>

    <div className="grid gap-4 xl:grid-cols-[1fr_1.2fr]">
      {canManageSignatures ? <Card title="Manual, wet-signature and notarization fallback" subtitle="For restricted documents only. Manual evidence is never represented as electronic completion; review verifies scan/hash evidence for synthetic lifecycle validation only.">
        <form action={submitManualExecutionAction} className="grid gap-3 lg:grid-cols-5">
          <input type="hidden" name="workflowInstanceId" value={workflow.id} />
          <label className="grid min-w-0 gap-1 text-sm font-semibold lg:col-span-2">Document<select name="requiredDocumentInstanceId" required className={inputClass}>{data.documents.filter((document) => !['not_applicable','not_yet_applicable','fully_executed','executed_copy_delivered','active','superseded','archived'].includes(document.state)).map((document) => <option key={document.id} value={document.id}>{document.document_identifier} — {document.title}</option>)}</select></label>
          <label className="grid min-w-0 gap-1 text-sm font-semibold">Execution method<select name="executionMethod" required className={inputClass}><option value="wet_signature">wet signature</option><option value="notarized">notarized</option><option value="government_form">government form</option></select></label>
          <label className="grid min-w-0 gap-1 text-sm font-semibold">Signed/scanned file<input type="file" name="manualExecutionFile" required accept=".pdf,.png,.jpg,.jpeg,.txt,.zip" className={`${inputClass} text-xs`} /></label>
          <div className="flex min-w-0 items-end"><button type="submit" className={buttonClass}>Submit manual evidence</button></div>
        </form>
        {data.manualExecutions.length > 0 ? <div className="mt-5 grid gap-3">{data.manualExecutions.map((manual) => <div key={manual.id} className="rounded-xl border border-border bg-panel/60 p-3">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><strong>{manual.document_identifier} — {manual.title}</strong><div className="mt-1 text-xs text-muted">{manual.execution_method.replaceAll('_', ' ')} · {manual.original_filename ?? 'evidence file'} · received {manual.created_at.slice(0, 10)}</div></div><Pill tone={manual.verification_status === 'verified' ? 'green' : 'amber'}>{manual.verification_status.replaceAll('_', ' ')}</Pill></div>
          {manual.verification_status === 'pending_review' ? <form action={verifyManualExecutionAction} className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
            <input type="hidden" name="manualExecutionRecordId" value={manual.id} />
            <input type="hidden" name="workflowInstanceId" value={workflow.id} />
            <label className="grid flex-1 gap-1 text-xs font-semibold">Verification notes<input name="verificationNotes" className="rounded-lg border border-border bg-background px-3 py-2" placeholder="Scan/hash/manual review evidence" /></label>
            <button type="submit" className={secondaryButtonClass}>Verify manual execution</button>
          </form> : null}
        </div>)}</div> : <p className="mt-4 text-sm text-muted">No manual execution evidence has been submitted for this workflow.</p>}
      </Card> : null}

      <Card title="Lifecycle stages" subtitle="Stage state is evidence-driven; missing application/privacy/e-signature/screening artifacts keep initial stages blocked.">
        <DataTable headers={['Stage', 'Status', 'Blocking reasons', 'Entered', 'Completed']} rows={data.stages.map((stage) => [stage.stage_code.replaceAll('_', ' '), <Pill key={stage.stage_code} tone={tone(stage.status)}>{stage.status}</Pill>, listText(stage.blocking_reasons), stage.entered_at?.slice(0, 10) ?? '—', stage.completed_at?.slice(0, 10) ?? '—'])} />
      </Card>
      <Card title="Workflow audit evidence" subtitle="Append-only resolution and management action events.">
        <DataTable headers={['Event', 'Actor', 'Time', 'Evidence']} rows={data.events.length ? data.events.map((event) => [event.event_type.replaceAll('_', ' '), event.actor_type, event.created_at.slice(0, 19).replace('T', ' '), JSON.stringify(event.event_payload).slice(0, 180)]) : [['No events', '—', '—', '—']]} />
      </Card>
    </div>

    <Card title="Required document checklist" subtitle="Every applicable, conditional, optional, future-event and not-applicable determination is deterministic and versioned.">
      <DataTable
        tableKey={`legal-workflow-${workflow.id}`}
        caption="Contractor legal required document checklist"
        headers={['Document', 'Category/stage', 'Requirement', 'State', 'Reason', 'Signature/e-sign', 'Blocking exceptions', 'Generated']}
        rows={data.documents.map((document) => [
          <span key={document.id}><strong>{document.document_identifier}</strong><br />{document.title}</span>,
          `${document.category} / ${document.lifecycle_stage.replaceAll('_', ' ')}`,
          <Pill key={`${document.id}-req`} tone={tone(document.requirement_status)}>{document.requirement_status.replaceAll('_', ' ')}</Pill>,
          <Pill key={`${document.id}-state`} tone={tone(document.state)}>{document.state.replaceAll('_', ' ')}</Pill>,
          document.not_applicable_reason ?? document.applicability_reason,
          `${document.signature_requirement.replaceAll('_', ' ')} / ${document.electronic_signature_eligibility.replaceAll('_', ' ')}`,
          listText(document.blocking_exceptions),
          document.generated_document_id ? <Link href={`/legal-documents?generated=${document.generated_document_id}`} className="text-primary hover:underline">generated snapshot</Link> : 'not generated'
        ])}
      />
    </Card>

    <Card title="Dependency matrix evidence" subtitle={`Cross-document dependencies resolved from the authoritative ${data.documents.length}-document manifest.`}>
      <DataTable headers={['Document', 'Depends on', 'Type', 'Required']} rows={data.dependencies.map((dependency) => [dependency.document_identifier, dependency.depends_on ?? dependency.external_reference ?? 'unresolved', dependency.dependency_type.replaceAll('_', ' '), dependency.required ? 'yes' : 'no'])} />
    </Card>
  </div>;
}
