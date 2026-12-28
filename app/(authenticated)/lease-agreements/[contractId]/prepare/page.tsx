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
    const savedInputId = typeof query.saved === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(query.saved) ? query.saved : null;
    const savedInputVerified = Boolean(savedInputId && input.rows[0] && input.rows[0].id === savedInputId);
    return { contract: contract.rows[0]!, equipment: equipment.rows, input: input.rows[0], ancillary: ancillary.rows, snapshotCount: snapshots.rows[0]!.count, generatedCount: generated.rows[0]!.count, unresolved: unresolved.rows, savedInputVerified };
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
  const errorMessages: Record<string, string> = {
    'validation-failed': 'Transaction input could not be saved because required fields or values are invalid.',
    'invalid-transaction-input': 'Transaction input could not be saved because the submitted data is invalid.',
    'input-locked': 'Transaction input is locked because a package has already been generated.',
    'contract-not-found': 'Contract could not be found for this action.',
    'input-required': 'Complete and save transaction input before generating the package.',
    'locked-incomplete': 'Transaction input is locked, but package evidence is incomplete. Contact an administrator.',
    'facts-missing': 'Required transaction facts are missing, so package generation is blocked.',
    'snapshot-incomplete': 'Template snapshot set is incomplete. Regenerate is blocked until snapshots are repaired.',
    'template-hash-mismatch': 'Template snapshot integrity check failed. Regenerate is blocked.',
    'reference-control-missing': 'A required reference-control document is missing expected control text.',
    'pre-signing-material-missing': 'Generation blocked because required pre-signing fields are still unresolved.',
    'cross-document-inconsistency': 'Generation blocked because transaction values are inconsistent across documents.',
    'election-verification-failed': 'Generation blocked because financing election verification failed.',
    'matrix-verification-failed': 'Generation blocked because related-party matrix verification failed.',
    'save-failed': 'Transaction input could not be saved.',
    'generation-failed': 'Transaction package could not be generated.'
  };
  const errorMessage = typeof query.error === 'string' ? (errorMessages[query.error] ?? null) : null;
  return <div className="space-y-6">
    <PageHeader
      eyebrow={<Pill tone="red">Synthetic preparation only �?" execution blocked</Pill>}
      title="Guided transaction-specific contract preparation"
      description="Complete validated transaction inputs, preserve immutable template/version snapshots, then generate only the agreements applicable to this transaction. Generated artifacts remain not for signature and non-executable pending independent attorney approval."
      actions={<Link className={secondaryButtonClass} href="/lease-agreements">Back to generation workspace</Link>}
    />
    {data.savedInputVerified ? <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Transaction input validated and saved. Payload hash: <code>{data.input?.payload_hash}</code></div> : null}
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
            <Field label="Carrier email" name="carrierEmail" type="email" defaultValue={payload?.carrierEmail ?? 'synthetic.owner@example.invalid'} />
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
          <section className="rounded-2xl border border-border bg-panel/50 p-4"><h2 className="text-base font-bold tracking-tight">Equipment operational facts</h2><div className="mt-3 grid gap-4 md:grid-cols-3">
            <Field label="Tractor engine hours (blank if no hour meter)" name="tractorEngineHours" type="number" step="1" required={false} defaultValue={payload?.tractorEngineHours ?? ''} />
            <Field label="Tractor color" name="tractorColor" defaultValue={payload?.tractorColor ?? ''} />
            <Field label="Tractor plate number" name="tractorPlateNumber" defaultValue={payload?.tractorPlateNumber ?? ''} />
            <Field label="Last PM date (blank if none since acquisition)" name="tractorLastPmDate" type="date" required={false} defaultValue={payload?.tractorLastPmDate ?? ''} />
            <Field label="Last PM mileage" name="tractorLastPmMileage" type="number" step="1" required={false} defaultValue={payload?.tractorLastPmMileage ?? ''} />
            <Field label="First safety-compliance evidence due date" name="firstSafetyComplianceEvidenceDueDate" type="date" defaultValue={payload?.firstSafetyComplianceEvidenceDueDate ?? ''} />
            <Field label="Known defects or deferred maintenance" name="tractorKnownDefectsSummary" defaultValue={payload?.tractorKnownDefectsSummary ?? ''} />
            <Field label="Factory warranty status" name="factoryWarrantyStatus" defaultValue={payload?.factoryWarrantyStatus ?? ''} />
            <Field label="Extended warranty or maintenance plan" name="extendedWarrantyCoverage" defaultValue={payload?.extendedWarrantyCoverage ?? ''} />
            <Field label="Mileage limitation terms ('none' or exact terms)" name="mileageLimitationTerms" defaultValue={payload?.mileageLimitationTerms ?? 'none'} />
            <Field label="Excess mileage charge terms (only if a limitation applies)" name="excessMileageChargeTerms" required={false} defaultValue={payload?.excessMileageChargeTerms ?? ''} />
            <Field label="Possession-transfer date" name="possessionTransferDate" type="date" defaultValue={payload?.possessionTransferDate ?? ''} />
            <Field label="Possession-transfer time of day" name="possessionTransferTimeOfDay" defaultValue={payload?.possessionTransferTimeOfDay ?? ''} />
            <Field label="Possession-transfer location" name="possessionTransferLocation" defaultValue={payload?.possessionTransferLocation ?? ''} />
            <Field label="UCC filing responsibility and cost" name="uccFilingResponsibility" defaultValue={payload?.uccFilingResponsibility ?? ''} />
            <Field label="Title holding or lien-notation arrangement" name="titleHoldingArrangement" defaultValue={payload?.titleHoldingArrangement ?? ''} />
            <Field label="Illinois tax classification (business/tax-adviser input)" name="illinoisTaxClassification" defaultValue={payload?.illinoisTaxClassification ?? ''} />
          </div><p className="mt-2 text-xs text-muted">These are pre-signing material facts under the unresolved-field remediation (spec C2A-R3). Blank equipment, warranty, possession, or tax facts block generation; they are never inferred or fabricated. Honest negative entries such as &quot;none documented&quot; are valid where true.</p></section>
          <section className="rounded-2xl border border-border bg-panel/50 p-4"><h2 className="text-base font-bold tracking-tight">Cost allocation and payment-method elections</h2><div className="mt-3 grid gap-4 md:grid-cols-3">
            <label className="block text-sm font-medium">Sales/use tax allocation<select className={`${inputClass} mt-1`} name="salesUseTaxAllocation" defaultValue={payload?.salesUseTaxAllocation ?? 'contractor'}><option value="contractor">Contractor — actual documented cost, no markup</option><option value="carrier">Carrier</option></select></label>
            <label className="block text-sm font-medium">Title and registration fees allocation<select className={`${inputClass} mt-1`} name="titleRegistrationFeeAllocation" defaultValue={payload?.titleRegistrationFeeAllocation ?? 'contractor'}><option value="contractor">Contractor — actual documented cost, no markup</option><option value="carrier">Carrier</option></select></label>
            <label className="block text-sm font-medium">2290 heavy vehicle use tax allocation<select className={`${inputClass} mt-1`} name="heavyVehicleUseTaxAllocation" defaultValue={payload?.heavyVehicleUseTaxAllocation ?? 'contractor'}><option value="contractor">Contractor — actual documented cost, no markup</option><option value="carrier">Carrier</option></select></label>
            <label className="block text-sm font-medium">Loading/unloading/lumper allocation<select className={`${inputClass} mt-1`} name="lumperCostAllocation" defaultValue={payload?.lumperCostAllocation ?? 'contractor_actual_documented_cost'}><option value="contractor_actual_documented_cost">Contractor actual documented cost with advance approval</option><option value="carrier_absorbed">Carrier-absorbed</option></select></label>
            <label className="block text-sm font-medium">Fuel allocation<select className={`${inputClass} mt-1`} name="fuelCostAllocation" defaultValue={payload?.fuelCostAllocation ?? 'contractor'}><option value="contractor">Contractor</option><option value="carrier_absorbed">Carrier-absorbed</option></select></label>
            <label className="block text-sm font-medium">Fuel taxes / IFTA allocation<select className={`${inputClass} mt-1`} name="iftaCostAllocation" defaultValue={payload?.iftaCostAllocation ?? 'contractor_actual_documented_cost'}><option value="contractor_actual_documented_cost">Contractor actual documented cost</option><option value="carrier_absorbed">Carrier-absorbed</option></select></label>
            <label className="block text-sm font-medium">Permits/licenses/base plates allocation<select className={`${inputClass} mt-1`} name="permitsPlatesCostAllocation" defaultValue={payload?.permitsPlatesCostAllocation ?? 'contractor_actual_documented_cost'}><option value="contractor_actual_documented_cost">Contractor actual documented cost</option><option value="carrier_absorbed">Carrier-absorbed</option></select></label>
            <label className="block text-sm font-medium">Ferries/scales allocation<select className={`${inputClass} mt-1`} name="ferriesScalesCostAllocation" defaultValue={payload?.ferriesScalesCostAllocation ?? 'contractor_actual_documented_cost'}><option value="contractor_actual_documented_cost">Contractor actual documented cost</option><option value="carrier_absorbed">Carrier-absorbed</option></select></label>
            <label className="block text-sm font-medium">Equipment payment method election<select className={`${inputClass} mt-1`} name="equipmentPaymentMethodElection" defaultValue={payload?.equipmentPaymentMethodElection ?? 'direct_pay'}><option value="direct_pay">Direct pay to equipment lessor (Illinois-preferred)</option><option value="settlement_pass_through">Settlement pass-through (revocable convenience)</option></select></label>
            <label className="block text-sm font-medium">Trailer payment method election (rental only)<select className={`${inputClass} mt-1`} name="trailerPaymentMethodElection" defaultValue={payload?.trailerPaymentMethodElection ?? ''}><option value="">—</option><option value="direct_payment">Direct payment to trailer owner/lessor</option><option value="settlement_pass_through">Settlement pass-through</option></select></label>
            <label className="block text-sm font-medium">Trailer rental term (rental only)<select className={`${inputClass} mt-1`} name="trailerRentalTermElection" defaultValue={payload?.trailerRentalTermElection ?? ''}><option value="">—</option><option value="week_to_week">Week-to-week</option><option value="fixed_term">Fixed term</option></select></label>
            <Field label="Trailer fixed-term end date (fixed term only)" name="trailerRentalFixedTermEndDate" type="date" required={false} defaultValue={payload?.trailerRentalFixedTermEndDate ?? ''} />
            <Field label="Trailer substitution and breakdown procedure (rental only)" name="trailerSubstitutionProcedure" required={false} defaultValue={payload?.trailerSubstitutionProcedure ?? ''} />
          </div><p className="mt-2 text-xs text-muted">Allocation elections are recorded at preparation and rendered exactly into TP-LP-005/016 Schedule A; the election artifact controls. Every contractor-cost allocation passes through at actual documented cost with no markup.</p></section>
          <section className="rounded-2xl border border-border bg-panel/50 p-4"><h2 className="text-base font-bold tracking-tight">Preventive-maintenance schedule intervals</h2><div className="mt-3 grid gap-4 md:grid-cols-3">
            <Field label="PM-A safety inspection interval" name="pmAInterval" defaultValue={payload?.pmAInterval ?? ''} />
            <Field label="PM-B oil/filter and chassis service interval" name="pmBInterval" defaultValue={payload?.pmBInterval ?? ''} />
            <Field label="PM-C annual or deep inspection interval" name="pmCInterval" defaultValue={payload?.pmCInterval ?? ''} />
            <Field label="Brakes service interval" name="brakesServiceInterval" defaultValue={payload?.brakesServiceInterval ?? ''} />
            <Field label="Tires service interval" name="tiresServiceInterval" defaultValue={payload?.tiresServiceInterval ?? ''} />
            <Field label="Alignment service interval" name="alignmentServiceInterval" defaultValue={payload?.alignmentServiceInterval ?? ''} />
            <Field label="Aftertreatment/DEF service interval" name="aftertreatmentDefServiceInterval" defaultValue={payload?.aftertreatmentDefServiceInterval ?? ''} />
            <Field label="Cooling system service interval" name="coolingSystemServiceInterval" defaultValue={payload?.coolingSystemServiceInterval ?? ''} />
            <Field label="Fifth wheel service interval" name="fifthWheelServiceInterval" defaultValue={payload?.fifthWheelServiceInterval ?? ''} />
            <Field label="Lights service interval" name="lightsServiceInterval" defaultValue={payload?.lightsServiceInterval ?? ''} />
            <Field label="Mudflaps service interval" name="mudflapsServiceInterval" defaultValue={payload?.mudflapsServiceInterval ?? ''} />
          </div><div className="mt-3 grid gap-3 md:grid-cols-2"><Checkbox label="Maintenance-account funds may be used for services in this schedule" name="maintenanceAccountUsableForSchedule" defaultChecked={payload?.maintenanceAccountUsableForSchedule ?? true} /><Checkbox label="Any portion of the services in this schedule is included in the lease payment" name="leasePaymentIncludesScheduleServices" defaultChecked={payload?.leasePaymentIncludesScheduleServices ?? false} /></div><p className="mt-2 text-xs text-muted">The federally required periodic inspection interval is fixed by law (at least once every 12 months, 49 CFR 396.17) and is rendered automatically.</p></section>
          <section className="rounded-2xl border border-border bg-panel/50 p-4"><h2 className="text-base font-bold tracking-tight">Purchase and compensation economics</h2><div className="mt-3 grid gap-4 md:grid-cols-3">
            <Field label="Down payment dollars" name="downPaymentDollars" type="number" step="0.01" defaultValue={dollars(payload?.downPaymentCents) || '0.00'} />
            <Field label="Weekly payment dollars" name="weeklyPaymentDollars" type="number" step="0.01" defaultValue={dollars(payload?.weeklyPaymentCents) || '650.00'} />
            <label className="block text-sm font-medium">Payment term<select className={`${inputClass} mt-1`} name="paymentTermMonths" defaultValue={payload?.paymentTermMonths ?? 24}><option value="12">12 months</option><option value="18">18 months</option><option value="24">24 months</option><option value="30">30 months</option><option value="36">36 months</option></select></label>
            <Field label="Documented vehicle purchase cost dollars" name="documentedVehiclePurchaseCostDollars" type="number" step="0.01" defaultValue={dollars(payload?.documentedVehiclePurchaseCostCents) || ''} />
            <Field label="Vehicle purchase evidence type" name="vehiclePurchaseEvidenceType" defaultValue={payload?.vehiclePurchaseEvidence?.evidenceType ?? 'purchase_invoice'} />
            <Field label="Vehicle purchase evidence date" name="vehiclePurchaseEvidenceDate" type="date" defaultValue={payload?.vehiclePurchaseEvidence?.evidenceDate ?? ''} />
            <Field label="Vehicle purchase evidence reference" name="vehiclePurchaseEvidenceReference" defaultValue={payload?.vehiclePurchaseEvidence?.evidenceReference ?? ''} />
            <Field label="Vehicle purchase evidence document object id" name="vehiclePurchaseEvidenceDocumentObjectId" defaultValue={payload?.vehiclePurchaseEvidence?.documentObjectId ?? ''} />
            <Field label="Documented reconditioning cost dollars" name="documentedReconditioningCostDollars" type="number" step="0.01" defaultValue={dollars(payload?.documentedReconditioningCostCents) || '0.00'} />
            <Field label="Reconditioning evidence type" name="reconditioningEvidenceType" defaultValue={payload?.reconditioningEvidence?.evidenceType ?? 'reconditioning_invoice'} />
            <Field label="Reconditioning evidence date" name="reconditioningEvidenceDate" type="date" defaultValue={payload?.reconditioningEvidence?.evidenceDate ?? ''} />
            <Field label="Reconditioning evidence reference" name="reconditioningEvidenceReference" defaultValue={payload?.reconditioningEvidence?.evidenceReference ?? ''} />
            <Field label="Reconditioning evidence document object id" name="reconditioningEvidenceDocumentObjectId" defaultValue={payload?.reconditioningEvidence?.documentObjectId ?? ''} />
            <Field label="Independent valuation provider or source" name="valuationProviderOrSource" defaultValue={payload?.valuationEvidence?.providerOrSource ?? ''} />
            <Field label="Valuation date" name="valuationDate" type="date" defaultValue={payload?.valuationEvidence?.valuationDate ?? ''} />
            <Field label="Valuation amount dollars" name="valuationAmountDollars" type="number" step="0.01" defaultValue={dollars(payload?.valuationEvidence?.valuationAmountCents) || ''} />
            <Field label="Valuation document object id" name="valuationDocumentObjectId" defaultValue={payload?.valuationEvidence?.documentObjectId ?? ''} />
            <Field label="Maximum lease term years (walk-away only)" name="maximumLeaseTermYears" type="number" step="1" required={false} defaultValue={payload?.walkawayLeaseTerms?.maximumLeaseTermYears ?? 3} />
            <Field label="Maximum lease end date (walk-away only)" name="maximumLeaseEndDate" type="date" required={false} defaultValue={payload?.walkawayLeaseTerms?.maximumLeaseEndDate ?? ''} />
          </div><p className="mt-2 text-xs text-muted">Canonical economics (spec 5.4): cash price is derived, never entered — acquisition cost basis (documented purchase cost plus documented reconditioning cost, both evidence-bound; valuation-fallback pricing forbidden) plus exactly 25 percent markup shown as a visible separate line. Financing charge, financing rate, residual, and purchase-option amount are exactly zero; the cash price fully amortizes through scheduled payments with exact integer equality and no rounding. Startup deferral is fixed at exactly two weeks, deferred not waived. Walk-away leases carry no purchase economics of any kind.</p><p className="mt-2 text-sm text-muted">Program compensation snapshot: {data.contract.program_code ?? 'missing'} · contractor {data.contract.contractor_percent ?? '—'}% · weekly trailer rent ${((data.contract.weekly_trailer_rent_cents ?? 0) / 100).toFixed(2)}</p></section>
          <section className="rounded-2xl border border-border bg-panel/50 p-4"><h2 className="text-base font-bold tracking-tight">Elections</h2><div className="mt-3 grid gap-3 md:grid-cols-3">
            <Checkbox label="Trailer rental applies" name="trailerRentalElection" defaultChecked={payload?.trailerRentalElection ?? (data.contract.weekly_trailer_rent_cents ?? 0) > 0} />
            <Field label="Trailer owner/lessor legal name" name="trailerOwnerLessorLegalName" required={false} defaultValue={payload?.trailerOwnerLessorLegalName ?? ''} />
            <Field label="Trailer owner/lessor address" name="trailerOwnerLessorAddress" required={false} defaultValue={payload?.trailerOwnerLessorAddress ?? ''} />
            <Field label="Trailer owner/lessor email" name="trailerOwnerLessorEmail" type="email" required={false} defaultValue={payload?.trailerOwnerLessorEmail ?? ''} />
            <div className="md:col-span-2 rounded-xl border border-border/60 bg-panel/30 p-3 text-xs text-muted"><p className="font-semibold text-foreground">Canonical election rules (TP-LP-036/008/009/010)</p><p className="mt-1">Optional ancillary services — including insurance products and fuel/toll advances — are never elected here. They arise only from signed affirmative contractor election rows in the ancillary module, never preselected, never marked by management. Maintenance reserve (standard program, $0.12/mile) and tire reserve ($0.018/mile, always-on) are program constants, not elections. No operative security escrow exists; TP-LP-010 is retained as reference documentation only.</p></div>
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
