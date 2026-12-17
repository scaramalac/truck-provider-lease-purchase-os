import Link from 'next/link';
import { randomUUID } from 'node:crypto';
import { notFound } from 'next/navigation';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { assembleContractPackageAction, saveContractTransactionInputAction } from '@/lib/actions/contracts';
import { createRelatedPartyMatrixArtifactAction, reviewRelatedPartyMatrixArtifactAction } from '@/lib/actions/canonical-contract-artifacts';
import { financingElectionArtifactPurpose, relatedPartyMatrixArtifactPurpose } from '@/lib/contracts/canonical-artifact-store';
import { CONTRACT_FIELD_DICTIONARY } from '@/lib/contracts/field-dictionary';
import type { ContractTransactionPayload } from '@/lib/contracts/field-dictionary';
import type { UnresolvedFieldReportEntry } from '@/lib/contracts/rendering';
import { Card, DataTable, Pill, inputClass, buttonClass, MetricCard, PageHeader, secondaryButtonClass } from '@/components/ui/primitives';
import { FileArchive, FileInput, FileText, UserRound } from 'lucide-react';

function dollars(cents: number | undefined) {
  return typeof cents === 'number' && Number.isFinite(cents) ? (cents / 100).toFixed(2) : '';
}
function canonicalInitialPaymentCents(payload?: ContractTransactionPayload) {
  return payload?.transactionType === 'walkaway_lease' ? payload.walkawayLeaseTerms?.downPaymentCents : payload?.acceleratedOwnershipEconomics?.downPaymentCents ?? payload?.downPaymentCents;
}
function canonicalWeeklyPaymentCents(payload?: ContractTransactionPayload) {
  return payload?.transactionType === 'walkaway_lease' ? payload.walkawayLeaseTerms?.weeklyWalkawayPaymentCents : payload?.acceleratedOwnershipEconomics?.weeklyPaymentCents ?? payload?.weeklyPaymentCents;
}
function feeLines(payload?: ContractTransactionPayload) {
  return payload?.applicableFees.map((fee) => `${fee.name}|${(fee.amountCents / 100).toFixed(2)}|${fee.responsibleLegalEntity}|${fee.description}`).join('\n') ?? '';
}
function deadlineLines(payload?: ContractTransactionPayload) {
  return payload?.contractualDeadlines.map((deadline) => `${deadline.key}|${deadline.date}|${deadline.description}`).join('\n') ?? 'payment_due|2026-04-15|First regular weekly payment due after startup deferral\ntitle_submission_deadline|2028-04-15|Lessor-controlled title-transfer submission deadline after cleared final payment\nescrow_refund_deadline|2028-05-15|Final escrow/refund accounting completion deadline';
}
function Field({ label, name, defaultValue = '', type = 'text', required = true, step }: { label: string; name: string; defaultValue?: string | number; type?: string; required?: boolean; step?: string }) {
  return <label className="block text-sm font-medium">{label}<input className={`${inputClass} mt-1`} type={type} step={step} name={name} defaultValue={defaultValue} required={required} /></label>;
}
function Checkbox({ label, name, defaultChecked = false }: { label: string; name: string; defaultChecked?: boolean }) {
  return <label className="flex items-start gap-2 text-sm"><input className="mt-1" type="checkbox" name={name} defaultChecked={defaultChecked} /><span>{label}</span></label>;
}

