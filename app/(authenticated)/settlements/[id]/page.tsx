import { notFound } from 'next/navigation';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { SettlementStatementDocument } from '@/components/settlement-statement';
import { isUuid } from '@/lib/uuid';

export default async function SettlementStatementPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const context = await requireManagementContext('settlement.read');
  if (!isUuid(id)) notFound();
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const statement = await db.query(`select ss.*,c.legal_name,ss.period_start::text,ss.period_end::text,ss.payment_due_date::text,ss.gross_linehaul_cents::text,ss.accessorial_pass_through_cents::text,ss.contractor_compensation_cents::text,ss.total_deductions_cents::text,ss.net_settlement_cents::text from settlement_statements ss join contractors c on c.id=ss.contractor_id and c.organization_id=ss.organization_id where ss.id=$1 and ss.organization_id=$2`, [id, context.organizationId]);
    if (!statement.rows[0]) return null;
    const lines = await db.query(`select id,line_type,description,amount_cents::text,contractual_basis,waterfall_tier,floor_deferral_id,negative_balance_id from settlement_lines where settlement_statement_id=$1 and organization_id=$2 order by created_at`, [id, context.organizationId]);
    const freight = await db.query(`select id,external_record_id,freight_date::text,linehaul_cents::text,accessorial_cents::text from freight_transactions where settlement_statement_id=$1 and organization_id=$2 order by freight_date`, [id, context.organizationId]);
    const reconciliation = await db.query(`select reconciliation_type,variance_cents::text,status from reconciliation_records where organization_id=$1 and settlement_statement_id=$2`, [context.organizationId, id]);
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
    const originatedNegativeBalances = await db.query(
      `select b.id negative_balance_id,b.negative_handling,b.original_amount_cents::text,
              coalesce((select sum(-sl.amount_cents) from settlement_lines sl join settlement_statements rs on rs.id=sl.settlement_statement_id and rs.organization_id=sl.organization_id where sl.organization_id=b.organization_id and sl.negative_balance_id=b.id and sl.line_type='negative_balance_recovery' and rs.status='posted'),0)::text recovered_cents,
              coalesce((select sum(w.amount_cents) from settlement_negative_balance_write_offs w where w.organization_id=b.organization_id and w.negative_balance_id=b.id and w.status='completed'),0)::text written_off_cents,
              settlement_negative_balance_outstanding(b.organization_id,b.id)::text amount_outstanding_cents,
              case
                when exists(select 1 from settlement_negative_balance_write_offs w where w.organization_id=b.organization_id and w.negative_balance_id=b.id and w.status='completed') then 'closed — documented write-off'
                when not exists(select 1 from settlement_statements oss where oss.organization_id=b.organization_id and oss.id=b.origin_settlement_statement_id and oss.status='posted') then 'cancelled — origin settlement reversed'
                when exists(select 1 from settlement_negative_balance_write_offs w where w.organization_id=b.organization_id and w.negative_balance_id=b.id and w.status='prepared') then 'closure prepared — awaiting completion by a second principal'
                when settlement_negative_balance_outstanding(b.organization_id,b.id) <= 0 then 'closed — fully recovered'
                else 'open — recovering through future settlements'
              end chain_state
         from settlement_negative_balances b
        where b.organization_id=$1 and b.origin_settlement_statement_id=$2
        order by b.created_at,b.id`,
      [context.organizationId, id]
    );
    const negativeBalanceRecoveries = await db.query(
      `select sl.id,sl.negative_balance_id,(-sl.amount_cents)::text recovered_amount_cents,b.negative_handling,origin_ss.period_end::text origin_period_end
         from settlement_lines sl
         join settlement_negative_balances b on b.organization_id=sl.organization_id and b.id=sl.negative_balance_id
         join settlement_statements origin_ss on origin_ss.organization_id=b.organization_id and origin_ss.id=b.origin_settlement_statement_id
        where sl.organization_id=$1 and sl.settlement_statement_id=$2 and sl.line_type='negative_balance_recovery'
        order by sl.created_at,sl.id`,
      [context.organizationId, id]
    );
    return { statement: statement.rows[0], lines: lines.rows, freight: freight.rows, reconciliation: reconciliation.rows, originatedFloorDeferrals: originatedFloorDeferrals.rows, floorRecoupments: floorRecoupments.rows, originatedNegativeBalances: originatedNegativeBalances.rows, negativeBalanceRecoveries: negativeBalanceRecoveries.rows };
  });
  if (!data) notFound();
  return <SettlementStatementDocument statement={data.statement} lines={data.lines} freight={data.freight} reconciliation={data.reconciliation} originatedFloorDeferrals={data.originatedFloorDeferrals} floorRecoupments={data.floorRecoupments} originatedNegativeBalances={data.originatedNegativeBalances} negativeBalanceRecoveries={data.negativeBalanceRecoveries} />;
}
