import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { createContractorAction } from '@/lib/actions/master-data';
import { buttonClass, Card, DataTable, Field, inputClass, Pill } from '@/components/ui/primitives';

export default async function ContractorsPage() {
  const context = await requireManagementContext('contractor.read');
  const contractors = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) =>
    db.query(`select legal_name,email,phone,status,synthetic,created_at::text from contractors order by created_at desc`)
  );
  return <div className="space-y-6">
    <div><Pill tone="amber">Synthetic records only</Pill><h1 className="mt-3 text-3xl font-bold">Contractors</h1></div>
    <Card title="Create synthetic contractor record">
      <form action={createContractorAction} className="grid gap-4 md:grid-cols-4">
        <Field label="Legal name"><input className={inputClass} name="legalName" required /></Field>
        <Field label="Email"><input className={inputClass} name="email" type="email" /></Field>
        <Field label="Phone"><input className={inputClass} name="phone" /></Field>
        <div className="flex items-end"><button className={buttonClass} type="submit">Create</button></div>
      </form>
    </Card>
    <Card title="Contractor master records">
      <DataTable headers={['Legal name', 'Email', 'Phone', 'Status', 'Data class', 'Created']} rows={contractors.rows.map((row) => [row.legal_name, row.email ?? '—', row.phone ?? '—', row.status, row.synthetic ? <Pill key="s" tone="blue">synthetic</Pill> : 'production', row.created_at])} />
    </Card>
  </div>;
}
