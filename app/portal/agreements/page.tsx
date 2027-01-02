import Link from 'next/link';
import { consumeEnforcementFlash } from '@/lib/actions/enforcement-errors';
import { ArrowLeft, FileText, LockKeyhole, ShieldCheck } from 'lucide-react';
import { requireContractorContext } from '@/lib/auth/guard';
import { beginSyntheticSigningAction, grantElectronicConsentAction, withdrawElectronicConsentAction } from '@/lib/actions/legal-workflow';
import { recordFinancingElectionAction } from '@/lib/actions/financing-elections';
import { signingOperatorMessage } from '@/lib/legal-workflow/signing-action-errors';
import { withDbContext } from '@/lib/db';
import { isUuidString } from '@/lib/validation-guards';
import { buttonClass, Card, DataTable, inputClass, MetricCard, Pill, secondaryButtonClass } from '@/components/ui/primitives';
import { PermissionRefusalBanner } from '@/components/permission-refusal-banner';

function tone(status: string) {
  if (['fully_executed', 'executed_copy_delivered', 'active', 'complete'].includes(status)) return 'green' as const;
  if (['blocked', 'awaiting_information', 'awaiting_internal_approval', 'awaiting_countersignature'].includes(status)) return 'amber' as const;
  if (['declined', 'voided', 'expired', 'disputed'].includes(status)) return 'red' as const;
  return 'blue' as const;
}

const electionErrorMessages: Record<string, string> = {
  'affirmation-text-required': 'Election not recorded (affirmation text required). Correct the entries and resubmit; nothing was saved.',
  'affirmative-election-required': 'Election not recorded (affirmative election required). Correct the entries and resubmit; nothing was saved.',
  'contract-not-found': 'Election not recorded (contract not found). Correct the entries and resubmit; nothing was saved.',
  'contractor-context-required': 'Election not recorded (contractor context required). Correct the entries and resubmit; nothing was saved.',
  'duplicate-election-key-conflict': 'Election not recorded (duplicate election key conflict). Correct the entries and resubmit; nothing was saved.',
  'exactly-one-structure-required': 'Election not recorded (exactly one structure required). Correct the entries and resubmit; nothing was saved.',
  'idempotency-key-invalid': 'Election not recorded (idempotency key invalid). Correct the entries and resubmit; nothing was saved.',
  'in-house-must-name-equipment-group': 'Election not recorded (in house must name equipment group). Correct the entries and resubmit; nothing was saved.',
  'independent-cannot-name-equipment-group': 'Election not recorded (independent cannot name equipment group). Correct the entries and resubmit; nothing was saved.',
  'provider-identity-required': 'Election not recorded (provider identity required). Correct the entries and resubmit; nothing was saved.',
  'superseded-artifact-not-found': 'Election not recorded (superseded artifact not found). Correct the entries and resubmit; nothing was saved.'
};

function stageSort(stageCode: string) {
  const order = ['application_screening', 'program_selection', 'equipment_assignment', 'precontract_disclosures', 'binding_agreements', 'optional_services', 'insurance_authority', 'equipment_delivery', 'activation_ongoing', 'incident_default', 'payoff_transfer', 'termination_closeout'];
  return order.indexOf(stageCode) === -1 ? 99 : order.indexOf(stageCode);
}

