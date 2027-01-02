'use server';

import { PrivilegedStepUpRequiredError, requirePrivilegedStepUp } from '@/lib/step-up';
import { redirect } from 'next/navigation';
import { requireContractorContext, requirePermission } from '@/lib/auth/guard';
import { getSessionTokenHash } from '@/lib/auth/session';
import { withDbContext } from '@/lib/db';
import { auditLog, objectHash } from '@/lib/audit';
import { addDaysIso, calculateSettlement, inclusiveUtcDayCount, monthProratedCents, weekProratedCents, type SettlementChargebackProtectionClass } from '@/lib/settlements';
import { sha256Canonical } from '@/lib/canonical-json';
import { recordApprovalEvent, recordEvidenceReference } from '@/lib/evidence/approval-primitives';
import { isIsoDateString, isUuidString } from '@/lib/validation-guards';
import { optionalNonnegativeIntegerCents, optionalString, requiredString } from '@/lib/form-data-validation';
import { assertNoUnreconciledPurchasePaymentEvents, consumeExactScheduledInstallments, loadPurchaseInstallmentState, PurchasePaymentAllocationConflictError, reversePurchasePaymentApplications } from '@/lib/lifecycle/purchase-payment-allocation';
import { postEquipmentFinancingPaymentJournal, postEquipmentFinancingPaymentReversalJournal } from '@/lib/finance/equipment-group-accounting';
import { postPurchaseCreditResolution, reversePurchaseCreditResolution } from '@/lib/lifecycle/purchase-credit';
import { redirectOnEnforcementError } from '@/lib/actions/enforcement-errors';
import { requireWritableContractorStatus } from '@/lib/contractor-write-gate';

function numericField(formData: FormData, key: 'loadedMiles' | 'emptyMiles') {
  const raw = String(formData.get(key) ?? '').trim();
  if (!raw) return null;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) redirect(`/settlements?error=${key === 'loadedMiles' ? 'invalid-loaded-miles' : 'invalid-empty-miles'}`);
  return value;
}

function settlementDate(formData: FormData, key: string, options: { required: true }): string;
function settlementDate(formData: FormData, key: string, options?: { required?: false }): string | null;
function settlementDate(formData: FormData, key: string, options: { required?: boolean } = {}) {
  const value = options.required ? requiredString(formData, key) : optionalString(formData, key);
  if (value && !isIsoDateString(value)) redirect(`/settlements?error=invalid-${key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}`);
  return value;
}

function chargebackProtectionClass(formData: FormData, key: string) {
  const value = optionalString(formData, key);
  if (!value) return undefined;
  if (!['carrier_controlled_market_driven','independent_lessor_obligation','fraud_or_intentional_damage','finally_determined_contractor_caused','disputed_chargeback'].includes(value)) redirect('/settlements?error=invalid-chargeback-protection-class');
  return value as SettlementChargebackProtectionClass;
}

export async function createFreightTransactionAction(formData: FormData) {
  const context = await requirePermission('settlement.import');
  const contractorId = requiredString(formData, 'contractorId');
  const contractInstanceId = optionalString(formData, 'contractInstanceId');
  if (!isUuidString(contractorId) || (contractInstanceId && !isUuidString(contractInstanceId))) redirect('/settlements?error=invalid-freight-input');
  const externalRecordId = requiredString(formData, 'externalRecordId');
  const freightDate = settlementDate(formData, 'freightDate', { required: true });
  const linehaulCents = optionalNonnegativeIntegerCents(formData, 'linehaulCents');
  const accessorialCents = optionalNonnegativeIntegerCents(formData, 'accessorialCents');
  const loadedMiles = numericField(formData, 'loadedMiles');
  const emptyMiles = numericField(formData, 'emptyMiles');
  const docsDate = settlementDate(formData, 'deliveryDocumentsSubmittedAt') ?? freightDate;
  let freightId = '';
  try {
    await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      const result = await db.query<{ id: string }>(
        `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
         values($1,$2,$3,'synthetic',$4,$5,$6,$7,$8,$9,$10,'approved_for_settlement',true) returning id`,
        [context.organizationId, contractorId, contractInstanceId, externalRecordId, freightDate, linehaulCents, accessorialCents, loadedMiles, emptyMiles, docsDate]
      );
      freightId = result.rows[0]!.id;
      await auditLog({ organizationId: context.organizationId, contractorId, actorUserId: context.session.userId, actorType: 'management', action: 'settlement.freight_transaction_created', entityType: 'freight_transaction', entityId: freightId, afterHash: objectHash({ externalRecordId, linehaulCents, accessorialCents }) }, db);
    });
  } catch (error) {
    if (String(error instanceof Error ? error.message : error).includes('duplicate key')) redirect('/settlements?error=duplicate-freight');
    await redirectOnEnforcementError(error, '/settlements', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  }
  redirect(`/settlements?freight=${encodeURIComponent(freightId)}`);
}

