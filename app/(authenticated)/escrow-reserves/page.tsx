import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { Card, DataTable, Pill } from '@/components/ui/primitives';

export default async function EscrowPage() {
  const context = await requireManagementContext('escrow.read');
  const accounts = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query(
    `select ea.id,c.legal_name,ea.account_type,ea.status,
      coalesce(sum(et.principal_effect_cents),0) principal_cents,
      coalesce(sum(et.interest_effect_cents),0) interest_cents
     from escrow_accounts ea join contractors c on c.id=ea.contractor_id left join escrow_transactions et on et.escrow_account_id=ea.id
     group by ea.id,c.legal_name,ea.account_type,ea.status order by c.legal_name`
  ));
  return <div className="space-y-6"><div><Pill tone="red">Real escrow contributions and disbursements disabled</Pill><h1 className="mt-3 text-3xl font-bold">Escrow and Reserves</h1><p className="mt-2 text-sm text-muted">Database controls preserve principal and interest payable separately. Operational escrow workflows, reconciliation and interest methodology remain not yet implemented.</p></div>
  <Card title="Escrow accounts"><DataTable headers={['Contractor', 'Account', 'Status', 'Principal effects', 'Interest effects']} rows={accounts.rows.length ? accounts.rows.map((row) => [row.legal_name, row.account_type, row.status, `$${(Number(row.principal_cents) / 100).toFixed(2)}`, `$${(Number(row.interest_cents) / 100).toFixed(2)}`]) : [['—', 'No escrow accounts yet', '—', '—', '—']]} /></Card></div>;
}
