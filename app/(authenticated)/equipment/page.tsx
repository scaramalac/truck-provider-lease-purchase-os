import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { assignEquipmentAction, createEquipmentAction } from '@/lib/actions/master-data';
import { buttonClass, Card, DataTable, Field, inputClass, Pill } from '@/components/ui/primitives';

export default async function EquipmentPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const context = await requireManagementContext('equipment.read');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const unitsResult = await db.query(`select eu.id,eu.unit_type,eu.unit_number,eu.vin,eu.model_year,eu.make,eu.model,eu.status,eu.synthetic,le.legal_name owner_legal_entity_name from equipment_units eu left join legal_entities le on le.id=eu.owner_legal_entity_id and le.organization_id=eu.organization_id order by eu.unit_type,eu.unit_number`);
    const contractorsResult = await db.query(`select id,legal_name from contractors order by legal_name`);
    const assignmentsResult = await db.query(`select ea.id,eu.unit_number,c.legal_name,ea.status,ea.assigned_at::text,ea.ended_at::text from equipment_assignments ea join equipment_units eu on eu.id=ea.equipment_unit_id left join contractors c on c.id=ea.contractor_id order by ea.assigned_at desc`);
    return { units: unitsResult, contractors: contractorsResult, assignments: assignmentsResult };
  });
  const { units, contractors, assignments } = data;
  return <div className="space-y-6">
    <div><Pill tone="amber">Synthetic records only</Pill><h1 className="mt-3 text-3xl font-bold">Equipment</h1>{params.error ? <p className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-800">Assignment failed, likely because the equipment already has a conflicting active assignment.</p> : null}</div>
    <Card title="Create synthetic equipment">
      <form action={createEquipmentAction} className="grid gap-4 md:grid-cols-6">
        <Field label="Type"><select className={inputClass} name="unitType"><option value="tractor">Tractor</option><option value="trailer">Trailer</option></select></Field>
        <Field label="Unit number"><input className={inputClass} name="unitNumber" required /></Field>
        <Field label="VIN"><input className={inputClass} name="vin" /></Field>
        <Field label="Model year"><input className={inputClass} name="modelYear" type="number" min="1980" max="2100" required /></Field>
        <Field label="Make"><input className={inputClass} name="make" /></Field>
        <div className="flex items-end"><button className={buttonClass} type="submit">Create</button></div>
      </form>
    </Card>
    <div className="grid gap-4 xl:grid-cols-2">
      <Card title="Equipment master records"><DataTable headers={['Type', 'Unit', 'VIN', 'Year', 'Make/model', 'Status', 'Owner entity']} rows={units.rows.map((row) => [row.unit_type, row.unit_number, row.vin ?? '—', row.model_year, `${row.make ?? ''} ${row.model ?? ''}`, row.status, row.owner_legal_entity_name ?? "unassigned evidence needed"])} /></Card>
      <Card title="Assignments"><DataTable headers={['Unit', 'Contractor', 'Status', 'Assigned', 'Ended']} rows={assignments.rows.map((row) => [row.unit_number, row.legal_name ?? '—', row.status, row.assigned_at, row.ended_at ?? 'active'])} /></Card>
    </div>
    <Card title="Assign equipment">
      <form action={assignEquipmentAction} className="grid gap-4 md:grid-cols-3">
        <Field label="Equipment"><select className={inputClass} name="equipmentId">{units.rows.map((row) => <option key={row.id} value={row.id}>{row.unit_number} ({row.unit_type})</option>)}</select></Field>
        <Field label="Contractor"><select className={inputClass} name="contractorId">{contractors.rows.map((row) => <option key={row.id} value={row.id}>{row.legal_name}</option>)}</select></Field>
        <div className="flex items-end"><button className={buttonClass} type="submit">Assign</button></div>
      </form>
    </Card>
  </div>;
}