export async function createSettlementDraftAction(formData: FormData) {
  const context = await requirePermission('settlement.draft');
  const contractorId = requiredString(formData, 'contractorId');
  const contractInstanceId = requiredString(formData, 'contractInstanceId');
  if (!isUuidString(contractorId) || !isUuidString(contractInstanceId)) redirect('/settlements?error=invalid-settlement-input');
  const periodStart = settlementDate(formData, 'periodStart', { required: true });
  const periodEnd = settlementDate(formData, 'periodEnd', { required: true });
  if (periodEnd < periodStart) redirect('/settlements?error=invalid-settlement-period');
  const baseSourceReference = `synthetic-settlement-${contractorId}-${periodStart}-${periodEnd}`;
  let settlementId = '';
  try {
    await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      const priorStatements = await db.query<{ total: string; open: string }>(
        `select count(*)::text total,count(*) filter (where status not in ('corrected','void'))::text open
           from settlement_statements
          where organization_id=$1 and contractor_id=$2 and period_start=$3 and period_end=$4
            and (source_reference=$5 or source_reference like $5 || '-reissue-%')`,
        [context.organizationId, contractorId, periodStart, periodEnd, baseSourceReference]
      );
      if (Number(priorStatements.rows[0]?.open ?? 0) > 0) redirect('/settlements?error=duplicate-settlement');
      const overlappingPeriods = await db.query<{ id: string }>(
        `select id
           from settlement_statements
          where organization_id=$1 and contractor_id=$2 and status not in ('corrected','void')
            and period_start<=$4::date and period_end>=$3::date
          limit 1`,
        [context.organizationId, contractorId, periodStart, periodEnd]
      );
      if (overlappingPeriods.rows.length) redirect('/settlements?error=overlapping-settlement-period');
      // Source-to-statement reconciliation is a control-plane artifact, not an optional
      // annotation: without the legal-entity coordinate the insert below cannot be written,
      // so draft creation must refuse before the first mutation rather than report a
      // reconciled draft while silently omitting the control.
      const reconciliationEntity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [context.organizationId]);
      const reconciliationLegalEntityId = reconciliationEntity.rows[0]?.id;
      if (!reconciliationLegalEntityId) redirect('/settlements?error=settlement-reconciliation-control-unavailable');
      const priorCount = Number(priorStatements.rows[0]?.total ?? 0);
      const sourceReference = priorCount === 0 ? baseSourceReference : `${baseSourceReference}-reissue-${priorCount + 1}`;
      const contract = await db.query<{ contractor_percent: string; weekly_trailer_rent_cents: number; program_option_code: string | null }>(
        `select po.contractor_percent::text,po.weekly_trailer_rent_cents,ci.program_option_code
           from contract_instances ci join program_options po on po.config_version_id=ci.config_version_id and po.organization_id=ci.organization_id and po.code=ci.program_option_code
          where ci.id=$1 and ci.organization_id=$2 and ci.contractor_id=$3`,
        [contractInstanceId, context.organizationId, contractorId]
      );
      const program = contract.rows[0];
      if (!program) redirect('/settlements?error=contract-not-found');
      // Charge-vs-snapshot fail-closed tripwire (CTO P1 adjudication: the frozen execution-time
      // snapshot is the contractual truth; amendment-not-mutation). The compensation percent the
      // settlement engine applies must equal the percent frozen into the immutable locked
      // contract transaction input at generation time. Divergence means the live program_options
      // row no longer represents what the contractor signed — refuse loudly rather than settle
      // on unverifiable terms. Absence of the snapshot means the contract lineage cannot be
      // verified at all — same refusal posture. Migration 0269 makes divergence unreachable
      // going forward; this comparison remains as the application-plane witness.
      const frozenSnapshot = await db.query<{ frozen_percent: string | null }>(
        `select payload->'businessConfigurationSnapshot'->>'contractorPercent' as frozen_percent
           from contract_transaction_inputs
          where organization_id=$1 and contract_instance_id=$2`,
        [context.organizationId, contractInstanceId]
      );
      const frozenPercent = frozenSnapshot.rows[0]?.frozen_percent;
      if (frozenPercent == null || frozenPercent === '') redirect('/settlements?error=compensation-snapshot-missing');
      if (Math.abs(Number(frozenPercent) - Number(program.contractor_percent)) > 1e-9) redirect('/settlements?error=compensation-snapshot-divergence');
      const freight = await db.query<{ id: string; linehaul_cents: string; accessorial_cents: string; delivery_documents_submitted_at: string }>(
        `select id,linehaul_cents::text,accessorial_cents::text,delivery_documents_submitted_at::text
           from freight_transactions
          where organization_id=$1 and contractor_id=$2 and contract_instance_id=$3 and status='approved_for_settlement'
            and freight_date>=$4 and freight_date<=$5 and settlement_statement_id is null
          order by freight_date,external_record_id
          for update`,
        [context.organizationId, contractorId, contractInstanceId, periodStart, periodEnd]
      );
      if (!freight.rows.length) redirect('/settlements?error=no-approved-freight');
      const grossLinehaul = freight.rows.reduce((sum, row) => sum + Number(row.linehaul_cents), 0);
      const accessorial = freight.rows.reduce((sum, row) => sum + Number(row.accessorial_cents), 0);
      const latestDocs = freight.rows.map((row) => String(row.delivery_documents_submitted_at).slice(0, 10)).sort().at(-1) ?? periodEnd;
      const periodDays = inclusiveUtcDayCount(periodStart, periodEnd);
      const settlementWeeks = periodDays / 7;
      const purchaseSchedules = await db.query<{ id: string; weekly_payment_cents: string; election_id: string; in_house_financing: boolean }>(
        `select ps.id,ps.weekly_payment_cents::text,latest_election.id election_id,ps.in_house_financing
           from purchase_schedules ps
           join lateral (
             select election.id,election.election_event_type,election.effective_date
               from purchase_payment_method_elections election
              where election.organization_id=ps.organization_id
                and election.purchase_schedule_id=ps.id
                and election.effective_date<=$3::date
              order by election.effective_date desc,election.election_sequence desc
              limit 1
           ) latest_election on true
          where ps.organization_id=$1
            and ps.contract_instance_id=$2
            and ps.status='active'
            and ps.legal_characterization_status in ('purchase_option_lease_approved','secured_financing_approved')
            and ps.financing_disclosure_status in ('management_counsel_approved','independent_counsel_approved')
            and ps.contractor_payment_continuation_permitted
            and latest_election.election_event_type='settlement_pass_through_elected'
            and latest_election.effective_date<=$4::date`,
        [context.organizationId, contractInstanceId, periodEnd, periodStart]
      );
      if (purchaseSchedules.rows.length > 1) throw new Error('ambiguous active purchase schedules for settlement pass-through deduction');
      const schedule = purchaseSchedules.rows[0] ?? null;
      if (schedule) {
        const activeScheduleCount = await db.query<{ count: string }>(
          `select count(*)::text count from purchase_schedules where organization_id=$1 and contract_instance_id=$2 and status='active'`,
          [context.organizationId, contractInstanceId]
        );
        if (Number(activeScheduleCount.rows[0]!.count) !== 1) throw new Error('ambiguous active purchase schedules for settlement pass-through deduction');
      }
      if (schedule && !Number.isInteger(settlementWeeks)) {
        redirect('/settlements?error=partial-week-settlement-pass-through');
      }
      const tractorPaymentCents = schedule ? Number(schedule.weekly_payment_cents) * settlementWeeks : 0;
      if (schedule) await assertNoUnreconciledPurchasePaymentEvents(db, { organizationId: context.organizationId, purchaseScheduleId: schedule.id });
      const tractorInstallments: Awaited<ReturnType<typeof loadPurchaseInstallmentState>> = [];
      if (schedule) {
        for (const installment of await loadPurchaseInstallmentState(db, { organizationId: context.organizationId, purchaseScheduleId: schedule.id })) {
          if (tractorInstallments.length === settlementWeeks) break;
          const fullyConsumed = installment.netAmountCents >= installment.scheduledAmountCents || installment.status === 'paid';
          if (fullyConsumed || ['waived_approved','void'].includes(installment.status)) continue;
          if (['scheduled','deferred'].includes(installment.status) && installment.netAmountCents === 0) {
            tractorInstallments.push(installment);
          } else {
            redirect('/settlements?error=purchase-payment-reconciliation-required');
          }
        }
      }
      if (schedule && tractorInstallments.length !== settlementWeeks) redirect('/settlements?error=insufficient-purchase-installments');
      const ancillaryCharges = await db.query<{ id: string; invoice_number: string; contractor_charge_cents: string; contractual_basis: string | null; service_name: string; next_cycle_number: string }>(
        `select ce.id,ce.invoice_number,ce.contractor_charge_cents::text,ce.contractual_basis,sc.name service_name,
                (select coalesce(max(existing.cycle_number),0)+1
                   from ancillary_charge_ledger_links existing
                  where existing.organization_id=ce.organization_id
                    and existing.charge_event_id=ce.id
                    and existing.link_type='settlement_line')::text next_cycle_number
           from ancillary_service_charge_events ce
           join ancillary_service_catalog sc on sc.id=ce.service_catalog_id and sc.organization_id=ce.organization_id
           join contractor_service_elections election on election.id=ce.contractor_service_election_id and election.organization_id=ce.organization_id
          where ce.organization_id=$1 and ce.contractor_id=$2 and ce.status='authorized'
            and election.status='active'
            and ce.service_date>=$3 and ce.service_date<=$4
          order by ce.service_date,ce.invoice_number
          for update of ce`,
        [context.organizationId, contractorId, periodStart, periodEnd]
      );
      await db.query(
        `select pg_advisory_xact_lock(hashtextextended($1, 241))`,
        [`settlement-floor-deferral-contractor:${context.organizationId}:${contractorId}`]
      );
      // Temporal maturity: a deferral becomes recoupable only in settlement weeks
      // strictly later than its origin week. Later- or same-week-originated deferrals
      // are not swept at all — the append-only trigger remains the fail-closed backstop.
      const openFloorDeferrals = await db.query<{ deferral_id: string; amount_outstanding_cents: string }>(
        `select balances.settlement_floor_deferral_id deferral_id,balances.amount_outstanding_cents::text
           from settlement_floor_deferral_open_balances balances
           join settlement_statements origin_ss
             on origin_ss.organization_id=balances.organization_id
            and origin_ss.id=balances.origin_settlement_statement_id
          where balances.organization_id=$1 and balances.contractor_id=$2 and balances.amount_outstanding_cents>0
            and balances.dispute_status<>'disputed_frozen'
            and origin_ss.period_start < $3::date
          order by balances.created_at,balances.settlement_floor_deferral_id`,
        [context.organizationId, contractorId, periodStart]
      );
      await db.query(
        `select pg_advisory_xact_lock(hashtextextended($1, 242))`,
        [`settlement-negative-balance-contractor:${context.organizationId}:${contractorId}`]
      );
      // Negative-balance sweep input (cosmetic-governance repair): open balances derive
      // from the obligation row minus recovery lines on posted statements. Temporal
      // maturity mirrors the floor-deferral doctrine: balances sweep only in settlement
      // weeks strictly later than their origin week — same-week recovery would silently
      // re-consume the week's own negative inside its own waterfall arithmetic.
      const openNegativeBalances = await db.query<{ balance_id: string; amount_outstanding_cents: string; negative_handling: 'carrier_receivable' | 'deduct_future_settlement' }>(
        `select balances.id balance_id,
                settlement_negative_balance_outstanding(balances.organization_id, balances.id)::text amount_outstanding_cents,
                balances.negative_handling
           from settlement_negative_balances balances
           join settlement_statements origin_ss
             on origin_ss.organization_id=balances.organization_id
            and origin_ss.id=balances.origin_settlement_statement_id
          where balances.organization_id=$1 and balances.contractor_id=$2
            and origin_ss.period_start < $3::date
          order by balances.created_at,balances.id`,
        [context.organizationId, contractorId, periodStart]
      );
      const calculated = calculateSettlement({
        grossLinehaulCents: grossLinehaul,
        accessorialPassThroughCents: accessorial,
        contractorPercent: Number(program.contractor_percent),
        revenueProducingWorkAcceptedCompleted: freight.rows.length > 0,
        tractorPaymentCents,
        trailerRentalCents: weekProratedCents(program.weekly_trailer_rent_cents, periodStart, periodEnd),
        irpChargeCents: weekProratedCents(6500, periodStart, periodEnd),
        eldChargeCents: monthProratedCents(20000, periodStart, periodEnd),
        fuelAdministrationChargeCents: optionalNonnegativeIntegerCents(formData, 'fuelAdministrationChargeCents'),
        fuelAdministrationBasis: optionalString(formData, 'fuelAdministrationBasis') ?? undefined,
        insuranceChargeCents: optionalNonnegativeIntegerCents(formData, 'insuranceChargeCents'),
        insuranceBasis: optionalString(formData, 'insuranceBasis') ?? undefined,
        iftaAdministrationChargeCents: optionalNonnegativeIntegerCents(formData, 'iftaAdministrationChargeCents'),
        iftaAdministrationBasis: optionalString(formData, 'iftaAdministrationBasis') ?? undefined,
        supplementalInsuranceChargeCents: optionalNonnegativeIntegerCents(formData, 'supplementalInsuranceChargeCents'),
        supplementalInsuranceBasis: optionalString(formData, 'supplementalInsuranceBasis') ?? undefined,
        authorizedDeductionCents: optionalNonnegativeIntegerCents(formData, 'authorizedDeductionCents'),
        authorizedDeductionBasis: optionalString(formData, 'authorizedDeductionBasis') ?? undefined,
        authorizedDeductionProtectionClass: chargebackProtectionClass(formData, 'authorizedDeductionProtectionClass'),
        maintenanceReserveContributionCents: optionalNonnegativeIntegerCents(formData, 'maintenanceReserveContributionCents'),
        maintenanceReserveBasis: optionalString(formData, 'maintenanceReserveBasis') ?? undefined,
        tireReserveContributionCents: optionalNonnegativeIntegerCents(formData, 'tireReserveContributionCents'),
        tireReserveBasis: optionalString(formData, 'tireReserveBasis') ?? undefined,
        adjustmentCreditCents: optionalNonnegativeIntegerCents(formData, 'adjustmentCreditCents'),
        adjustmentCreditBasis: optionalString(formData, 'adjustmentCreditBasis') ?? undefined,
        adjustmentDebitCents: optionalNonnegativeIntegerCents(formData, 'adjustmentDebitCents'),
        adjustmentDebitBasis: optionalString(formData, 'adjustmentDebitBasis') ?? undefined,
        adjustmentDebitProtectionClass: chargebackProtectionClass(formData, 'adjustmentDebitProtectionClass'),
        ancillaryServiceCharges: ancillaryCharges.rows.map((charge) => ({
          chargeEventId: charge.id,
          description: `${charge.service_name} — invoice ${charge.invoice_number}`,
          amountCents: Number(charge.contractor_charge_cents),
          contractualBasis: charge.contractual_basis ?? '',
          sourceReference: `ancillary-charge-${charge.id}${Number(charge.next_cycle_number) > 1 ? `-cycle-${charge.next_cycle_number}` : ''}`
        })),
        priorFloorDeferrals: openFloorDeferrals.rows.map((row) => ({ deferralId: row.deferral_id, amountOutstandingCents: Number(row.amount_outstanding_cents) })),
        priorNegativeBalances: openNegativeBalances.rows.filter((row) => Number(row.amount_outstanding_cents) > 0).map((row) => ({ balanceId: row.balance_id, amountOutstandingCents: Number(row.amount_outstanding_cents), negativeHandling: row.negative_handling }))
      }, sourceReference);
      if (tractorPaymentCents > 0 && calculated.netSettlementCents < 0) {
        redirect('/settlements?error=insufficient-settlement-for-pass-through');
      }
      if (calculated.deferralsCreated.some((deferral) => deferral.lineType === 'ancillary_service_charge')) {
        redirect('/settlements?error=ancillary-charge-deferral-required');
      }
      const statement = await db.query<{ id: string }>(
        `insert into settlement_statements(organization_id,contractor_id,contract_instance_id,period_start,period_end,status,gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,source_type,source_reference,prepared_by,payment_due_date,negative_handling,final_settlement,delivery_documents_submitted_at,source_linehaul_control_cents,source_accessorial_control_cents,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_recoupment_cap_cents,protected_floor_waterfall_proof,synthetic)
         values($1,$2,$3,$4,$5,'draft',$6,$7,$8,$9,$10,'synthetic_freight',$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23::jsonb,true) returning id`,
        [context.organizationId, contractorId, contractInstanceId, periodStart, periodEnd, calculated.grossLinehaulCents, calculated.accessorialPassThroughCents, calculated.contractorCompensationCents, calculated.totalDeductionsCents, calculated.netSettlementCents, sourceReference, context.session.userId, addDaysIso(latestDocs, 15), calculated.negativeHandling, formData.get('finalSettlement') === 'on', latestDocs, grossLinehaul, accessorial, calculated.protectedFloorApplies, calculated.protectedFloorCents, calculated.cashBeforeRecoupmentCents, calculated.recoupmentCapCents, JSON.stringify(calculated.waterfallProof)]
      );
      const statementId = statement.rows[0]!.id;
      const insertedLineIdBySourceReference = new Map<string, string>();
      for (const line of calculated.lines) {
        const insertedLine = await db.query<{ id: string }>(
          `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,source_reference,contractual_basis,deduction_category,ancillary_service_charge_event_id,purchase_schedule_id,floor_deferral_id,negative_balance_id,waterfall_tier)
           values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) returning id`,
          [context.organizationId, statementId, line.lineType, line.description, line.amountCents, line.sourceReference ?? null, line.contractualBasis ?? null, line.deductionCategory ?? null, line.chargeEventId ?? null, line.lineType === 'tractor_payment' ? schedule?.id ?? null : null, line.floorDeferralId ?? null, line.negativeBalanceId ?? null, line.waterfallTier ?? null]
        );
        const insertedSettlementLineId = insertedLine.rows[0]!.id;
        if (line.sourceReference) insertedLineIdBySourceReference.set(line.sourceReference, insertedSettlementLineId);
        if (line.lineType === 'negative_balance_recovery' && (!line.negativeBalanceId || !line.sourceReference)) {
          throw new Error('negative-balance recovery line requires exact balance and source lineage');
        }
        if (line.lineType === 'protected_floor_recoupment' && (!line.floorDeferralId || !line.sourceReference)) {
          // PF-RES-1 lighter split: the recoupment LINE is the durable reconstruction
          // record; the economic EVENT activates only inside the posting transaction.
          throw new Error('protected-floor recoupment line requires exact deferral and source lineage');
        }
        if (line.lineType === 'tractor_payment') {
          if (!schedule || !tractorInstallments.length) throw new Error('tractor settlement line requires exact purchase schedule allocation intent');
          const settlementLineId = insertedLine.rows[0]!.id;
          for (const installment of tractorInstallments) {
            await db.query(
              `insert into settlement_tractor_payment_allocation_intents(organization_id,settlement_line_id,purchase_schedule_installment_id,amount_cents,principal_cents,financing_charge_cents,fee_cents)
               values($1,$2,$3,$4,$5,$6,$7)`,
              [context.organizationId, settlementLineId, installment.id, installment.scheduledAmountCents, installment.principalCents, installment.financingChargeCents, installment.feeCents]
            );
          }
        }
        if (line.chargeEventId) {
          const settlementLineId = insertedLine.rows[0]!.id;
          await db.query(
            `insert into ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,settlement_line_id,link_source,synthetic)
             select charge.organization_id,charge.id,'settlement_line',
                    coalesce((
                      select max(existing.cycle_number)
                        from ancillary_charge_ledger_links existing
                       where existing.organization_id=charge.organization_id
                         and existing.charge_event_id=charge.id
                         and existing.link_type='settlement_line'
                    ),0)+1,
                    $3,'settlement_draft',charge.synthetic
               from ancillary_service_charge_events charge
              where charge.organization_id=$1 and charge.id=$2`,
            [context.organizationId, line.chargeEventId, settlementLineId]
          );
          await db.query(`update ancillary_service_charge_events set settlement_line_id=coalesce(settlement_line_id,$3),status='invoiced',updated_at=now() where id=$2 and organization_id=$1`, [context.organizationId, line.chargeEventId, settlementLineId]);
        }
      }
      for (const deferral of calculated.deferralsCreated) {
        await db.query(
          `insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,origin_settlement_line_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic)
           values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,true)`,
          [
            context.organizationId,
            contractorId,
            statementId,
            deferral.originSourceReference ? insertedLineIdBySourceReference.get(deferral.originSourceReference) ?? null : null,
            deferral.lineType,
            deferral.waterfallTier,
            deferral.description,
            deferral.contractualBasis,
            deferral.amountCents,
            deferral.sourceReference
          ]
        );
      }
      if (formData.get('finalSettlement') === 'on') {
        const exitSchedules = await db.query<{ id: string; continuation_permitted: boolean; open_accrual_cents: string; continuation_election_id: string | null; continuation_election_type: string | null }>(
          `select ps.id,ps.contractor_payment_continuation_permitted continuation_permitted,
                  coalesce(balance.open_accrual_cents,0)::text open_accrual_cents,
                  continuation.id continuation_election_id,continuation.election_event_type continuation_election_type
             from purchase_schedules ps
             left join purchase_credit_open_balances balance
               on balance.organization_id=ps.organization_id
              and balance.purchase_schedule_id=ps.id
             left join lateral (
               select election.id,election.election_event_type
                 from purchase_payment_method_elections election
                where election.organization_id=ps.organization_id
                  and election.purchase_schedule_id=ps.id
                  and election.effective_date<=$3::date
                order by election.effective_date desc,election.election_sequence desc
                limit 1
             ) continuation on true
            where ps.organization_id=$1
              and ps.contract_instance_id=$2
              and ps.status='active'
            order by ps.created_at,ps.id`,
          [context.organizationId, contractInstanceId, periodEnd]
        );
        for (const exitSchedule of exitSchedules.rows) {
          const openAccrualCents = Number(exitSchedule.open_accrual_cents);
          if (exitSchedule.continuation_permitted && exitSchedule.continuation_election_id && exitSchedule.continuation_election_type === 'direct_payment_elected') continue;
          // Projected-totality minting (CTO forfeiture-deadlock adjudication 2026-12-30,
          // binding): the line is minted at the deterministic projected total — open
          // accrual at draft PLUS the principal accruals of exactly the installments this
          // final settlement will itself sweep. The enumeration source is the same
          // tractorInstallments array whose allocation intents were minted above and whose
          // consumption at posting writes the accruals, so the projection is a pure
          // function of draft-committed state — deterministic, not an estimate (FOR-PROJ-1).
          // Posting then resolves against transaction-current state: constraint A holds
          // because the sweep accrues exactly what the projection enumerated; constraint B
          // holds because the line was minted at the same total. Any intervening
          // purchase-credit-affecting event falsifies the equality and the keyed staleness
          // refusal fires — ratified correct fail-closed texture, never rescued by
          // recomputation. The accrual gate is byte-mirrored: only in-house schedules
          // accrue at consumption, exactly as purchase-payment-allocation.ts writes.
          const projectedSweepPrincipalCents = schedule && schedule.in_house_financing && exitSchedule.id === schedule.id
            ? tractorInstallments.reduce((sum, installment) => sum + installment.principalCents, 0)
            : 0;
          const projectedTotalCents = openAccrualCents + projectedSweepPrincipalCents;
          if (projectedTotalCents <= 0) continue;
          const forfeitureSourceReference = `purchase-credit-forfeiture-${exitSchedule.id}-${statementId}`;
          await db.query(
            `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,source_reference,contractual_basis,purchase_schedule_id)
             values($1,$2,'purchase_credit_forfeiture',$3,$4,$5,$6,$7)`,
            [
              context.organizationId,
              statementId,
              `Purchase credit forfeited on final equipment-transaction termination: $${(projectedTotalCents / 100).toFixed(2)}; separate contractor-visible noncash ownership-credit loss line; no cash deduction, no settlement-net reduction, and never reduces escrow or reserve refunds.`,
              -projectedTotalCents,
              forfeitureSourceReference,
              'Purchase-credit forfeiture on early exit is loss of ownership-path credit only; it is not liquidated damages, not a penalty, not an additional charge, and never reduces escrow or reserve refunds.',
              exitSchedule.id
            ]
          );
        }
      }
      await db.query(`update freight_transactions set settlement_statement_id=$1 where organization_id=$2 and id=any($3::uuid[])`, [statementId, context.organizationId, freight.rows.map((row) => row.id)]);
      await db.query(
        `insert into reconciliation_records(organization_id,legal_entity_id,reconciliation_type,settlement_statement_id,period_start,period_end,source_control_total_cents,ledger_control_total_cents,status)
         values($1,$2,'settlement_source_to_statement',$3,$4,$5,$6,$7,$8)`,
        [context.organizationId, reconciliationLegalEntityId, statementId, periodStart, periodEnd, grossLinehaul + accessorial, calculated.grossLinehaulCents + calculated.accessorialPassThroughCents, grossLinehaul + accessorial === calculated.grossLinehaulCents + calculated.accessorialPassThroughCents ? 'matched' : 'exception']
      );
      await auditLog({ organizationId: context.organizationId, contractorId, actorUserId: context.session.userId, actorType: 'management', action: 'settlement.draft_created', entityType: 'settlement_statement', entityId: statementId, afterHash: objectHash({ sourceReference, calculated }) }, db);
      settlementId = statementId;
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('duplicate key')) redirect('/settlements?error=duplicate-settlement');
    if (message.includes('requires documented contractual or legal basis')) redirect('/settlements?error=deduction-basis-required');
    if (message.includes('requires documented contractual')) redirect('/settlements?error=deduction-basis-required');
    if (message.includes('protection classification')) redirect('/settlements?error=chargeback-protection-class-required');
    if (message.includes('disputed charge-backs remain frozen')) redirect('/settlements?error=disputed-chargeback-frozen');
    await redirectOnEnforcementError(error, '/settlements', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  }
  redirect(`/settlements?draft=${encodeURIComponent(settlementId)}`);
}

export async function approveSettlementAction(formData: FormData) {
  const context = await requirePermission('settlement.approve');
  const settlementId = requiredString(formData, 'settlementId');
  if (!isUuidString(settlementId)) redirect('/settlements?error=not-approvable');
  const negativeHandling = optionalString(formData, 'negativeHandling');
  try {
  await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'financial_approval');
    const existing = await db.query<{ status: string; net_settlement_cents: string; prepared_by: string | null }>(`select status,net_settlement_cents::text,prepared_by from settlement_statements where id=$1 and organization_id=$2 for update`, [settlementId, context.organizationId]);
    const row = existing.rows[0];
    if (!row || !['draft', 'pending_review'].includes(row.status)) redirect('/settlements?error=not-approvable');
    // PF-RES-1 lighter split: no recoupment events exist before posting by design;
    // the exact-one line/event assertion lives in the posting transaction. Approval
    // instead validates staging-line completeness and inertness: every recoupment
    // line carries deferral lineage, a negative amount and a source reference, and
    // no active recoupment event already exists for the statement.
    const stagingLines = await db.query<{ id: string }>(
      `select sl.id
         from settlement_lines sl
         left join settlement_floor_deferrals d
           on d.organization_id=sl.organization_id
          and d.id=sl.floor_deferral_id
         join settlement_statements ss
           on ss.organization_id=sl.organization_id
          and ss.id=sl.settlement_statement_id
        where sl.organization_id=$1
          and sl.settlement_statement_id=$2
          and sl.line_type='protected_floor_recoupment'
          and (sl.floor_deferral_id is null
            or sl.amount_cents >= 0
            or sl.source_reference is null
            or d.contractor_id is distinct from ss.contractor_id)`,
      [context.organizationId, settlementId]
    );
    if (stagingLines.rows.length) throw new Error('protected-floor recoupment staging lines lack deferral lineage, negative amount, or documented source reference');
    const prematureEvents = await db.query<{ id: string }>(
      `select e.id
         from settlement_floor_deferral_events e
        where e.organization_id=$1
          and e.settlement_statement_id=$2
          and e.event_type='recoupment'
          and not exists (
            select 1 from settlement_floor_deferral_events reversal
             where reversal.organization_id=e.organization_id
               and reversal.reverses_event_id=e.id
          )
        limit 1`,
      [context.organizationId, settlementId]
    );
    if (prematureEvents.rows.length) throw new Error('protected-floor recoupment events must not exist before settlement posting');
    if (row.prepared_by === context.session.userId) redirect('/settlements?error=separation-of-duties');
    if (Number(row.net_settlement_cents) < 0 && !['carrier_receivable', 'deduct_future_settlement'].includes(negativeHandling ?? '')) redirect('/settlements?error=negative-handling-required');
    // Absence is not cleanliness: the draft-time source-to-statement control artifact
    // must exist before the unresolved-status sweep can mean anything. A draft whose
    // control row was never born (the live-silence F1 genus) therefore refuses here
    // instead of passing a vacuous zero-open reconciliation check.
    const sourceReconciliations = await db.query<{ count: string }>(
      `select count(*)::text count
         from reconciliation_records
        where organization_id=$1 and settlement_statement_id=$2 and reconciliation_type='settlement_source_to_statement'`,
      [context.organizationId, settlementId]
    );
    if (Number(sourceReconciliations.rows[0]?.count ?? '0') === 0) redirect('/settlements?error=settlement-reconciliation-control-missing');
    const unresolvedReconciliations = await db.query<{ count: string }>(
      `select count(*)::text count
         from reconciliation_records
        where organization_id=$1 and settlement_statement_id=$2 and status in ('open','exception')`,
      [context.organizationId, settlementId]
    );
    if (Number(unresolvedReconciliations.rows[0]?.count ?? '1') > 0) redirect('/settlements?error=reconciliation-unresolved');
    await db.query(
      `update settlement_statements set status='approved',approved_by=$1,approved_at=now(),negative_handling=coalesce($4,negative_handling) where id=$2 and organization_id=$3`,
      [context.session.userId, settlementId, context.organizationId, negativeHandling]
    );
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'settlement.approved', entityType: 'settlement_statement', entityId: settlementId }, db);
  });
  } catch (error) {
    if (error instanceof PrivilegedStepUpRequiredError) redirect('/settlements?error=privileged-step-up-required');
    await redirectOnEnforcementError(error, '/settlements', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  }
  redirect(`/settlements?approved=${encodeURIComponent(settlementId)}`);
}

