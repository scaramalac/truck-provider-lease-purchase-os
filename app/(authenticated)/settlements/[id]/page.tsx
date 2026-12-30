import { notFound } from 'next/navigation';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { SettlementStatementDocument } from '@/components/settlement-statement';
import { isUuid } from '@/lib/uuid';
import { isUuidString } from '@/lib/validation-guards';
import { transitionFloorDeferralDisputeAction } from '@/lib/actions/settlements';
import { RefusalBanner } from '@/components/refusal-banner';
import { consumeEnforcementFlash } from '@/lib/actions/enforcement-errors';

// Management-plane refusal copy mirrors the index-surface keyed copy for the same keys
// (RN doctrine: uniform copy, surface-local chrome); unlisted keys render the
// occurrence-honest fallback — never nothing.
const refusalCopy: Record<string, string> = {
  'invalid-dispute-transition': 'Dispute update rejected: the deferral cannot move directly to the requested state from its current state.',
  'dispute-outcome-required': 'Dispute resolution rejected: final determination requires the documented outcome — contractor-caused or not-contractor-caused.',
  'deferral-not-found': 'Dispute update rejected: the referenced deferral record was not found.'
};

export default async function SettlementStatementPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { id } = await params;
  const query = await searchParams;
  const context = await requireManagementContext('settlement.read');
  if (!isUuid(id)) notFound();
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const statement = await db.query(`select ss.*,c.legal_name,ss.period_start::text,ss.period_end::text,ss.payment_due_date::text,ss.gross_linehaul_cents::text,ss.accessorial_pass_through_cents::text,ss.contractor_compensation_cents::text,ss.total_deductions_cents::text,ss.net_settlement_cents::text from settlement_statements ss join contractors c on c.id=ss.contractor_id and c.organization_id=ss.organization_id where ss.id=$1 and ss.organization_id=$2`, [id, context.organizationId]);
    if (!statement.rows[0]) return null;
    const lines = await db.query(`select id,line_type,description,amount_cents::text,contractual_basis,waterfall_tier,floor_deferral_id from settlement_lines where settlement_statement_id=$1 and organization_id=$2 order by created_at`, [id, context.organizationId]);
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
    const disputeEvents = await db.query(
      `select id,settlement_floor_deferral_id,dispute_status,determination_outcome,reason,created_at::text
         from settlement_floor_deferral_dispute_events ev
        where organization_id=$1
          and settlement_floor_deferral_id in (select settlement_floor_deferral_id from settlement_floor_deferral_open_balances where organization_id=$1 and origin_settlement_statement_id=$2)
        order by created_at,id`,
      [context.organizationId, id]
    );
    // Server-verified success rendering: the dispute-transition param is a deferral reference;
    // the banner renders only when the database genuinely holds a dispute event for it.
    const transitionRef = typeof query['dispute-transition'] === 'string' && isUuidString(query['dispute-transition']) ? query['dispute-transition'] : null;
    const transitionVerified = transitionRef ? (await db.query(
      `select id from settlement_floor_deferral_dispute_events where organization_id=$1 and settlement_floor_deferral_id=$2 limit 1`,
      [context.organizationId, transitionRef]
    )).rows.length > 0 : false;
    return { statement: statement.rows[0], lines: lines.rows, freight: freight.rows, reconciliation: reconciliation.rows, originatedFloorDeferrals: originatedFloorDeferrals.rows, floorRecoupments: floorRecoupments.rows, disputeEvents: disputeEvents.rows, transitionVerified };
  });
  if (!data) notFound();
  const returnPath = `/settlements/${id}`;
  const flashMessage = await consumeEnforcementFlash(typeof query.flash === 'string' ? query.flash : null, returnPath, { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  const canCorrect = context.permissions.has('settlement.correct');
  const deferralRows = data.originatedFloorDeferrals as Array<{ settlement_floor_deferral_id?: string; dispute_status?: string; description?: string; amount_outstanding_cents?: string }>;
  const eventsByDeferral = new Map<string, Array<{ id: string; dispute_status: string; determination_outcome: string | null; reason: string; created_at: string }>>();
  for (const ev of data.disputeEvents as Array<{ id: string; settlement_floor_deferral_id: string; dispute_status: string; determination_outcome: string | null; reason: string; created_at: string }>) {
    const list = eventsByDeferral.get(ev.settlement_floor_deferral_id) ?? [];
    list.push(ev);
    eventsByDeferral.set(ev.settlement_floor_deferral_id, list);
  }
  return <>
    <div className="mx-auto max-w-5xl px-4 pt-4">
      <RefusalBanner errorKey={query.error} keyedCopy={refusalCopy} />
      {flashMessage ? <p className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-800">{flashMessage}</p> : null}
      {data.transitionVerified ? <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Dispute lifecycle transition recorded.</p> : null}
    </div>
    <SettlementStatementDocument statement={data.statement} lines={data.lines} freight={data.freight} reconciliation={data.reconciliation} originatedFloorDeferrals={data.originatedFloorDeferrals} floorRecoupments={data.floorRecoupments} />
    {deferralRows.length ? <section className="mx-auto mb-8 max-w-5xl px-4">
      <div className="rounded-lg border border-slate-200 p-5">
        <h2 className="text-lg font-bold">Protected-floor deferral disputes</h2>
        <p className="mt-1 max-w-3xl text-sm text-muted">Contractors may initiate a good-faith dispute from their portal; while disputed, collection of the disputed amount is frozen by control. Final determination requires the documented mutually-exclusive outcome and is terminal — a finally-determined dispute cannot be re-opened.</p>
        {deferralRows.map((row) => {
          const deferralId = String(row.settlement_floor_deferral_id);
          const events = eventsByDeferral.get(deferralId) ?? [];
          return <div key={deferralId} className="mt-4 rounded-lg border border-slate-200 p-4">
            <p className="text-sm font-semibold">{row.description} — status: {row.dispute_status}</p>
            {events.length ? <ul className="mt-2 space-y-1 text-xs text-muted">{events.map((ev) => <li key={ev.id}>{ev.created_at.slice(0, 10)} — {ev.dispute_status}{ev.determination_outcome ? ` (${ev.determination_outcome})` : ''}: {ev.reason}</li>)}</ul> : <p className="mt-2 text-xs text-muted">No dispute events recorded.</p>}
            {canCorrect && row.dispute_status === 'not_disputed' ? <form action={transitionFloorDeferralDisputeAction} className="mt-3 flex flex-wrap items-end gap-2">
              <input type="hidden" name="deferralId" value={deferralId} />
              <input type="hidden" name="disputeStatus" value="disputed_frozen" />
              <input type="hidden" name="returnPath" value={returnPath} />
              <label className="text-xs">Documented reason<input name="disputeReason" required minLength={3} maxLength={4000} className="input-compact ml-1" placeholder="good-faith dispute basis" /></label>
              <button type="submit" className="text-primary text-sm font-semibold">Record dispute freeze</button>
            </form> : null}
            {canCorrect && row.dispute_status === 'disputed_frozen' ? <form action={transitionFloorDeferralDisputeAction} className="mt-3 flex flex-wrap items-end gap-2">
              <input type="hidden" name="deferralId" value={deferralId} />
              <input type="hidden" name="disputeStatus" value="finally_determined" />
              <input type="hidden" name="returnPath" value={returnPath} />
              <label className="text-xs">Outcome<select name="disputeOutcome" required className="input-compact ml-1"><option value="">select outcome</option><option value="contractor_caused">contractor-caused — collectible, recoupment eligibility restored</option><option value="not_contractor_caused">not contractor-caused — remaining balance written off, never recouped</option></select></label>
              <label className="text-xs">Documented reason<input name="disputeReason" required minLength={3} maxLength={4000} className="input-compact ml-1" placeholder="determination basis" /></label>
              <button type="submit" className="text-primary text-sm font-semibold">Finally determine — terminal</button>
            </form> : null}
          </div>;
        })}
      </div>
    </section> : null}
  </>;
}

