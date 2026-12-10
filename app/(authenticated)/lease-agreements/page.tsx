import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { Card, DataTable, Pill } from '@/components/ui/primitives';

export default async function LeaseAgreementsPage() {
  const context = await requireManagementContext('contracts.read');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const optionsResult = await db.query(`select po.code,po.label,po.contractor_percent::text,po.gross_pool_percent::text,po.weekly_trailer_rent_cents,po.ordinary_trailer_tires_included,po.tractor_tires_included from program_options po where po.config_version_id=(select id from business_config_versions order by created_at desc limit 1) order by po.code`);
    const contractsResult = await db.query(`select ci.status,ci.transaction_type,ci.contract_package_version,c.legal_name,ci.executable,ci.synthetic from contract_instances ci join contractors c on c.id=ci.contractor_id order by ci.created_at desc`);
    return { options: optionsResult, contracts: contractsResult };
  });
  const { options, contracts } = data;
  return <div className="space-y-6">
    <div><Pill tone="red">Execution disabled pending counsel and launch gates</Pill><h1 className="mt-3 text-3xl font-bold">Lease Agreements</h1></div>
    <Card title="Canonical business program options"><DataTable headers={['Code', 'Program', 'Contractor', 'Carrier/economic pool', 'Trailer rent', 'Trailer tires', 'Tractor tires']} rows={options.rows.map((row) => [row.code, row.label, `${row.contractor_percent}%`, `${row.gross_pool_percent}%`, row.weekly_trailer_rent_cents ? `$${(row.weekly_trailer_rent_cents / 100).toFixed(0)}/week` : 'None', row.ordinary_trailer_tires_included ? 'Included' : 'Contractor responsibility/excluded', row.tractor_tires_included ? 'Included' : 'Contractor responsibility'])} /></Card>
    <Card title="Contract instances"><DataTable headers={['Contractor', 'Status', 'Transaction type', 'Package version', 'Executable', 'Data']} rows={contracts.rows.length ? contracts.rows.map((row) => [row.legal_name, row.status, row.transaction_type, row.contract_package_version, row.executable ? 'yes' : 'no', row.synthetic ? 'synthetic' : 'production']) : [['—', 'No contract instances yet', '—', '—', '—', '—']]} /></Card>
  </div>;
}