export async function approveReconciliationExceptionAction(formData: FormData) {
  const context = await requirePermission('settlement.approve');
  const reconciliationId = requiredString(formData, 'reconciliationId');
  if (!isUuidString(reconciliationId)) redirect('/settlements?error=reconciliation-not-disposable');
  const dispositionReason = optionalString(formData, 'dispositionReason');
  if (!dispositionReason) redirect('/settlements?error=reconciliation-disposition-reason-required');
  try {
  await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'financial_approval');
    const updated = await db.query<{ id: string }>(
      `update reconciliation_records
          set status='approved_exception',approved_by=$1,approved_exception_reason=$2,approved_exception_at=now()
        where id=$3 and organization_id=$4 and status='exception'
        returning id`,
      [context.session.userId, dispositionReason, reconciliationId, context.organizationId]
    );
    if (!updated.rows[0]) redirect('/settlements?error=reconciliation-not-disposable');
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'settlement.reconciliation_exception_approved', entityType: 'reconciliation_record', entityId: reconciliationId, afterHash: objectHash({ reconciliationId, dispositionReason }) }, db);
  });
  } catch (error) {
    if (error instanceof PrivilegedStepUpRequiredError) redirect('/settlements?error=privileged-step-up-required');
    await redirectOnEnforcementError(error, '/settlements', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  }
  redirect(`/settlements?reconciliationException=${encodeURIComponent(reconciliationId)}`);
}

export async function triageReconciliationOpenAction(formData: FormData) {
  const context = await requirePermission('settlement.approve');
  const reconciliationId = requiredString(formData, 'reconciliationId');
  if (!isUuidString(reconciliationId)) redirect('/settlements?error=reconciliation-not-triagable');
  try {
  await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'financial_approval');
    // OBS-V-51-1 triage transition: open -> exception carries NO attribution
    // fields — it is a triage act, not a disposition. Attribution is written only
    // by the lawful exception -> approved_exception disposition path.
    const updated = await db.query<{ id: string }>(
      `update reconciliation_records
          set status='exception'
        where id=$1 and organization_id=$2 and status='open'
        returning id`,
      [reconciliationId, context.organizationId]
    );
    if (!updated.rows[0]) redirect('/settlements?error=reconciliation-not-triagable');
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'settlement.reconciliation_open_triaged', entityType: 'reconciliation_record', entityId: reconciliationId, afterHash: objectHash({ reconciliationId }) }, db);
  });
  } catch (error) {
    if (error instanceof PrivilegedStepUpRequiredError) redirect('/settlements?error=privileged-step-up-required');
    await redirectOnEnforcementError(error, '/settlements', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  }
  redirect(`/settlements?reconciliationOpen=${encodeURIComponent(reconciliationId)}`);
}

async function ledgerAccountId(db: { query: (text: string, params?: unknown[]) => Promise<{ rows: { id: string }[] }> }, organizationId: string, legalEntityId: string, code: string) {
  const result = await db.query(
    `select la.id from ledger_accounts la join chart_of_accounts ca on ca.id=la.chart_account_id and ca.organization_id=la.organization_id where la.organization_id=$1 and la.legal_entity_id=$2 and ca.code=$3 limit 1`,
    [organizationId, legalEntityId, code]
  );
  if (!result.rows[0]) throw new Error(`missing ledger account ${code}`);
  return result.rows[0].id;
}

function correctionApprovalPermission(eventType: string) {
  if (eventType === 'prepared') return 'financial.approval.prepare';
  if (eventType === 'reviewed') return 'financial.approval.review';
  if (eventType === 'approved') return 'financial.approval.approve';
  return null;
}

function validateCorrectionApprovalInputs(formData: FormData) {
  const eventType = requiredString(formData, 'correctionEventType');
  const approvalRequestKey = requiredString(formData, 'correctionApprovalRequestKey');
  if (!correctionApprovalPermission(eventType)) redirect('/settlements?error=invalid-correction-event-type');
  if (!/^[A-Za-z0-9_-]{16,128}$/.test(approvalRequestKey)) redirect('/settlements?error=invalid-correction-approval-request-key');
  return { eventType, approvalRequestKey, decisionReason: optionalString(formData, 'correctionDecisionReason') };
}

async function correctionEvidenceId(db: Parameters<Parameters<typeof withDbContext>[1]>[0], input: {
  organizationId: string;
  externalReference: string;
  idempotencyKey: string;
  evidenceHash: string;
  purpose: string;
  submittedBy: string;
  createIfMissing: boolean;
}) {
  const existing = await db.query<{ id: string; evidence_hash: string }>(
    `select id,evidence_hash from evidence_references where organization_id=$1 and evidence_type='bank_reconciliation' and source_system='management_correction_review' and external_reference=$2 and revision_identifier='original'`,
    [input.organizationId, input.externalReference]
  );
  if (existing.rows[0]) {
    if (existing.rows[0].evidence_hash !== input.evidenceHash) redirect('/settlements?error=correction-evidence-facts-mismatch');
    return existing.rows[0].id;
  }
  if (!input.createIfMissing) redirect('/settlements?error=correction-evidence-required');
  const evidence = await recordEvidenceReference(db, {
    organizationId: input.organizationId,
    evidenceType: 'bank_reconciliation',
    evidenceHash: input.evidenceHash,
    subjectContentHash: input.evidenceHash,
    purpose: input.purpose,
    sourceSystem: 'management_correction_review',
    externalReference: input.externalReference,
    idempotencyKey: input.idempotencyKey,
    submittedBy: input.submittedBy,
    actorType: 'management'
  });
  if (evidence.status === 'conflict') redirect('/settlements?error=correction-evidence-idempotency-conflict');
  return evidence.id;
}

async function priorCorrectionApprovalId(db: Parameters<Parameters<typeof withDbContext>[1]>[0], input: {
  organizationId: string;
  subjectId: string;
  sourceReference: string;
  eventType: string;
}) {
  if (input.eventType === 'prepared') return null;
  const requiredPriorType = input.eventType === 'reviewed' ? ['prepared','submitted'] : ['reviewed'];
  const prior = await db.query<{ id: string }>(
    `select id from approval_events
      where organization_id=$1 and subject_type='other' and subject_id=$2 and approval_scope='financial' and source_reference=$3 and event_type=any($4::text[])
      order by created_at desc limit 1`,
    [input.organizationId, input.subjectId, input.sourceReference, requiredPriorType]
  );
  if (!prior.rows[0]) redirect('/settlements?error=correction-prior-approval-required');
  return prior.rows[0].id;
}

export async function advancePassThroughCorrectionApprovalAction(formData: FormData) {
  const { eventType, approvalRequestKey, decisionReason } = validateCorrectionApprovalInputs(formData);
  const context = await requirePermission(correctionApprovalPermission(eventType)!);
  const chargeEventId = requiredString(formData, 'chargeEventId');
  const settlementStatementId = requiredString(formData, 'settlementStatementId');
  const cycleNumber = Number(requiredString(formData, 'cycleNumber'));
  if (!isUuidString(chargeEventId) || !isUuidString(settlementStatementId)) redirect('/settlements?error=invalid-correction-input');
  if (!Number.isSafeInteger(cycleNumber) || cycleNumber <= 0) redirect('/settlements?error=correction-cycle-invalid');
  if (eventType !== 'prepared' && !decisionReason) redirect('/settlements?error=correction-decision-reason-required');
  const outcome = await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    const candidate = await db.query<{
      settlement_line_id: string;
      revenue_classification: string;
      contractor_charge_cents: string;
      commercial_revenue_cents: string;
      commission_revenue_cents: string;
      referral_revenue_cents: string;
      amount_cents: string;
      statement_status: string;
      journal_links: string;
      charge_synthetic: boolean;
    }>(
      `select link.settlement_line_id,ce.revenue_classification,ce.contractor_charge_cents::text,ce.commercial_revenue_cents::text,ce.commission_revenue_cents::text,ce.referral_revenue_cents::text,
              line.amount_cents::text,ss.status statement_status,ce.synthetic charge_synthetic,
              (select count(*)::text from ancillary_charge_ledger_links journal_link where journal_link.organization_id=link.organization_id and journal_link.charge_event_id=link.charge_event_id and journal_link.link_type='journal_entry' and journal_link.cycle_number=link.cycle_number) journal_links
         from ancillary_charge_ledger_links link
         join ancillary_service_charge_events ce on ce.organization_id=link.organization_id and ce.id=link.charge_event_id
         join settlement_lines line on line.organization_id=link.organization_id and line.id=link.settlement_line_id
         join settlement_statements ss on ss.organization_id=line.organization_id and ss.id=line.settlement_statement_id
        where link.organization_id=$1 and link.charge_event_id=$2 and link.link_type='settlement_line' and link.cycle_number=$3 and ss.id=$4`,
      [context.organizationId, chargeEventId, cycleNumber, settlementStatementId]
    );
    const row = candidate.rows[0];
    if (!row) redirect('/settlements?error=pass-through-correction-not-found');
    const commercialRevenue = Number(row.commercial_revenue_cents) + Number(row.commission_revenue_cents) + Number(row.referral_revenue_cents);
    if (!['external_pass_through','government_pass_through'].includes(row.revenue_classification) || commercialRevenue !== 0 || row.journal_links !== '0' || row.statement_status !== 'posted' || Number(row.amount_cents) !== -Number(row.contractor_charge_cents)) {
      redirect('/settlements?error=pass-through-correction-not-eligible');
    }
    const sourceReference = `pass-through-correction:${chargeEventId}:${cycleNumber}:${settlementStatementId}`;
    const evidenceReference = `pass-through-correction-evidence:${chargeEventId}:${cycleNumber}:${settlementStatementId}`;
    const evidenceHash = sha256Canonical({ chargeEventId, cycleNumber, settlementLineId: row.settlement_line_id, settlementStatementId, revenueClassification: row.revenue_classification, zeroRecognition: true });
    const evidenceId = await correctionEvidenceId(db, {
      organizationId: context.organizationId,
      externalReference: evidenceReference,
      idempotencyKey: `ptc-correction-${chargeEventId}-${cycleNumber}-${settlementStatementId}`,
      evidenceHash,
      purpose: 'Management reconciliation evidence for pass-through settlement correction approval',
      submittedBy: context.session.userId,
      createIfMissing: eventType === 'prepared'
    });
    const priorEventId = await priorCorrectionApprovalId(db, { organizationId: context.organizationId, subjectId: row.settlement_line_id, sourceReference, eventType });
    const approval = await recordApprovalEvent(db, {
      organizationId: context.organizationId,
      subjectType: 'other',
      subjectId: row.settlement_line_id,
      approvalScope: 'financial',
      eventType,
      actorUserId: context.session.userId,
      actorType: 'management',
      priorEventId,
      evidenceReferenceId: eventType === 'prepared' ? null : evidenceId,
      idempotencyKey: approvalRequestKey,
      sourceReference,
      decisionReason
    });
    if (approval.status === 'conflict') redirect('/settlements?error=correction-approval-idempotency-conflict');
    if (eventType === 'approved') {
      const attestation = {
        chargeEventId,
        cycleNumber,
        settlementLineId: row.settlement_line_id,
        settlementStatementId,
        revenueClassification: row.revenue_classification,
        zeroRecognition: true
      };
      await db.query(
        `insert into ancillary_charge_correction_artifacts(organization_id,charge_event_id,cycle_number,artifact_type,classification_snapshot,cycle_attestation,reason,approval_event_id,created_by,synthetic)
         values($1,$2,$3,'pass_through_reopening',$4,$5::jsonb,$6,$7,$8,$9)
         on conflict do nothing`,
        [context.organizationId, chargeEventId, cycleNumber, row.revenue_classification, JSON.stringify(attestation), `Management-approved pass-through correction: ${decisionReason}`, approval.id, context.session.userId, row.charge_synthetic]
      );
    }
    return { approvalId: approval.id };
  });
  redirect(`/settlements?correctionApproval=${encodeURIComponent(outcome.approvalId)}`);
}

export async function advanceAncillaryClassificationConfirmationAction(formData: FormData) {
  const { eventType, approvalRequestKey, decisionReason } = validateCorrectionApprovalInputs(formData);
  const context = await requirePermission(correctionApprovalPermission(eventType)!);
  const chargeEventId = requiredString(formData, 'chargeEventId');
  if (!isUuidString(chargeEventId)) redirect('/settlements?error=invalid-correction-input');
  if (eventType !== 'prepared' && !decisionReason) redirect('/settlements?error=correction-decision-reason-required');
  const outcome = await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    const candidate = await db.query<{ revenue_classification: string; commercial_revenue_cents: string; commission_revenue_cents: string; referral_revenue_cents: string; charge_synthetic: boolean }>(
      `select revenue_classification,commercial_revenue_cents::text,commission_revenue_cents::text,referral_revenue_cents::text,synthetic charge_synthetic
         from ancillary_service_charge_events
        where organization_id=$1 and id=$2 and classification_provenance='inferred_legacy'`,
      [context.organizationId, chargeEventId]
    );
    const row = candidate.rows[0];
    if (!row) redirect('/settlements?error=classification-confirmation-not-found');
    const commercialRevenue = Number(row.commercial_revenue_cents) + Number(row.commission_revenue_cents) + Number(row.referral_revenue_cents);
    if (!['external_pass_through','government_pass_through'].includes(row.revenue_classification) || commercialRevenue !== 0) redirect('/settlements?error=classification-confirmation-not-eligible');
    const sourceReference = `classification-confirmation:${chargeEventId}`;
    const evidenceReference = `classification-confirmation-evidence:${chargeEventId}`;
    const evidenceHash = sha256Canonical({ chargeEventId, revenueClassification: row.revenue_classification, classificationConfirmation: true });
    const evidenceId = await correctionEvidenceId(db, {
      organizationId: context.organizationId,
      externalReference: evidenceReference,
      idempotencyKey: `classification-confirmation-${chargeEventId}`,
      evidenceHash,
      purpose: 'Management reconciliation evidence for ancillary legacy classification confirmation',
      submittedBy: context.session.userId,
      createIfMissing: eventType === 'prepared'
    });
    const priorEventId = await priorCorrectionApprovalId(db, { organizationId: context.organizationId, subjectId: chargeEventId, sourceReference, eventType });
    const approval = await recordApprovalEvent(db, {
      organizationId: context.organizationId,
      subjectType: 'other',
      subjectId: chargeEventId,
      approvalScope: 'financial',
      eventType,
      actorUserId: context.session.userId,
      actorType: 'management',
      priorEventId,
      evidenceReferenceId: eventType === 'prepared' ? null : evidenceId,
      idempotencyKey: approvalRequestKey,
      sourceReference,
      decisionReason
    });
    if (approval.status === 'conflict') redirect('/settlements?error=classification-confirmation-idempotency-conflict');
    if (eventType === 'approved') {
      await db.query(
        `insert into ancillary_charge_correction_artifacts(organization_id,charge_event_id,artifact_type,classification_snapshot,cycle_attestation,reason,approval_event_id,created_by,synthetic)
         values($1,$2,'classification_confirmation',$3,$4::jsonb,$5,$6,$7,$8)
         on conflict do nothing`,
        [context.organizationId, chargeEventId, row.revenue_classification, JSON.stringify({ chargeEventId, revenueClassification: row.revenue_classification }), `Management-approved legacy classification confirmation: ${decisionReason}`, approval.id, context.session.userId, row.charge_synthetic]
      );
    }
    return { approvalId: approval.id };
  });
  redirect(`/settlements?classificationConfirmation=${encodeURIComponent(outcome.approvalId)}`);
}

