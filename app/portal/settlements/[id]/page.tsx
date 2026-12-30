import { notFound } from 'next/navigation';
import { requireContractorContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { SettlementStatementDocument } from '@/components/settlement-statement';
import { isUuid } from '@/lib/uuid';
import { isUuidString } from '@/lib/validation-guards';
import { initiateFloorDeferralDisputeAction } from '@/lib/actions/settlements';
import { RefusalBanner } from '@/components/refusal-banner';
import { consumeEnforcementFlash } from '@/lib/actions/enforcement-errors';

// Refusal-narration keyed copy (RN doctrine): validation keys on the contractor's own-data
// surface are operator-safe — the contractor referenced the deferral themselves; uniform
// not-found carries no cross-identity oracle. Anything unlisted renders the occurrence-honest
// fallback through the same banner — never nothing, never a crash channel.
const refusalCopy: Record<string, string> = {
  'invalid-dispute-transition': 'Dispute submission rejected: the reference was malformed. Nothing was written.',
  'dispute-reason-required': 'Dispute submission rejected: a documented reason is required — describe the good-faith basis for disputing this deferral. Nothing was written.',
  'deferral-not-found': 'Dispute submission rejected: the referenced deferral was not found. Nothing was written.',
  'contractor-not-active': 'Your contractor record is no longer active, so this portal is read-only: settlement history remains visible but disputes cannot be submitted.',
  'dispute-already-determined': 'This dispute has already been finally determined. The determination is terminal and cannot be re-opened. Nothing was written.'
};

export default async function PortalSettlementStatementPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { id } = await params;
  const query = await searchParams;
  const context = await requireContractorContext('settlement.read');
  if (!isUuid(id)) notFound();
  const returnPath = `/portal/settlements/${id}`;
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
    // Server-verified success rendering (anti-fabrication doctrine): the dispute param is a
    // deferral reference; anything renders only when the database genuinely holds a dispute
    // event for that deferral belonging to this contractor.
    const disputeRef = typeof query.dispute === 'string' && isUuidString(query.dispute) ? query.dispute : null;
    const disputeVerified = disputeRef ? (await db.query(
      `select id from settlement_floor_deferral_dispute_events where organization_id=$1 and contractor_id=$2 and settlement_floor_deferral_id=$3 limit 1`,
      [context.organizationId, context.contractorId, disputeRef]
    )).rows.length > 0 : false;
    return { statement: statement.rows[0], lines: lines.rows, freight: freight.rows, originatedFloorDeferrals: originatedFloorDeferrals.rows, floorRecoupments: floorRecoupments.rows, disputeVerified };
  });
  if (!data) notFound();
  const flashMessage = await consumeEnforcementFlash(typeof query.flash === 'string' ? query.flash : null, returnPath, { actorType: 'contractor', organizationId: context.organizationId, userId: context.session.userId, contractorId: context.contractorId });
  const disputable = data.originatedFloorDeferrals.filter((row: { dispute_status?: string }) => row.dispute_status === 'not_disputed');
  return <main>
    <div className="mx-auto max-w-5xl px-4 pt-4">
      <RefusalBanner errorKey={query.error} keyedCopy={refusalCopy} className="mb-3 rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-foreground" />
      {flashMessage ? <div className="mb-3 rounded-2xl border border-danger/30 bg-danger/10 p-4 text-sm font-semibold text-foreground">{flashMessage}</div> : null}
      {data.disputeVerified ? <div className="mb-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-semibold text-success">Your dispute is recorded. Collection of the disputed amount is frozen while the dispute is pending determination — no recoupment of the disputed deferral can be taken from any settlement until the dispute is finally determined.</div> : null}
    </div>
    <SettlementStatementDocument statement={data.statement} lines={data.lines} freight={data.freight} originatedFloorDeferrals={data.originatedFloorDeferrals} floorRecoupments={data.floorRecoupments} />
    {data.originatedFloorDeferrals.length ? <section className="mx-auto mb-8 max-w-5xl px-4">
      <div className="rounded-2xl border border-border bg-panel/45 p-5">
        <h2 className="text-lg font-bold text-foreground">Protected-floor deferral disputes</h2>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-muted">You have the right to dispute a protected-floor deferral in good faith. While a dispute is pending, collection of the disputed amount is frozen: no recoupment can be taken from any settlement until the dispute is finally determined. Final determination is made through the documented review process, never automatically.</p>
        {disputable.length ? disputable.map((row: { settlement_floor_deferral_id?: string; description?: string; amount_outstanding_cents?: string }) => <form key={String(row.settlement_floor_deferral_id)} action={initiateFloorDeferralDisputeAction} className="mt-4 rounded-xl border border-border p-4">
          <input type="hidden" name="deferralId" value={String(row.settlement_floor_deferral_id)} />
          <input type="hidden" name="statementId" value={id} />
          <p className="text-sm font-semibold text-foreground">{row.description} — outstanding ${(Number(row.amount_outstanding_cents ?? 0) / 100).toFixed(2)}</p>
          <label className="mt-2 block text-sm text-muted" htmlFor={`reason-${row.settlement_floor_deferral_id}`}>Documented reason for the good-faith dispute</label>
          <textarea id={`reason-${row.settlement_floor_deferral_id}`} name="disputeReason" required minLength={10} maxLength={4000} rows={3} className="mt-1 w-full rounded-lg border border-border bg-background p-2 text-sm text-foreground" placeholder="Describe why this deferral is disputed — for example the documented basis does not apply, the amount is incorrect, or the underlying charge is contested." />
          <button type="submit" className="mt-3 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white">Submit dispute — collection freezes immediately</button>
        </form>) : <p className="mt-3 text-sm text-muted">Every deferral originated in this settlement is already under dispute or finally determined.</p>}
      </div>
    </section> : null}
  </main>;
}
