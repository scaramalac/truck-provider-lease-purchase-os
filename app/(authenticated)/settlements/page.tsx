import { randomUUID } from 'node:crypto';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { isUuidString } from '@/lib/validation-guards';
import { advanceAncillaryClassificationConfirmationAction, advancePassThroughCorrectionApprovalAction, approveReconciliationExceptionAction, approveSettlementAction, createFreightTransactionAction, createSettlementDraftAction, postSettlementAction, reverseSettlementAction, triageReconciliationOpenAction, voidSettlementAction, prepareNegativeBalanceWriteOffAction, completeNegativeBalanceWriteOffAction, cancelNegativeBalanceWriteOffAction, transitionFloorDeferralDisputeAction } from '@/lib/actions/settlements';
import { buttonClass, Card, DataTable, Field, Pill, inputClass } from '@/components/ui/primitives';
import { InteractiveTable } from '@/components/ui/interactive-table';
import { StepUpForm } from '@/components/step-up-form';
import { RefusalBanner } from '@/components/refusal-banner';
import { consumeEnforcementFlash } from '@/lib/actions/enforcement-errors';
import { ConfirmSubmitButton } from '@/components/ui/confirm-submit-button';

function money(value: unknown) {
  return value == null ? '—' : `$${(Number(value) / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default async function SettlementsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const context = await requireManagementContext('settlement.read');
  const flashMessage = await consumeEnforcementFlash(typeof params.flash === 'string' ? params.flash : null, '/settlements', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const contractors = await db.query(`select id,legal_name from contractors order by created_at desc limit 100`);
    const contracts = await db.query(
      `select ci.id,ci.contractor_id,c.legal_name,po.label,po.contractor_percent::text,ci.status
         from contract_instances ci join contractors c on c.id=ci.contractor_id and c.organization_id=ci.organization_id
         join program_options po on po.config_version_id=ci.config_version_id and po.organization_id=ci.organization_id and po.code=ci.program_option_code
        where ci.organization_id=$1 order by ci.created_at desc limit 100`, [context.organizationId]
    );
    const freight = await db.query(`select f.id,c.legal_name,f.external_record_id,f.freight_date::text,f.linehaul_cents::text,f.accessorial_cents::text,f.loaded_miles::text,f.empty_miles::text,f.status,f.settlement_statement_id from freight_transactions f join contractors c on c.id=f.contractor_id and c.organization_id=f.organization_id where f.organization_id=$1 order by f.created_at desc limit 100`, [context.organizationId]);
    const freightCount = await db.query(
      `select count(*)::text as total
         from freight_transactions f join contractors c on c.id=f.contractor_id and c.organization_id=f.organization_id
        where f.organization_id=$1`, [context.organizationId]
    );
    const settlements = await db.query(
      `select ss.id,c.legal_name,ss.period_start::text,ss.period_end::text,ss.status,ss.gross_linehaul_cents::text,ss.accessorial_pass_through_cents::text,ss.contractor_compensation_cents::text,ss.total_deductions_cents::text,ss.net_settlement_cents::text,ss.payment_due_date::text,ss.negative_handling,ss.journal_entry_id,ss.synthetic,ss.protected_floor_applied,ss.protected_floor_cents::text,ss.cash_before_recoupment_cents::text,ss.protected_floor_recoupment_cap_cents::text,
              (ss.negative_handling in ('carrier_receivable','deduct_future_settlement') and ss.status='posted' and not exists(
                select 1 from settlement_negative_balances nb
                 where nb.organization_id=ss.organization_id and nb.origin_settlement_statement_id=ss.id
              )) cosmetic_era_election
         from settlement_statements ss join contractors c on c.id=ss.contractor_id and c.organization_id=ss.organization_id
        where ss.organization_id=$1 order by ss.created_at desc limit 100`, [context.organizationId]
    );
    const settlementsCount = await db.query(
      `select count(*)::text as total
         from settlement_statements ss join contractors c on c.id=ss.contractor_id and c.organization_id=ss.organization_id
        where ss.organization_id=$1`, [context.organizationId]
    );
    const lines = await db.query(`select sl.line_type,sl.description,sl.amount_cents::text,sl.contractual_basis,sl.waterfall_tier,sl.floor_deferral_id,ss.id statement_id from settlement_lines sl join settlement_statements ss on ss.id=sl.settlement_statement_id and ss.organization_id=sl.organization_id where sl.organization_id=$1 order by sl.created_at desc limit 150`, [context.organizationId]);
    const linesCount = await db.query(
      `select count(*)::text as total
         from settlement_lines sl join settlement_statements ss on ss.id=sl.settlement_statement_id and ss.organization_id=sl.organization_id
        where sl.organization_id=$1`, [context.organizationId]
    );
    const reconciliations = await db.query(`select id,settlement_statement_id,reconciliation_type,period_start::text,period_end::text,source_control_total_cents::text,ledger_control_total_cents::text,variance_cents::text,status,approved_exception_reason,approved_exception_at::text from reconciliation_records where organization_id=$1 order by created_at desc limit 50`, [context.organizationId]);
    const reconciliationsCount = await db.query(
      `select count(*)::text as total
         from reconciliation_records where organization_id=$1`, [context.organizationId]
    );
    const correctionCandidates = await db.query(
      `select ce.id charge_event_id,link.cycle_number,ss.id settlement_statement_id,sl.id settlement_line_id,c.legal_name,ce.invoice_number,ce.revenue_classification,ce.classification_provenance,sl.amount_cents::text,
              (select ae.event_type from approval_events ae where ae.organization_id=sl.organization_id and ae.subject_type='other' and ae.subject_id=sl.id and ae.approval_scope='financial' and ae.source_reference=format('pass-through-correction:%s:%s:%s',ce.id,link.cycle_number,ss.id) order by ae.created_at desc limit 1) approval_stage
         from ancillary_charge_ledger_links link
         join ancillary_service_charge_events ce on ce.organization_id=link.organization_id and ce.id=link.charge_event_id
         join settlement_lines sl on sl.organization_id=link.organization_id and sl.id=link.settlement_line_id
         join settlement_statements ss on ss.organization_id=sl.organization_id and ss.id=sl.settlement_statement_id
         join contractors c on c.organization_id=ce.organization_id and c.id=ce.contractor_id
        where link.organization_id=$1 and link.link_type='settlement_line' and ss.status='posted' and ce.status in ('settled','paid') and ce.revenue_classification in ('external_pass_through','government_pass_through')
          and not exists(select 1 from ancillary_charge_ledger_links journal_link where journal_link.organization_id=link.organization_id and journal_link.charge_event_id=link.charge_event_id and journal_link.link_type='journal_entry' and journal_link.cycle_number=link.cycle_number)
        order by ss.created_at desc limit 50`, [context.organizationId]
    );
    const correctionCandidatesCount = await db.query(
      `select count(*)::text as total
         from ancillary_charge_ledger_links link
         join ancillary_service_charge_events ce on ce.organization_id=link.organization_id and ce.id=link.charge_event_id
         join settlement_lines sl on sl.organization_id=link.organization_id and sl.id=link.settlement_line_id
         join settlement_statements ss on ss.organization_id=sl.organization_id and ss.id=sl.settlement_statement_id
         join contractors c on c.organization_id=ce.organization_id and c.id=ce.contractor_id
        where link.organization_id=$1 and link.link_type='settlement_line' and ss.status='posted' and ce.status in ('settled','paid') and ce.revenue_classification in ('external_pass_through','government_pass_through')
          and not exists(select 1 from ancillary_charge_ledger_links journal_link where journal_link.organization_id=link.organization_id and journal_link.charge_event_id=link.charge_event_id and journal_link.link_type='journal_entry' and journal_link.cycle_number=link.cycle_number)`, [context.organizationId]
    );
    const classificationCandidates = await db.query(
      `select ce.id charge_event_id,c.legal_name,ce.invoice_number,ce.revenue_classification,ce.status,
              (select ae.event_type from approval_events ae where ae.organization_id=ce.organization_id and ae.subject_type='other' and ae.subject_id=ce.id and ae.approval_scope='financial' and ae.source_reference=format('classification-confirmation:%s',ce.id) order by ae.created_at desc limit 1) approval_stage
         from ancillary_service_charge_events ce join contractors c on c.organization_id=ce.organization_id and c.id=ce.contractor_id
        where ce.organization_id=$1 and ce.classification_provenance='inferred_legacy' and ce.revenue_classification in ('external_pass_through','government_pass_through') and ce.status not in ('cancelled','reversed')
          and not exists(select 1 from ancillary_charge_correction_artifacts artifact where artifact.organization_id=ce.organization_id and artifact.charge_event_id=ce.id and artifact.artifact_type='classification_confirmation')
        order by ce.created_at desc limit 50`, [context.organizationId]
    );
    const classificationCandidatesCount = await db.query(
      `select count(*)::text as total
         from ancillary_service_charge_events ce join contractors c on c.organization_id=ce.organization_id and c.id=ce.contractor_id
        where ce.organization_id=$1 and ce.classification_provenance='inferred_legacy' and ce.revenue_classification in ('external_pass_through','government_pass_through') and ce.status not in ('cancelled','reversed')
          and not exists(select 1 from ancillary_charge_correction_artifacts artifact where artifact.organization_id=ce.organization_id and artifact.charge_event_id=ce.id and artifact.artifact_type='classification_confirmation')`, [context.organizationId]
    );
    const negativeBalances = await db.query(
      `select b.id,c.legal_name,b.negative_handling,b.original_amount_cents::text,b.created_at::text,ss.period_end::text origin_period_end,ss.status origin_status,
              settlement_negative_balance_outstanding(b.organization_id,b.id)::text outstanding_cents,
              w.id write_off_id,w.status write_off_status,w.amount_cents::text write_off_amount_cents,w.write_off_basis,w.created_at::text write_off_at,w.cancellation_reason
         from settlement_negative_balances b
         join contractors c on c.organization_id=b.organization_id and c.id=b.contractor_id
         join settlement_statements ss on ss.organization_id=b.organization_id and ss.id=b.origin_settlement_statement_id
         left join settlement_negative_balance_write_offs w on w.organization_id=b.organization_id and w.negative_balance_id=b.id and w.status in ('prepared','completed')
        where b.organization_id=$1
        order by b.created_at desc limit 100`, [context.organizationId]
    );
    const openDeferrals = await db.query(
      `select d.id,c.legal_name,d.source_line_type,d.description,b.amount_outstanding_cents::text,b.original_deferral_cents::text,
              settlement_floor_deferral_current_dispute_status(d.organization_id,d.id) derived_dispute_status
         from settlement_floor_deferral_open_balances b
         join settlement_floor_deferrals d on d.organization_id=b.organization_id and d.id=b.settlement_floor_deferral_id
         join contractors c on c.organization_id=d.organization_id and c.id=d.contractor_id
        where b.organization_id=$1 and b.amount_outstanding_cents>0
        order by b.created_at desc limit 100`, [context.organizationId]
    );
    const freightId = typeof params.freight === 'string' ? params.freight : '';
    const draftId = typeof params.draft === 'string' ? params.draft : '';
    const approvedId = typeof params.approved === 'string' ? params.approved : '';
    const postedId = typeof params.posted === 'string' ? params.posted : '';
    const reversedId = typeof params.reversed === 'string' ? params.reversed : '';
    const correctionApprovalId = typeof params.correctionApproval === 'string' ? params.correctionApproval : '';
    const classificationConfirmationId = typeof params.classificationConfirmation === 'string' ? params.classificationConfirmation : '';
    const reconciliationExceptionId = typeof params.reconciliationException === 'string' ? params.reconciliationException : '';
    const voidedId = typeof params.voided === 'string' ? params.voided : '';
    const reconciliationOpenId = typeof params.reconciliationOpen === 'string' ? params.reconciliationOpen : '';
    const writeOffId = typeof params.writeOff === 'string' ? params.writeOff : '';
    const writeOffPreparedId = typeof params.writeOffPrepared === 'string' ? params.writeOffPrepared : '';
    const writeOffCancelledId = typeof params.writeOffCancelled === 'string' ? params.writeOffCancelled : '';
    const disputeTransitionId = typeof params.disputeTransition === 'string' ? params.disputeTransition : '';
    const verified = {
      freight: isUuidString(freightId) ? (await db.query<{ id: string }>(`select id from freight_transactions where id=$1 and organization_id=$2 limit 1`, [freightId, context.organizationId])).rows.length > 0 : false,
      draft: isUuidString(draftId) ? (await db.query<{ id: string }>(`select s.id from settlement_statements s where s.id=$1 and s.organization_id=$2 and s.status in ('draft','pending_review') and exists(select 1 from reconciliation_records rr where rr.organization_id=s.organization_id and rr.settlement_statement_id=s.id and rr.reconciliation_type='settlement_source_to_statement') limit 1`, [draftId, context.organizationId])).rows.length > 0 : false,
      approved: isUuidString(approvedId) ? (await db.query<{ id: string }>(`select id from settlement_statements where id=$1 and organization_id=$2 and status in ('approved','posted') limit 1`, [approvedId, context.organizationId])).rows.length > 0 : false,
      posted: isUuidString(postedId) ? (await db.query<{ id: string }>(`select id from settlement_statements where id=$1 and organization_id=$2 and (journal_entry_id is not null or status='posted') limit 1`, [postedId, context.organizationId])).rows.length > 0 : false,
      reversed: isUuidString(reversedId) ? (await db.query<{ id: string }>(`select id from settlement_statements where id=$1 and organization_id=$2 and status='corrected' limit 1`, [reversedId, context.organizationId])).rows.length > 0 : false,
      correctionApproval: isUuidString(correctionApprovalId) ? (await db.query<{ id: string }>(`select id from approval_events where id=$1 and organization_id=$2 and source_reference like 'pass-through-correction:%' limit 1`, [correctionApprovalId, context.organizationId])).rows.length > 0 : false,
      classificationConfirmation: isUuidString(classificationConfirmationId) ? (await db.query<{ id: string }>(`select id from approval_events where id=$1 and organization_id=$2 and source_reference like 'classification-confirmation:%' limit 1`, [classificationConfirmationId, context.organizationId])).rows.length > 0 : false,
      reconciliationException: isUuidString(reconciliationExceptionId) ? (await db.query<{ id: string }>(`select id from reconciliation_records where id=$1 and organization_id=$2 and status='approved_exception' limit 1`, [reconciliationExceptionId, context.organizationId])).rows.length > 0 : false,
      voided: isUuidString(voidedId) ? (await db.query<{ id: string }>(`select id from settlement_statements where id=$1 and organization_id=$2 and status='void' limit 1`, [voidedId, context.organizationId])).rows.length > 0 : false,
      reconciliationOpen: isUuidString(reconciliationOpenId) ? (await db.query<{ id: string }>(`select id from reconciliation_records where id=$1 and organization_id=$2 and status='exception' limit 1`, [reconciliationOpenId, context.organizationId])).rows.length > 0 : false,
      writeOff: isUuidString(writeOffId) ? (await db.query<{ id: string }>(`select id from settlement_negative_balance_write_offs where id=$1 and organization_id=$2 limit 1`, [writeOffId, context.organizationId])).rows.length > 0 : false,
      writeOffPrepared: isUuidString(writeOffPreparedId) ? (await db.query<{ id: string }>(`select id from settlement_negative_balance_write_offs where id=$1 and organization_id=$2 and status='prepared' limit 1`, [writeOffPreparedId, context.organizationId])).rows.length > 0 : false,
      writeOffCancelled: isUuidString(writeOffCancelledId) ? (await db.query<{ id: string }>(`select id from settlement_negative_balance_write_offs where id=$1 and organization_id=$2 and status='cancelled' limit 1`, [writeOffCancelledId, context.organizationId])).rows.length > 0 : false,
      disputeTransition: isUuidString(disputeTransitionId) ? (await db.query<{ id: string }>(`select id from settlement_floor_deferral_dispute_events where id=$1 and organization_id=$2 limit 1`, [disputeTransitionId, context.organizationId])).rows.length > 0 : false
    };
    const parsedSettlementsTotal = Number(settlementsCount.rows[0]?.total ?? 0);
    const parsedFreightTotal = Number(freightCount.rows[0]?.total ?? 0);
    const parsedLinesTotal = Number(linesCount.rows[0]?.total ?? 0);
    const parsedReconciliationsTotal = Number(reconciliationsCount.rows[0]?.total ?? 0);
    const parsedCorrectionCandidatesTotal = Number(correctionCandidatesCount.rows[0]?.total ?? 0);
    const parsedClassificationCandidatesTotal = Number(classificationCandidatesCount.rows[0]?.total ?? 0);
    return { contractors, contracts, freight, settlements, lines, reconciliations, correctionCandidates, classificationCandidates, negativeBalances, openDeferrals, settlementsTotalCount: parsedSettlementsTotal > 0 || settlements.rows.length === 0 ? parsedSettlementsTotal : undefined, freightTotalCount: parsedFreightTotal > 0 || freight.rows.length === 0 ? parsedFreightTotal : undefined, linesTotalCount: parsedLinesTotal > 0 || lines.rows.length === 0 ? parsedLinesTotal : undefined, reconciliationsTotalCount: parsedReconciliationsTotal > 0 || reconciliations.rows.length === 0 ? parsedReconciliationsTotal : undefined, correctionCandidatesTotalCount: parsedCorrectionCandidatesTotal > 0 || correctionCandidates.rows.length === 0 ? parsedCorrectionCandidatesTotal : undefined, classificationCandidatesTotalCount: parsedClassificationCandidatesTotal > 0 || classificationCandidates.rows.length === 0 ? parsedClassificationCandidatesTotal : undefined, verified };
  });
  const banners: Record<string, string> = {
    'privileged-step-up-required': 'Settlement approval requires fresh multifactor verification. Complete the verification below, then retry the approval.',
    'step-up-invalid': 'Multifactor verification failed: the code was invalid or already used.',
    'step-up-enrollment-missing': 'Multifactor enrollment is required before privileged verification.',
    'duplicate-freight': 'Freight transaction rejected: this external record/revision already exists for the contractor.',
    'duplicate-settlement': 'Settlement rejected: a statement or deduction source reference already exists.',
    'correction-evidence-idempotency-conflict': 'Correction refused: the submission key was already used with different correction evidence. Nothing was written.',
    'correction-approval-idempotency-conflict': 'Correction refused: the approval submission key was already used with a different decision. Nothing was written.',
    'classification-confirmation-idempotency-conflict': 'Classification confirmation refused: the submission key was already used with a different decision. Nothing was written.',
    'compensation-snapshot-missing': 'Settlement refused: the signed contract\'s frozen compensation snapshot could not be found, so the compensation terms cannot be verified. No draft was created.',
    'compensation-snapshot-divergence': 'Settlement refused: the current compensation configuration diverges from the percent frozen in the signed contract. Corrections require a contract amendment with fresh disclosure and consent — never in-place mutation. No draft was created.',
    'no-approved-freight': 'No approved unallocated freight transactions exist for that contractor, contract, and period.',
    'deduction-basis-required': 'Deduction rejected: documented contractual or legal basis is required.',
    'invalid-chargeback-protection-class': 'Chargeback-like debit rejected: the submitted protection classification is not recognized.',
    'chargeback-protection-class-required': 'Chargeback-like debit rejected: choose the explicit protection classification before settlement.',
    'disputed-chargeback-frozen': 'Disputed chargeback rejected: collection remains frozen while the good-faith dispute is pending.',
    'not-approvable': 'Only draft or pending-review settlements can be approved.',
    'separation-of-duties': 'The preparer cannot approve the same settlement.',
    'reversal-posting-requires-distinct-principal': 'Correction reversal refused by ledger controls: a second distinct control-plane principal holding ledger posting authority must post this reversal. No financial record was changed. This is the honest separation-of-duties floor — the correcting principal cannot also post the reversal.',
    'negative-handling-required': 'Negative settlements require an approved handling method before approval.',
    'not-postable': 'Only approved unposted settlements can be posted.',
    'closed-or-missing-period': 'Posting blocked because the accounting period is missing or closed.',
    'correction-decision-reason-required': 'Correction approval review and decision require a documented reason.',
    'pass-through-lineage-required': 'Reversal blocked: this settlement carries pass-through charges that require an approved correction artifact before reopening.',
    'recognition-reversal-entry-missing': 'Reversal blocked: an ancillary recognition journal was already reversed but lacks a posted reversal entry.',
    'recognition-actors-missing': 'Reversal blocked: ancillary recognition posting actors are missing from the original batch.',
    'reconciliation-unresolved': 'Settlement approval blocked: linked reconciliation records remain open or in exception. Resolve the reconciliation or record an attributed approved-exception disposition first.',
    'settlement-reconciliation-control-unavailable': 'Settlement draft refused: the Truck Provider LLC legal entity required for source-to-statement reconciliation is missing. No draft was created and no freight allocation was changed.',
    'settlement-reconciliation-control-missing': 'Settlement approval refused: the draft has no source-to-statement reconciliation control record. The settlement was not approved.',
    'dispute-transition-outcome-missing': 'Dispute transition outcome could not be confirmed. The write may or may not have completed — verify the deferral lifecycle before retrying.',
    'reconciliation-disposition-reason-required': 'Reconciliation exception disposition rejected: a documented human reason is required.',
    'reconciliation-not-disposable': 'Reconciliation exception disposition rejected: only an unresolved exception row in this organization can be dispositioned.',
    'invalid-dispute-transition': 'Dispute update rejected: the deferral cannot move directly to the requested state from its current state.',
    'dispute-outcome-required': 'Dispute resolution rejected: final determination requires the documented outcome — contractor-caused or not-contractor-caused.',
    'deferral-not-found': 'Dispute update rejected: the referenced deferral record was not found.',
    'overlapping-settlement-period': 'Settlement rejected: a statement already exists overlapping that period for the contractor.',
    'invalid-settlement-period': 'Settlement rejected: the period end precedes the period start.',
    'not-reversible': 'Only posted settlements with a ledger entry can be reversed.',
    'not-voidable': 'Only unposted settlements in draft, pending review, or approved status can be voided.',
    'invalid-settlement-input': 'Settlement input rejected: the contractor or contract reference was malformed.',
    'invalid-freight-input': 'Freight input rejected: the contractor or contract reference was malformed.',
    'invalid-correction-input': 'Correction input rejected: the charge event or settlement reference was malformed.',
    'correction-cycle-invalid': 'Correction rejected: the cycle number must be a positive whole number.',
    'reconciliation-not-triagable': 'The reconciliation item is not in a triagable state, or the reference was malformed.',
    'write-off-basis-required': 'Write-off refused: documented basis for the closure decision is required. Nothing was written.',
    'write-off-not-available': 'Write-off refused: the negative-balance obligation is not available for closure — it does not exist here or its origin settlement is no longer posted. Nothing was written.',
    'write-off-cancellation-reason-required': 'Cancellation refused: a documented reason for abandoning the prepared write-off is required. Nothing was written.',
    'write-off-already-closed': 'Write-off refused: this obligation has already been closed by a documented write-off. Closure is terminal and one-shot. Nothing was written.',
    'write-off-nothing-outstanding': 'Write-off refused: no outstanding balance remains on this obligation — recovery has already extinguished it. Nothing was written.',
    'purchase-payment-allocation-conflict': 'Payment allocation rejected: the purchase installment has already been consumed by another allocation — refresh and retry.',
  };
  const settlementTableRows = data.settlements.rows.map((row) => ({
    id: row.id,
    searchText: [row.legal_name, row.period_start, row.period_end, row.status, row.negative_handling, row.synthetic ? 'synthetic' : 'production'].filter(Boolean).join(' '),
    sortValues: [row.legal_name, row.period_start, row.status, Number(row.gross_linehaul_cents), Number(row.accessorial_pass_through_cents), Number(row.contractor_compensation_cents), row.protected_floor_applied ? Number(row.protected_floor_cents) : -1, Number(row.total_deductions_cents), Number(row.net_settlement_cents), row.payment_due_date ?? '', row.negative_handling ?? '', row.journal_entry_id ? 'posted balanced entry' : '', ''],
    cells: [
      row.legal_name, `${row.period_start} – ${row.period_end}`, <span key={row.id}><Pill tone={row.status === 'posted' ? 'green' : row.status === 'approved' ? 'blue' : 'amber'}>{row.status}</Pill>{row.synthetic ? <><br /><Pill tone="amber">synthetic</Pill></> : null}</span>, money(row.gross_linehaul_cents), money(row.accessorial_pass_through_cents), money(row.contractor_compensation_cents), row.protected_floor_applied ? money(row.protected_floor_cents) : 'not applicable', money(row.total_deductions_cents), money(row.net_settlement_cents), row.payment_due_date ?? '—', row.cosmetic_era_election ? `${row.negative_handling} — election pre-dates recovery machinery; not operative` : row.negative_handling ?? '—', row.journal_entry_id ? 'posted balanced entry' : '—',
      <span key={`${row.id}-actions`} className="space-y-2"><a className="block font-semibold text-primary" href={`/settlements/${row.id}`}>View statement</a>
        {row.status === 'draft' && context.permissions.has('settlement.approve') ? <form action={approveSettlementAction} className="flex gap-2"><input type="hidden" name="settlementId" value={row.id} /><select aria-label="Negative settlement handling" className="input-compact" name="negativeHandling"><option value="">negative handling</option><option value="carrier_receivable">carrier receivable</option><option value="deduct_future_settlement">deduct future settlement</option></select><button className="text-primary" type="submit">Approve</button></form> : null}
        {row.status === 'approved' && context.permissions.has('settlement.post') ? <form action={postSettlementAction}><input type="hidden" name="settlementId" value={row.id} /><button className="text-primary" type="submit">Post ledger</button></form> : null}
        {row.status === 'posted' && context.permissions.has('settlement.correct') ? <form action={reverseSettlementAction} className="flex gap-1"><input type="hidden" name="settlementId" value={row.id} /><input aria-label="Reversal reason" className="w-32 input-compact" name="reversalReason" placeholder="reason" required /><ConfirmSubmitButton className="text-primary" confirmLabel="Confirm reversal" message="Reverse this posted settlement? The original ledger history remains immutable and a reversal entry will be posted.">Reverse</ConfirmSubmitButton></form> : null}
        {['draft', 'pending_review', 'approved'].includes(row.status) && context.permissions.has('settlement.correct') ? <form action={voidSettlementAction} className="flex gap-1"><input type="hidden" name="settlementId" value={row.id} /><input aria-label="Void reason" className="w-32 input-compact" name="voidReason" placeholder="reason" required /><ConfirmSubmitButton className="text-primary" confirmLabel="Confirm void" message="Void this pre-posting settlement? Protected-floor recoupments and deferrals it created are cancelled exactly and the period becomes reusable.">Void</ConfirmSubmitButton></form> : null}
      </span>
    ]
  }));
  return <div className="space-y-6">
    <div><Pill tone="red">Real settlement posting disabled</Pill><h1 className="mt-3 text-3xl font-bold">Settlements</h1><a className="mt-2 inline-block text-sm font-semibold text-primary" href="/api/finance/general-ledger.csv">Export synthetic general ledger CSV</a><p className="mt-2 max-w-4xl text-sm text-muted">Synthetic settlement workflow with freight control totals, approved-program compensation, documented deduction bases, separation of duties, exact integer-cent ledger posting, reconciliation records, and 15-day payment deadline tracking.</p>{params.error === 'dispute-transition-outcome-missing' ? <p className="mt-2 rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm text-foreground">{banners['dispute-transition-outcome-missing']}</p> : <RefusalBanner errorKey={params.error} keyedCopy={banners} />}{params.error === 'privileged-step-up-required' || params.error === 'step-up-invalid' ? <StepUpForm actionClass="financial_approval" returnPath="/settlements" /> : null}{params.error === 'enforcement-notice-unavailable' ? <p className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-800">The action was refused by a control, but the detailed refusal notice could not be recorded. Nothing was written.</p> : null}{flashMessage ? <p className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-800">{flashMessage}</p> : null}{data.verified.freight ? <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Synthetic freight transaction recorded for settlement review.</p> : null}{data.verified.draft ? <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Synthetic settlement draft created and reconciled to source freight.</p> : null}{data.verified.approved ? <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Settlement approved.</p> : null}{data.verified.posted ? <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Settlement posted to the balanced synthetic ledger.</p> : null}{data.verified.reversed ? <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Settlement correction reversal posted; original history preserved.</p> : null}{data.verified.correctionApproval ? <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Pass-through correction approval lifecycle event recorded.</p> : null}{data.verified.classificationConfirmation ? <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Legacy classification confirmation lifecycle event recorded.</p> : null}{data.verified.reconciliationException ? <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Reconciliation exception disposition recorded with mandatory human attribution.</p> : null}{data.verified.voided ? <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Settlement voided; ledger history preserved.</p> : null}{data.verified.reconciliationOpen ? <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Open reconciliation item triaged and recorded.</p> : null}{data.verified.writeOff ? <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Negative-balance write-off recorded and posted to the balanced ledger; the obligation is closed and visible to the contractor.</p> : null}{data.verified.writeOffPrepared ? <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Write-off prepared with documented basis; a distinct authorized principal must complete the closure ceremony.</p> : null}{data.verified.writeOffCancelled ? <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Prepared write-off cancelled with documented reason; the balance remains open.</p> : null}{data.verified.disputeTransition ? <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Dispute lifecycle transition is recorded — the freeze or final determination now governs recoupment eligibility for the deferral.</p> : null}</div>

    <div className="grid gap-5 xl:grid-cols-2">
      {context.permissions.has('settlement.import') ? <Card title="Record synthetic freight transaction">
        <form action={createFreightTransactionAction} className="grid gap-3 md:grid-cols-2">
          <Field label="Contractor"><select className={inputClass} name="contractorId" required>{data.contractors.rows.map((row) => <option key={row.id} value={row.id}>{row.legal_name}</option>)}</select></Field>
          <Field label="Contract"><select className={inputClass} name="contractInstanceId" required>{data.contracts.rows.map((row) => <option key={row.id} value={row.id}>{row.legal_name} — {row.label}</option>)}</select></Field>
          <Field label="External record ID"><input className={inputClass} name="externalRecordId" required /></Field>
          <Field label="Freight date"><input className={inputClass} name="freightDate" type="date" required /></Field>
          <Field label="Linehaul cents"><input className={inputClass} name="linehaulCents" inputMode="numeric" required /></Field>
          <Field label="Accessorial cents"><input className={inputClass} name="accessorialCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Loaded miles"><input className={inputClass} name="loadedMiles" inputMode="decimal" /></Field>
          <Field label="Empty miles"><input className={inputClass} name="emptyMiles" inputMode="decimal" /></Field>
          <Field label="Delivery documents submitted"><input className={inputClass} name="deliveryDocumentsSubmittedAt" type="date" /></Field>
          <div className="flex items-end"><button className={buttonClass} type="submit">Record freight</button></div>
        </form>
      </Card> : null}

      {context.permissions.has('settlement.draft') ? <Card title="Create synthetic weekly settlement draft">
        <p className="mb-3 text-xs text-muted">Program compensation, trailer rent, tractor payment, IRP, and ELD are calculated from the exact contract/program configuration. Accessorials pass through at 100%. Other deductions require cent amounts, documented authorization, and explicit chargeback protection classification. The protected 10% floor is machine-enforced; reserves are skipped rather than deferred. Security-escrow deductions are prohibited and no input is accepted.</p>
        <form action={createSettlementDraftAction} className="grid gap-3 md:grid-cols-2">
          <Field label="Contractor"><select className={inputClass} name="contractorId" required>{data.contractors.rows.map((row) => <option key={row.id} value={row.id}>{row.legal_name}</option>)}</select></Field>
          <Field label="Contract"><select className={inputClass} name="contractInstanceId" required>{data.contracts.rows.map((row) => <option key={row.id} value={row.id}>{row.legal_name} — {row.label}</option>)}</select></Field>
          <Field label="Period start"><input className={inputClass} name="periodStart" type="date" required /></Field>
          <Field label="Period end"><input className={inputClass} name="periodEnd" type="date" required /></Field>
          <Field label="Fuel administration cents"><input className={inputClass} name="fuelAdministrationChargeCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Fuel basis"><input className={inputClass} name="fuelAdministrationBasis" placeholder="Required when amount is nonzero" /></Field>
          <Field label="Insurance cents"><input className={inputClass} name="insuranceChargeCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Insurance basis"><input className={inputClass} name="insuranceBasis" placeholder="Required when amount is nonzero" /></Field>
          <Field label="IFTA administration cents"><input className={inputClass} name="iftaAdministrationChargeCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="IFTA administration basis"><input className={inputClass} name="iftaAdministrationBasis" placeholder="Enrollment/version required when nonzero" /></Field>
          <Field label="Supplemental insurance cents"><input className={inputClass} name="supplementalInsuranceChargeCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Supplemental insurance basis"><input className={inputClass} name="supplementalInsuranceBasis" placeholder="Voluntary enrollment required when nonzero" /></Field>
          <Field label="Other authorized deduction cents"><input className={inputClass} name="authorizedDeductionCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Other deduction contractual/legal basis"><input className={inputClass} name="authorizedDeductionBasis" placeholder="Required when other deduction is nonzero" /></Field>
          <Field label="Other deduction protection class"><select className={inputClass} name="authorizedDeductionProtectionClass"><option value="">Select explicit class</option><option value="carrier_controlled_market_driven">Carrier-controlled market-driven</option><option value="independent_lessor_obligation">Independent lessor obligation</option><option value="fraud_or_intentional_damage">Fraud or intentional damage</option><option value="finally_determined_contractor_caused">Finally determined contractor-caused</option><option value="disputed_chargeback">Disputed chargeback - collection frozen</option></select></Field>
          <Field label="Maintenance reserve cents"><input className={inputClass} name="maintenanceReserveContributionCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Maintenance reserve basis"><input className={inputClass} name="maintenanceReserveBasis" placeholder="Required when amount is nonzero" /></Field>
          <Field label="Tire reserve cents"><input className={inputClass} name="tireReserveContributionCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Tire reserve basis"><input className={inputClass} name="tireReserveBasis" placeholder="Required when amount is nonzero" /></Field>
          <Field label="Adjustment credit cents"><input className={inputClass} name="adjustmentCreditCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Adjustment credit basis"><input className={inputClass} name="adjustmentCreditBasis" placeholder="Required when amount is nonzero" /></Field>
          <Field label="Adjustment debit cents"><input className={inputClass} name="adjustmentDebitCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Adjustment debit basis"><input className={inputClass} name="adjustmentDebitBasis" placeholder="Required when amount is nonzero" /></Field>
          <Field label="Adjustment debit protection class"><select className={inputClass} name="adjustmentDebitProtectionClass"><option value="">Select explicit class</option><option value="carrier_controlled_market_driven">Carrier-controlled market-driven</option><option value="independent_lessor_obligation">Independent lessor obligation</option><option value="fraud_or_intentional_damage">Fraud or intentional damage</option><option value="finally_determined_contractor_caused">Finally determined contractor-caused</option><option value="disputed_chargeback">Disputed chargeback - collection frozen</option></select></Field>
          <label className="flex items-center gap-2 text-sm"><input name="finalSettlement" type="checkbox" /> Final termination settlement</label>
          <div className="flex items-end"><button className={buttonClass} type="submit">Create draft</button></div>
        </form>
      </Card> : null}
    </div>

    <Card title="Negative-balance recovery posture" subtitle="Open obligations recovering through the settlement sweep, with the documented write-off closure pathway for chains that cannot terminate through earnings">
      <p className="mb-3 text-xs text-muted">Outstanding balances derive from the posted financial record — original obligation minus recovery applied on posted settlements minus documented write-offs. Write-off is the terminal closure pathway: full-outstanding, one-shot, documented-basis, and a genuine two-key lifecycle — one principal prepares, a distinct principal completes through fresh multifactor verification. Closure posts a balanced write-off journal and is visible to the contractor — never silent and never partial.</p>
      <div className="min-w-0 overflow-x-auto" tabIndex={0} role="region" aria-label="Negative-balance recovery posture">
        <table className="min-w-full text-sm">
          <thead><tr className="text-left text-xs text-muted">
            <th className="py-1 pr-4">Contractor</th><th className="py-1 pr-4">Species</th><th className="py-1 pr-4">Origin period end</th><th className="py-1 pr-4">Original</th><th className="py-1 pr-4">Outstanding</th><th className="py-1 pr-4">Chain state</th><th className="py-1 pr-4">Closure</th>
          </tr></thead>
          <tbody>
            {data.negativeBalances.rows.map((row) => {
              const outstanding = Number(row.outstanding_cents);
              const completedWriteOff = row.write_off_status === 'completed';
              const preparedWriteOff = row.write_off_status === 'prepared';
              const chainState = completedWriteOff ? 'closed — documented write-off' : row.origin_status !== 'posted' ? 'cancelled — origin settlement reversed' : preparedWriteOff ? 'closure prepared — awaiting distinct-principal completion' : outstanding <= 0 ? 'closed — fully recovered' : 'open — recovering through sweep';
              return <tr key={row.id} className="border-t border-border align-top">
                <td className="py-2 pr-4">{row.legal_name}</td>
                <td className="py-2 pr-4">{row.negative_handling === 'deduct_future_settlement' ? 'deduct future settlement' : 'carrier receivable'}</td>
                <td className="py-2 pr-4">{row.origin_period_end}</td>
                <td className="py-2 pr-4">{money(row.original_amount_cents)}</td>
                <td className="py-2 pr-4">{money(outstanding)}</td>
                <td className="py-2 pr-4"><Pill tone={completedWriteOff ? 'blue' : outstanding <= 0 && !preparedWriteOff ? 'green' : 'amber'}>{chainState}</Pill>{row.write_off_basis ? <p className="mt-1 max-w-xs text-xs text-muted">Write-off basis: {row.write_off_basis}</p> : null}</td>
                <td className="py-2 pr-4">
                  {!completedWriteOff && !preparedWriteOff && outstanding > 0 && context.permissions.has('settlement.correct') ? <form action={prepareNegativeBalanceWriteOffAction} className="flex max-w-xs gap-1">
                    <input type="hidden" name="negativeBalanceId" value={row.id} />
                    <input aria-label="Write-off documented basis" className="w-48 input-compact" name="writeOffBasis" placeholder="documented closure basis" required />
                    <ConfirmSubmitButton className="text-primary" confirmLabel="Confirm preparation" message="Prepare a full write-off of this outstanding negative-balance obligation? A distinct authorized principal must then complete the closure ceremony with fresh multifactor verification.">Prepare write-off</ConfirmSubmitButton>
                  </form> : null}
                  {preparedWriteOff && context.permissions.has('settlement.correct') ? <span className="flex max-w-xs flex-col gap-1">
                    <form action={completeNegativeBalanceWriteOffAction}>
                      <input type="hidden" name="writeOffId" value={row.write_off_id} />
                      <ConfirmSubmitButton className="text-primary" confirmLabel="Confirm completion" message="Complete this write-off closure? This posts a balanced write-off journal, closes the chain permanently, and is visible to the contractor. Fresh multifactor verification is required, and the completing principal must differ from the preparer.">Complete write-off</ConfirmSubmitButton>
                    </form>
                    <form action={cancelNegativeBalanceWriteOffAction} className="flex gap-1">
                      <input type="hidden" name="writeOffId" value={row.write_off_id} />
                      <input aria-label="Cancellation reason" className="w-36 input-compact" name="cancellationReason" placeholder="documented reason" required />
                      <ConfirmSubmitButton className="text-primary" confirmLabel="Confirm cancellation" message="Cancel this prepared write-off? The balance remains open and a fresh documented lifecycle may be prepared later.">Cancel</ConfirmSubmitButton>
                    </form>
                  </span> : null}
                </td>
              </tr>;
            })}
            {data.negativeBalances.rows.length === 0 ? <tr><td className="py-3 text-sm text-muted" colSpan={7}>No negative-balance obligations exist in this organization.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </Card>

    <Card title="Protected-floor deferral dispute posture" subtitle="Open deferrals recovering through the weekly sweep. A documented contractor dispute freezes recoupment exactly; final determination either restores eligibility (contractor-caused) or cancels the remaining balance permanently (not-contractor-caused — never recouped).">
      <p className="mb-3 text-xs text-muted">Recoupment eligibility derives from the dispute state at posting time — a freeze recorded before the sweep halts collection for that week and every week until determination. The transition lifecycle is enforced at the database plane: disputes must be frozen before they can be finally determined, a freeze never carries an outcome, and a final determination always carries exactly one.</p>
      <div className="min-w-0 overflow-x-auto" tabIndex={0} role="region" aria-label="Protected-floor deferral dispute posture">
        <table className="min-w-full text-sm">
          <thead><tr className="text-left text-xs text-muted">
            <th className="py-1 pr-4">Contractor</th><th className="py-1 pr-4">Source</th><th className="py-1 pr-4">Original</th><th className="py-1 pr-4">Outstanding</th><th className="py-1 pr-4">Dispute state</th><th className="py-1 pr-4">Dispute ceremony</th>
          </tr></thead>
          <tbody>
            {data.openDeferrals.rows.map((row) => {
              const frozen = row.derived_dispute_status === 'disputed_frozen';
              const determined = row.derived_dispute_status === 'finally_determined';
              return <tr key={row.id} className="border-t border-border align-top">
                <td className="py-2 pr-4">{row.legal_name}</td>
                <td className="py-2 pr-4">{row.source_line_type}<br /><span className="max-w-xs block text-xs text-muted">{row.description}</span></td>
                <td className="py-2 pr-4">{money(row.original_deferral_cents)}</td>
                <td className="py-2 pr-4">{money(row.amount_outstanding_cents)}</td>
                <td className="py-2 pr-4"><Pill tone={determined ? 'blue' : frozen ? 'amber' : 'green'}>{determined ? 'finally determined' : frozen ? 'disputed — collection frozen' : 'not disputed — recouping'}</Pill></td>
                <td className="py-2 pr-4">
                  {!frozen && !determined && context.permissions.has('settlement.correct') ? <form action={transitionFloorDeferralDisputeAction} className="flex max-w-xs gap-1">
                    <input type="hidden" name="deferralId" value={row.id} />
                    <input type="hidden" name="disputeStatus" value="disputed_frozen" />
                    <input aria-label="Dispute reason" className="w-48 input-compact" name="disputeReason" placeholder="documented dispute basis" required />
                    <ConfirmSubmitButton className="text-primary" confirmLabel="Confirm freeze" message="Freeze recoupment of this deferral? Collection halts exactly from this point until final determination — the contractor's documented dispute is preserved in the immutable event record.">Freeze</ConfirmSubmitButton>
                  </form> : null}
                  {frozen && context.permissions.has('settlement.correct') ? <form action={transitionFloorDeferralDisputeAction} className="flex max-w-xs flex-wrap gap-1">
                    <input type="hidden" name="deferralId" value={row.id} />
                    <input type="hidden" name="disputeStatus" value="finally_determined" />
                    <select aria-label="Determination outcome" className="input-compact" name="disputeOutcome" required>
                      <option value="">outcome</option>
                      <option value="contractor_caused">contractor-caused</option>
                      <option value="not_contractor_caused">not-contractor-caused</option>
                    </select>
                    <input aria-label="Determination reason" className="w-40 input-compact" name="disputeReason" placeholder="documented determination basis" required />
                    <ConfirmSubmitButton className="text-primary" confirmLabel="Confirm determination" message="Finally determine this dispute? Contractor-caused restores recoupment eligibility; not-contractor-caused cancels the remaining balance permanently — it is never recouped. This determination is terminal.">Determine</ConfirmSubmitButton>
                  </form> : null}
                </td>
              </tr>;
            })}
            {data.openDeferrals.rows.length === 0 ? <tr><td className="py-3 text-sm text-muted" colSpan={6}>No open protected-floor deferrals exist in this organization.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </Card>

    <Card title="Settlement statements" subtitle="Search, filter, sort, paginate, tune columns and preserve row-level lifecycle actions"><InteractiveTable tableKey="settlement-statements" caption="Settlement statements" headers={['Contractor', 'Period', 'Status', 'Linehaul', 'Accessorial', 'Compensation', 'Protected floor', 'Deductions', 'Net', 'Payment due', 'Negative handling', 'Journal', 'Actions']} rows={settlementTableRows} totalCount={data.settlementsTotalCount} emptyMessage="No settlement records match the current view" /></Card>

    {(context.permissions.has('financial.approval.prepare') || context.permissions.has('financial.approval.review') || context.permissions.has('financial.approval.approve')) ? <div className="grid gap-5 xl:grid-cols-2">
      <Card title="Pass-through correction approvals" subtitle="Prepared, reviewed, and approved events must be recorded by distinct management actors before a zero-recognition pass-through charge can be reopened. The approval is bound to the exact charge, cycle, settlement line, and machine-verified reconciliation evidence.">
        <DataTable headers={['Contractor','Charge/cycle','Classification','Stage','Approval action']} rows={data.correctionCandidates.rows.length ? data.correctionCandidates.rows.map((row) => [
          row.legal_name,
          `${row.invoice_number}; cycle ${row.cycle_number}; line ${money(row.amount_cents)}`,
          `${row.revenue_classification}; ${row.classification_provenance}`,
          row.approval_stage ?? 'not prepared',
          row.approval_stage === 'approved' ? <span key={`${row.charge_event_id}-${row.cycle_number}`} className="text-xs text-emerald-800">approved artifact ready for reversal</span> : <form key={`${row.charge_event_id}-${row.cycle_number}`} action={advancePassThroughCorrectionApprovalAction} className="grid min-w-64 gap-1 text-xs">
            <input type="hidden" name="chargeEventId" value={row.charge_event_id} />
            <input type="hidden" name="cycleNumber" value={row.cycle_number} />
            <input type="hidden" name="settlementStatementId" value={row.settlement_statement_id} />
            <input type="hidden" name="correctionApprovalRequestKey" value={randomUUID()} />
            <select aria-label="Correction event type" className="input-compact" name="correctionEventType" defaultValue={row.approval_stage === 'reviewed' ? 'approved' : row.approval_stage ? 'reviewed' : 'prepared'}>{['prepared','reviewed','approved'].map((value) => <option key={value}>{value}</option>)}</select>
            <input aria-label="Correction decision reason" className="input-compact" name="correctionDecisionReason" placeholder="required for review/approval" />
            <button className="rounded bg-slate-800 px-2 py-1 text-white" type="submit">Record correction approval</button>
          </form>
        ]) : [['No pending pass-through correction candidates','insufficient data','—','—','—']]} totalCount={data.correctionCandidatesTotalCount} />
      </Card>
      <Card title="Legacy classification confirmations" subtitle="Inferred legacy pass-through rows cannot support correction artifacts until management records the full financial approval lifecycle. Approval writes the machine-bound classification confirmation artifact.">
        <DataTable headers={['Contractor','Charge','Classification/status','Stage','Approval action']} rows={data.classificationCandidates.rows.length ? data.classificationCandidates.rows.map((row) => [
          row.legal_name,
          row.invoice_number,
          `${row.revenue_classification}; ${row.status}`,
          row.approval_stage ?? 'not prepared',
          <form key={row.charge_event_id} action={advanceAncillaryClassificationConfirmationAction} className="grid min-w-64 gap-1 text-xs">
            <input type="hidden" name="chargeEventId" value={row.charge_event_id} />
            <input type="hidden" name="correctionApprovalRequestKey" value={randomUUID()} />
            <select aria-label="Classification confirmation event type" className="input-compact" name="correctionEventType" defaultValue={row.approval_stage === 'reviewed' ? 'approved' : row.approval_stage ? 'reviewed' : 'prepared'}>{['prepared','reviewed','approved'].map((value) => <option key={value}>{value}</option>)}</select>
            <input aria-label="Classification decision reason" className="input-compact" name="correctionDecisionReason" placeholder="required for review/approval" />
            <button className="rounded bg-slate-800 px-2 py-1 text-white" type="submit">Record classification approval</button>
          </form>
        ]) : [['No inferred legacy pass-through rows awaiting confirmation','insufficient data','—','—','—']]} totalCount={data.classificationCandidatesTotalCount} />
      </Card>
    </div> : null}

    <div className="grid gap-5 xl:grid-cols-2">
      <Card title="Freight source transactions"><DataTable headers={['Contractor', 'Record', 'Date', 'Linehaul', 'Accessorial', 'Loaded/empty miles', 'Status']} rows={data.freight.rows.length ? data.freight.rows.map((row) => [row.legal_name, row.external_record_id, row.freight_date, money(row.linehaul_cents), money(row.accessorial_cents), `${row.loaded_miles ?? '—'} / ${row.empty_miles ?? '—'}`, row.status]) : [['—', 'No freight transactions yet', '—', '—', '—', '—', '—']]} totalCount={data.freightTotalCount} /></Card>
      <Card title="Reconciliation control totals" subtitle="Open or exception rows hard-block linked settlement approval. Approved exceptions are the controlled human disposition lane and require a mandatory attributed reason."><DataTable headers={['Type', 'Settlement', 'Period', 'Source', 'Ledger/statement', 'Variance', 'Status', 'Disposition']} rows={data.reconciliations.rows.length ? data.reconciliations.rows.map((row) => [
        row.reconciliation_type,
        row.settlement_statement_id ? <a key={`${row.id}-settlement`} className="font-semibold text-primary" href={`/settlements/${row.settlement_statement_id}`}>linked settlement</a> : 'organization/period',
        `${row.period_start} – ${row.period_end}`,
        money(row.source_control_total_cents),
        money(row.ledger_control_total_cents),
        money(row.variance_cents),
        row.status,
        row.status === 'exception' && context.permissions.has('settlement.approve') ? <form key={row.id} action={approveReconciliationExceptionAction} className="grid min-w-64 gap-1 text-xs">
          <input type="hidden" name="reconciliationId" value={row.id} />
          <input aria-label="Approved exception reason" className="input-compact" name="dispositionReason" placeholder="required human disposition reason" required />
          <button className="rounded bg-slate-800 px-2 py-1 text-white" type="submit">Approve exception</button>
        </form> : row.status === 'approved_exception' ? <span key={`${row.id}-disposition`} className="text-xs text-emerald-800">approved exception: {row.approved_exception_reason}<br />{row.approved_exception_at ?? 'timestamp recorded'}</span> : row.status === 'open' && context.permissions.has('settlement.approve') ? <form key={`${row.id}-triage`} action={triageReconciliationOpenAction} className="text-xs">
          <input type="hidden" name="reconciliationId" value={row.id} />
          <button className="rounded border border-amber-700 px-2 py-1 text-amber-800" type="submit">Triage to exception</button>
        </form> : '—'
      ]) : [['—', '—', 'No reconciliation records yet', '—', '—', '—', '—', '—']]} totalCount={data.reconciliationsTotalCount} /></Card>
    </div>

    <Card title="Recent statement lines and deduction basis"><DataTable headers={['Type', 'Waterfall tier', 'Description', 'Amount', 'Documented basis/lineage']} rows={data.lines.rows.length ? data.lines.rows.map((row, index) => [row.line_type, row.waterfall_tier ?? '—', row.description, money(row.amount_cents), row.contractual_basis ?? '—']) : [['—', '—', 'No statement lines yet', '—', '—']]} totalCount={data.linesTotalCount} /></Card>
  </div>;
}
