import { notFound } from 'next/navigation';
import { requireContractorContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { SettlementStatementDocument } from '@/components/settlement-statement';
import { isUuid } from '@/lib/uuid';

export default async function PortalSettlementStatementPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const context = await requireContractorContext('settlement.read');
  if (!isUuid(id)) notFound();
  const data = await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId: context.contractorId }, async (db) => {
    const statement = await db.query(`select ss.*,c.legal_name,ss.period_start::text,ss.period_end::text,ss.payment_due_date::text,ss.gross_linehaul_cents::text,ss.accessorial_pass_through_cents::text,ss.contractor_compensation_cents::text,ss.total_deductions_cents::text,ss.net_settlement_cents::text from settlement_statements ss join contractors c on c.id=ss.contractor_id and c.organization_id=ss.organization_id where ss.id=$1 and ss.organization_id=$2 and ss.contractor_id=$3`, [id, context.organizationId, context.contractorId]);
    if (!statement.rows[0]) return null;
    const lines = await db.query(`select id,line_type,description,amount_cents::text,contractual_basis,waterfall_tier,floor_deferral_id from settlement_lines where settlement_statement_id=$1 and organization_id=$2`, [id, context.organizationId]);
    const freight = await db.query(`select id,external_record_id,freight_date::text,linehaul_cents::text,accessorial_cents::text from freight_transactions where settlement_statement_id=$1 and organization_id=$2`, [id, context.organizationId]);
    const originatedFloorDeferrals = await db.query(
      `select settlement_floor_deferral_id,source_line_type,waterfall_tier,dispute_status,description,contractual_basis,original_deferral_cents::text,recouped_cents::text,waived_or_cancelled_cents::text,amount_outstanding_cents::text,created_at::text
         from settlement_floor_deferral_open_balances
        where organization_id=$1 and origin_settlement_statement_id=$2
        order by created_at,settlement_floor_deferral_id`,
      [context.organizationId, id]
    );
    const floorRecoupments = await db.query(
      `select event_row.id,event_row.settlement_floor_deferral_id,event_row.amount_cents::text,event_row.source_reference,d.origin_settlement_statement_id,d.source_line_type,d.description deferral_description
         from settlement_floor_deferral_events event_row
         join settlement_floor_deferrals d on d.organization_id=event_row.organization_id and d.id=event_row.settlement_floor_deferral_id
        where event_row.organization_id=$1 and event_row.settlement_statement_id=$2 and event_row.event_type='recoupment'
        order by event_row.created_at,event_row.id`,
      [context.organizationId, id]
    );
    return { statement: statement.rows[0], lines: lines.rows, freight: freight.rows, originatedFloorDeferrals: originatedFloorDeferrals.rows, floorRecoupments: floorRecoupments.rows };
  });
  if (!data) notFound();
  return <main><SettlementStatementDocument statement={data.statement} lines={data.lines} freight={data.freight} originatedFloorDeferrals={data.originatedFloorDeferrals} floorRecoupments={data.floorRecoupments} /></main>;
}