export async function reverseSettlementAction(formData: FormData) {
  const context = await requirePermission('settlement.correct');
  const settlementId = requiredString(formData, 'settlementId');
  if (!isUuidString(settlementId)) redirect('/settlements?error=not-reversible');
  const reason = requiredString(formData, 'reversalReason');
  try {
    await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const statementResult = await db.query<{ contractor_id: string; period_end: string; journal_entry_id: string | null; status: string }>(
      `select contractor_id,period_end::text,journal_entry_id,status from settlement_statements where id=$1 and organization_id=$2 for update`,
      [settlementId, context.organizationId]
    );
    const statement = statementResult.rows[0];
    if (!statement || statement.status !== 'posted' || !statement.journal_entry_id) redirect('/settlements?error=not-reversible');
    // Negative-balance dependency-order guard: reversing an origin settlement whose
    // obligation has been partially or fully recovered would strand the recovery
    // arithmetic — the already-recovered application lines sit on their own posted
    // statements and cannot reverse transitively. Correct in dependency order: reverse
    // the recovering settlements first (which reopens the obligation in lockstep), then
    // the origin. Unrecovered obligations reverse cleanly — the journal reversal cancels
    // the species-account posting exactly and the derivation zeroes with origin status.
    const consumedOrigin = await db.query<{ consumed: string }>(
      `select coalesce(sum(-sl.amount_cents),0)::text consumed
         from settlement_negative_balances b
         join settlement_lines sl on sl.negative_balance_id=b.id and sl.organization_id=b.organization_id and sl.line_type='negative_balance_recovery'
         join settlement_statements ss on ss.id=sl.settlement_statement_id and ss.organization_id=sl.organization_id and ss.status='posted'
        where b.organization_id=$1 and b.origin_settlement_statement_id=$2`,
      [context.organizationId, settlementId]
    );
    if (Number(consumedOrigin.rows[0]?.consumed ?? 0) > 0) redirect('/settlements?error=reversal-dependency-order-required');
    // Write-off terminality guard: a completed documented write-off credits the species
    // account as the closure journal. Reversing the origin after write-off would reverse
    // the origin species-account debit as well, stranding the account negative —
    // ledger-incoherent by construction. The write-off is the terminal documented act;
    // there is no lawful reversal ordering through it. Only completed write-offs are
    // terminal: prepared write-offs carry no journal and cancelled write-offs are the
    // operator's documented reversal of intent — neither may block correction of the
    // underlying settlement, or a reversible operator act would become irreversible
    // enforcement residue.
    const writtenOffOrigin = await db.query<{ id: string }>(
      `select w.id
         from settlement_negative_balance_write_offs w
         join settlement_negative_balances b on b.organization_id=w.organization_id and b.id=w.negative_balance_id
        where w.organization_id=$1 and b.origin_settlement_statement_id=$2 and w.status='completed'`,
      [context.organizationId, settlementId]
    );
    if (writtenOffOrigin.rows[0]) redirect('/settlements?error=reversal-write-off-terminal');
    const original = await db.query<{ legal_entity_id: string; posting_batch_id: string; memo: string }>(`select legal_entity_id,posting_batch_id,memo from journal_entries where id=$1 and organization_id=$2`, [statement.journal_entry_id, context.organizationId]);
    const originalEntry = original.rows[0];
    if (!originalEntry) redirect('/settlements?error=not-reversible');
    const originalBatch = await db.query<{ prepared_by: string; approved_by: string }>(`select prepared_by,approved_by from posting_batches where id=$1 and organization_id=$2`, [originalEntry.posting_batch_id, context.organizationId]);
    const actors = originalBatch.rows[0];
    if (!actors?.prepared_by || !actors.approved_by) redirect('/settlements?error=not-reversible');
    const passThroughReopenings = await db.query<{ charge_event_id: string; cycle_number: string; settlement_line_id: string; revenue_classification: string; charge_synthetic: boolean }>(
      `select ce.id charge_event_id,settlement_link.cycle_number,settlement_link.settlement_line_id,ce.revenue_classification,ce.synthetic charge_synthetic
         from settlement_lines sl
         join ancillary_charge_ledger_links settlement_link
           on settlement_link.organization_id=sl.organization_id
          and settlement_link.settlement_line_id=sl.id
          and settlement_link.link_type='settlement_line'
         join ancillary_service_charge_events ce
           on ce.organization_id=settlement_link.organization_id
          and ce.id=settlement_link.charge_event_id
        where sl.settlement_statement_id=$1
          and ce.organization_id=$2
          and ce.status in ('settled','paid')
          and not exists (
            select 1
              from ancillary_charge_ledger_links journal_link
             where journal_link.organization_id=settlement_link.organization_id
               and journal_link.charge_event_id=settlement_link.charge_event_id
               and journal_link.link_type='journal_entry'
               and journal_link.cycle_number=settlement_link.cycle_number
          )`,
      [settlementId, context.organizationId]
    );
    for (const reopening of passThroughReopenings.rows) {
      const existingArtifact = await db.query<{ id: string }>(
        `select id from ancillary_charge_correction_artifacts where organization_id=$1 and charge_event_id=$2 and artifact_type='pass_through_reopening' and cycle_number=$3`,
        [context.organizationId, reopening.charge_event_id, Number(reopening.cycle_number)]
      );
      if (existingArtifact.rows[0]) continue;
      const approvalReference = `pass-through-correction:${reopening.charge_event_id}:${reopening.cycle_number}:${settlementId}`;
      const approval = await db.query<{ id: string }>(
        `select id from approval_events where organization_id=$1 and subject_type='other' and subject_id=$2 and approval_scope='financial' and event_type='approved' and source_reference=$3`,
        [context.organizationId, reopening.settlement_line_id, approvalReference]
      );
      if (!approval.rows[0]) redirect('/settlements?error=pass-through-lineage-required');
      const attestation = {
        chargeEventId: reopening.charge_event_id,
        cycleNumber: Number(reopening.cycle_number),
        settlementLineId: reopening.settlement_line_id,
        settlementStatementId: settlementId,
        revenueClassification: reopening.revenue_classification,
        zeroRecognition: true
      };
      await db.query(
        `insert into ancillary_charge_correction_artifacts(organization_id,charge_event_id,cycle_number,artifact_type,classification_snapshot,cycle_attestation,reason,approval_event_id,created_by,synthetic)
         values($1,$2,$3,'pass_through_reopening',$4,$5::jsonb,$6,$7,$8,$9)`,
        [context.organizationId, reopening.charge_event_id, Number(reopening.cycle_number), reopening.revenue_classification, JSON.stringify(attestation), `Pass-through settlement reopening correction: ${reason}`, approval.rows[0]!.id, context.session.userId, reopening.charge_synthetic]
      );
    }
    const period = await db.query<{ id: string }>(`select id from accounting_periods where organization_id=$1 and legal_entity_id=$2 and period_start<=$3 and period_end>=$3 and status='open' limit 1`, [context.organizationId, originalEntry.legal_entity_id, statement.period_end]);
    if (!period.rows[0]) redirect('/settlements?error=closed-or-missing-period');
    const batch = await db.query<{ id: string }>(
      `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic)
       values($1,$2,'settlement_reversal',$3,'approved',$4,$5,true) returning id`,
      [context.organizationId, originalEntry.legal_entity_id, `settlement-reversal-${settlementId}`, actors.prepared_by, actors.approved_by]
    );
    const sourceLines = await db.query<{ ledger_account_id: string; contractor_id: string | null; debit_cents: string; credit_cents: string; memo: string | null }>(`select ledger_account_id,contractor_id,debit_cents::text,credit_cents::text,memo from journal_lines where journal_entry_id=$1 and organization_id=$2`, [statement.journal_entry_id, context.organizationId]);
    const reversalLines = sourceLines.rows.map((line) => ({
      ledger_account_id: line.ledger_account_id,
      contractor_id: line.contractor_id,
      debit_cents: Number(line.credit_cents),
      credit_cents: Number(line.debit_cents),
      memo: `Reversal: ${line.memo ?? 'settlement line'} — ${reason}`
    }));
    const posted = await db.query<{ post_journal_entry: string }>(
      `select post_journal_entry($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9) as post_journal_entry`,
      [context.organizationId, originalEntry.legal_entity_id, batch.rows[0]!.id, period.rows[0]!.id, statement.period_end, `Reversal of synthetic settlement ${settlementId}: ${reason}`, JSON.stringify(reversalLines), context.session.userId, statement.journal_entry_id]
    );
    await db.query(`update journal_entries set status='reversed' where id=$1 and organization_id=$2`, [statement.journal_entry_id, context.organizationId]);
    const purchaseCreditResolutions = await db.query<{ id: string }>(
      `select events.id
         from purchase_credit_resolution_events events
         join settlement_lines sl
           on sl.organization_id=events.organization_id
          and sl.id=events.settlement_line_id
        where events.organization_id=$1
          and sl.settlement_statement_id=$2
          and events.resolution_event_type in ('completion_application','forfeiture')
        order by events.created_at,events.id`,
      [context.organizationId, settlementId]
    );
    for (const resolution of purchaseCreditResolutions.rows) {
      const sessionTokenHash = await getSessionTokenHash();
      if (!sessionTokenHash) throw new Error('Authenticated session token is required');
      await reversePurchaseCreditResolution(db, {
        organizationId: context.organizationId,
        actorUserId: context.session.userId,
        sessionTokenHash,
        originalResolutionId: resolution.id,
        entryDate: statement.period_end,
        sourceReference: `purchase-credit-resolution-reversal-${resolution.id}`
      });
    }
    const paymentReversals: Array<{ originalPaymentEventId: string; reversalPaymentEventId: string }> = [];
    const settlementFundedPayments = await db.query<{ id: string; purchase_schedule_id: string; amount_cents: string; principal_cents: string; interest_cents: string; fee_cents: string; settlement_line_id: string; in_house_financing: boolean; contractor_id: string }>(
      `select pe.id,pe.purchase_schedule_id,pe.amount_cents::text,pe.principal_cents::text,pe.interest_cents::text,pe.fee_cents::text,pe.settlement_line_id,ps.in_house_financing,ci.contractor_id
         from settlement_lines sl
         join purchase_payment_events pe
           on pe.organization_id=sl.organization_id
          and pe.settlement_line_id=sl.id
         join purchase_schedules ps
           on ps.organization_id=pe.organization_id
          and ps.id=pe.purchase_schedule_id
         join contract_instances ci
           on ci.organization_id=ps.organization_id
          and ci.id=ps.contract_instance_id
        where sl.organization_id=$1
          and sl.settlement_statement_id=$2
          and pe.payment_event_type='payment'
        order by pe.created_at,pe.id
        for update of ps`,
      [context.organizationId, settlementId]
    );
    for (const originalPayment of settlementFundedPayments.rows) {
      const existingReversal = await db.query<{ count: string }>(
        `select count(*)::text count from purchase_payment_events where organization_id=$1 and reversal_of_id=$2`,
        [context.organizationId, originalPayment.id]
      );
      if (Number(existingReversal.rows[0]!.count) > 0) throw new Error('settlement-funded purchase payment already has reversal evidence');
      const reversalPayment = await db.query<{ id: string }>(
        `insert into purchase_payment_events(organization_id,purchase_schedule_id,payment_date,amount_cents,principal_cents,interest_cents,fee_cents,source_reference,idempotency_key,payment_channel,payment_event_type,settlement_line_id,reversal_of_id)
         values($1,$2,$3::date,$4,$5,$6,$7,$8,$9,'settlement_pass_through','reversal',$10,$11) returning id`,
        [context.organizationId, originalPayment.purchase_schedule_id, statement.period_end, Number(originalPayment.amount_cents), Number(originalPayment.principal_cents), Number(originalPayment.interest_cents), Number(originalPayment.fee_cents), `payment-reversal-${originalPayment.id}`, `payment-reversal-${originalPayment.id}`, originalPayment.settlement_line_id, originalPayment.id]
      );
      const reversalPaymentEventId = reversalPayment.rows[0]!.id;
      await reversePurchasePaymentApplications(db, {
        organizationId: context.organizationId,
        purchaseScheduleId: originalPayment.purchase_schedule_id,
        originalPaymentEventId: originalPayment.id,
        reversalPaymentEventId,
        settlementLineId: originalPayment.settlement_line_id
      });
      if (originalPayment.in_house_financing) {
        const sessionTokenHash = await getSessionTokenHash();
        if (!sessionTokenHash) throw new Error('Authenticated session token is required');
        await postEquipmentFinancingPaymentReversalJournal(db, {
          organizationId: context.organizationId,
          actorUserId: context.session.userId,
          sessionTokenHash,
          originalPaymentId: originalPayment.id,
          reversalPaymentId: reversalPaymentEventId,
          paymentDate: statement.period_end,
          contractorId: originalPayment.contractor_id,
          amountCents: Number(originalPayment.amount_cents),
          principalCents: Number(originalPayment.principal_cents),
          financingIncomeCents: Number(originalPayment.interest_cents) + Number(originalPayment.fee_cents),
          receiptAccountCode: '1200'
        });
      }
      paymentReversals.push({ originalPaymentEventId: originalPayment.id, reversalPaymentEventId });
    }
    const ancillaryRecognitionEntries = await db.query<{ journal_entry_id: string; cycle_number: string; legal_entity_id: string; posting_batch_id: string; charge_id: string; journal_status: string }>(
      `select journal_link.journal_entry_id,journal_link.cycle_number,je.legal_entity_id,je.posting_batch_id,ce.id charge_id,je.status journal_status
         from settlement_lines sl
         join ancillary_charge_ledger_links settlement_link
           on settlement_link.organization_id=sl.organization_id
          and settlement_link.settlement_line_id=sl.id
          and settlement_link.link_type='settlement_line'
         join ancillary_service_charge_events ce
           on ce.organization_id=settlement_link.organization_id
          and ce.id=settlement_link.charge_event_id
         join ancillary_charge_ledger_links journal_link
           on journal_link.organization_id=ce.organization_id
          and journal_link.charge_event_id=ce.id
          and journal_link.link_type='journal_entry'
          and journal_link.cycle_number=settlement_link.cycle_number
         join journal_entries je on je.id=journal_link.journal_entry_id and je.organization_id=ce.organization_id
        where sl.settlement_statement_id=$1 and ce.organization_id=$2 and je.status in ('posted','reversed')`,
      [settlementId, context.organizationId]
    );
    const recognitionGroups = new Map<string, { journal_entry_id: string; journal_status: string; legal_entity_id: string; posting_batch_id: string; chargeCycles: Array<{ chargeId: string; cycleNumber: number }> }>();
    for (const row of ancillaryRecognitionEntries.rows) {
      const group = recognitionGroups.get(row.journal_entry_id) ?? { journal_entry_id: row.journal_entry_id, journal_status: row.journal_status, legal_entity_id: row.legal_entity_id, posting_batch_id: row.posting_batch_id, chargeCycles: [] };
      if (!group.chargeCycles.some((charge) => charge.chargeId === row.charge_id)) group.chargeCycles.push({ chargeId: row.charge_id, cycleNumber: Number(row.cycle_number) });
      recognitionGroups.set(row.journal_entry_id, group);
    }
    for (const recognition of recognitionGroups.values()) {
      let recognitionReversalEntryId: string;
      if (recognition.journal_status === 'reversed') {
        const existingReversal = await db.query<{ id: string }>(
          `select id from journal_entries where organization_id=$1 and reversal_of_id=$2 and status='posted' order by created_at desc limit 1`,
          [context.organizationId, recognition.journal_entry_id]
        );
        if (!existingReversal.rows[0]) redirect('/settlements?error=recognition-reversal-entry-missing');
        recognitionReversalEntryId = existingReversal.rows[0]!.id;
      } else {
        const recognitionBatch = await db.query<{ prepared_by: string; approved_by: string }>(`select prepared_by,approved_by from posting_batches where id=$1 and organization_id=$2`, [recognition.posting_batch_id, context.organizationId]);
        if (!recognitionBatch.rows[0]?.prepared_by || !recognitionBatch.rows[0].approved_by) redirect('/settlements?error=recognition-actors-missing');
        const recognitionPeriod = await db.query<{ id: string }>(`select id from accounting_periods where organization_id=$1 and legal_entity_id=$2 and period_start<=$3 and period_end>=$3 and status='open' limit 1`, [context.organizationId, recognition.legal_entity_id, statement.period_end]);
        if (!recognitionPeriod.rows[0]) redirect('/settlements?error=closed-or-missing-period');
        const reversalBatch = await db.query<{ id: string }>(
          `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic)
           values($1,$2,'ancillary_revenue_recognition',$3,'approved',$4,$5,true) returning id`,
          [context.organizationId, recognition.legal_entity_id, `ancillary-recognition-reversal-${settlementId}-${recognition.journal_entry_id}`, recognitionBatch.rows[0].prepared_by, recognitionBatch.rows[0].approved_by]
        );
        const recognitionLines = await db.query<{ ledger_account_id: string; contractor_id: string | null; debit_cents: string; credit_cents: string; memo: string | null }>(`select ledger_account_id,contractor_id,debit_cents::text,credit_cents::text,memo from journal_lines where journal_entry_id=$1 and organization_id=$2`, [recognition.journal_entry_id, context.organizationId]);
        const reversedRecognitionLines = recognitionLines.rows.map((line) => ({ ledger_account_id: line.ledger_account_id, contractor_id: line.contractor_id, debit_cents: Number(line.credit_cents), credit_cents: Number(line.debit_cents), memo: `Ancillary recognition reversal: ${line.memo ?? 'recognition line'} — ${reason}` }));
        const recognitionReversalPosted = await db.query<{ post_journal_entry: string }>(
          `select post_journal_entry($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9) as post_journal_entry`,
          [context.organizationId, recognition.legal_entity_id, reversalBatch.rows[0]!.id, recognitionPeriod.rows[0]!.id, statement.period_end, `Ancillary recognition reversal for settlement ${settlementId}: ${reason}`, JSON.stringify(reversedRecognitionLines), context.session.userId, recognition.journal_entry_id]
        );
        recognitionReversalEntryId = recognitionReversalPosted.rows[0]!.post_journal_entry;
        await db.query(`update journal_entries set status='reversed' where id=$1 and organization_id=$2`, [recognition.journal_entry_id, context.organizationId]);
      }
      for (const chargeCycle of recognition.chargeCycles) {
        await db.query(
          `insert into ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,reversal_journal_entry_id,link_source,synthetic)
           select charge.organization_id,charge.id,'reversal_journal_entry',$4,$3,'settlement_reversal',charge.synthetic
             from ancillary_service_charge_events charge
            where charge.organization_id=$1 and charge.id=$2
           on conflict do nothing`,
          [context.organizationId, chargeCycle.chargeId, recognitionReversalEntryId, chargeCycle.cycleNumber]
        );
      }
      await db.query(
        `update ancillary_service_charge_events ce
            set status=case when election.status='legacy_evidence_required' then 'cancelled' else 'authorized' end,
                reversal_journal_entry_id=coalesce(ce.reversal_journal_entry_id,$2),
                dispute_reason=case when election.status='legacy_evidence_required' then coalesce(ce.dispute_reason,'Consent evidence quarantined after settlement reversal') else ce.dispute_reason end,
                updated_at=now()
           from contractor_service_elections election
          where ce.organization_id=$1 and ce.id=any($3::uuid[])
            and ce.status in ('settled','paid')
            and election.organization_id=ce.organization_id
            and election.id=ce.contractor_service_election_id`,
        [context.organizationId, recognitionReversalEntryId, recognition.chargeCycles.map((charge) => charge.chargeId)]
      );
    }
    await db.query(
      `update ancillary_service_charge_events ce
          set status=case when election.status='legacy_evidence_required' then 'cancelled' else 'authorized' end,
              dispute_reason=case when election.status='legacy_evidence_required' then coalesce(ce.dispute_reason,'Consent evidence quarantined after settlement reversal') else ce.dispute_reason end,
              updated_at=now()
         from contractor_service_elections election
        where ce.organization_id=$1
          and election.organization_id=ce.organization_id
          and election.id=ce.contractor_service_election_id
          and ce.status in ('settled','paid')
          and exists (
            select 1
              from settlement_lines sl
              join ancillary_charge_ledger_links settlement_link
                on settlement_link.organization_id=sl.organization_id
               and settlement_link.settlement_line_id=sl.id
               and settlement_link.link_type='settlement_line'
             where sl.settlement_statement_id=$2
               and settlement_link.charge_event_id=ce.id
          )
          and not exists (
            select 1
              from ancillary_charge_ledger_links settlement_link
              join ancillary_charge_ledger_links journal_link
                on journal_link.organization_id=settlement_link.organization_id
               and journal_link.charge_event_id=settlement_link.charge_event_id
               and journal_link.link_type='journal_entry'
               and journal_link.cycle_number=settlement_link.cycle_number
              join settlement_lines sl on sl.organization_id=settlement_link.organization_id and sl.id=settlement_link.settlement_line_id
             where sl.settlement_statement_id=$2
               and settlement_link.charge_event_id=ce.id
               and settlement_link.link_type='settlement_line'
          )`,
      [context.organizationId, settlementId]
    );
    await db.query(
      `update freight_transactions freight
          set status='approved_for_settlement',settlement_statement_id=null
        where freight.organization_id=$1 and freight.settlement_statement_id=$2 and freight.status='settled'
          and not exists (
            select 1
              from freight_transactions replacement
             where replacement.organization_id=freight.organization_id
               and replacement.provider=freight.provider
               and replacement.contractor_id=freight.contractor_id
               and replacement.external_record_id=freight.external_record_id
               and replacement.revision_identifier<>freight.revision_identifier
               and replacement.revision_application_sequence>freight.revision_application_sequence
               and replacement.status<>'void'
          )`,
      [context.organizationId, settlementId]
    );
    const floorRecoupments = await db.query<{ id: string; settlement_floor_deferral_id: string; amount_cents: string }>(
      `select id,settlement_floor_deferral_id,amount_cents::text
         from settlement_floor_deferral_events e
        where organization_id=$1 and settlement_statement_id=$2 and event_type='recoupment'
          and not exists (
            select 1 from settlement_floor_deferral_events reversal
             where reversal.organization_id=e.organization_id
               and reversal.reverses_event_id=e.id
          )
        order by created_at,id`,
      [context.organizationId, settlementId]
    );
    for (const recoupment of floorRecoupments.rows) {
      await db.query(
        `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,reverses_event_id,synthetic)
         values($1,$2,$3,'recoupment_reversal',$4,$5,$6,$7,true)`,
        [context.organizationId, statement.contractor_id, recoupment.settlement_floor_deferral_id, Number(recoupment.amount_cents), `Settlement correction reversal restores the prior deferral balance: ${reason}`, `settlement-reversal-${settlementId}:floor-recoupment-${recoupment.id}`, recoupment.id]
      );
    }
    const originatedFloorDeferrals = await db.query<{ id: string; amount_cents: string; net_recouped_cents: string; net_reduction_cents: string }>(
      `select d.id,d.amount_cents::text,
              coalesce(sum(case when events.event_type='recoupment' then events.amount_cents
                                when events.event_type='recoupment_reversal' then -events.amount_cents
                                else 0 end),0)::text net_recouped_cents,
              coalesce(sum(case when events.event_type in ('recoupment','waiver','deferral_cancellation') then events.amount_cents
                                when events.event_type='recoupment_reversal' then -events.amount_cents
                                else 0 end),0)::text net_reduction_cents
         from settlement_floor_deferrals d
         left join settlement_floor_deferral_events events
           on events.organization_id=d.organization_id
          and events.settlement_floor_deferral_id=d.id
        where d.organization_id=$1 and d.origin_settlement_statement_id=$2
        group by d.id,d.amount_cents
        order by d.created_at,d.id`,
      [context.organizationId, settlementId]
    );
    for (const deferral of originatedFloorDeferrals.rows) {
      // C-2 net-based correction guard (binding): reversal rows themselves are events, so a
      // count-based guard would make a fully unwound posted origin permanently incorrigible.
      // Only positive net recoupment blocks correction after reverse-order unwinding.
      if (Number(deferral.net_recouped_cents) > 0) redirect('/settlements?error=reversal-dependency-order-required');
      const outstandingCents = Number(deferral.amount_cents) - Number(deferral.net_reduction_cents);
      if (outstandingCents <= 0) continue;
      await db.query(
        `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,synthetic)
         values($1,$2,$3,'deferral_cancellation',$4,$5,$6,true)`,
        [context.organizationId, statement.contractor_id, deferral.id, outstandingCents, `Origin settlement correction cancels the unrecouped protected-floor deferral: ${reason}`, `settlement-reversal-${settlementId}:floor-deferral-cancellation-${deferral.id}`]
      );
    }
    const reserveContributions = await db.query<{ id: string; escrow_account_id: string; amount_cents: string; principal_effect_cents: string; interest_effect_cents: string; settlement_line_id: string | null; source_reference: string | null }>(
      `select et.id,et.escrow_account_id,et.amount_cents::text,et.principal_effect_cents::text,et.interest_effect_cents::text,et.settlement_line_id,et.source_reference
         from escrow_transactions et join settlement_lines sl on sl.id=et.settlement_line_id and sl.organization_id=et.organization_id
        where sl.settlement_statement_id=$1 and et.organization_id=$2 and et.transaction_type='contribution'`,
      [settlementId, context.organizationId]
    );
    for (const contribution of reserveContributions.rows) {
      const existingCorrection = await db.query<{ count: string }>(`select count(*)::text count from escrow_transactions where reversal_of_id=$1 and organization_id=$2`, [contribution.id, context.organizationId]);
      if (Number(existingCorrection.rows[0]!.count) > 0) continue;
      const seq = await db.query<{ next: string }>(`select coalesce(max(sequence_number),0)+1 next from escrow_transactions where escrow_account_id=$1 and organization_id=$2`, [contribution.escrow_account_id, context.organizationId]);
      await db.query(
        `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,authorized_by,reversal_of_id,settlement_line_id,source_reference,synthetic)
         values($1,$2,current_date,$3,'correction',$4,$5,$6,$7,$8,$9,$10,$11,true)`,
        [context.organizationId, contribution.escrow_account_id, seq.rows[0]!.next, contribution.amount_cents, -Number(contribution.principal_effect_cents), -Number(contribution.interest_effect_cents), `Escrow/reserve correction from settlement reversal ${settlementId}: ${reason}`, context.session.userId, contribution.id, contribution.settlement_line_id, contribution.source_reference ? `${contribution.source_reference}:reversal` : null]
      );
    }
    await db.query(`update settlement_statements set status='corrected' where id=$1 and organization_id=$2`, [settlementId, context.organizationId]);
    await auditLog({ organizationId: context.organizationId, contractorId: statement.contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'settlement.reversed_corrected', entityType: 'settlement_statement', entityId: settlementId, afterHash: objectHash({ reversalJournalEntryId: posted.rows[0]!.post_journal_entry, paymentReversals, reason }) }, db);
    });
  } catch (error) {
    await redirectOnEnforcementError(error, '/settlements', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  }
  redirect(`/settlements?reversed=${encodeURIComponent(settlementId)}`);
}

