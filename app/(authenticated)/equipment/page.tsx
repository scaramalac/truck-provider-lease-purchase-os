import { requireManagementContext } from '@/lib/auth/guard';
import { isUuidString } from '@/lib/validation-guards';
import { withDbContext } from '@/lib/db';
import { assignEquipmentAction, createEquipmentAction } from '@/lib/actions/master-data';
import { addEquipmentHistoryEventAction, endEquipmentAssignmentAction, updateEquipmentDetailsAction } from '@/lib/actions/lifecycle';
import { formatCents } from '@/lib/lifecycle';
import { buttonClass, Card, DataTable, Field, inputClass, MetricCard, PageHeader, Pill } from '@/components/ui/primitives';
import { EquipmentDirectory } from '@/components/equipment/equipment-directory';
import { ConfirmSubmitButton } from '@/components/ui/confirm-submit-button';
import { ClipboardCheck, ShieldCheck, Truck, Wrench } from 'lucide-react';

// wave-2A equipment surface copy repair (refusal-coverage census completion 2027-01-01):
// the prior catch-all asserted a fabricated concurrency cause ("likely because the equipment
// already has a conflicting active assignment") for half the emission keyspace — including
// input-validation and existence failures where that cause is false. Every emitted key now
// carries truthful per-key copy; the fallback is the outcome-uncertain class, universally
// truthful for unmapped paths and asserting no write state in either direction.
const equipmentRefusalCopy: Record<string, string> = {
  'invalid-equipment-event': 'Equipment event rejected. Check the equipment, event type, and numeric fields.',
  'invalid-equipment-dates': 'Equipment record rejected. Check the acquisition and warranty date fields.',
  'contractor-not-active': 'Assignment rejected. The contractor is terminated, suspended, or past relationship end.',
  'equipment-not-available': 'Assignment rejected. The equipment unit is not available for assignment — it may already be assigned, in maintenance, inactive, or disposed.',
  'assignment-conflict': 'Assignment rejected. The equipment already has a conflicting active assignment.',
  'missing-assignment': 'Assignment rejected. Equipment and contractor must both be selected.'
};
const equipmentRefusalFallback = 'The action could not be completed. Verify the equipment and assignment records on this page before retrying.';

