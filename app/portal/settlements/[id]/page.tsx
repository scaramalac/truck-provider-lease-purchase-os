import { notFound } from 'next/navigation';
import { requireContractorContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { SettlementStatementDocument } from '@/components/settlement-statement';

export default async function PortalSettlementStatementPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const context = await requireContractorContext('settlement.read');
  const data = await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId: context.contractorId }, async (db) => {
    const statement = await db.query(`select ss.*,c.legal_name,ss.period_start::text,ss.period_end::text,ss.payment_due_date::text,ss.gross_linehaul_cents::text,ss.accessorial_pass_through_cents::text,ss.contractor_compensation_cents::text,ss.total_deductions_cents::text,ss.net_settlement_cents::text from settlement_statements ss join contractors c on c.id=ss.contractor_id and c.organization_id=ss.organization_id where ss.id=$1 and ss.organization_id=$2 and ss.contractor_id=$3`, [id, context.organizationId, context.contractorId]);
    if (!statement.rows[0]) return null;
    const lines = await db.query(`select id,line_type,description,amount_cents::text,contractual_basis from settlement_lines where settlement_statement_id=$1 and organization_id=$2`, [id, context.organizationId]);
    const freight = await db.query(`select id,external_record_id,freight_date::text,linehaul_cents::text,accessorial_cents::text from freight_transactions where settlement_statement_id=$1 and organization_id=$2`, [id, context.organizationId]);
    const reconciliation = await db.query(`select reconciliation_type,variance_cents::text,status from reconciliation_records where organization_id=$1 and settlement_statement_id=$2`, [context.organizationId, id]);
    return { statement: statement.rows[0], lines: lines.rows, freight: freight.rows, reconciliation: reconciliation.rows };
  });
  if (!data) notFound();
  return <SettlementStatementDocument statement={data.statement} lines={data.lines} freight={data.freight} reconciliation={data.reconciliation} />;
}