export default async function PrepareContractPage({ params, searchParams }: { params: Promise<{ contractId: string }>; searchParams: Promise<{ saved?: string; error?: string; matrix?: string }> }) {
  const { contractId } = await params;
  const query = await searchParams;
  const context = await requireManagementContext('contracts.draft');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const contract = await db.query<{
      id: string; status: string; transaction_type: string; contractor_id: string; legal_name: string; email: string | null; phone: string | null;
      program_option_id: string | null; program_code: string | null; program_label: string | null; contractor_percent: string | null; weekly_trailer_rent_cents: number | null;
    }>(
      `select ci.id,ci.status,ci.transaction_type,ci.contractor_id,c.legal_name,c.email::text,c.phone,ci.program_option_id,po.code program_code,po.label program_label,po.contractor_percent::text,po.weekly_trailer_rent_cents
         from contract_instances ci
         join contractors c on c.id=ci.contractor_id and c.organization_id=ci.organization_id
         left join program_options po on po.id=ci.program_option_id and po.organization_id=ci.organization_id
        where ci.organization_id=$1 and ci.id=$2 and ci.synthetic=true`,
      [context.organizationId, contractId]
    );
    if (!contract.rows[0]) return null;
    const equipment = await db.query<{ id: string; unit_type: string; unit_number: string; vin: string | null; model_year: number | null; make: string | null; model: string | null; status: string }>(
      `select id,unit_type,unit_number,vin,model_year,make,model,status from equipment_units where organization_id=$1 and synthetic=true and status<>'disposed' and vin is not null order by unit_type,unit_number`,
      [context.organizationId]
    );
    const input = await db.query<{ id: string; payload: ContractTransactionPayload; payload_hash: string; locked_at: string | null; updated_at: string }>(
      `select id,payload,payload_hash,locked_at::text,updated_at::text from contract_transaction_inputs where organization_id=$1 and contract_instance_id=$2`,
      [context.organizationId, contractId]
    );
    const ancillary = await db.query<{ service_key: string; name: string; status: string; contractor_price_cents: string; billing_frequency: string }>(
      `select ascat.service_key,ascat.name,cse.status,aspv.contractor_price_cents::text,aspv.billing_frequency
         from contractor_service_elections cse
         join ancillary_service_catalog ascat on ascat.id=cse.service_catalog_id and ascat.organization_id=cse.organization_id
         join ancillary_service_price_versions aspv on aspv.id=cse.price_version_id and aspv.organization_id=cse.organization_id
        where cse.organization_id=$1 and cse.contractor_id=$2 and cse.status in ('elected_pending_activation','active') and cse.affirmative_election=true
        order by ascat.service_key`,
      [context.organizationId, contract.rows[0]!.contractor_id]
    );
    const snapshots = await db.query<{ count: string }>(`select count(*)::text count from contract_template_version_snapshots where organization_id=$1 and contract_instance_id=$2`, [context.organizationId, contractId]);
    const generated = await db.query<{ count: string }>(`select count(*)::text count from contract_generated_documents where organization_id=$1 and contract_instance_id=$2`, [context.organizationId, contractId]);
    const unresolved = await db.query<{ slug: string; title: string; unresolved_fields: UnresolvedFieldReportEntry[] }>(`select slug,title,unresolved_fields from contract_generated_documents where organization_id=$1 and contract_instance_id=$2 order by document_identifier`, [context.organizationId, contractId]);
    const financingArtifacts = await db.query<{ count: string; equipment_units: string }>(`select count(*)::text count,count(distinct equipment_unit_id)::text equipment_units from evidence_references where organization_id=$1 and contract_instance_id=$2 and purpose=$3`, [context.organizationId, contractId, financingElectionArtifactPurpose]);
    const matrixArtifacts = await db.query<{ count: string; latest: string | null }>(`select count(*)::text count,max(created_at)::text latest from evidence_references where organization_id=$1 and contract_instance_id=$2 and purpose=$3`, [context.organizationId, contractId, relatedPartyMatrixArtifactPurpose]);
    return { contract: contract.rows[0]!, equipment: equipment.rows, input: input.rows[0], ancillary: ancillary.rows, snapshotCount: snapshots.rows[0]!.count, generatedCount: generated.rows[0]!.count, unresolved: unresolved.rows, financingArtifacts: financingArtifacts.rows[0]!, matrixArtifacts: matrixArtifacts.rows[0]! };
  });
  if (!data) notFound();
  const payload = data.input?.payload;
  const locked = Boolean(data.input?.locked_at);
  const tractors = data.equipment.filter((unit) => unit.unit_type === 'tractor');
  const trailers = data.equipment.filter((unit) => unit.unit_type === 'trailer');
  const equipmentLabel = (unit: { id: string; unit_number: string; vin: string | null; model_year: number | null; make: string | null; model: string | null; status: string }) => `${unit.unit_number} — ${unit.model_year ?? '?'} ${unit.make ?? ''} ${unit.model ?? ''} — VIN ${unit.vin ?? 'missing'} (${unit.status})`;
  const canGenerate = context.permissions.has('contracts.generate');
  const workflowSteps = [
    ['Draft created', true],
    ['Transaction input saved', Boolean(data.input)],
    ['Package generated', locked],
    ['Evidence review pending', false]
  ] as const;
  return <div className="space-y-6">
    <PageHeader
      eyebrow={<Pill tone="red">Synthetic preparation only — execution blocked</Pill>}
      title="Guided transaction-specific contract preparation"
      description="Complete validated transaction inputs, preserve immutable template/version snapshots, then generate only the agreements applicable to this transaction. Generated artifacts remain not for signature and non-executable pending independent attorney approval."
      actions={<Link className={secondaryButtonClass} href="/lease-agreements">Back to generation workspace</Link>}
    />
    {query.saved ? <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Transaction input validated and saved. Payload hash: <code>{data.input?.payload_hash}</code></div> : null}
    {query.error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{query.error}</div> : null}
    {locked ? <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">This transaction input is locked because a package has been generated. Historical generated agreements are immutable.</div> : null}
    <nav aria-label="Contract generation progress" className="premium-panel rounded-2xl p-4">
      <ol className="grid gap-3 md:grid-cols-4">{workflowSteps.map(([label, complete], index) => <li key={label} className="flex items-center gap-3 rounded-xl border border-border bg-card px-3 py-2"><span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${complete ? 'bg-success text-white' : 'bg-panel text-muted'}`}>{complete ? '✓' : index + 1}</span><span className="min-w-0"><span className="block truncate text-sm font-bold">{label}</span><span className="block text-[11px] text-muted">{complete ? 'complete' : index === workflowSteps.findIndex(([, done]) => !done) ? 'current step' : 'pending'}</span></span></li>)}</ol>
    </nav>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Contractor" value={<span className="line-clamp-1 text-lg">{data.contract.legal_name}</span>} detail={data.contract.program_label ?? 'program missing'} tone="blue" icon={<UserRound className="h-5 w-5" />} />
      <MetricCard label="Template snapshots" value={data.snapshotCount} detail="captured at draft creation" tone="violet" icon={<FileText className="h-5 w-5" />} />
      <MetricCard label="Generated documents" value={data.generatedCount} detail="immutable populated artifacts" tone="cyan" icon={<FileArchive className="h-5 w-5" />} />
      <MetricCard label="Field dictionary" value={CONTRACT_FIELD_DICTIONARY.length} detail="validated structured material fields" tone="amber" icon={<FileInput className="h-5 w-5" />} />
    </div>
    <Card title="Structured field dictionary">
      <DataTable headers={['Field', 'Type', 'Required', 'Source', 'Validation']} rows={CONTRACT_FIELD_DICTIONARY.map((field) => [field.label, field.type, field.required ? 'yes' : 'no', field.source, field.validation])} />
    </Card>
    {data.generatedCount !== '0' ? <Card title="Unresolved field report">
      <DataTable headers={['Document', 'Classification', 'Reason', 'Line']} rows={data.unresolved.flatMap((document) => document.unresolved_fields.map((entry) => [document.title, entry.classification, entry.reason, entry.line])).slice(0, 100)} />
      <p className="mt-3 text-xs text-muted">Future signatures, observations, approvals, and event dates intentionally remain blank. Unresolved legal/business decisions remain execution blockers; material missing transaction inputs block generation.</p>
    </Card> : null}
    <Card title="TP-LP-048 immutable related-party matrix artifact" actions={<Pill tone={Number(data.matrixArtifacts.count) > 0 ? 'blue' : 'red'}>{data.matrixArtifacts.count} recorded</Pill>}>
      <p className="mb-4 text-sm text-muted">Record sourced ownership/control, financing-support, guarantee, family/proxy/nominee, and decision-independence facts as an immutable canonical artifact. Generation binds the latest matrix by contract, hash, and exact bytes; management transaction input cannot substitute for this evidence. Truck Provider LLC and Equipment Group LLC rows are mandatory, and the selected independent provider row is required for independent-provider elections.</p>
      <form action={createRelatedPartyMatrixArtifactAction} className="space-y-3">
        <input type="hidden" name="contractInstanceId" value={contractId} />
        <input type="hidden" name="matrixRequestKey" value={crypto.randomUUID()} />
        <label className="block text-sm font-medium">Pipe-delimited matrix rows
          <textarea required className={`${inputClass} mt-1 min-h-44 font-mono text-xs`} name="matrixRows" defaultValue={`Truck Provider LLC|carrier / program sponsor|No ownership interest in contractor or independent financing provider is represented in the matrix evidence|Truck Provider management does not control independent financing provider credit decisions|No payment, collection, collateral, remarketing, residual, or loss-support arrangement is represented|No Truck Provider guarantee of contractor or financing-provider obligations is represented|No family, proxy, or nominee arrangement is represented|Carrier program decisions are separate from provider underwriting decisions|Synthetic operations evidence interview|2026-04-01|Synthetic evidence binder TP-048-A
Equipment Group LLC|affiliated equipment provider / potential financing party|No ownership interest in contractor or independent financing provider is represented in the matrix evidence|Equipment Group management does not control independent financing provider credit decisions|No payment, collection, collateral, remarketing, residual, or loss-support arrangement is represented|No Equipment Group guarantee of contractor or financing-provider obligations is represented|No family, proxy, or nominee arrangement is represented|Equipment Group decisions are separate from provider underwriting decisions|Synthetic operations evidence interview|2026-04-01|Synthetic evidence binder TP-048-B
Synthetic Independent Equipment Lessor LLC|equipment lessor / financing provider|Independent provider ownership is separate from Truck Provider LLC, Equipment Group LLC, and contractor|Independent provider underwriting and servicing management are separate from Truck Provider LLC and Equipment Group LLC|No support from Truck Provider LLC or Equipment Group LLC is represented|No guarantee by Truck Provider LLC or Equipment Group LLC is represented|No family, proxy, or nominee arrangement is represented|Provider credit and enforcement decisions are independent of the carrier program|Synthetic provider evidence file|2026-04-01|Synthetic evidence binder TP-048-C`} />
        </label>
        <p className="text-xs text-muted">Fields per line: entity/person legal name | role | ownership facts | management-control facts | financing-support facts | guarantee facts | family/proxy/nominee facts | decision-independence facts | evidence source | evidence date | evidence document reference. Every field must be populated; “unknown” is invalid.</p>
        <button type="submit" className={buttonClass}>Record immutable matrix artifact</button>
        {query.matrix === 'recorded' ? <p className="text-sm font-semibold text-emerald-700">Matrix artifact version recorded.</p> : null}
      </form>
      {context.permissions.has('contracts.counsel_approve') && Number(data.matrixArtifacts.count) > 0 ? <form action={reviewRelatedPartyMatrixArtifactAction} className="mt-4 space-y-3 rounded-xl border border-border bg-card p-3">
        <input type="hidden" name="contractInstanceId" value={contractId} />
        <input type="hidden" name="counselDecision" value="approved_with_controls" />
        <Checkbox name="counselReviewAttestation" label="Counsel attests that the latest immutable matrix rows, evidence references, related-party facts, and control conditions were reviewed; this synthetic workflow records the decision as a new immutable artifact version." />
        <Field label="Counsel review note / controls" name="counselReviewNote" defaultValue="Synthetic counsel review: approved with controls; production execution remains blocked pending independent attorney approval." />
        <button type="submit" className={secondaryButtonClass}>Record counsel-approved matrix version</button>
        {query.matrix === 'counsel-reviewed' ? <p className="text-sm font-semibold text-emerald-700">Counsel-reviewed matrix artifact version recorded.</p> : null}
      </form> : null}
    </Card>
    <Card title="Transaction input">
      <form action={saveContractTransactionInputAction} className="space-y-6">
        <input type="hidden" name="contractInstanceId" value={contractId} />
        <fieldset disabled={locked} className="space-y-6">
          <section className="rounded-2xl border border-border bg-panel/50 p-4"><h2 className="text-base font-bold tracking-tight">Transaction and parties</h2><div className="mt-3 grid gap-4 md:grid-cols-3">
            <label className="block text-sm font-medium">Transaction type<select className={`${inputClass} mt-1`} name="transactionType" defaultValue={payload?.transactionType ?? 'accelerated_lease_purchase'}><option value="accelerated_lease_purchase">Accelerated lease-purchase</option><option value="walkaway_lease">Walk-away lease</option></select></label>
            <Field label="Effective date" name="effectiveDate" type="date" defaultValue={payload?.effectiveDate ?? '2026-04-01'} />
            <Field label="Commencement date" name="commencementDate" type="date" defaultValue={payload?.commencementDate ?? '2026-04-01'} />
            <Field label="Scheduled end date" name="endDate" type="date" defaultValue={payload?.endDate ?? '2028-03-31'} />
            <Field label="Contractor email fallback" name="contractorEmail" type="email" required={false} defaultValue={payload?.contractorEmail ?? ''} />
            <Field label="Contractor phone" name="contractorPhone" required={!data.contract.phone} defaultValue={payload?.contractorPhone ?? data.contract.phone ?? '(555) 010-0100'} />
            <Field label="Carrier legal name" name="carrierLegalName" defaultValue={payload?.carrierLegalName ?? 'Truck Provider LLC'} />
            <Field label="Carrier address" name="carrierAddress" defaultValue={payload?.carrierAddress ?? '601 N East St, Gardner, IL 60424'} />
            <Field label="Carrier email" name="carrierEmail" type="email" defaultValue={payload?.carrierEmail ?? 'info@truckprovider.com'} />
            <Field label="Carrier USDOT" name="carrierUsdot" defaultValue={payload?.carrierUsdot ?? 'SYNTHETIC-USDOT-000'} />
            <Field label="Carrier MC" name="carrierMc" defaultValue={payload?.carrierMc ?? 'SYNTHETIC-MC-000'} />
          </div><div className="mt-3 rounded-xl border border-border bg-card p-3 text-sm text-muted">
            <p>Financing provider identity, provider type, payment-continuation acknowledgment, and related-party evidence are derived only from the contractor TP-LP-040 election artifact plus the immutable TP-LP-048 matrix artifact. Management enum, checkbox, and free-text inputs are not authoritative and are intentionally absent.</p>
            <p className="mt-2">Current artifact state: {data.financingArtifacts.count} financing-election artifact version(s) across {data.financingArtifacts.equipment_units} tractor(s); {data.matrixArtifacts.count} matrix artifact version(s){data.matrixArtifacts.latest ? `, latest ${data.matrixArtifacts.latest.slice(0, 10)}` : ''}. Exactly one active matching chain is required before saving.</p>
            {payload?.financingElection ? <p className="mt-2">Saved election: {payload.financingElection.selectedStructure.replaceAll('_', ' ')} · provider {payload.financingElection.selectedProvider.legalName} · artifact {payload.financingElection.artifactId} · hash {payload.financingElection.canonicalJsonSha256.slice(0, 16)}…</p> : null}
          </div></section>
          <section className="rounded-2xl border border-border bg-panel/50 p-4"><h2 className="text-base font-bold tracking-tight">Equipment selection</h2><div className="mt-3 grid gap-4 md:grid-cols-2">
            <label className="block text-sm font-medium">Tractor<select className={`${inputClass} mt-1`} name="tractorEquipmentUnitId" required defaultValue={payload?.tractorUnitId ?? ''}><option value="">Select tractor</option>{tractors.map((unit) => <option key={unit.id} value={unit.id}>{equipmentLabel(unit)}</option>)}</select></label>
            <label className="block text-sm font-medium">Trailer<select className={`${inputClass} mt-1`} name="trailerEquipmentUnitId" required defaultValue={payload?.trailerUnitId ?? ''}><option value="">Select trailer</option>{trailers.map((unit) => <option key={unit.id} value={unit.id}>{equipmentLabel(unit)}</option>)}</select></label>
            <Field label="Tractor odometer miles" name="tractorOdometerMiles" type="number" step="1" defaultValue={payload?.tractorOdometerMiles ?? 325000} />
          </div><p className="mt-2 text-xs text-muted">VIN, unit number, year, make, and model are copied from immutable source equipment records into the transaction snapshot; missing VINs fail validation.</p></section>
          <section className="rounded-2xl border border-border bg-panel/50 p-4"><h2 className="text-base font-bold tracking-tight">Transaction and compensation economics</h2><div className="mt-3 grid gap-4 md:grid-cols-4">
            <Field label="Initial payment dollars" name="downPaymentDollars" type="number" step="0.01" defaultValue={dollars(canonicalInitialPaymentCents(payload)) || '0.00'} />
            <Field label="Weekly payment dollars" name="weeklyPaymentDollars" type="number" step="0.01" defaultValue={dollars(canonicalWeeklyPaymentCents(payload)) || '650.00'} />
            <label className="block text-sm font-medium">Maximum payment term<select className={`${inputClass} mt-1`} name="paymentTermMonths" defaultValue={payload?.paymentTermMonths ?? 24}><option value="12">12 months</option><option value="18">18 months</option><option value="24">24 months</option><option value="30">30 months</option><option value="36">36 months</option></select></label>
          </div><div className="mt-3 rounded-xl border border-border bg-card p-3 text-sm text-muted">
            <p>For accelerated ownership, cash price is derived only from the selected tractor&apos;s documented acquisition record: vehicle purchase cost + pre-sale reconditioning cost + exactly 25% markup. Financing charge, financing rate, residual, balloon, and completion purchase-option amount are fixed at $0/0%. For walk-away lease, payments are rent only and no purchase price, residual, equity, purchase credit, financing charge, or purchase-option economics are accepted. The first two weekly payments are always the startup-deferred payments.</p>
            {payload?.equipmentAcquisition ? <p className="mt-2">Current canonical snapshot: acquisition basis ${dollars(payload.equipmentAcquisition.documentedAcquisitionCostBasisCents)}; markup ${dollars(payload.equipmentAcquisition.fixedProgramMarkupCents)}; cash price ${dollars(payload.purchasePriceCents)}; exact schedule {payload.paymentTermWeeks} payment(s) within a {payload.paymentTermMonths}-month maximum term.</p> : null}
          </div><p className="mt-2 text-sm text-muted">Program compensation snapshot: {data.contract.program_code ?? 'missing'} · contractor {data.contract.contractor_percent ?? '—'}% · weekly trailer rent ${((data.contract.weekly_trailer_rent_cents ?? 0) / 100).toFixed(2)}</p></section>
          <section className="rounded-2xl border border-border bg-panel/50 p-4"><h2 className="text-base font-bold tracking-tight">Evidence-bound completion facts</h2>
            <p className="mt-2 text-sm text-muted">Paste the reviewed transaction-completion-facts-v1 JSON produced from the transaction evidence binder. The controlled object must identify condition, allocation, maintenance-schedule, trailer-owner, security-interest, tax-adviser, payment-routing, and written termination/dispute-decision evidence references. The server recomputes the canonical SHA-256; blanks, “unknown” or pending placeholders, contradictory fixed-term/null fields, unauthorized pass-through routing without evidence, missing accelerated-track termination decisions, and impossible disclosure scenarios are rejected before generation.</p>
            <label className="mt-3 block text-sm font-medium">Transaction completion facts JSON<textarea className={`${inputClass} mt-1 min-h-64 font-mono text-xs`} name="transactionCompletionFactsJson" required defaultValue={payload?.transactionCompletionFacts ? JSON.stringify(payload.transactionCompletionFacts, null, 2) : ''} placeholder='{"completionFactsVersion":"transaction-completion-facts-v1",...}' /></label>
          </section>
          <section className="rounded-2xl border border-border bg-panel/50 p-4"><h2 className="text-base font-bold tracking-tight">Evidence-derived elections</h2><div className="rounded-xl border border-border bg-card p-3 text-sm text-muted">
            <p>Trailer rental applicability is derived from the selected trailer plus the versioned program configuration, not a management checkbox. Insurance and fuel applicability is derived only from active affirmative service-election rows shown below; management checkboxes cannot create consent or document applicability.</p>
            <p className="mt-2">Canonical reserve applicability is fixed: maintenance reserve always-on at $0.12 per total mile, tire reserve always-on at $0.018 per total mile, and security escrow NOT USED.</p>
            <p className="mt-2">Current derived state: trailer rent ${((data.contract.weekly_trailer_rent_cents ?? 0) / 100).toFixed(2)}/week; active affirmative ancillary elections {data.ancillary.length}; maintenance reserve required; tire reserve required; security escrow reference-only/not operative.</p>
          </div></section>
          <section className="rounded-2xl border border-border bg-panel/50 p-4"><h2 className="text-base font-bold tracking-tight">Ancillary service source elections</h2>{data.ancillary.length ? <DataTable headers={['Service', 'Status', 'Price', 'Frequency']} rows={data.ancillary.map((row) => [row.name, row.status, `$${(Number(row.contractor_price_cents) / 100).toFixed(2)}`, row.billing_frequency])} /> : <p className="text-sm text-muted">No active affirmative ancillary elections exist for this contractor. Insurance, fuel, and other optional-service documents will be omitted unless elections are created through the ancillary module.</p>}</section>
          <section className="rounded-2xl border border-border bg-panel/50 p-4"><h2 className="text-base font-bold tracking-tight">Fees, jurisdiction, and deadlines</h2><div className="mt-3 grid gap-4 md:grid-cols-2">
            <label className="block text-sm font-medium">Applicable fees — one per line: name|amount dollars|responsible legal entity|description<textarea className={`${inputClass} mt-1 min-h-28`} name="applicableFees" defaultValue={feeLines(payload)} /></label>
            <label className="block text-sm font-medium">Contractual deadlines — one per line: key|YYYY-MM-DD|description<textarea className={`${inputClass} mt-1 min-h-28`} name="contractualDeadlines" required defaultValue={deadlineLines(payload)} /></label>
            <Field label="Governing law" name="governingLaw" defaultValue={payload?.governingLaw ?? 'Illinois law, subject to mandatory federal law and non-waivable protections'} />
            <Field label="Jurisdiction / forum" name="jurisdiction" defaultValue={payload?.jurisdiction ?? ''} />
          </div><div className="mt-3"><Checkbox label="No additional fees apply beyond those itemized above" name="noAdditionalFeesAttested" defaultChecked={payload?.noAdditionalFeesAttested ?? true} /></div></section>
        </fieldset>
        <div className="flex flex-wrap gap-3">
          {!locked ? <button className={buttonClass} type="submit">Validate and save transaction input</button> : null}
        </div>
      </form>
      {data.input && !locked && canGenerate ? <form action={assembleContractPackageAction} className="mt-4 border-t pt-4"><input type="hidden" name="contractInstanceId" value={contractId} /><button className={buttonClass} type="submit">Generate populated applicable package</button><p className="mt-2 text-xs text-muted">Generation locks the transaction input, uses the template snapshots captured when this draft was created, writes immutable HTML/DOCX/PDF artifacts, and creates a hash-manifest ZIP.</p></form> : null}
      {locked ? <p className="mt-4 text-sm text-muted">Package generation is complete. Download the immutable ZIP from the lease-agreement archive.</p> : null}
    </Card>
  </div>;
}