export default async function EquipmentPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const context = await requireManagementContext('equipment.read');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const unitsResult = await db.query(`select eu.id,eu.unit_type,eu.unit_number,eu.vin,eu.model_year,eu.make,eu.model,eu.status,eu.synthetic,eu.acquisition_date::text,eu.acquisition_cost_cents,eu.financing_source,eu.mileage,eu.condition_status,eu.warranty_expiration::text,eu.title_status,le.legal_name owner_legal_entity_name from equipment_units eu left join legal_entities le on le.id=eu.owner_legal_entity_id and le.organization_id=eu.organization_id order by eu.unit_type,eu.unit_number limit 50`);
    const compositionResult = await db.query(`select eu.unit_type, count(*)::text as total from equipment_units eu group by eu.unit_type`);
    const totalUnitsResult = await db.query(`select count(*)::text as total from equipment_units eu`);
    const titleAttentionResult = await db.query(`select count(*)::text as total from equipment_units eu where eu.title_status in ('documentation_pending','lien_release_pending','transfer_ready','title_issue')`);
    const contractorsResult = await db.query(`select id,legal_name from contractors order by legal_name`);
    const assignmentsResult = await db.query(`select ea.id,eu.unit_number,c.legal_name,ea.status,ea.assigned_at::text,ea.ended_at::text,ea.assignment_reason from equipment_assignments ea join equipment_units eu on eu.id=ea.equipment_unit_id and eu.organization_id=ea.organization_id left join contractors c on c.id=ea.contractor_id and c.organization_id=ea.organization_id order by ea.assigned_at desc`);
    const historyResult = await db.query(`select h.id,eu.unit_number,c.legal_name,h.event_type,h.occurred_at::text,h.mileage,h.cost_cents,h.valuation_cents,h.condition_status,h.notes from equipment_history_events h join equipment_units eu on eu.id=h.equipment_unit_id and eu.organization_id=h.organization_id left join contractors c on c.id=h.contractor_id and c.organization_id=h.organization_id order by h.occurred_at desc limit 100`);
    const historyCountResult = await db.query(`select count(*)::text as total from equipment_history_events h join equipment_units eu on eu.id=h.equipment_unit_id and eu.organization_id=h.organization_id left join contractors c on c.id=h.contractor_id and c.organization_id=h.organization_id`);
    const uuidParam = (key: string) => typeof params[key] === 'string' && isUuidString(params[key]) ? params[key]! : null;
    const eventRef = uuidParam('event');
    const equipmentRef = uuidParam('equipment');
    const assignmentRef = uuidParam('assignment');
    const assignmentEndedRef = uuidParam('assignmentEnded');
    const eventVerified = eventRef ? (await db.query(`select id from equipment_history_events where id=$1 and organization_id=$2 limit 1`, [eventRef, context.organizationId])).rows.length > 0 : false;
    const equipmentVerified = equipmentRef ? (await db.query(`select id from equipment_units where id=$1 and organization_id=$2 limit 1`, [equipmentRef, context.organizationId])).rows.length > 0 : false;
    const assignmentVerified = assignmentRef ? (await db.query(`select id from equipment_assignments where id=$1 and organization_id=$2 and status='active' limit 1`, [assignmentRef, context.organizationId])).rows.length > 0 : false;
    const assignmentEndedVerified = assignmentEndedRef ? (await db.query(`select id from equipment_assignments where id=$1 and organization_id=$2 and status='ended' limit 1`, [assignmentEndedRef, context.organizationId])).rows.length > 0 : false;
    return { units: unitsResult.rows, contractors: contractorsResult.rows, assignments: assignmentsResult.rows, history: historyResult.rows, composition: compositionResult.rows, totalUnits: Number(totalUnitsResult.rows[0]?.total ?? 0), titleAttentionCount: Number(titleAttentionResult.rows[0]?.total ?? 0), historyTotalCount: Number(historyCountResult.rows[0]?.total ?? 0), eventVerified, equipmentVerified, assignmentVerified, assignmentEndedVerified };
  });
  const { units, contractors, assignments, history, composition, totalUnits, titleAttentionCount, historyTotalCount } = data;
  const activeAssignmentCountByUnit = new Map<string, number>();
  for (const row of assignments.filter((assignment) => assignment.status === 'active')) activeAssignmentCountByUnit.set(row.unit_number, (activeAssignmentCountByUnit.get(row.unit_number) ?? 0) + 1);
  const directoryRows = units.map((row) => ({ ...row, active_assignments: activeAssignmentCountByUnit.get(row.unit_number) ?? 0 }));
  const compositionByType = new Map(composition.map((row) => [row.unit_type, Number(row.total ?? 0)]));
  const metrics = {
    units: totalUnits,
    tractors: compositionByType.get('tractor') ?? 0,
    trailers: compositionByType.get('trailer') ?? 0,
    activeAssignments: assignments.filter((row) => row.status === 'active').length,
    titleAttention: titleAttentionCount
  };
  return <div className="space-y-6">
    <PageHeader eyebrow={<Pill tone="amber">Synthetic records only</Pill>} title="Equipment management" description="Tractor/trailer identity, ownership, financing, condition, inspections, maintenance, tires, utilization, assignment history, title status, returns, reconditioning, remarketing and disposition are tracked without overwriting history." />
    {data.eventVerified ? <p className="rounded-2xl border border-success/30 bg-success/10 p-3 text-sm text-foreground">Equipment history event recorded.</p> : null}{data.equipmentVerified ? <p className="rounded-2xl border border-success/30 bg-success/10 p-3 text-sm text-foreground">Equipment unit created.</p> : null}{data.assignmentVerified ? <p className="rounded-2xl border border-success/30 bg-success/10 p-3 text-sm text-foreground">Equipment assignment recorded.</p> : null}{data.assignmentEndedVerified ? <p className="rounded-2xl border border-success/30 bg-success/10 p-3 text-sm text-foreground">Equipment assignment is ended.</p> : null}{params.error ? <p className="rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-foreground">{equipmentRefusalCopy[params.error] ?? equipmentRefusalFallback}</p> : null}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Fleet units" value={metrics.units} detail={`${metrics.tractors} tractors / ${metrics.trailers} trailers`} tone="blue" icon={<Truck className="h-5 w-5" />} />
      <MetricCard label="Active assignments" value={metrics.activeAssignments} detail="overlap-prevented database assignments" tone="green" icon={<ClipboardCheck className="h-5 w-5" />} />
      <MetricCard label="Title attention" value={metrics.titleAttention} detail="units with pending, ready, or issue title state" tone="amber" icon={<ShieldCheck className="h-5 w-5" />} />
      <MetricCard label="History events" value={historyTotalCount} detail="latest append-only lifecycle records" tone="violet" icon={<Wrench className="h-5 w-5" />} />
    </div>
    <EquipmentDirectory rows={directoryRows} />

    <div className="grid gap-4 xl:grid-cols-2">
      <Card title="Create synthetic equipment">
        <form action={createEquipmentAction} className="grid gap-4 md:grid-cols-3">
          <Field label="Type"><select className={inputClass} name="unitType"><option value="tractor">Tractor</option><option value="trailer">Trailer</option></select></Field>
          <Field label="Unit number"><input className={inputClass} name="unitNumber" required /></Field>
          <Field label="VIN"><input className={inputClass} name="vin" /></Field>
          <Field label="Model year"><input className={inputClass} name="modelYear" type="number" min="1980" max="2100" required /></Field>
          <Field label="Make"><input className={inputClass} name="make" /></Field>
          <Field label="Model"><input className={inputClass} name="model" /></Field>
          <div className="flex items-end"><button className={buttonClass} type="submit">Create</button></div>
        </form>
      </Card>
      <Card title="Assign equipment — overlap prevented by database constraint">
        <form action={assignEquipmentAction} className="grid gap-4 md:grid-cols-3">
          <Field label="Equipment"><select className={inputClass} name="equipmentId">{units.map((row) => <option key={row.id} value={row.id}>{row.unit_number} ({row.unit_type})</option>)}</select></Field>
          <Field label="Contractor"><select className={inputClass} name="contractorId">{contractors.map((row) => <option key={row.id} value={row.id}>{row.legal_name}</option>)}</select></Field>
          <div className="flex items-end"><button className={buttonClass} type="submit">Assign</button></div>
        </form>
      </Card>
    </div>

    <Card title="Equipment master records">
      <DataTable headers={['Type', 'Unit', 'VIN/year', 'Make/model', 'Status/condition', 'Mileage', 'Acquisition/financing', 'Owner entity', 'Title', 'Update details']} orderingDescription="by unit type and number" totalCount={totalUnits} rows={units.map((row) => [
        row.unit_type, row.unit_number, `${row.vin ?? '—'} / ${row.model_year}`, `${row.make ?? ''} ${row.model ?? ''}`, `${row.status} / ${row.condition_status}`, row.mileage ?? '—', `${row.acquisition_date ?? '—'} / ${formatCents(row.acquisition_cost_cents)} / ${row.financing_source ?? 'unverified'}`, row.owner_legal_entity_name ?? 'unassigned evidence needed', row.title_status,
        <details key="details" className="min-w-72"><summary className="cursor-pointer text-blue-700">Edit lifecycle details</summary><form action={updateEquipmentDetailsAction} className="mt-2 grid gap-2"><input type="hidden" name="equipmentId" value={row.id} /><input className={inputClass} type="date" name="acquisitionDate" defaultValue={row.acquisition_date?.slice(0, 10) ?? ''} aria-label="Acquisition date" /><input className={inputClass} type="number" name="acquisitionCostCents" defaultValue={row.acquisition_cost_cents ?? ''} placeholder="Acquisition cost cents" aria-label="Detail acquisition cost cents" /><input aria-label="Financing source" className={inputClass} name="financingSource" defaultValue={row.financing_source ?? ''} placeholder="Financing source" /><input className={inputClass} type="number" step="0.1" name="mileage" defaultValue={row.mileage ?? ''} placeholder="Mileage" aria-label="Detail mileage" /><select aria-label="Detail condition status" className={inputClass} name="conditionStatus" defaultValue={row.condition_status}>{['unknown','serviceable','inspection_required','out_of_service','damaged','disposed'].map((value) => <option key={value} value={value}>{value}</option>)}</select><input className={inputClass} type="date" name="warrantyExpiration" defaultValue={row.warranty_expiration?.slice(0, 10) ?? ''} aria-label="Warranty expiration" /><select aria-label="Title status" className={inputClass} name="titleStatus" defaultValue={row.title_status}>{['not_in_process','held_by_lessor','documentation_pending','lien_release_pending','transfer_ready','transferred','title_issue'].map((value) => <option key={value} value={value}>{value}</option>)}</select><button className={buttonClass} type="submit">Save details</button></form></details>
      ])} />
    </Card>

    <div className="grid gap-4 xl:grid-cols-2">
      <Card title="Assignment history — preserved, overlap protected">
        <DataTable headers={['Unit', 'Contractor', 'Status', 'Assigned', 'Ended', 'End assignment']} rows={assignments.map((row) => [
          row.unit_number, row.legal_name ?? '—', row.status, row.assigned_at, row.ended_at ?? 'active',
          row.status === 'active' ? <form key="end" action={endEquipmentAssignmentAction}><input type="hidden" name="assignmentId" value={row.id} /><ConfirmSubmitButton className="rounded bg-red-700 px-2 py-1 text-xs text-white" confirmLabel="End assignment" message="End this active equipment assignment? The assignment history will remain immutable and the end timestamp will be recorded.">End</ConfirmSubmitButton></form> : '—'
        ])} />
      </Card>
      <Card title="Record inspection, maintenance, valuation, tire, downtime, title, return or disposition event">
        <form action={addEquipmentHistoryEventAction} className="grid gap-3 md:grid-cols-3">
          <select className={inputClass} name="equipmentId" aria-label="Equipment">{units.map((row) => <option key={row.id} value={row.id}>{row.unit_number}</option>)}</select>
          <select className={inputClass} name="eventType" aria-label="Event type">{['valuation','mileage','condition','inspection','maintenance','tire','warranty','downtime','utilization','lease','payment','repossession','return','reconditioning','remarketing','disposition','title'].map((value) => <option key={value} value={value}>{value}</option>)}</select>
          <input className={inputClass} name="mileage" type="number" step="0.1" placeholder="Mileage" aria-label="History mileage" />
          <input aria-label="Event cost cents" className={inputClass} name="costCents" type="number" placeholder="Cost cents" />
          <input aria-label="Event valuation cents" className={inputClass} name="valuationCents" type="number" placeholder="Valuation cents" />
          <input aria-label="History condition status" className={inputClass} name="conditionStatus" placeholder="Condition" />
          <input className={inputClass} name="notes" placeholder="Synthetic notes" aria-label="History notes" />
          <button className={buttonClass} type="submit">Record event</button>
        </form>
      </Card>
    </div>

    <Card title="Append-only equipment history">
      <DataTable headers={['Unit', 'Event', 'Occurred', 'Mileage', 'Cost', 'Valuation', 'Condition', 'Notes']} totalCount={historyTotalCount} rows={history.map((row) => [row.unit_number, row.event_type, row.occurred_at, row.mileage ?? '—', row.cost_cents == null ? '—' : formatCents(row.cost_cents), row.valuation_cents == null ? '—' : formatCents(row.valuation_cents), row.condition_status ?? '—', row.notes ?? '—'])} />
    </Card>

    <Card title="Newer-model trailer eligibility rule">
      <p className="text-sm text-muted">A newer-model trailer is eligible only when its model year is within three model years inclusive of the contract effective year (contract year minus two or newer), the trailer is serviceable, and it has a passing inspection. Eligibility is locked to the contract effective date; an existing contractor election is not retroactively downgraded merely because the calendar year changes.</p>
    </Card>
  </div>;
}