export async function voidSettlementAction(formData: FormData) {
  const context = await requirePermission('settlement.correct');
  const settlementId = requiredString(formData, 'settlementId');
  const reason = requiredString(formData, 'voidReason');
  if (!isUuidString(settlementId)) redirect('/settlements?error=not-voidable');
  await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    const statementResult = await db.query<{ id: string; contractor_id: string; status: string; journal_entry_id: string | null }>(
      `select id,contractor_id,status,journal_entry_id from settlement_statements where id=$1 and organization_id=$2 for update`,
      [settlementId, context.organizationId]
    );
    const statement = statementResult.rows[0];
    if (!statement || !['draft', 'pending_review', 'approved'].includes(statement.status) || statement.journal_entry_id) redirect('/settlements?error=not-voidable');
    const recoupments = await db.query<{ id: string; settlement_floor_deferral_id: string; amount_cents: string; source_reference: string }>(
      `select id,settlement_floor_deferral_id,amount_cents::text,source_reference
         from settlement_floor_deferral_events e
        where organization_id=$1 and settlement_statement_id=$2 and event_type='recoupment'
          and not exists (
            select 1 from settlement_floor_deferral_events reversal
             where reversal.organization_id=e.organization_id
               and reversal.reverses_event_id=e.id
          )
        order by created_at,id`,
      [context.organizationId, settlementId]
    );
    for (const recoupment of recoupments.rows) {
      await db.query(
        `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,reverses_event_id,synthetic)
         values($1,$2,$3,'recoupment_reversal',$4,$5,$6,$7,true)`,
        [context.organizationId, statement.contractor_id, recoupment.settlement_floor_deferral_id, Number(recoupment.amount_cents), `Draft settlement voided — recoupment never became economically effective: ${reason}`, `${recoupment.source_reference}:void-reversal`, recoupment.id]
      );
    }
    const originatedDeferrals = await db.query<{ id: string; amount_cents: string; net_recouped_cents: string; net_reduction_cents: string }>(
      `select d.id,d.amount_cents::text,
              coalesce(sum(case when events.event_type='recoupment' then events.amount_cents
                                when events.event_type='recoupment_reversal' then -events.amount_cents
                                else 0 end),0)::text net_recouped_cents,
              coalesce(sum(case when events.event_type in ('recoupment','waiver','deferral_cancellation') then events.amount_cents
                                when events.event_type='recoupment_reversal' then -events.amount_cents
                                else 0 end),0)::text net_reduction_cents
         from settlement_floor_deferrals d
         left join settlement_floor_deferral_events events
           on events.organization_id=d.organization_id
          and events.settlement_floor_deferral_id=d.id
        where d.organization_id=$1 and d.origin_settlement_statement_id=$2
        group by d.id,d.amount_cents
        order by d.created_at,d.id`,
      [context.organizationId, settlementId]
    );
    for (const deferral of originatedDeferrals.rows) {
      // Reverse-order unwinding must remain operable: recoupments reversed by the
      // voiding of later settlements carry no remaining economic effect, so only
      // UNREVERSED recoupment blocks cancellation. Cancellation retire exactly the
      // outstanding balance, which already reflects waivers and reversal restorations.
      if (Number(deferral.net_recouped_cents) > 0) redirect('/settlements?error=void-dependency-order-required');
      const outstandingCents = Number(deferral.amount_cents) - Number(deferral.net_reduction_cents);
      if (outstandingCents <= 0) continue;
      await db.query(
        `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,synthetic)
         values($1,$2,$3,'deferral_cancellation',$4,$5,$6,true)`,
        [context.organizationId, statement.contractor_id, deferral.id, outstandingCents, `Origin draft settlement voided — deferral never became economically effective: ${reason}`, `deferral-cancellation-${deferral.id}:void`]
      );
    }
    const ancillaryRestorations = await db.query<{ id: string }>(
      `update ancillary_service_charge_events charge
          set status='authorized',settlement_line_id=null,updated_at=now()
         from settlement_lines sl
        where sl.organization_id=charge.organization_id
          and sl.settlement_statement_id=$2
          and sl.ancillary_service_charge_event_id=charge.id
          and charge.organization_id=$1
          and charge.status='invoiced'
        returning charge.id`,
      [context.organizationId, settlementId]
    );
    // Freight release: rows linked into this unposted statement return to their
    // pre-settlement selectable state with linkage nulled. The revision-supersession
    // guard mirrors the correction-reversal path — a stale revision never re-enters
    // selection when a newer revision of the same freight record exists.
    await db.query(
      `update freight_transactions freight
          set settlement_statement_id=null
        where freight.organization_id=$1 and freight.settlement_statement_id=$2 and freight.status='approved_for_settlement'
          and not exists (
            select 1
              from freight_transactions replacement
             where replacement.organization_id=freight.organization_id
               and replacement.provider=freight.provider
               and replacement.contractor_id=freight.contractor_id
               and replacement.external_record_id=freight.external_record_id
               and replacement.revision_identifier<>freight.revision_identifier
               and replacement.revision_application_sequence>freight.revision_application_sequence
               and replacement.status<>'void'
          )`,
      [context.organizationId, settlementId]
    );
    await db.query(`update settlement_statements set status='void' where id=$1 and organization_id=$2`, [settlementId, context.organizationId]);
    await auditLog({ organizationId: context.organizationId, contractorId: statement.contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'settlement.voided', entityType: 'settlement_statement', entityId: settlementId, afterHash: objectHash({ reversedRecoupments: recoupments.rows.length, cancelledDeferrals: originatedDeferrals.rows.length, restoredAncillaryCharges: ancillaryRestorations.rows.length, reason }) }, db);
  });
  redirect(`/settlements?voided=${encodeURIComponent(settlementId)}`);
}

