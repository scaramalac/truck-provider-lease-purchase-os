import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { assembleContractPackageAction, saveContractTransactionInputAction } from '@/lib/actions/contracts';
import { CONTRACT_FIELD_DICTIONARY } from '@/lib/contracts/field-dictionary';
import type { ContractTransactionPayload } from '@/lib/contracts/field-dictionary';
import type { UnresolvedFieldReportEntry } from '@/lib/contracts/rendering';
import { Card, DataTable, Pill, inputClass, buttonClass, MetricCard, PageHeader, secondaryButtonClass } from '@/components/ui/primitives';
import { FileArchive, FileInput, FileText, UserRound } from 'lucide-react';

function dollars(cents: number | undefined) {
  return typeof cents === 'number' && Number.isFinite(cents) ? (cents / 100).toFixed(2) : '';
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

export default async function PrepareContractPage({ params, searchParams }: { params: Promise<{ contractId: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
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
    return { contract: contract.rows[0]!, equipment: equipment.rows, input: input.rows[0], ancillary: ancillary.rows, snapshotCount: snapshots.rows[0]!.count, generatedCount: generated.rows[0]!.count, unresolved: unresolved.rows };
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
  const errorMessage = query.error === 'invalid-transaction-input'
    ? 'Transaction input validation failed. Review the required fields and try again.'
    : query.error === 'generation-failed'
      ? 'Package generation failed validation or evidence preservation. No partial generation was committed.'
      : query.error
        ? 'The requested contract generation action could not be completed.'
        : '';
  return <div className="space-y-6">
    <PageHeader
      eyebrow={<Pill tone="red">Synthetic preparation only — execution blocked</Pill>}
      title="Guided transaction-specific contract preparation"
      description="Complete validated transaction inputs, preserve immutable template/version snapshots, then generate only the agreements applicable to this transaction. Generated artifacts remain not for signature and non-executable pending independent attorney approval."
      actions={<Link className={secondaryButtonClass} href="/lease-agreements">Back to generation workspace</Link>}
    />
    {query.saved ? <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Transaction input validated and saved. Payload hash: <code>{data.input?.payload_hash}</code></div> : null}
    {errorMessage ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{errorMessage}</div> : null}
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
            <Field label="Financing provider / lessor legal name" name="lessorLegalName" defaultValue={payload?.lessorLegalName ?? 'Synthetic Independent Equipment Lessor LLC'} />
            <Field label="Financing provider / lessor address" name="lessorAddress" defaultValue={payload?.lessorAddress ?? '100 Synthetic Lease Way, Joliet, IL 60435'} />
            <Field label="Financing provider / lessor email" name="lessorEmail" type="email" defaultValue={payload?.lessorEmail ?? 'lessor@example.invalid'} />
          </div><div className="mt-3 grid gap-4 md:grid-cols-2">
            <label className="block text-sm font-medium">Financing provider type<select className={`${inputClass} mt-1`} name="financingProviderType" defaultValue={payload?.financingProviderType ?? 'independent_financing_provider'}><option value="independent_financing_provider">Independent financing provider</option><option value="equipment_group_in_house">Equipment Group LLC in-house financing — affiliation unverified/counsel review required</option></select></label>
            <label className="block text-sm font-medium">Related-party ownership/control summary<textarea className={`${inputClass} mt-1`} name="relatedPartyRelationshipSummary" defaultValue={payload?.relatedPartyRelationshipSummary ?? 'Independent third-party financing provider; no Equipment Group affiliation represented in this synthetic input.'} /></label>
          </div><div className="mt-3 grid gap-3 md:grid-cols-2"><Checkbox label="Management affirms the transaction input identifies a contractor-selected genuinely independent financing provider. Do not check this for Equipment Group LLC; this does not constitute legal verification." name="lessorIndependenceConfirmed" defaultChecked={payload?.lessorIndependenceConfirmed ?? false} /><Checkbox label="Contractor may continue equipment payments directly with the financing provider after carrier exit where legally feasible" name="paymentContinuationIndependentOfCarrier" defaultChecked={payload?.paymentContinuationIndependentOfCarrier ?? true} /></div></section>
          <section className="rounded-2xl border border-border bg-panel/50 p-4"><h2 className="text-base font-bold tracking-tight">Equipment selection</h2><div className="mt-3 grid gap-4 md:grid-cols-2">
            <label className="block text-sm font-medium">Tractor<select className={`${inputClass} mt-1`} name="tractorEquipmentUnitId" required defaultValue={payload?.tractorUnitId ?? ''}><option value="">Select tractor</option>{tractors.map((unit) => <option key={unit.id} value={unit.id}>{equipmentLabel(unit)}</option>)}</select></label>
            <label className="block text-sm font-medium">Trailer<select className={`${inputClass} mt-1`} name="trailerEquipmentUnitId" required defaultValue={payload?.trailerUnitId ?? ''}><option value="">Select trailer</option>{trailers.map((unit) => <option key={unit.id} value={unit.id}>{equipmentLabel(unit)}</option>)}</select></label>
            <Field label="Tractor odometer miles" name="tractorOdometerMiles" type="number" step="1" defaultValue={payload?.tractorOdometerMiles ?? 325000} />
          </div><p className="mt-2 text-xs text-muted">VIN, unit number, year, make, and model are copied from immutable source equipment records into the transaction snapshot; missing VINs fail validation.</p></section>
          <section className="rounded-2xl border border-border bg-panel/50 p-4"><h2 className="text-base font-bold tracking-tight">Purchase and compensation economics</h2><div className="mt-3 grid gap-4 md:grid-cols-4">
            <Field label="Purchase price dollars" name="purchasePriceDollars" type="number" step="0.01" defaultValue={dollars(payload?.purchasePriceCents) || '45000.00'} />
            <Field label="Down payment dollars" name="downPaymentDollars" type="number" step="0.01" defaultValue={dollars(payload?.downPaymentCents) || '0.00'} />
            <Field label="Weekly payment dollars" name="weeklyPaymentDollars" type="number" step="0.01" defaultValue={dollars(payload?.weeklyPaymentCents) || '650.00'} />
            <label className="block text-sm font-medium">Payment term<select className={`${inputClass} mt-1`} name="paymentTermMonths" defaultValue={payload?.paymentTermMonths ?? 24}><option value="12">12 months</option><option value="18">18 months</option><option value="24">24 months</option><option value="30">30 months</option><option value="36">36 months</option></select></label>
            <Field label="Startup deferral weeks" name="startupDeferralWeeks" type="number" step="1" defaultValue={payload?.startupDeferralWeeks ?? 2} />
            <Field label="Purchase option type" name="purchaseOptionType" defaultValue={payload?.purchaseOptionType ?? 'ownership completion purchase option'} />
            <Field label="Residual amount dollars" name="residualAmountDollars" type="number" step="0.01" defaultValue={dollars(payload?.residualAmountCents) || '1.00'} />
            <Field label="Total financing charge dollars" name="financingChargeDollars" type="number" step="0.01" defaultValue={dollars(payload?.financingChargeCents) || '22601.00'} />
            <Field label="Nominal annual financing-rate input %" name="nominalAnnualFinancingRatePercent" type="number" step="0.0001" defaultValue={payload?.nominalAnnualFinancingRatePercent ?? 43.5789} />
          </div><p className="mt-2 text-sm text-muted">Program compensation snapshot: {data.contract.program_code ?? 'missing'} · contractor {data.contract.contractor_percent ?? '—'}% · weekly trailer rent ${((data.contract.weekly_trailer_rent_cents ?? 0) / 100).toFixed(2)}</p></section>
          <section className="rounded-2xl border border-border bg-panel/50 p-4"><h2 className="text-base font-bold tracking-tight">Elections</h2><div className="mt-3 grid gap-3 md:grid-cols-3">
            <Checkbox label="Trailer rental applies" name="trailerRentalElection" defaultChecked={payload?.trailerRentalElection ?? (data.contract.weekly_trailer_rent_cents ?? 0) > 0} />
            <Checkbox label="Tractor physical damage insurance elected" name="insuranceTractorPhysicalDamage" defaultChecked={payload?.insuranceElections.tractorPhysicalDamage ?? true} />
            <Checkbox label="Trailer physical damage insurance elected" name="insuranceTrailerPhysicalDamage" defaultChecked={payload?.insuranceElections.trailerPhysicalDamage ?? true} />
            <Checkbox label="Occupational accident insurance elected" name="insuranceOccupationalAccident" defaultChecked={payload?.insuranceElections.occupationalAccident ?? true} />
            <Checkbox label="Non-trucking liability insurance elected" name="insuranceNonTruckingLiability" defaultChecked={payload?.insuranceElections.nonTruckingLiability ?? true} />
            <Checkbox label="Maintenance reserve elected" name="reserveMaintenance" defaultChecked={payload?.escrowReserveElections.maintenanceReserve ?? true} />
            <Checkbox label="Tire reserve elected" name="reserveTire" defaultChecked={payload?.escrowReserveElections.tireReserve ?? false} />
            <Checkbox label="Security escrow applies" name="securityEscrow" defaultChecked={payload?.escrowReserveElections.securityEscrow ?? true} />
            <Checkbox label="Fuel card / toll advances elected" name="fuelCardTollAdvances" defaultChecked={payload?.operationalElections.fuelCardTollAdvances ?? false} />
          </div></section>
          <section className="rounded-2xl border border-border bg-panel/50 p-4"><h2 className="text-base font-bold tracking-tight">Ancillary service source elections</h2>{data.ancillary.length ? <DataTable headers={['Service', 'Status', 'Price', 'Frequency']} rows={data.ancillary.map((row) => [row.name, row.status, `$${(Number(row.contractor_price_cents) / 100).toFixed(2)}`, row.billing_frequency])} /> : <p className="text-sm text-muted">No active affirmative ancillary elections exist for this contractor. Optional-services documents will be omitted unless elections are created through the ancillary module.</p>}</section>
          <section className="rounded-2xl border border-border bg-panel/50 p-4"><h2 className="text-base font-bold tracking-tight">Fees, jurisdiction, and deadlines</h2><div className="mt-3 grid gap-4 md:grid-cols-2">
            <label className="block text-sm font-medium">Applicable fees — one per line: name|amount dollars|responsible legal entity|description<textarea className={`${inputClass} mt-1 min-h-28`} name="applicableFees" defaultValue={feeLines(payload)} /></label>
            <label className="block text-sm font-medium">Contractual deadlines — one per line: key|YYYY-MM-DD|description<textarea className={`${inputClass} mt-1 min-h-28`} name="contractualDeadlines" required defaultValue={deadlineLines(payload)} /></label>
            <Field label="Governing law" name="governingLaw" defaultValue={payload?.governingLaw ?? 'Illinois law, subject to mandatory federal law and non-waivable protections'} />
            <Field label="Jurisdiction / forum" name="jurisdiction" defaultValue={payload?.jurisdiction ?? 'Illinois jurisdiction input pending counsel review'} />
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
