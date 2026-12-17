import { requireContractorContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { rowsToCsv } from '@/lib/finance/exporters';

export async function GET() {
  const context = await requireContractorContext('settlement.read');
  const rows = await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId: context.contractorId }, async (db) => {
    const settlements = await db.query(`select period_start::text,period_end::text,status,gross_linehaul_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents from settlement_statements where contractor_id=$1 and organization_id=$2 order by period_end desc`, [context.contractorId, context.organizationId]);
    const escrow = await db.query(`select a.account_type,t.transaction_date::text,t.transaction_type,t.amount_cents,t.principal_effect_cents,t.interest_effect_cents,t.description from escrow_transactions t join escrow_accounts a on a.id=t.escrow_account_id and a.organization_id=t.organization_id where a.contractor_id=$1 and t.organization_id=$2 order by t.transaction_date`, [context.contractorId, context.organizationId]);
    const payments = await db.query(`select ppe.payment_date::text,ppe.amount_cents,ppe.principal_cents,ppe.interest_cents,ppe.fee_cents,ppe.source_reference from purchase_payment_events ppe join purchase_schedules ps on ps.id=ppe.purchase_schedule_id and ps.organization_id=ppe.organization_id join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id where ci.contractor_id=$1 and ppe.organization_id=$2 order by ppe.payment_date`, [context.contractorId, context.organizationId]);
    return [
      ['Synthetic contractor account statement'], ['Contractor record', context.contractorId], [],
      ['Settlement period start','Settlement period end','Status','Gross linehaul cents','Contractor compensation cents','Deductions cents','Net settlement cents'],
      ...settlements.rows.map((row) => [row.period_start, row.period_end, row.status, row.gross_linehaul_cents, row.contractor_compensation_cents, row.total_deductions_cents, row.net_settlement_cents]), [],
      ['Escrow account','Date','Type','Amount cents','Principal effect cents','Interest effect cents','Description'],
      ...escrow.rows.map((row) => [row.account_type, row.transaction_date, row.transaction_type, row.amount_cents, row.principal_effect_cents, row.interest_effect_cents, row.description]), [],
      ['Purchase payment date','Amount cents','Principal cents','Financing/interest cents','Fee cents','Source'],
      ...payments.rows.map((row) => [row.payment_date, row.amount_cents, row.principal_cents, row.interest_cents, row.fee_cents, row.source_reference])
    ];
  });
  return new Response(rowsToCsv(rows), { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="synthetic-contractor-account-statement.csv"', 'cache-control': 'private,no-store', 'x-content-type-options': 'nosniff' } });
}