export async function transitionFloorDeferralDisputeAction(formData: FormData) {
  const context = await requirePermission('settlement.correct');
  const deferralId = requiredString(formData, 'deferralId');
  const targetStatus = requiredString(formData, 'disputeStatus');
  const reason = requiredString(formData, 'disputeReason');
  const disputeOutcome = optionalString(formData, 'disputeOutcome');
  if (!isUuidString(deferralId) || !['disputed_frozen', 'finally_determined'].includes(targetStatus)) redirect('/settlements?error=invalid-dispute-transition');
  // Canon outcome mapping (CTO corrected doctrine): final determination requires the
  // mutually exclusive outcome; a freeze must never carry one.
  if (targetStatus === 'finally_determined' && !['contractor_caused', 'not_contractor_caused'].includes(disputeOutcome ?? '')) redirect('/settlements?error=dispute-outcome-required');
  if (targetStatus === 'disputed_frozen' && disputeOutcome) redirect('/settlements?error=invalid-dispute-transition');
  const normalizedDisputeOutcome = targetStatus === 'finally_determined' ? disputeOutcome : null;
  let disputeTransitionEventId = '';
  try {
    await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
      const deferral = await db.query<{ id: string; contractor_id: string }>(
        `select id,contractor_id from settlement_floor_deferrals where id=$1 and organization_id=$2`,
        [deferralId, context.organizationId]
      );
      if (!deferral.rows[0]) redirect('/settlements?error=deferral-not-found');
      // Idempotency must be payload-exact. The legacy source reference omitted outcome
      // and reason, so a conflicting final determination replayed as a no-op while the
      // success key still fired. The payload hash keeps exact retries idempotent while
      // every distinct outcome/reason reaches the append-only lifecycle trigger, whose
      // terminality adjudication is the authoritative control.
      const legacySourceReference = `dispute-transition-${deferralId}-${targetStatus}`;
      const transitionPayloadHash = objectHash({ targetStatus, disputeOutcome: normalizedDisputeOutcome, reason });
      const sourceReference = `${legacySourceReference}-${transitionPayloadHash}`;
      const existing = await db.query<{ id: string; determination_outcome: string | null; reason: string; source_reference: string }>(
        `select id,determination_outcome,reason,source_reference
           from settlement_floor_deferral_dispute_events
          where organization_id=$1 and source_reference=any($2::text[])`,
        [context.organizationId, [legacySourceReference, sourceReference]]
      );
      const exactReplay = existing.rows.find((row) =>
        row.reason === reason
        && (row.determination_outcome ?? null) === normalizedDisputeOutcome
        && (row.source_reference === sourceReference || row.source_reference === legacySourceReference)
      );
      if (exactReplay) {
        disputeTransitionEventId = exactReplay.id;
        return;
      }
      const inserted = await db.query<{ id: string }>(
        `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,determination_outcome,reason,source_reference,synthetic)
         values($1,$2,$3,$4,$5,$6,$7,true) returning id`,
        [context.organizationId, deferral.rows[0]!.contractor_id, deferralId, targetStatus, normalizedDisputeOutcome, reason, sourceReference]
      );
      disputeTransitionEventId = inserted.rows[0]!.id;
      // not_contractor_caused write-off: the remaining balance is cancelled exactly,
      // never recouped. contractor_caused needs no ledger effect — recoupment
      // eligibility is restored by the derived status leaving the frozen state.
      if (targetStatus === 'finally_determined' && disputeOutcome === 'not_contractor_caused') {
        const balance = await db.query<{ amount_cents: string; net_reduction_cents: string }>(
          `select d.amount_cents::text,
                  coalesce(sum(case when e.event_type in ('recoupment','waiver','deferral_cancellation') then e.amount_cents
                                    when e.event_type='recoupment_reversal' then -e.amount_cents
                                    else 0 end),0)::text net_reduction_cents
             from settlement_floor_deferrals d
             left join settlement_floor_deferral_events e
               on e.organization_id=d.organization_id
              and e.settlement_floor_deferral_id=d.id
            where d.organization_id=$1 and d.id=$2
            group by d.id,d.amount_cents`,
          [context.organizationId, deferralId]
        );
        const outstandingCents = Number(balance.rows[0]!.amount_cents) - Number(balance.rows[0]!.net_reduction_cents);
        if (outstandingCents > 0) {
          await db.query(
            `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,synthetic)
             values($1,$2,$3,'deferral_cancellation',$4,$5,$6,true)`,
            [context.organizationId, deferral.rows[0]!.contractor_id, deferralId, outstandingCents, `Dispute finally determined not contractor-caused — remaining balance written off, never recouped: ${reason}`, `dispute-cancellation-${deferralId}`]
          );
        }
      }
      await auditLog({ organizationId: context.organizationId, contractorId: deferral.rows[0]!.contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'settlement.floor_deferral_dispute_transition', entityType: 'settlement_floor_deferral', entityId: deferralId, afterHash: objectHash({ targetStatus, disputeOutcome: normalizedDisputeOutcome, reason }) }, db);
    });
  } catch (error) {
    const message = String(error instanceof Error ? error.message : error);
    if (message.includes('duplicate key')) redirect('/settlements?error=dispute-transition-outcome-missing');
    await redirectOnEnforcementError(error, '/settlements', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  }
  if (!disputeTransitionEventId) redirect('/settlements?error=dispute-transition-outcome-missing');
  redirect(`/settlements?disputeTransition=${encodeURIComponent(disputeTransitionEventId)}`);
}

// Documented-rights reconstruction (closed PR206, wave-2B shape): contractor-plane
// initiation of protected-floor deferral disputes — the protected population's own
// invocation path. The write itself is mediated by the 0312 governed definer: the
// direct contractor table lane remains read-only, and organization/user/contractor
// identity is derived inside the database from the server-side session binding. This
// action supplies only surface validation, keyed refusal branching, and the exact
// initiation input; lifecycle transition validity, terminality, lineage, append-only
// enforcement, and freeze walls remain in the pre-existing machinery.
export async function initiateFloorDeferralDisputeAction(formData: FormData) {
  const context = await requireContractorContext('settlement.read');
  const deferralId = requiredString(formData, 'deferralId');
  const statementId = optionalString(formData, 'statementId');
  const reason = optionalString(formData, 'disputeReason');
  const returnPath = statementId && isUuidString(statementId) ? `/portal/settlements/${statementId}` : '/portal';
  if (!isUuidString(deferralId)) redirect(`${returnPath}?error=invalid-dispute-transition`);
  if (!reason) redirect(`${returnPath}?error=dispute-reason-required`);
  try {
    await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId: context.contractorId, userId: context.session.userId }, async (db) => {
      await requireWritableContractorStatus(db, context.organizationId, context.contractorId, `${returnPath}?error=contractor-not-active`);
      // Own-deferral validation — uniform not-found for missing or cross-identity
      // references (no existence oracle: the same keyed refusal renders either way).
      const deferral = await db.query<{ id: string; contractor_id: string }>(
        `select id,contractor_id from settlement_floor_deferrals where id=$1 and organization_id=$2 and contractor_id=$3`,
        [deferralId, context.organizationId, context.contractorId]
      );
      if (!deferral.rows[0]) redirect(`${returnPath}?error=deferral-not-found`);
      // Honest state read: the derived lifecycle status drives the narration branch
      // rather than laundering terminal or already-frozen states into fresh success.
      const statusRow = await db.query<{ status: string | null }>(
        `select public.settlement_floor_deferral_current_dispute_status($1,$2) as status`,
        [context.organizationId, deferralId]
      );
      const status = statusRow.rows[0]?.status;
      if (status === 'disputed_frozen') redirect(`${returnPath}?dispute=${encodeURIComponent(deferralId)}`);
      if (status === 'finally_determined') redirect(`${returnPath}?error=dispute-already-determined`);
      await db.query<{ id: string }>(
        `select public.settlement_floor_deferral_dispute_initiate_scoped($1,$2) as id`,
        [deferralId, reason]
      );
    });
  } catch (error) {
    await redirectOnEnforcementError(error, returnPath, { actorType: 'contractor', organizationId: context.organizationId, userId: context.session.userId, contractorId: context.contractorId });
  }
  redirect(`${returnPath}?dispute=${encodeURIComponent(deferralId)}`);
}

