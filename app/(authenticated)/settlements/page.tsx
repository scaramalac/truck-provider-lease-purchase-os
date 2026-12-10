import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { Card, DataTable, Pill } from '@/components/ui/primitives';

export default async function SettlementsPage() {
  const context = await requireManagementContext('settlement.read');
  const settlements = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query(
    `select ss.id,c.legal_name,ss.period_start,ss.period_end,ss.status,ss.gross_linehaul_cents,ss.net_settlement_cents,ss.synthetic from settlement_statements ss join contractors c on c.id=ss.contractor_id order by ss.created_at desc limit 100`
  ));
  return <div className="space-y-6"><div><Pill tone="red">Real settlement posting disabled</Pill><h1 className="mt-3 text-3xl font-bold">Settlements</h1><p className="mt-2 text-sm text-muted">Settlement ledger foundations and posting controls exist. Operational import, calculation, approval and payment workflows are not yet implemented.</p></div>
  <Card title="Settlement inventory"><DataTable headers={['Contractor', 'Period', 'Status', 'Gross', 'Net', 'Data']} rows={settlements.rows.length ? settlements.rows.map((row) => [row.legal_name, `${row.period_start} to ${row.period_end}`, row.status, row.gross_linehaul_cents == null ? '—' : `$${(Number(row.gross_linehaul_cents) / 100).toFixed(2)}`, row.net_settlement_cents == null ? '—' : `$${(Number(row.net_settlement_cents) / 100).toFixed(2)}`, row.synthetic ? 'synthetic' : 'production']) : [['—', 'No settlement records yet', '—', '—', '—', '—']]} /></Card></div>;
}