export default async function ContractorAgreementsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const signingErrorMessage = signingOperatorMessage(params.signing_error); const signingErrorUnknown = typeof params.signing_error === 'string' && params.signing_error.length > 0 && !signingErrorMessage;
  const intentInvalid = params.signing_error === 'signature-intent-required';
  const inputInvalid = params.signing_error === 'signing-input-invalid';
  const errorAssociation = signingErrorMessage ? 'signing-error-feedback' : undefined;
  const electionErrorMessage = params.election_error && Object.prototype.hasOwnProperty.call(electionErrorMessages, params.election_error) ? electionErrorMessages[params.election_error] : null;
  // wave-2A whitelist-gated silence construction hardened (refusal-coverage census completion
  // 2027-01-01): unmapped election/signing/consent keys previously rendered NOTHING on this
  // contractor-facing surface. The fallback is the outcome-uncertain class — universally
  // truthful for unmapped paths, asserting no write state in either direction.
  const electionErrorFallback = !electionErrorMessage && typeof params.election_error === 'string' && params.election_error.length > 0
    ? 'This election action’s outcome could not be confirmed. Check your election status below before retrying.'
    : null;
  const context = await requireContractorContext('legal.workflow.read_self');
  const flashMessage = await consumeEnforcementFlash(typeof params.flash === 'string' ? params.flash : null, '/portal/agreements', { actorType: 'contractor', organizationId: context.organizationId, userId: context.session.userId, contractorId: context.contractorId ?? null });
  const data = await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId: context.contractorId }, async (db) => {
    const workflows = await db.query<{ id: string; status: string; current_stage: string; blocking_reason: string; transaction_facts: Record<string, unknown>; updated_at: string }>(
      `select id,status,current_stage,blocking_reason,transaction_facts,updated_at::text from legal_workflow_instances where organization_id=$1 and contractor_id=$2 order by updated_at desc`,
      [context.organizationId, context.contractorId]
    );
    // wave-2A D5 portal join: the contractor-visible decision record — WHY decisions
    // were made about the contractor's own evidence, elections, or charges. Read-only,
    // governed mediation (contractor_visible_approval_decisions); never actor identity.
    const decisions = await db.query<{ id: string; subject_type: string; approval_scope: string; event_type: string; decision_reason: string; created_at: string }>(
      `select id,subject_type,approval_scope,event_type,decision_reason,created_at::text from public.contractor_visible_approval_decisions() order by created_at desc limit 25`
    );
    const workflowId = workflows.rows[0]?.id;
    if (!workflowId) return { workflows: workflows.rows, workflow: null, stages: [], documents: [], counts: null, decisions: decisions.rows };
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
        count(*) filter(where rdi.requirement_status='required' and rdi.state in ('fully_executed','executed_copy_delivered') and me.required_status <> 'internal_only')::text completed,
        count(*) filter(where rdi.requirement_status='optional' and me.required_status <> 'internal_only')::text optional,
        count(*) filter(where rdi.requirement_status='not_applicable' and me.required_status <> 'internal_only')::text "notApplicable",
        count(*) filter(where rdi.requirement_status='not_yet_applicable' and me.required_status <> 'internal_only')::text "notYetApplicable",
        count(*) filter(where rdi.requirement_status='awaiting_information' and me.required_status <> 'internal_only')::text awaiting
       from legal_required_document_instances rdi join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
       where rdi.organization_id=$1 and rdi.workflow_instance_id=$2`,
      [context.organizationId, workflowId]
    );
    const consent = await db.query<{ action: string; occurred_at: string }>(
      `select action,occurred_at::text from electronic_consent_records where organization_id=$1 and contractor_id=$2 and consent_type='electronic_signatures' order by occurred_at desc limit 1`,
      [context.organizationId, context.contractorId]
    );
    const packages = await db.query<{ recipient_id: string; recipient_status: string; envelope_id: string; envelope_status: string; created_at: string; documents: string; signers_completed: string; signer_count: string }>(
      `select ser.id recipient_id,ser.status recipient_status,se.id envelope_id,se.status envelope_status,se.created_at::text,
        count(distinct sed.id)::text documents,
        count(distinct allr.id) filter(where allr.status='signed')::text signers_completed,
        count(distinct allr.id)::text signer_count
       from signature_envelope_recipients ser
       join signature_envelopes se on se.id=ser.signature_envelope_id and se.organization_id=ser.organization_id
       join signature_requests sr on sr.id=se.signature_request_id and sr.organization_id=se.organization_id
       join legal_workflow_instances wi on wi.id=sr.workflow_instance_id and wi.organization_id=sr.organization_id
       left join signature_envelope_documents sed on sed.signature_envelope_id=se.id and sed.organization_id=se.organization_id
       left join signature_envelope_recipients allr on allr.signature_envelope_id=se.id and allr.organization_id=se.organization_id
       where ser.organization_id=$1 and wi.contractor_id=$2 and ser.recipient_role='contractor'
       group by ser.id,ser.status,se.id,se.status,se.created_at
       order by se.created_at desc`,
      [context.organizationId, context.contractorId]
    );
    const contractRow = await db.query<{ id: string }>(
      `select id from contract_instances where organization_id=$1 and contractor_id=$2 order by created_at desc limit 1`,
      [context.organizationId, context.contractorId]
    );
    const contractInstanceId = contractRow.rows[0]?.id ?? null;
    const election = contractInstanceId ? (await db.query<{ id: string; structure: string; affirmed_at: string; provider_legal_name: string | null }>(
      `select id,structure,affirmed_at::text,provider_legal_name from contractor_financing_election_artifacts where organization_id=$1 and contract_instance_id=$2 order by created_at desc limit 1`,
      [context.organizationId, contractInstanceId]
    )).rows[0] ?? null : null;
    const recordedElection = params.election && isUuidString(params.election) && contractInstanceId
      ? (await db.query<{ id: string; structure: string; affirmed_at: string }>(
          `select id,structure,affirmed_at::text
             from contractor_financing_election_artifacts
            where organization_id=$1 and id=$2 and contract_instance_id=$3 and contractor_id=$4
            limit 1`,
          [context.organizationId, params.election, contractInstanceId, context.contractorId]
        )).rows[0] ?? null
      : null;
    return { workflows: workflows.rows, workflow: workflows.rows[0], stages: stages.rows, documents: documents.rows, counts: counts.rows[0]!, consent: consent.rows[0] ?? null, packages: packages.rows, contractInstanceId, election, recordedElection, decisions: decisions.rows };
  });

  const required = Number(data.counts?.required ?? 0);
  const completed = Number(data.counts?.completed ?? 0);
  const completionPercent = required > 0 ? Math.round(completed / required * 100) : 0;
  const orderedStages = [...data.stages].sort((a, b) => stageSort(a.stage_code) - stageSort(b.stage_code));

  return <main className="min-h-screen p-4 md:p-8">
    <div className="mx-auto max-w-7xl space-y-6">
      <PermissionRefusalBanner errorKey={params.permission_error} className="rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-foreground" />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0"><Pill tone="blue">Secure contractor legal profile</Pill><h1 className="mt-3 text-3xl font-bold">Agreements and signing readiness</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-muted">This page shows the agreements applicable to your synthetic transaction, why each applies, and what is blocked. Internal legal research and management-only documents are excluded.</p></div>
        <Link href="/portal" className={secondaryButtonClass}><ArrowLeft className="h-4 w-4" />Portal home</Link>
      </div>
      {params.error === 'contractor-not-active' ? <div className="rounded-2xl border border-danger/30 bg-danger/10 p-4 text-sm font-semibold text-foreground">Your contractor record is no longer active, so agreements and signing are read-only: document status remains visible but consent and signature actions cannot be submitted.</div> : null}
      {params.error === 'enforcement-notice-unavailable' ? <p className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-800">The action was refused by a control, but the detailed refusal notice could not be recorded. Nothing was written.</p> : null}
      {flashMessage ? <p role="alert" className="rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-foreground">{flashMessage}</p> : null}

      {!data.workflow ? <Card title="No legal workflow"><Pill tone="amber">insufficient data</Pill><p className="mt-3 text-sm text-muted">No deterministic legal workflow exists for this contractor yet. Missing workflow data is not treated as approval or completion.</p></Card> : <>
        {signingErrorMessage ? <p id="signing-error-feedback" role="alert" aria-live="assertive" className="rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-foreground">{signingErrorMessage}</p> : null}{signingErrorUnknown ? <p role="alert" className="rounded-2xl border border-warning/30 bg-warning/10 p-3 text-sm text-foreground">This signing action’s outcome could not be confirmed. Check the document status on this page before retrying.</p> : null}

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <MetricCard label="Completion progress" value={`${completionPercent}%`} detail={`${completed} of ${required} required documents completed`} tone="blue" icon={<ShieldCheck className="h-5 w-5" />} />
          <MetricCard label="Workflow status" value={data.workflow.status} detail={data.workflow.current_stage.replaceAll('_', ' ')} tone="amber" icon={<FileText className="h-5 w-5" />} />
          <MetricCard label="Awaiting information" value={data.counts?.awaiting ?? '0'} detail="missing information is shown explicitly" tone="cyan" icon={<FileText className="h-5 w-5" />} />
          <MetricCard label="Not applicable" value={data.counts?.notApplicable ?? '0'} detail="permanent exclusions have reasons" tone="gray" icon={<FileText className="h-5 w-5" />} />
          <MetricCard label="Not yet applicable" value={data.counts?.notYetApplicable ?? '0'} detail="reserved for future lifecycle events" tone="blue" icon={<FileText className="h-5 w-5" />} />
        </section>

        {data.contractInstanceId ? <Card title="Financing election" subtitle="TP-LP-040 requires your affirmative election of exactly one financing structure. Nothing is pre-selected; corrections before signing supersede the prior election and keep the full lineage.">
          {data.election ? <p className="mb-3 text-sm">Current election: <strong>{data.election.structure.replaceAll('_', ' ')}</strong>{data.election.provider_legal_name ? ` - ${data.election.provider_legal_name}` : ''} affirmed {data.election.affirmed_at.slice(0, 10)}. Submitting again supersedes this election with a correction.</p> : <p className="mb-3 text-sm text-muted">No financing election recorded yet. Generation of your contract package is blocked until exactly one affirmative election exists.</p>}
          {electionErrorMessage ? <p className="mb-3 rounded-xl border border-danger/30 bg-danger/10 p-2 text-sm" role="alert">{electionErrorMessage}</p> : null}{electionErrorFallback ? <p className="mb-3 rounded-xl border border-warning/30 bg-warning/10 p-2 text-sm" role="alert">{electionErrorFallback}</p> : null}
          {data.recordedElection ? <p className="mb-3 rounded-xl border border-green-500/30 bg-green-500/10 p-2 text-sm">Your financing election ({data.recordedElection.structure.replaceAll('_', ' ')}, affirmed {data.recordedElection.affirmed_at.slice(0, 10)}, record {data.recordedElection.id.slice(0, 8)}) was recorded with actor, session, timestamp and canonical hash evidence.</p> : null}
          <form action={recordFinancingElectionAction} className="grid gap-3">
            <input type="hidden" name="contractInstanceId" value={data.contractInstanceId} />
            {data.election ? <input type="hidden" name="supersedesId" value={data.election.id} /> : null}
            <fieldset className="grid gap-2 text-sm"><legend className="font-semibold">Exactly one financing structure</legend>
              <label className="flex items-start gap-3"><input type="radio" name="structure" value="contractor_owned" required className="mt-1" />Contractor-owned equipment — I own the equipment and no financing provider is involved.</label>
              <label className="flex items-start gap-3"><input type="radio" name="structure" value="independent_third_party_financing" className="mt-1" />Independent third-party financing — an independent financing provider (not Equipment Group LLC or a related party) finances the equipment.</label>
              <label className="flex items-start gap-3"><input type="radio" name="structure" value="equipment_group_in_house" className="mt-1" />Equipment Group in-house financing — Equipment Group LLC or its financing arm provides the equipment financing.</label>
            </fieldset>
            <label className="grid gap-1 text-sm font-semibold">Financing provider legal name<input name="providerLegalName" className="rounded-lg border border-border bg-background px-3 py-2" placeholder="Required for independent or in-house structures" /></label>
            <label className="grid gap-1 text-sm font-semibold">Financing provider address<input name="providerAddress" className="rounded-lg border border-border bg-background px-3 py-2" /></label>
            <label className="grid gap-1 text-sm font-semibold">Financing provider email<input name="providerEmail" type="email" className="rounded-lg border border-border bg-background px-3 py-2" /></label>
            <label className="grid gap-1 text-sm font-semibold">Affirmation text (type your affirmation)<input name="affirmationText" required minLength={8} className="rounded-lg border border-border bg-background px-3 py-2" placeholder="I affirm this financing election is accurate and complete" /></label>
            <label className="flex items-start gap-3 text-sm leading-6"><input name="affirmativeElection" type="checkbox" required className="mt-1 h-4 w-4" />I affirmatively elect the selected financing structure for this transaction and certify the provider identity information is accurate.</label>
            <div><button type="submit" className={buttonClass}>{data.election ? 'Record superseding election' : 'Record financing election'}</button></div>
          </form>
        </Card> : null}
        {data.consent?.action !== 'granted' ? <Card title="Electronic signature consent" subtitle="Consent, intent and identity are separate affirmative acts. This synthetic demonstration never treats login, account creation, an unrelated click, a stored image, management action or AI output as a signature.">
          <form action={grantElectronicConsentAction} className="grid gap-4">
            <label className="grid gap-2 text-sm font-semibold">Type your legal name<input name="typedLegalName" required minLength={2} className={inputClass} autoComplete="name" aria-invalid={inputInvalid || undefined} aria-describedby={inputInvalid ? errorAssociation : undefined} /></label>
            <label className="flex items-start gap-3 text-sm leading-6"><input name="electronicConsent" type="checkbox" required className="mt-1 h-4 w-4" />I affirmatively consent to receive and sign synthetic demonstration documents electronically.</label>
            <label className="flex items-start gap-3 text-sm leading-6"><input name="signatureIntent" type="checkbox" required className="mt-1 h-4 w-4" />I intend this consent to apply to future package-specific signing actions only after I review each package.</label>
            <label className="flex items-start gap-3 text-sm leading-6"><input name="identityAssertion" type="checkbox" required className="mt-1 h-4 w-4" aria-invalid={intentInvalid || undefined} aria-describedby={intentInvalid ? errorAssociation : undefined} />I affirm that I am the authorized signer named above for this synthetic contractor profile.</label>
            <div><button type="submit" className={buttonClass}>Record consent</button></div>
          </form>
        </Card> : null}

        {data.consent?.action === 'granted' ? <Card title="Withdraw electronic signature consent" subtitle="You may withdraw consent at any time — withdrawal is as easy as granting, carries no fee or condition, and never affects documents you have already signed.">
          <div className="mb-4 rounded-xl border border-border bg-panel/60 p-4 text-sm leading-6 text-muted">
            <p className="font-semibold text-foreground">Consequences of withdrawal, disclosed before you decide:</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>No new electronic signing: you cannot begin or complete new electronic signing packages while consent is withdrawn. Pending packages pause rather than vanish.</li>
              <li>Everything already signed stays exactly as it was: documents executed before withdrawal remain executed, effective and fully accessible to you here — withdrawal never alters records of acts already performed.</li>
              <li>You may re-consent at any time through this same portal with the same ceremony.</li>
              <li>No fee, penalty or condition is imposed on withdrawal.</li>
            </ul>
          </div>
          {params.consent_error === 'no-current-consent-grant' ? <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">Withdrawal not recorded: there is no current consent grant to withdraw. Nothing was written.</p> : null}{params.consent_error && params.consent_error !== 'no-current-consent-grant' ? <p role="alert" className="mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">This consent action’s outcome could not be confirmed. Check your consent status on this page before retrying.</p> : null}
          <form action={withdrawElectronicConsentAction} className="grid gap-4">
            <label className="grid gap-2 text-sm font-semibold">Type your legal name<input name="typedLegalName" required minLength={2} className={inputClass} autoComplete="name" /></label>
            <label className="flex items-start gap-3 text-sm leading-6"><input name="withdrawalAffirmation" type="checkbox" required className="mt-1 h-4 w-4" />I affirmatively withdraw my consent to receive and sign documents electronically, having read the consequences disclosed above.</label>
            <label className="flex items-start gap-3 text-sm leading-6"><input name="identityAssertion" type="checkbox" required className="mt-1 h-4 w-4" />I affirm that I am the authorized signer named above for this synthetic contractor profile.</label>
            <div><button type="submit" className={buttonClass}>Withdraw consent</button></div>
          </form>
        </Card> : null}

        {params.consent_withdrawn === '1' ? <p className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-foreground">Consent withdrawal recorded. Documents already signed remain executed and fully accessible below; new electronic signing is paused until you choose to re-consent.</p> : null}

        {data.packages.length > 0 ? <Card title="Synthetic signing packages" subtitle="Nonbinding lifecycle validation only. Real provider execution, legal approval and production signatures remain blocked.">
          <div className="grid gap-4">
            {data.packages.map((signaturePackage) => <div key={signaturePackage.envelope_id} className="rounded-xl border border-border bg-panel/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3"><div><div className="font-bold">{signaturePackage.documents} document package</div><div className="mt-1 text-xs text-muted">created {signaturePackage.created_at.slice(0, 10)} · {signaturePackage.signers_completed}/{signaturePackage.signer_count} signers complete</div></div><div className="flex gap-2"><Pill tone={tone(signaturePackage.envelope_status)}>{signaturePackage.envelope_status}</Pill><Pill tone={tone(signaturePackage.recipient_status)}>you: {signaturePackage.recipient_status}</Pill></div></div>
              {['created','invited','viewed'].includes(signaturePackage.recipient_status) && ['created','invited','viewed','partially_signed'].includes(signaturePackage.envelope_status) ? <form action={beginSyntheticSigningAction} className="mt-4 grid gap-3">
                <input type="hidden" name="signatureEnvelopeRecipientId" value={signaturePackage.recipient_id} />
                <label className="grid gap-2 text-sm font-semibold">Type your legal name for this exact package<input name="typedLegalName" required minLength={2} className={inputClass} autoComplete="name" aria-invalid={inputInvalid || undefined} aria-describedby={inputInvalid ? errorAssociation : undefined} /></label>
                <label className="flex items-start gap-3 text-sm leading-6"><input name="packageIntent" type="checkbox" required className="mt-1 h-4 w-4" aria-invalid={intentInvalid || undefined} aria-describedby={intentInvalid ? errorAssociation : undefined} />I have reviewed the package list and affirmatively intend to sign this exact synthetic package.</label>
                <label className="flex items-start gap-3 text-sm leading-6"><input name="identityAssertion" type="checkbox" required className="mt-1 h-4 w-4" aria-invalid={intentInvalid || undefined} aria-describedby={intentInvalid ? errorAssociation : undefined} />I affirm my identity and authority for this package-specific signing session.</label>
                <div><button type="submit" className={buttonClass}>Review and sign synthetic package</button></div>
              </form> : <p className="mt-3 text-sm text-muted">{signaturePackage.recipient_status === 'signed' ? 'Your synthetic signing act is complete. Carrier countersignature and delivery evidence remain separately visible in the audit trail.' : 'This package is in a terminal lifecycle state and cannot be signed. A corrected package must be prepared separately.'}</p>}
            </div>)}
          </div>
        </Card> : null}

        <section className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
          <div className="flex items-start gap-3"><LockKeyhole className="mt-1 h-5 w-5 text-warning" /><div><h2 className="font-bold">Production signing remains blocked</h2><p className="mt-2 text-sm leading-6 text-muted">{data.workflow.blocking_reason} Synthetic package completion does not make documents legally approved or executable. This protects you from being asked to sign incomplete, unapproved or transaction-inconsistent documents. No click, login, account creation, stored image or management action is a signature.</p></div></div>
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
        <Card title="Decision record" subtitle="The written record of decisions made about your evidence, elections, and charges. Read-only; the recorded reason is the exact text written at decision time.">
          <DataTable
            headers={['Date', 'Subject', 'Scope', 'Decision', 'Recorded reason']}
            rows={data.decisions.length ? data.decisions.map((row) => [
              row.created_at.slice(0, 10),
              row.subject_type.replaceAll('_', ' '),
              row.approval_scope,
              row.event_type,
              row.decision_reason
            ]) : [['No decisions recorded yet', 'insufficient data', '—', '—', '—']]}
          />
        </Card>
  </main>;
}