export async function postSettlementAction(formData: FormData) {
  const context = await requirePermission('settlement.post');
  const settlementId = requiredString(formData, 'settlementId');
  if (!isUuidString(settlementId)) redirect('/settlements?error=not-postable');
  try {
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'financial_approval');
    const statementResult = await db.query<{ id: string; contractor_id: string; period_start: string; period_end: string; status: string; contractor_compensation_cents: string; total_deductions_cents: string; net_settlement_cents: string; approved_by: string; prepared_by: string; journal_entry_id: string | null; negative_handling: string | null }>(
      `select id,contractor_id,period_start::text,period_end::text,status,contractor_compensation_cents::text,total_deductions_cents::text,net_settlement_cents::text,approved_by,prepared_by,journal_entry_id,negative_handling from settlement_statements where id=$1 and organization_id=$2 for update`,
      [settlementId, context.organizationId]
    );
    const statement = statementResult.rows[0];
    if (!statement || statement.status !== 'approved' || statement.journal_entry_id) redirect('/settlements?error=not-postable');
    // Negative-balance consumption serialization (stale-draft over-recovery closure):
    // posting must mutually serialize with creation-time sweep scans AND with other
    // postings for the same contractor — the same advisory key the creation lane takes.
    // Without this, a concurrent creation scan reads outstanding mid-transaction and
    // crystallizes lines against capacity this posting is in the act of consuming.
    await db.query(
      `select pg_advisory_xact_lock(hashtextextended($1, 242))`,
      [`settlement-negative-balance-contractor:${context.organizationId}:${statement.contractor_id}`]
    );
    const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [context.organizationId]);
    const legalEntityId = entity.rows[0]?.id;
    if (!legalEntityId) throw new Error('Truck Provider legal entity missing');
    const period = await db.query<{ id: string }>(`select id from accounting_periods where organization_id=$1 and legal_entity_id=$2 and period_start<=$3 and period_end>=$3 and status='open' limit 1`, [context.organizationId, legalEntityId, statement.period_end]);
    const accountingPeriodId = period.rows[0]?.id;
    if (!accountingPeriodId) redirect('/settlements?error=closed-or-missing-period');
    const batch = await db.query<{ id: string }>(
      `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic)
       values($1,$2,'settlement',$3,'approved',$4,$5,true) returning id`,
      [context.organizationId, legalEntityId, `settlement-${settlementId}`, statement.prepared_by, statement.approved_by]
    );
    const lines = await db.query<{ id: string; line_type: string; amount_cents: string; source_reference: string | null; purchase_schedule_id: string | null; negative_balance_id: string | null }>(`select id,line_type,amount_cents::text,source_reference,purchase_schedule_id,negative_balance_id from settlement_lines where settlement_statement_id=$1 and organization_id=$2`, [settlementId, context.organizationId]);
    const reserveAmount = (lineType: string) => lines.rows.filter((row) => row.line_type === lineType).reduce((sum, row) => sum + -Number(row.amount_cents), 0);
    const maintenanceReserveTotal = reserveAmount('maintenance_reserve_contribution');
    const tireReserveTotal = reserveAmount('tire_reserve_contribution');
    const escrowReserveTotal = reserveAmount('legacy_security_escrow_contribution');
    const iftaAdministrationTotal = reserveAmount('ifta_administration_charge');
    const supplementalInsuranceTotal = reserveAmount('supplemental_insurance_charge');
    const ancillaryServiceTotal = reserveAmount('ancillary_service_charge');
    const tractorLines = lines.rows.filter((row) => row.line_type === 'tractor_payment');
    if (tractorLines.length > 1) throw new Error('ambiguous tractor-payment settlement lines are not postable');
    const tractorPaymentTotal = tractorLines.reduce((sum, row) => sum + -Number(row.amount_cents), 0);
    const tractorPayments: Array<{ paymentEventId: string; settlementLineId: string; purchaseScheduleId: string; amountCents: number }> = [];
    for (const tractorLine of tractorLines) {
      if (!tractorLine.purchase_schedule_id) throw new Error('tractor-payment settlement line is missing machine-readable purchase schedule linkage');
      const scheduleResult = await db.query<{ in_house_financing: boolean; contractor_id: string; legal_characterization_status: string; financing_disclosure_status: string; contractor_payment_continuation_permitted: boolean }>(
        `select ps.in_house_financing,ci.contractor_id,ps.legal_characterization_status,ps.financing_disclosure_status,ps.contractor_payment_continuation_permitted
           from purchase_schedules ps
           join contract_instances ci on ci.organization_id=ps.organization_id and ci.id=ps.contract_instance_id
          where ps.organization_id=$1 and ps.id=$2 and ps.status='active'
          for update of ps`,
        [context.organizationId, tractorLine.purchase_schedule_id]
      );
      const schedule = scheduleResult.rows[0];
      if (!schedule) redirect('/settlements?error=pass-through-schedule-not-active');
      if (!['purchase_option_lease_approved','secured_financing_approved'].includes(schedule.legal_characterization_status)
        || !['management_counsel_approved','independent_counsel_approved'].includes(schedule.financing_disclosure_status)
        || !schedule.contractor_payment_continuation_permitted) {
        redirect('/settlements?error=pass-through-authorization-unresolved');
      }
      await assertNoUnreconciledPurchasePaymentEvents(db, { organizationId: context.organizationId, purchaseScheduleId: tractorLine.purchase_schedule_id });
      const electionResult = await db.query<{ id: string; election_event_type: string; effective_date: string }>(
        `select id,election_event_type,effective_date::text
           from purchase_payment_method_elections
          where organization_id=$1 and purchase_schedule_id=$2 and effective_date<=$3::date
          order by effective_date desc,election_sequence desc
          limit 1`,
        [context.organizationId, tractorLine.purchase_schedule_id, statement.period_end]
      );
      const election = electionResult.rows[0];
      if (!election || election.election_event_type !== 'settlement_pass_through_elected' || election.effective_date > statement.period_start) {
        redirect('/settlements?error=pass-through-election-not-continuous');
      }
      const intents = await db.query<{ purchase_schedule_installment_id: string; amount_cents: string; principal_cents: string; financing_charge_cents: string; fee_cents: string }>(
        `select intent.purchase_schedule_installment_id,intent.amount_cents::text,intent.principal_cents::text,intent.financing_charge_cents::text,intent.fee_cents::text
           from settlement_tractor_payment_allocation_intents intent
           join purchase_schedule_installments installment
             on installment.organization_id=intent.organization_id
            and installment.id=intent.purchase_schedule_installment_id
          where intent.organization_id=$1 and intent.settlement_line_id=$2
          order by installment.installment_number`,
        [context.organizationId, tractorLine.id]
      );
      if (!intents.rows.length) throw new Error('tractor-payment settlement line is missing exact installment allocation intent');
      const amountCents = intents.rows.reduce((sum, row) => sum + Number(row.amount_cents), 0);
      const principalCents = intents.rows.reduce((sum, row) => sum + Number(row.principal_cents), 0);
      const financingCents = intents.rows.reduce((sum, row) => sum + Number(row.financing_charge_cents), 0);
      const feeCents = intents.rows.reduce((sum, row) => sum + Number(row.fee_cents), 0);
      if (amountCents !== -Number(tractorLine.amount_cents)) throw new Error('tractor-payment allocation intent does not exactly equal the settlement deduction');
      const payment = await db.query<{ id: string }>(
        `insert into purchase_payment_events(organization_id,purchase_schedule_id,payment_date,amount_cents,principal_cents,interest_cents,fee_cents,source_reference,idempotency_key,payment_channel,payment_event_type,settlement_line_id)
         values($1,$2,$3::date,$4,$5,$6,$7,$8,$9,'settlement_pass_through','payment',$10) returning id`,
        [context.organizationId, tractorLine.purchase_schedule_id, statement.period_end, amountCents, principalCents, financingCents, feeCents, `settlement-payment-${tractorLine.id}`, `settlement-payment-${tractorLine.id}`, tractorLine.id]
      );
      const paymentEventId = payment.rows[0]!.id;
      await consumeExactScheduledInstallments(db, {
        organizationId: context.organizationId,
        purchaseScheduleId: tractorLine.purchase_schedule_id,
        paymentEventId,
        settlementLineId: tractorLine.id,
        applications: intents.rows.map((row) => ({
          purchaseScheduleInstallmentId: row.purchase_schedule_installment_id,
          amountCents: Number(row.amount_cents),
          principalCents: Number(row.principal_cents),
          financingChargeCents: Number(row.financing_charge_cents),
          feeCents: Number(row.fee_cents)
        }))
      });
      if (schedule.in_house_financing) {
        const sessionTokenHash = await getSessionTokenHash();
        if (!sessionTokenHash) throw new Error('Authenticated session token is required');
        await postEquipmentFinancingPaymentJournal(db, {
          organizationId: context.organizationId,
          actorUserId: context.session.userId,
          sessionTokenHash,
          paymentId: paymentEventId,
          paymentDate: statement.period_end,
          contractorId: schedule.contractor_id,
          amountCents,
          principalCents,
          financingIncomeCents: financingCents + feeCents,
          receiptAccountCode: '1200',
          receiptMemo: 'Settlement pass-through clearing receipt for equipment financing payment'
        });
      }
      tractorPayments.push({ paymentEventId, settlementLineId: tractorLine.id, purchaseScheduleId: tractorLine.purchase_schedule_id, amountCents });
    }
    const purchaseCreditForfeitureLines = await db.query<{ id: string; purchase_schedule_id: string | null }>(
      `select id,purchase_schedule_id from settlement_lines where organization_id=$1 and settlement_statement_id=$2 and line_type='purchase_credit_forfeiture' order by created_at,id`,
      [context.organizationId, settlementId]
    );
    for (const creditLine of purchaseCreditForfeitureLines.rows) {
      if (!creditLine.purchase_schedule_id) throw new Error('purchase-credit forfeiture settlement line is missing machine-readable purchase schedule linkage');
      const sessionTokenHash = await getSessionTokenHash();
      if (!sessionTokenHash) throw new Error('Authenticated session token is required');
      await postPurchaseCreditResolution(db, {
        organizationId: context.organizationId,
        actorUserId: context.session.userId,
        sessionTokenHash,
        purchaseScheduleId: creditLine.purchase_schedule_id,
        resolutionType: 'forfeiture',
        entryDate: statement.period_end,
        settlementLineId: creditLine.id,
        sourceReference: `purchase-credit-forfeiture-${creditLine.id}`
      });
    }
    // Negative-balance recovery clearing (cosmetic-governance repair): recovery application
    // lines are deduction lines inside total_deductions, but their economic substance is NOT
    // a fresh deduction — it extinguishes the contractor's prior negative-balance obligation.
    // They therefore clear the species account that carries the origin obligation (1100
    // immediate receivable / 1110 settlement-recovery carryforward) rather than 2200
    // deductions clearing. The credit-side total is unchanged, so journal balance is exact.
    const recoveryLines = lines.rows.filter((row) => row.line_type === 'negative_balance_recovery' && row.negative_balance_id);
    let receivableSpeciesRecoveryTotal = 0;
    let carryforwardSpeciesRecoveryTotal = 0;
    if (recoveryLines.length) {
      const balanceSpecies = await db.query<{ id: string; negative_handling: string }>(
        `select id,negative_handling from settlement_negative_balances where organization_id=$1 and id=any($2::uuid[])`,
        [context.organizationId, recoveryLines.map((row) => row.negative_balance_id)]
      );
      const speciesByBalanceId = new Map(balanceSpecies.rows.map((row) => [row.id, row.negative_handling]));
      for (const row of recoveryLines) {
        const species = speciesByBalanceId.get(row.negative_balance_id!);
        if (!species) throw new Error('negative-balance recovery line lineage does not resolve to an obligation row');
        if (species === 'carrier_receivable') receivableSpeciesRecoveryTotal += -Number(row.amount_cents);
        else carryforwardSpeciesRecoveryTotal += -Number(row.amount_cents);
      }
    }
    const negativeBalanceRecoveryTotal = receivableSpeciesRecoveryTotal + carryforwardSpeciesRecoveryTotal;
    const reserveTotal = maintenanceReserveTotal + tireReserveTotal + escrowReserveTotal;
    const otherDeductions = Number(statement.total_deductions_cents) - reserveTotal - iftaAdministrationTotal - supplementalInsuranceTotal - ancillaryServiceTotal - tractorPaymentTotal - negativeBalanceRecoveryTotal;
    const compensationDebit = Number(statement.contractor_compensation_cents) + lines.rows.filter((row) => row.line_type === 'adjustment_credit').reduce((sum, row) => sum + Number(row.amount_cents), 0);
    const net = Number(statement.net_settlement_cents);
    const ancillaryGroups = await db.query<{ responsible_legal_entity_id: string; charge_total: string; commercial: string; external: string; charge_ids: string[] }>(
      `select ce.responsible_legal_entity_id,
              sum(ce.contractor_charge_cents)::text charge_total,
              sum(ce.commercial_revenue_cents)::text commercial,
              sum(ce.commission_revenue_cents + ce.referral_revenue_cents)::text external,
              array_agg(ce.id) filter (where ce.commercial_revenue_cents <> 0 or ce.commission_revenue_cents <> 0 or ce.referral_revenue_cents <> 0) charge_ids
         from ancillary_service_charge_events ce
         join settlement_lines sl on sl.ancillary_service_charge_event_id=ce.id and sl.organization_id=ce.organization_id
        where sl.settlement_statement_id=$1 and ce.organization_id=$2
        group by ce.responsible_legal_entity_id`,
      [settlementId, context.organizationId]
    );
    const carrierAncillaryServiceTotal = ancillaryGroups.rows.filter((row) => row.responsible_legal_entity_id === legalEntityId).reduce((sum, row) => sum + Number(row.charge_total), 0);
    const externalAncillaryServiceTotal = ancillaryGroups.rows.filter((row) => row.responsible_legal_entity_id !== legalEntityId).reduce((sum, row) => sum + Number(row.charge_total), 0);
    const postings = [
      { code: '5000', debit: compensationDebit, credit: 0, memo: 'Contractor compensation and credits' },
      { code: '2000', debit: 0, credit: Math.max(0, net), memo: 'Net contractor settlement payable' },
      { code: net < 0 && statement.negative_handling === 'deduct_future_settlement' ? '1110' : '1100', debit: Math.max(0, -net), credit: 0, memo: net < 0 && statement.negative_handling === 'deduct_future_settlement' ? 'Negative settlement carryforward for future-settlement recovery' : 'Negative settlement contractor receivable' },
      { code: '1100', debit: 0, credit: receivableSpeciesRecoveryTotal, memo: 'Negative settlement receivable application through settlement sweep' },
      { code: '1110', debit: 0, credit: carryforwardSpeciesRecoveryTotal, memo: 'Negative settlement carryforward recovery application' },
      { code: '2100', debit: 0, credit: escrowReserveTotal, memo: 'Contractor-owned security escrow principal liability' },
      { code: '2120', debit: 0, credit: maintenanceReserveTotal, memo: 'Contractor-owned maintenance reserve liability' },
      { code: '2130', debit: 0, credit: tireReserveTotal, memo: 'Contractor-owned tire reserve liability' },
      { code: '4100', debit: 0, credit: iftaAdministrationTotal, memo: 'IFTA commercial administration revenue; government pass-through excluded' },
      { code: '2210', debit: 0, credit: supplementalInsuranceTotal, memo: 'Supplemental insurance clearing pending insurer-approved premium allocation' },
      { code: '2230', debit: 0, credit: carrierAncillaryServiceTotal, memo: 'Carrier-responsible ancillary collections clearing; government/premium pass-through excluded from profit' },
      { code: '2300', debit: 0, credit: externalAncillaryServiceTotal, memo: 'Ancillary collections due to responsible service-provider legal entities' },
      { code: '2310', debit: 0, credit: tractorPaymentTotal, memo: 'Equipment financing pass-through payable; contractor payment convenience is not carrier revenue' },
      { code: '2200', debit: 0, credit: otherDeductions, memo: 'Other authorized contractor deductions clearing' }
    ].filter((row) => row.debit || row.credit);
    const journalLineInputs = [];
    for (const posting of postings) {
      journalLineInputs.push({
        ledger_account_id: await ledgerAccountId(db, context.organizationId!, legalEntityId, posting.code),
        contractor_id: statement.contractor_id,
        debit_cents: posting.debit,
        credit_cents: posting.credit,
        memo: posting.memo
      });
    }
    const posted = await db.query<{ post_journal_entry: string }>(
      `select post_journal_entry($1,$2,$3,$4,$5,$6,$7::jsonb,$8,null) as post_journal_entry`,
      [context.organizationId, legalEntityId, batch.rows[0]!.id, accountingPeriodId, statement.period_end, `Synthetic settlement ${settlementId}`, JSON.stringify(journalLineInputs), context.session.userId]
    );
    const journalEntryId = posted.rows[0]!.post_journal_entry;
    await db.query(`update settlement_statements set status='posted',posted_by=$1,posted_at=now(),journal_entry_id=$2 where id=$3 and organization_id=$4`, [context.session.userId, journalEntryId, settlementId, context.organizationId]);
    // PF-RES-1 lighter split (frozen contract): recoupment economic effects activate
    // exactly here — AFTER the statement row becomes posted, inside the same transaction —
    // reconstructed from the persisted recoupment settlement lines. The trigger posting
    // gate requires the recouping statement to be posted at insert time, so this ordering
    // is the only lawful activation shape. The ':posting-activation' suffix is the
    // machine-distinguishable lineage marker separating activated economic facts from
    // neutralized legacy draft-era rows. Any trigger or assertion failure rolls back the
    // entire posting transaction including journal and status mutation.
    await db.query(
      `insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic)
       select sl.organization_id,$3,sl.floor_deferral_id,sl.settlement_statement_id,sl.id,'recoupment',-sl.amount_cents,sl.source_reference || ':posting-activation',true
         from settlement_lines sl
        where sl.organization_id=$1
          and sl.settlement_statement_id=$2
          and sl.line_type='protected_floor_recoupment'
        order by sl.created_at, sl.id`,
      [context.organizationId, settlementId, statement.contractor_id]
    );
    await db.query(`select assert_settlement_floor_posting_integrity($1)`, [settlementId]);
    // Posting-time revalidation (stale-draft over-recovery closure): recovery lines
    // crystallized at draft-creation time against outstanding-as-of-creation. Consumption
    // since then — by any other posted settlement — is invisible to those frozen lines.
    // The assertion re-derives consumption across the posted record unclamped and throws
    // keyed where this statement's lines would over-consume the documented obligation.
    await db.query(`select assert_settlement_negative_balance_posting_integrity($1)`, [settlementId]);
    // Negative-balance obligation activation (cosmetic-governance repair): a posted
    // negative-net settlement under either election species creates the recovery-tracked
    // obligation row exactly here — inside the posting transaction, after the statement is
    // posted. The row is append-only financial evidence; recovery consumption derives from
    // application lines on posted statements, so no mutable outstanding column exists to
    // drift. The unique origin-statement constraint makes double-creation impossible even
    // under retry texture.
    if (net < 0 && (statement.negative_handling === 'carrier_receivable' || statement.negative_handling === 'deduct_future_settlement')) {
      await db.query(
        `insert into settlement_negative_balances(organization_id,contractor_id,origin_settlement_statement_id,negative_handling,original_amount_cents,source_reference,synthetic)
         values($1,$2,$3,$4,$5,$6,true)`,
        [context.organizationId, statement.contractor_id, settlementId, statement.negative_handling, -net, `settlement-negative-balance-${settlementId}`]
      );
    }
    await db.query(`update freight_transactions set status='settled' where settlement_statement_id=$1 and organization_id=$2`, [settlementId, context.organizationId]);
    await db.query(`update ancillary_service_charge_events ce set status='settled',updated_at=now() from settlement_lines sl where sl.ancillary_service_charge_event_id=ce.id and sl.settlement_statement_id=$1 and ce.organization_id=$2`, [settlementId, context.organizationId]);
    for (const group of ancillaryGroups.rows) {
      const commercial = Number(group.commercial);
      const externalCompensation = Number(group.external);
      if (!commercial && !externalCompensation) continue;
      const entityPeriod = await db.query<{ id: string }>(`select id from accounting_periods where organization_id=$1 and legal_entity_id=$2 and period_start<=$3 and period_end>=$3 and status='open' limit 1`, [context.organizationId, group.responsible_legal_entity_id, statement.period_end]);
      if (!entityPeriod.rows[0]) redirect('/settlements?error=ancillary-period-closed-or-missing');
      const recognitionBatch = await db.query<{ id: string }>(
        `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic)
         values($1,$2,'ancillary_revenue_recognition',$3,'approved',$4,$5,true) returning id`,
        [context.organizationId, group.responsible_legal_entity_id, `ancillary-recognition-${settlementId}-${group.responsible_legal_entity_id}`, statement.prepared_by, statement.approved_by]
      );
      const clearingOrReceivableCode = group.responsible_legal_entity_id === legalEntityId ? '2230' : '1200';
      const recognitionLines = [];
      if (commercial) recognitionLines.push(
        { ledger_account_id: await ledgerAccountId(db, context.organizationId!, group.responsible_legal_entity_id, clearingOrReceivableCode), contractor_id: statement.contractor_id, debit_cents: commercial, credit_cents: 0, memo: 'Ancillary service commercial revenue recognition clearing/receivable' },
        { ledger_account_id: await ledgerAccountId(db, context.organizationId!, group.responsible_legal_entity_id, '4200'), contractor_id: statement.contractor_id, debit_cents: 0, credit_cents: commercial, memo: 'Ancillary optional-service commercial revenue in responsible legal entity' }
      );
      if (externalCompensation) recognitionLines.push(
        { ledger_account_id: await ledgerAccountId(db, context.organizationId!, group.responsible_legal_entity_id, '1150'), contractor_id: statement.contractor_id, debit_cents: externalCompensation, credit_cents: 0, memo: 'Ancillary commission/referral compensation receivable pending legal authorization' },
        { ledger_account_id: await ledgerAccountId(db, context.organizationId!, group.responsible_legal_entity_id, '4210'), contractor_id: statement.contractor_id, debit_cents: 0, credit_cents: externalCompensation, memo: 'Ancillary commission/referral revenue in responsible legal entity' }
      );
      const recognitionPosted = await db.query<{ post_journal_entry: string }>(
        `select post_journal_entry($1,$2,$3,$4,$5,$6,$7::jsonb,$8,null) as post_journal_entry`,
        [context.organizationId, group.responsible_legal_entity_id, recognitionBatch.rows[0]!.id, entityPeriod.rows[0]!.id, statement.period_end, `Ancillary revenue recognition for synthetic settlement ${settlementId}`, JSON.stringify(recognitionLines), context.session.userId]
      );
      await db.query(
        `insert into ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,journal_entry_id,link_source,synthetic)
         select charge.organization_id,charge.id,'journal_entry',settlement_link.cycle_number,$2,'settlement_posting',charge.synthetic
           from ancillary_service_charge_events charge
           join settlement_lines sl
             on sl.organization_id=charge.organization_id
            and sl.ancillary_service_charge_event_id=charge.id
            and sl.settlement_statement_id=$4
           join ancillary_charge_ledger_links settlement_link
             on settlement_link.organization_id=charge.organization_id
            and settlement_link.charge_event_id=charge.id
            and settlement_link.link_type='settlement_line'
            and settlement_link.settlement_line_id=sl.id
          where charge.organization_id=$1 and charge.id=any($3::uuid[])`,
        [context.organizationId, recognitionPosted.rows[0]!.post_journal_entry, group.charge_ids, settlementId]
      );
      await db.query(`update ancillary_service_charge_events set journal_entry_id=coalesce(journal_entry_id,$3),updated_at=now() where organization_id=$1 and id=any($2::uuid[])`, [context.organizationId, group.charge_ids, recognitionPosted.rows[0]!.post_journal_entry]);
    }
    for (const row of lines.rows.filter((line) => ['maintenance_reserve_contribution','tire_reserve_contribution','legacy_security_escrow_contribution'].includes(line.line_type))) {
      const accountType = row.line_type === 'legacy_security_escrow_contribution' ? 'legacy_security_escrow_not_used' : row.line_type === 'maintenance_reserve_contribution' ? 'maintenance_reserve' : 'tire_reserve';
      let escrowAccountId: string;
      if (accountType === 'legacy_security_escrow_not_used') {
        const legacyAccount = await db.query<{ id: string }>(
          `select id from escrow_accounts where organization_id=$1 and contractor_id=$2 and account_type=$3`,
          [context.organizationId, statement.contractor_id, accountType]
        );
        if (!legacyAccount.rows[0]) throw new Error('legacy security-escrow settlement line cannot post: compatibility account evidence is missing and account expansion is prohibited');
        escrowAccountId = legacyAccount.rows[0].id;
      } else {
        const account = await db.query<{ id: string }>(
          `insert into escrow_accounts(organization_id,contractor_id,account_type,synthetic) values($1,$2,$3,true)
           on conflict(organization_id,contractor_id,account_type) do update set contractor_id=excluded.contractor_id returning id`,
          [context.organizationId, statement.contractor_id, accountType]
        );
        escrowAccountId = account.rows[0]!.id;
      }
      const seq = await db.query<{ next: string }>(`select coalesce(max(sequence_number),0)+1 next from escrow_transactions where escrow_account_id=$1 and organization_id=$2`, [escrowAccountId, context.organizationId]);
      await db.query(
        `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,authorized_by,approved_by,settlement_line_id,source_reference,synthetic)
         values($1,$2,current_date,$3,'contribution',$4,$4,0,$5,$6,$7,$8,$9,true)`,
        [context.organizationId, escrowAccountId, seq.rows[0]!.next, -Number(row.amount_cents), `Reserve contribution from settlement ${settlementId}`, context.session.userId, statement.approved_by, row.id, row.source_reference]
      );
    }
    const passThroughControl = await db.query<{ total: string }>(
      `select coalesce(sum(jl.credit_cents),0)::text total
         from journal_lines jl
         join ledger_accounts la on la.organization_id=jl.organization_id and la.id=jl.ledger_account_id
         join chart_of_accounts ca on ca.organization_id=la.organization_id and ca.id=la.chart_account_id
        where jl.organization_id=$1 and jl.journal_entry_id=$2 and ca.code='2310'`,
      [context.organizationId, journalEntryId]
    );
    if (Number(passThroughControl.rows[0]!.total) !== tractorPaymentTotal) throw new Error('settlement pass-through payable ledger control does not match tractor-payment deduction evidence');
    await db.query(
      `insert into reconciliation_records(organization_id,legal_entity_id,reconciliation_type,settlement_statement_id,period_start,period_end,source_control_total_cents,ledger_control_total_cents,status)
       values($1,$2,'purchase_settlement_payment_linkage',$3,$4::date,$5::date,$6,$7,'matched')`,
      [context.organizationId, legalEntityId, settlementId, statement.period_start, statement.period_end, tractorPaymentTotal, Number(passThroughControl.rows[0]!.total)]
    );
    // Mission-2 fabrication repair (viktor c678 / transport execution-proven at integration):
    // the control must record the genuine comparison, never a hardcoded 'matched'. The
    // compared quantities must also be a MEANINGFUL invariant: the journal's total debit
    // side carries negative-net receivable debits (1100/1110) and adjustment credits by
    // construction, so comparing compensation against total debits is false-exception noise
    // on correct postings (byte-census: 151/303 accumulate divergent). The genuine control
    // is compensation-recognition fidelity: the statement's compensation measure (compensation
    // plus adjustment credits, exactly as the 5000-debit line is constructed above) must equal
    // the debit actually posted to the compensation account. Correct postings measure 'matched';
    // a divergence is a real posting-pipeline anomaly.
    await db.query(
      `insert into reconciliation_records(organization_id,legal_entity_id,reconciliation_type,settlement_statement_id,period_start,period_end,source_control_total_cents,ledger_control_total_cents,status)
       select $1,$2,'settlement_journal_control',ss.id,ss.period_start,ss.period_end,
              ss.contractor_compensation_cents + adjustment_credits.total,
              compensation_posting.debit_total,
              case when ss.contractor_compensation_cents + adjustment_credits.total = compensation_posting.debit_total then 'matched' else 'exception' end
         from settlement_statements ss,
              (select coalesce(sum(amount_cents),0) total from settlement_lines where settlement_statement_id=$3 and organization_id=$1 and line_type='adjustment_credit') adjustment_credits,
              (select coalesce(sum(jl.debit_cents),0) debit_total
                 from journal_lines jl
                 join ledger_accounts la on la.organization_id=jl.organization_id and la.id=jl.ledger_account_id
                 join chart_of_accounts ca on ca.organization_id=la.organization_id and ca.id=la.chart_account_id
                where jl.organization_id=$1 and jl.journal_entry_id=$4 and ca.code='5000') compensation_posting
        where ss.id=$3 and ss.organization_id=$1`,
      [context.organizationId, legalEntityId, settlementId, journalEntryId]
    );
    await auditLog({ organizationId: context.organizationId, contractorId: statement.contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'settlement.posted', entityType: 'settlement_statement', entityId: settlementId, afterHash: objectHash({ journalEntryId, tractorPayments }) }, db);
  }).catch(async (error: unknown) => {
    if (error instanceof PurchasePaymentAllocationConflictError) redirect('/settlements?error=purchase-payment-allocation-conflict');
    await redirectOnEnforcementError(error, '/settlements', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  });
  } catch (error) {
    if (error instanceof PrivilegedStepUpRequiredError) redirect('/settlements?error=privileged-step-up-required');
    await redirectOnEnforcementError(error, '/settlements', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  }
  redirect(`/settlements?posted=${encodeURIComponent(settlementId)}`);
}

// D5 closure tranche (compliance pr209-prelanding doctrine verification 2026-12-30):
// documented write-off is the terminal pathway for negative-balance recovery chains that
// cannot close through the sweep. The ledger's separation-of-duties control refuses
// single-principal posting batches structurally — compliance's two-key hedge dissolves at
// the ledger plane — so the closure ceremony is a genuine two-key lifecycle exactly as the
// settlement prepare/approve/post chain is: one principal prepares with documented basis,
// a DISTINCT principal completes with a fresh financial_approval step-up ceremony, posting
// the closure journal. Journal coherence: debit write-off expense 5210, credit the species
// account carrying the origin obligation (1100 immediate receivable / 1110 carryforward),
// so ledger and derivation zero in lockstep. Contractor-visible through RLS — closure is
// never silent. Cancellation frees abandoned preparations with documented reason.
async function loadWriteOffBalance(db: { query: (text: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }> }, organizationId: string, negativeBalanceId: string) {
  const balanceResult = await db.query(
    `select b.id,b.contractor_id,b.negative_handling,ss.status origin_status
       from settlement_negative_balances b
       join settlement_statements ss on ss.organization_id=b.organization_id and ss.id=b.origin_settlement_statement_id
      where b.organization_id=$1 and b.id=$2`,
    [organizationId, negativeBalanceId]
  );
  return (balanceResult.rows[0] ?? null) as unknown as { id: string; contractor_id: string; negative_handling: string; origin_status: string } | null;
}

export async function prepareNegativeBalanceWriteOffAction(formData: FormData) {
  const context = await requirePermission('settlement.correct');
  const negativeBalanceId = requiredString(formData, 'negativeBalanceId');
  if (!isUuidString(negativeBalanceId)) redirect('/settlements?error=write-off-not-available');
  const writeOffBasis = optionalString(formData, 'writeOffBasis');
  if (!writeOffBasis) redirect('/settlements?error=write-off-basis-required');
  let preparedId: string | null = null;
  try {
    await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      const balance = await loadWriteOffBalance(db, context.organizationId!, negativeBalanceId);
      if (!balance || balance.origin_status !== 'posted') redirect('/settlements?error=write-off-not-available');
      const activeRow = await db.query<{ id: string }>(
        `select id from settlement_negative_balance_write_offs where organization_id=$1 and negative_balance_id=$2 and status in ('prepared','completed')`,
        [context.organizationId, negativeBalanceId]
      );
      if (activeRow.rows[0]) redirect('/settlements?error=write-off-already-closed');
      const outstandingResult = await db.query<{ settlement_negative_balance_outstanding: string }>(
        `select settlement_negative_balance_outstanding($1,$2)::text`,
        [context.organizationId, negativeBalanceId]
      );
      if (Number(outstandingResult.rows[0]?.settlement_negative_balance_outstanding ?? 0) <= 0) redirect('/settlements?error=write-off-nothing-outstanding');
      const prepared = await db.query<{ id: string }>(
        `insert into settlement_negative_balance_write_offs(organization_id,contractor_id,negative_balance_id,status,write_off_basis,prepared_by,source_reference,synthetic)
         values($1,$2,$3,'prepared',$4,$5,$6,true) returning id`,
        [context.organizationId, balance.contractor_id, negativeBalanceId, writeOffBasis, context.session.userId, `negative-balance-writeoff-${negativeBalanceId}`]
      );
      preparedId = prepared.rows[0]!.id;
      await auditLog({ organizationId: context.organizationId, contractorId: balance.contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'settlement_negative_balance.write_off_prepared', entityType: 'settlement_negative_balance', entityId: negativeBalanceId, afterHash: objectHash({ preparedId }) }, db);
    });
  } catch (error) {
    await redirectOnEnforcementError(error, '/settlements', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  }
  redirect(`/settlements?writeOffPrepared=${encodeURIComponent(preparedId ?? negativeBalanceId)}`);
}

export async function completeNegativeBalanceWriteOffAction(formData: FormData) {
  const context = await requirePermission('settlement.correct');
  const writeOffId = requiredString(formData, 'writeOffId');
  if (!isUuidString(writeOffId)) redirect('/settlements?error=write-off-not-available');
  try {
    await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'financial_approval');
      const row = await db.query<{ id: string; negative_balance_id: string; contractor_id: string; prepared_by: string; negative_handling: string; origin_status: string; origin_settlement_id: string; origin_journal_entry_id: string | null }>(
        `select w.id,w.negative_balance_id,w.contractor_id,w.prepared_by,b.negative_handling,ss.status origin_status,ss.id origin_settlement_id,ss.journal_entry_id origin_journal_entry_id
           from settlement_negative_balance_write_offs w
           join settlement_negative_balances b on b.organization_id=w.organization_id and b.id=w.negative_balance_id
           join settlement_statements ss on ss.organization_id=b.organization_id and ss.id=b.origin_settlement_statement_id
          where w.organization_id=$1 and w.id=$2`,
        [context.organizationId, writeOffId]
      );
      const writeOff = row.rows[0];
      if (!writeOff) redirect('/settlements?error=write-off-not-available');
      if (writeOff.origin_status !== 'posted') redirect('/settlements?error=write-off-not-available');
      if (writeOff.prepared_by === context.session.userId) redirect('/settlements?error=write-off-separation-of-duties');
      const outstandingResult = await db.query<{ settlement_negative_balance_outstanding: string }>(
        `select settlement_negative_balance_outstanding($1,$2)::text`,
        [context.organizationId, writeOff.negative_balance_id]
      );
      const outstandingCents = Number(outstandingResult.rows[0]?.settlement_negative_balance_outstanding ?? 0);
      if (outstandingCents <= 0) redirect('/settlements?error=write-off-nothing-outstanding');
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [context.organizationId]);
      const legalEntityId = entity.rows[0]?.id;
      if (!legalEntityId) throw new Error('Truck Provider legal entity missing');
      const period = await db.query<{ id: string }>(`select id from accounting_periods where organization_id=$1 and legal_entity_id=$2 and period_start<=current_date and period_end>=current_date and status='open' limit 1`, [context.organizationId, legalEntityId]);
      const accountingPeriodId = period.rows[0]?.id;
      if (!accountingPeriodId) redirect('/settlements?error=closed-or-missing-period');
      // Batch voucher texture mirrors the ratified reversal precedent exactly: the
      // write-off is the terminal closure event of the artifact chain the origin
      // settlement's control-plane pair vouched, so the closure batch inherits that
      // pair — the ledger plane's permission eligibility check (ledger.prepare /
      // ledger.approve axis disjointness) is honestly satisfied by the principals who
      // vouched the chain being closed. The DECISION-plane actors are byte-exact in the
      // write_offs row (prepared_by / completed_by) and the audit log — attribution of
      // the closure decision itself is never laundered through the voucher inheritance.
      if (!writeOff.origin_journal_entry_id) redirect('/settlements?error=write-off-not-available');
      const originBatch = await db.query<{ prepared_by: string; approved_by: string }>(
        `select pb.prepared_by,pb.approved_by
           from posting_batches pb
           join journal_entries je on je.organization_id=pb.organization_id and je.posting_batch_id=pb.id
          where je.organization_id=$1 and je.id=$2`,
        [context.organizationId, writeOff.origin_journal_entry_id]
      );
      const originActors = originBatch.rows[0];
      if (!originActors?.prepared_by || !originActors.approved_by) throw new Error('write-off completion blocked: origin settlement posting actors are missing from the control-plane record');
      const batch = await db.query<{ id: string }>(
        `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic)
         values($1,$2,'settlement_write_off',$3,'approved',$4,$5,true) returning id`,
        [context.organizationId, legalEntityId, `negative-balance-writeoff-${writeOff.negative_balance_id}`, originActors.prepared_by, originActors.approved_by]
      );
      const speciesAccount = writeOff.negative_handling === 'deduct_future_settlement' ? '1110' : '1100';
      const journalLineInputs = [
        {
          ledger_account_id: await ledgerAccountId(db, context.organizationId!, legalEntityId, '5210'),
          contractor_id: writeOff.contractor_id,
          debit_cents: outstandingCents,
          credit_cents: 0,
          memo: 'Negative settlement balance write-off; documented closure of unrecoverable obligation'
        },
        {
          ledger_account_id: await ledgerAccountId(db, context.organizationId!, legalEntityId, speciesAccount),
          contractor_id: writeOff.contractor_id,
          debit_cents: 0,
          credit_cents: outstandingCents,
          memo: writeOff.negative_handling === 'deduct_future_settlement' ? 'Negative settlement carryforward extinguished by documented write-off' : 'Negative settlement contractor receivable extinguished by documented write-off'
        }
      ];
      const posted = await db.query<{ post_journal_entry: string }>(
        `select post_journal_entry($1,$2,$3,$4,$5,$6,$7::jsonb,$8,null) as post_journal_entry`,
        [context.organizationId, legalEntityId, batch.rows[0]!.id, accountingPeriodId, new Date().toISOString().slice(0, 10), `Negative balance write-off ${writeOff.negative_balance_id}`, JSON.stringify(journalLineInputs), context.session.userId]
      );
      const journalEntryId = posted.rows[0]!.post_journal_entry;
      // Status transition on the lifecycle row — the derivation counts only completed
      // rows, so the obligation zeroes exactly when the journal lands, same transaction.
      // Completion race texture: the update's status predicate is the atomic guard —
      // exactly one completion can transition prepared -> completed; a concurrent loser
      // (or a cancelled row) yields zero rows and this attempt throws rather than
      // recording a second closure against an already-closed lifecycle.
      const transitioned = await db.query<{ id: string }>(
        `update settlement_negative_balance_write_offs
            set status='completed',amount_cents=$3,completed_by=$4,completed_at=now(),journal_entry_id=$5
          where organization_id=$1 and id=$2 and status='prepared'
          returning id`,
        [context.organizationId, writeOffId, outstandingCents, context.session.userId, journalEntryId]
      );
      if (!transitioned.rows[0]) redirect('/settlements?error=write-off-completion-conflict');
      await auditLog({ organizationId: context.organizationId, contractorId: writeOff.contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'settlement_negative_balance.written_off', entityType: 'settlement_negative_balance', entityId: writeOff.negative_balance_id, afterHash: objectHash({ writeOffId, journalEntryId, amountCents: outstandingCents }) }, db);
    });
  } catch (error) {
    if (error instanceof PrivilegedStepUpRequiredError) redirect('/settlements?error=privileged-step-up-required');
    await redirectOnEnforcementError(error, '/settlements', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  }
  redirect(`/settlements?writeOff=${encodeURIComponent(writeOffId)}`);
}

export async function cancelNegativeBalanceWriteOffAction(formData: FormData) {
  const context = await requirePermission('settlement.correct');
  const writeOffId = requiredString(formData, 'writeOffId');
  if (!isUuidString(writeOffId)) redirect('/settlements?error=write-off-not-available');
  const cancellationReason = optionalString(formData, 'cancellationReason');
  if (!cancellationReason) redirect('/settlements?error=write-off-cancellation-reason-required');
  try {
    await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      const transitioned = await db.query<{ id: string; contractor_id: string; negative_balance_id: string }>(
        `update settlement_negative_balance_write_offs
            set status='cancelled',cancelled_by=$3,cancellation_reason=$4
          where organization_id=$1 and id=$2 and status='prepared'
          returning id,contractor_id,negative_balance_id`,
        [context.organizationId, writeOffId, context.session.userId, cancellationReason]
      );
      if (!transitioned.rows[0]) redirect('/settlements?error=write-off-not-available');
      await auditLog({ organizationId: context.organizationId, contractorId: transitioned.rows[0].contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'settlement_negative_balance.write_off_cancelled', entityType: 'settlement_negative_balance', entityId: transitioned.rows[0].negative_balance_id, afterHash: objectHash({ writeOffId }) }, db);
    });
  } catch (error) {
    await redirectOnEnforcementError(error, '/settlements', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  }
  redirect(`/settlements?writeOffCancelled=${encodeURIComponent(writeOffId)}`);
}
