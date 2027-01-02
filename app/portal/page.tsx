import { randomUUID } from 'node:crypto';
import { isUuidString } from '@/lib/validation-guards';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionUser, getUserContext } from '@/lib/auth/session';
import { withDbContext } from '@/lib/db';
import { logoutAction } from '@/lib/actions/auth';
import { submitContractorDisputeAction } from '@/lib/actions/lifecycle';
import { electOptionalServiceAction } from '@/lib/actions/ancillary';
import { formatCents, purchaseScheduleSummary } from '@/lib/lifecycle';
import { effectiveComplianceStatus, verificationAgeText } from '@/lib/compliance-display';
import { calculateContractorWeeklyFinancialMeasures } from '@/lib/contractor-earnings';
import { ancillaryTermsDisclosureHash, ancillaryTermsSourceFromDb } from '@/lib/ancillary/terms';
import { buttonClass, Card, DataTable, Field, inputClass, MetricCard, Pill, secondaryButtonClass } from '@/components/ui/primitives';
import { AutosavedTextarea } from '@/components/ui/autosaved-textarea';
import { ValidatedInput } from '@/components/ui/validated-input';
import { Banknote, CalendarClock, CircleDollarSign, FileText, GaugeCircle, LifeBuoy, ShieldCheck, Truck, WalletCards, Wrench } from 'lucide-react';
import { PermissionRefusalBanner } from '@/components/permission-refusal-banner';

// Protected-party-altitude refusal narration: every emission key in
// lib/actions/ancillary.ts maps to truthful contractor-facing copy. The consent
// ceremony's protective refusals ARE the protection — a silent refusal is zero
// information transfer and reduces the ceremony to zero effect (wave-2A doctrine).
// Two copy classes: refusal-definite keys assert nothing was saved; outcome-uncertain
// keys (retry/conflict paths where a record may already exist) never fabricate the
// write state and direct the contractor to inspect their own election record first.
// The fallback for unmapped future keys is the outcome-uncertain class — the only
// universally truthful statement for an unknown refusal path.
const portalAncillaryRefusalCopy: Record<string, string> = {
  'terms-disclosure-invalid': 'The service terms disclosure could not be verified. Nothing was saved. Reload this page, review the current terms, and elect again.',
  'affirmative-election-required': 'Your affirmative election confirmation is required before an optional service can be elected. Nothing was saved. Review the terms and check the election confirmation box to proceed.',
  'contractor-context-required': 'Your contractor account context could not be determined. Nothing was saved. Contact support if this continues.',
  'service-not-found': 'The selected service could not be found. Nothing was saved.',
  'invalid-effective-start': 'The requested start date is not a valid date. Nothing was saved.',
  'election-request-key-invalid': 'This election form\'s submission reference is missing or invalid. Nothing was saved. Reload this page, review the current terms, and elect again.',
  'approved-service-price-version-not-found': 'No currently approved price version exists for this service, so it cannot be elected yet. Nothing was saved. Contact support before electing this service.',
  'terms-changed-reconfirm': 'The terms for this service changed since you last reviewed them. Nothing was saved. Review the updated terms shown now and confirm your election again.',
  'contractor-not-found': 'Your contractor record could not be found. Nothing was saved. Contact support if this continues.',
  'duplicate-service-or-included-service-election': 'This service — or a service that already includes it — is already elected on your record. Nothing was saved.',
  'duplicate-election-key-conflict': 'A previous election attempt may already be recorded with different details. Check your elections below before retrying — do not resubmit the same election.',
  'election-retry-outcome-not-found': 'The outcome of a previous election attempt could not be determined. Check your elections below before retrying — a record may already exist.'
};
const portalAncillaryRefusalFallback = 'The election could not be completed as submitted. Check your elections below before retrying.';

export default async function ContractorPortalPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const session = await getSessionUser();
  if (!session) redirect('/login');
  if ((session.mfaRequired || session.mfaEnabled) && !session.mfaVerified) redirect('/mfa-setup');
  const context = await getUserContext(session.userId, session.selectedOrganizationId);
  const contractorIdentityCount = context.roles.includes('contractor') ? context.contractorIds.length : 0;
  const contractorId = contractorIdentityCount === 1 ? context.contractorIds[0] : undefined;
  const contractorData = contractorId && context.organizationId ? await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId }, async (db) => {
    const contractor = await db.query(`select legal_name,status,synthetic,activated_at::text from contractors where id=$1 and organization_id=$2`, [contractorId, context.organizationId]);
    const assignments = await db.query(`select eu.unit_type,eu.unit_number,eu.vin,eu.model_year,eu.make,eu.model,eu.condition_status,eu.title_status,ea.status,ea.assigned_at::text,ea.ended_at::text from equipment_assignments ea join equipment_units eu on eu.id=ea.equipment_unit_id and eu.organization_id=ea.organization_id where ea.contractor_id=$1 and ea.organization_id=$2 order by ea.assigned_at desc`, [contractorId, context.organizationId]);
    const contracts = await db.query(`select ci.id,ci.status,ci.transaction_type,ci.executable,ci.executed_at::text,po.label program_label,po.contractor_percent,po.weekly_trailer_rent_cents,po.ordinary_trailer_tires_included from contract_instances ci join program_options po on po.config_version_id=ci.config_version_id and po.organization_id=ci.organization_id and po.code=ci.program_option_code where ci.contractor_id=$1 and ci.organization_id=$2 order by ci.created_at desc`, [contractorId, context.organizationId]);
    const settlements = await db.query(`select id,period_start::text,period_end::text,payment_due_date::text,status,gross_linehaul_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,created_at::text from settlement_statements where contractor_id=$1 and organization_id=$2 order by period_end desc limit 52`, [contractorId, context.organizationId]);
    const weeklyFinancials = await db.query(`select week_start::text,active,expense_record_complete,settlement_cash_cents,outside_business_expense_cents,financing_principal_cents,financing_expense_cents,refundable_reserve_contribution_cents,depreciation_expense_cents,other_current_payment_obligation_cents,qualified_miles::text from contractor_weekly_operating_records where contractor_id=$1 and organization_id=$2 order by week_start desc limit 12`, [contractorId, context.organizationId]);
    const escrowAccounts = await db.query(`select id,account_type,status,opened_at::text from escrow_accounts where contractor_id=$1 and organization_id=$2`, [contractorId, context.organizationId]);
    const escrowBalances = await db.query(`select t.escrow_account_id,coalesce(sum(t.principal_effect_cents),0)::text principal,coalesce(sum(t.interest_effect_cents),0)::text interest_payable,coalesce(sum(t.amount_cents) filter(where t.transaction_type='interest_payment'),0)::text interest_paid from escrow_transactions t join escrow_accounts a on a.id=t.escrow_account_id and a.organization_id=t.organization_id where a.contractor_id=$1 and t.organization_id=$2 group by t.escrow_account_id`, [contractorId, context.organizationId]);
    const purchaseSchedules = await db.query(`select ps.id,ps.status,ps.agreed_equipment_value_cents,ps.initial_payment_cents,ps.weekly_payment_cents,ps.term_weeks,ps.deferred_payment_weeks,ps.financing_charge_cents,ps.purchase_option_cents,ps.residual_obligation_cents,ps.contractual_maturity_date,ps.projected_ownership_date,ps.title_transfer_status,eu.unit_number,eu.unit_type from purchase_schedules ps join equipment_units eu on eu.id=ps.equipment_unit_id and eu.organization_id=ps.organization_id join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id where ci.contractor_id=$1 and ps.organization_id=$2 order by ps.created_at desc`, [contractorId, context.organizationId]);
    const purchasePaymentTotals = await db.query(`select ppe.purchase_schedule_id,coalesce(sum(ppe.amount_cents),0)::text amount_cents,coalesce(sum(ppe.principal_cents),0)::text principal_cents,coalesce(sum(ppe.interest_cents),0)::text interest_cents,coalesce(sum(ppe.fee_cents),0)::text fee_cents from purchase_payment_events ppe join purchase_schedules ps on ps.id=ppe.purchase_schedule_id and ps.organization_id=ppe.organization_id join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id where ci.contractor_id=$1 and ppe.organization_id=$2 group by ppe.purchase_schedule_id`, [contractorId, context.organizationId]);
    const purchaseInstallmentAdjustments = await db.query(`select psi.purchase_schedule_id,coalesce(sum(psi.scheduled_amount_cents) filter(where psi.status='void'),0)::text voided_installment_cents from purchase_schedule_installments psi join purchase_schedules ps on ps.id=psi.purchase_schedule_id and ps.organization_id=psi.organization_id join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id where ci.contractor_id=$1 and psi.organization_id=$2 group by psi.purchase_schedule_id`, [contractorId, context.organizationId]);
    const compliance = await db.query(`select record_type,status,identifier,effective_date::text,expiration_date::text,verified_at::text from contractor_compliance_records where contractor_id=$1 and organization_id=$2 order by created_at desc`, [contractorId, context.organizationId]);
    const documents = await db.query(`select id,original_filename,content_type,classification,created_at::text from document_objects where contractor_id=$1 and organization_id=$2 and contractor_visible order by created_at desc limit 100`, [contractorId, context.organizationId]);
    const disputes = await db.query(`select id,category,subject,description,status,priority,resolution_summary,created_at::text,resolved_at::text from contractor_disputes where contractor_id=$1 and organization_id=$2 order by created_at desc`, [contractorId, context.organizationId]);
    const notices = await db.query(`select event_type,occurred_at::text,payload from contractor_lifecycle_events where contractor_id=$1 and organization_id=$2 order by occurred_at desc limit 20`, [contractorId, context.organizationId]);
    const ifta = await db.query(`select status,effective_date::text,monthly_administration_charge_cents,contractor_disclosure_text from ifta_service_enrollments where contractor_id=$1 and organization_id=$2 order by created_at desc limit 10`, [contractorId, context.organizationId]);
    const insurance = await db.query(`select coverage_type,status,contractor_monthly_charge_cents,deductible_cents,participation_voluntary,contractor_choice_disclosure from supplemental_insurance_enrollments where contractor_id=$1 and organization_id=$2 order by created_at desc limit 20`, [contractorId, context.organizationId]);
    const iftaEvents = await db.query(`select event_type,event_subtype,period_year,period_quarter,due_date::text,status,government_pass_through_cents,administration_revenue_cents,refund_cents from ifta_compliance_events where contractor_id=$1 and organization_id=$2 order by due_date nulls last,created_at desc limit 50`, [contractorId, context.organizationId]);
    const serviceCatalog = await db.query(`select s.id,s.service_key,s.name,s.category,s.revenue_classification,s.description,s.third_party_provider,s.inclusion_key,s.contractor_display_price_cents,s.contractor_display_billing_frequency,s.contractor_cancellation_summary,s.active,s.required_legal_approval,s.legal_approval_status,p.price_version_id,p.version,p.contractor_price_cents,p.billing_frequency,p.cancellation_proration_method,p.terms_summary,p.effective_from::text,p.effective_to::text,p.version_hash from ancillary_service_catalog s left join contractor_ancillary_price_options p on p.organization_id=s.organization_id and p.service_catalog_id=s.id and p.effective_from<=current_date and (p.effective_to is null or p.effective_to>current_date) where s.organization_id=$1 and s.active=true and (s.required_legal_approval=false or s.legal_approval_status='approved') order by s.category,s.name`, [context.organizationId]);
    const serviceElections = await db.query(`select e.id,e.service_catalog_id,e.status,e.elected_at::text,e.effective_start::text,e.cancellation_refund_cents,c.name service_name,c.category,c.contractor_display_price_cents,c.contractor_display_billing_frequency,c.contractor_cancellation_summary from contractor_service_elections e join ancillary_service_catalog c on c.id=e.service_catalog_id and c.organization_id=e.organization_id where e.contractor_id=$1 and e.organization_id=$2 order by e.created_at desc limit 100`, [contractorId, context.organizationId]);
    const negativeBalances = await db.query(
      `select b.id,b.negative_handling,b.original_amount_cents::text,b.created_at::text,ss.period_end::text origin_period_end,ss.status origin_status,
              settlement_negative_balance_outstanding(b.organization_id,b.id)::text outstanding_cents,
              w.id write_off_id,w.status write_off_status,w.write_off_basis,w.amount_cents::text write_off_amount_cents,w.created_at::text write_off_at,
              coalesce((select sum(-sl.amount_cents) from settlement_lines sl join settlement_statements rs on rs.id=sl.settlement_statement_id and rs.organization_id=sl.organization_id where sl.organization_id=b.organization_id and sl.negative_balance_id=b.id and sl.line_type='negative_balance_recovery' and rs.status='posted'),0)::text recovered_cents
         from settlement_negative_balances b
         join settlement_statements ss on ss.organization_id=b.organization_id and ss.id=b.origin_settlement_statement_id
         left join settlement_negative_balance_write_offs w on w.organization_id=b.organization_id and w.negative_balance_id=b.id and w.status in ('prepared','completed')
        where b.organization_id=$1 and b.contractor_id=$2
        order by b.created_at desc limit 50`,
      [context.organizationId, contractorId]
    );
    const disputeRef = typeof params.dispute === 'string' && isUuidString(params.dispute) ? params.dispute : null;
    const electionRef = typeof params.ancillary === 'string' && isUuidString(params.ancillary) ? params.ancillary : null;
    const disputeVerified = disputeRef ? (await db.query(`select id from contractor_disputes where id=$1 and organization_id=$2 and contractor_id=$3 limit 1`, [disputeRef, context.organizationId, contractorId])).rows.length > 0 : false;
    const electionVerified = electionRef ? (await db.query(`select id from contractor_service_elections where id=$1 and organization_id=$2 and contractor_id=$3 limit 1`, [electionRef, context.organizationId, contractorId])).rows.length > 0 : false;
    return { contractor: contractor.rows[0], negativeBalances: negativeBalances.rows, assignments: assignments.rows, contracts: contracts.rows, settlements: settlements.rows, weeklyFinancials: weeklyFinancials.rows, escrowAccounts: escrowAccounts.rows, escrowBalances: escrowBalances.rows, purchaseSchedules: purchaseSchedules.rows, purchasePaymentTotals: purchasePaymentTotals.rows, purchaseInstallmentAdjustments: purchaseInstallmentAdjustments.rows, compliance: compliance.rows, documents: documents.rows, disputes: disputes.rows, notices: notices.rows, ifta: ifta.rows, insurance: insurance.rows, iftaEvents: iftaEvents.rows, serviceCatalog: serviceCatalog.rows, serviceElections: serviceElections.rows, disputeVerified, electionVerified };
  }) : null;

  const ancillaryPortalData = contractorId && context.organizationId ? await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId }, async (db) => {
    const charges = await db.query(`select ce.invoice_number,ce.service_date::text,ce.status,ce.contractor_charge_cents,ce.government_fee_cents,ce.premium_reimbursement_cents,ce.tax_collected_cents,ce.discount_credit_cents,ce.refund_cents,s.name service_name from contractor_ancillary_charge_disclosures ce join ancillary_service_catalog s on s.id=ce.service_catalog_id and s.organization_id=ce.organization_id where ce.contractor_id=$1 and ce.organization_id=$2 order by ce.published_at desc limit 100`, [contractorId, context.organizationId]);
    const rentals = await db.query(`select a.status,a.rental_start::text,a.rental_end::text,a.weekly_charge_cents,a.deposit_cents,a.deposit_refunded_cents,a.damage_charge_cents,a.inventory_tag,a.description from contractor_rental_equipment_disclosures a where a.contractor_id=$1 and a.organization_id=$2 order by a.published_at desc limit 100`, [contractorId, context.organizationId]);
    const maintenance = await db.query(`select invoice_number,service_category,description,status,selling_price_cents,covered_by_agreement,created_at::text from contractor_maintenance_service_disclosures where contractor_id=$1 and organization_id=$2 order by created_at desc limit 100`, [contractorId, context.organizationId]);
    return { charges: charges.rows, rentals: rentals.rows, maintenance: maintenance.rows };
  }) : null;

  const activeAncillaryElectionByServiceId = new Map((contractorData?.serviceElections ?? []).filter((row) => ['elected_pending_activation', 'active'].includes(row.status)).map((row) => [row.service_catalog_id, row]));
  const serviceCatalogRows = (contractorData?.serviceCatalog ?? []).map((row) => ({
    row,
    termsHash: row.price_version_id ? ancillaryTermsDisclosureHash(ancillaryTermsSourceFromDb({ ...row, service_id: row.id })) : null,
    electionRequestKey: randomUUID()
  }));

  const escrowBalanceByAccountId = new Map((contractorData?.escrowBalances ?? []).map((row) => [row.escrow_account_id, row]));
  const escrowSummaries = contractorData?.escrowAccounts.map((account) => {
    const balance = escrowBalanceByAccountId.get(account.id);
    return { ...account, principal: Number(balance?.principal ?? 0), interestPayable: Number(balance?.interest_payable ?? 0), interestPaid: Number(balance?.interest_paid ?? 0) };
  }) ?? [];

  const weeklyMeasureRows = (contractorData?.weeklyFinancials ?? []).map((row) => {
    const measures = calculateContractorWeeklyFinancialMeasures({
      settlementCashCents: row.settlement_cash_cents === null ? null : Number(row.settlement_cash_cents),
      outsideBusinessExpenseCents: row.outside_business_expense_cents === null ? null : Number(row.outside_business_expense_cents),
      financingPrincipalCents: row.financing_principal_cents === null ? null : Number(row.financing_principal_cents),
      financingExpenseCents: row.financing_expense_cents === null ? null : Number(row.financing_expense_cents),
      refundableReserveContributionCents: row.refundable_reserve_contribution_cents === null ? null : Number(row.refundable_reserve_contribution_cents),
      depreciationExpenseCents: row.depreciation_expense_cents === null ? null : Number(row.depreciation_expense_cents),
      otherCurrentPaymentObligationCents: row.other_current_payment_obligation_cents === null ? null : Number(row.other_current_payment_obligation_cents)
    });
    return { row, measures };
  });

  const voidedInstallmentByScheduleId = new Map((contractorData?.purchaseInstallmentAdjustments ?? []).map((row) => [row.purchase_schedule_id, Number(row.voided_installment_cents)]));
  const purchasePaymentTotalsByScheduleId = new Map((contractorData?.purchasePaymentTotals ?? []).map((row) => [row.purchase_schedule_id, row]));
  const purchaseRows = (contractorData?.purchaseSchedules ?? []).map((schedule) => {
    const totals = purchasePaymentTotalsByScheduleId.get(schedule.id);
    const payments = totals ? [{ amountCents: Number(totals.amount_cents), principalCents: Number(totals.principal_cents), interestCents: Number(totals.interest_cents), feeCents: Number(totals.fee_cents) }] : [];
    const summary = purchaseScheduleSummary({ agreedEquipmentValueCents: Number(schedule.agreed_equipment_value_cents), initialPaymentCents: Number(schedule.initial_payment_cents), weeklyPaymentCents: Number(schedule.weekly_payment_cents), termWeeks: Number(schedule.term_weeks), deferredPaymentWeeks: Number(schedule.deferred_payment_weeks), financingChargeCents: Number(schedule.financing_charge_cents), purchaseOptionCents: Number(schedule.purchase_option_cents), residualObligationCents: Number(schedule.residual_obligation_cents), contractualMaturityDate: schedule.contractual_maturity_date?.toISOString?.() ?? schedule.contractual_maturity_date, projectedOwnershipDate: schedule.projected_ownership_date?.toISOString?.() ?? schedule.projected_ownership_date, voidedInstallmentCents: voidedInstallmentByScheduleId.get(schedule.id) ?? 0 }, payments);
    return { schedule, summary };
  });
  const activePurchase = purchaseRows.find(({ schedule }) => schedule.status === 'active');
  const principalFinanced = purchaseRows.reduce((sum, { schedule }) => sum + Math.max(0, Number(schedule.agreed_equipment_value_cents) - Number(schedule.initial_payment_cents)), 0);
  const principalPaid = purchaseRows.reduce((sum, row) => sum + row.summary.principalPaid, 0);
  const remainingPrincipal = purchaseRows.reduce((sum, row) => sum + row.summary.remainingPrincipal, 0);
  const remainingObligation = purchaseRows.reduce((sum, row) => sum + row.summary.remainingContractualObligation, 0);
  const ownershipProgress = principalFinanced > 0 ? Math.min(100, Math.round(principalPaid / principalFinanced * 100)) : 0;
  const latestSettlement = contractorData?.settlements[0];
  const escrowPrincipalTotal = escrowSummaries.reduce((sum, row) => sum + row.principal, 0);
  const escrowInterestTotal = escrowSummaries.reduce((sum, row) => sum + row.interestPayable, 0);

  return <main className="min-h-screen p-4 md:p-8">
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-0"><Pill tone="blue">Secure contractor portal</Pill><h1 className="mt-3 text-3xl font-bold">Contractor Portal</h1><p className="mt-2 max-w-3xl text-sm text-muted">Only records owned by the authenticated contractor are shown. Management profitability, other contractors, internal legal analysis, and privileged workflows are excluded.</p>{contractorData?.disputeVerified ? <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Dispute submitted for management review.</p> : null}{contractorData?.electionVerified ? <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Optional service election recorded as pending legal/activation review.</p> : null}{params.ancillary_error ? <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-900">{portalAncillaryRefusalCopy[params.ancillary_error] ?? portalAncillaryRefusalFallback}</p> : null}<PermissionRefusalBanner errorKey={params.permission_error} className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-900" />{params.error === 'contractor-not-active' ? <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-900">Your contractor record is no longer active, so this portal is read-only: records remain visible but changes cannot be submitted.</p> : null}</div><div className="flex flex-wrap items-center gap-3"><Link className={secondaryButtonClass} href="/select-organization">Organization</Link><form action={logoutAction}><button className={secondaryButtonClass} type="submit">Sign out</button></form></div></div>
      {!contractorId ? <Card title="Access boundary"><Pill tone="amber">{contractorIdentityCount > 1 ? 'Contractor selection required' : 'Management session'}</Pill><p className="mt-3 text-sm text-muted">{contractorIdentityCount > 1 ? 'This user is linked to multiple contractor identities. No contractor record is implicitly selected; contact management to separate portal access before contractor data is shown.' : 'You are signed in with a management account. Contractor-scoped data is not shown through this portal.'}</p></Card> : null}
      {contractorData?.contractor ? <>
        <section className="premium-panel overflow-hidden rounded-3xl p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0"><div className="text-xs font-semibold uppercase tracking-[.12em] text-muted">Owner-operator financial center</div><h2 className="mt-2 text-2xl font-bold tracking-tight">Welcome, {contractorData.contractor.legal_name}</h2><p className="mt-1 text-sm text-muted">Synthetic account overview. Payment progress is contractual progress only and is not represented as legally vested ownership equity unless the approved transaction structure supports it.</p></div>
            <Pill tone={contractorData.contractor.status === 'active' ? 'green' : 'amber'}>{contractorData.contractor.status}</Pill>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <MetricCard label="Latest settlement" value={latestSettlement ? formatCents(latestSettlement.net_settlement_cents) : 'Insufficient data'} detail={latestSettlement ? `${latestSettlement.period_start} – ${latestSettlement.period_end} · ${latestSettlement.status}${latestSettlement.payment_due_date ? ` · due ${latestSettlement.payment_due_date}` : ''}` : 'No settlement is available; missing data is not zero earnings'} tone="green" icon={<CircleDollarSign className="h-5 w-5" />} />
            <MetricCard label="Upcoming truck payment" value={activePurchase ? formatCents(activePurchase.schedule.weekly_payment_cents) : 'No schedule'} detail={activePurchase ? `${activePurchase.schedule.unit_number} · weekly contractual installment` : 'No active purchase schedule is available'} tone="blue" icon={<CalendarClock className="h-5 w-5" />} />
            <MetricCard label="Remaining obligation" value={purchaseRows.length ? formatCents(remainingObligation) : 'No schedule'} detail={purchaseRows.length ? `${formatCents(remainingPrincipal)} remaining principal; principal is capital recovery` : 'Ownership progress is not implied'} tone="cyan" icon={<WalletCards className="h-5 w-5" />} />
            <MetricCard label="Contractual ownership progress" value={`${ownershipProgress}%`} detail={`${formatCents(principalPaid)} principal reduced of ${formatCents(principalFinanced)} financed`} tone="violet" icon={<Truck className="h-5 w-5" />} />
            <MetricCard label="Escrow and reserves" value={formatCents(escrowPrincipalTotal)} detail={`${formatCents(escrowInterestTotal)} interest payable effect; contractor-owned allocations`} tone="amber" icon={<ShieldCheck className="h-5 w-5" />} />
            <MetricCard label="Projected payoff" value={activePurchase?.summary.projectedOwnershipDate?.slice(0, 10) ?? 'Insufficient data'} detail="contractual projection only; final accounting and title controls still apply" tone="blue" icon={<Banknote className="h-5 w-5" />} />
          </div>
          <div className="mt-5 rounded-2xl border border-border bg-panel/60 p-4">
            <div className="flex flex-wrap justify-between gap-2 text-sm"><span className="font-semibold">Principal reduction progress</span><span>{formatCents(principalPaid)} of {formatCents(principalFinanced)}</span></div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-card" role="img" aria-label={`${ownershipProgress}% contractual principal reduction progress`}><div className="h-full rounded-full bg-gradient-to-r from-violet-600 via-blue-600 to-emerald-500" style={{ width: `${ownershipProgress}%` }} /></div>
          </div>
          <nav aria-label="Contractor portal quick actions" className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {[['#settlements', 'Settlements', CircleDollarSign], ['#ownership', 'Ownership', Truck], ['#documents', 'Documents', FileText], ['#support', 'Support/disputes', LifeBuoy], ['#services', 'Services', Wrench], ['#reserves', 'Reserves', ShieldCheck], ['#earnings', 'Earnings', Banknote], ['/portal/agreements', 'Agreements', FileText], ['/portal/performance', 'Performance', GaugeCircle], ['/portal/statement.csv', 'Statement CSV', FileText]].map(([href, label, Icon]) => {
              const IconComponent = Icon as typeof CircleDollarSign;
              const className = 'flex min-h-12 items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-sm font-bold shadow-sm transition hover:border-primary/40 hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary';
              const content = <><IconComponent className="h-5 w-5" />{String(label)}</>;
              return String(href).endsWith('.csv') ? <a key={String(href)} href={String(href)} className={className}>{content}</a> : <Link key={String(href)} href={String(href)} className={className}>{content}</Link>;
            })}
          </nav>
        </section>

        <Card title="My contractor record">
          <div className="flex flex-wrap items-center gap-3"><strong>{contractorData.contractor.legal_name}</strong><Pill tone="blue">{contractorData.contractor.status}</Pill>{contractorData.contractor.synthetic ? <Pill tone="amber">synthetic</Pill> : null}</div>
          <div className="mt-4"><DataTable headers={['Equipment', 'Unit', 'VIN/year', 'Condition', 'Assignment status', 'Title status']} rows={contractorData.assignments.length ? contractorData.assignments.map((row) => [row.unit_type, row.unit_number, `${row.vin ?? '—'} / ${row.model_year}`, row.condition_status, row.status, row.title_status]) : [['—', 'No assignment', '—', '—', '—', '—']]} /></div>
        </Card>

        <div className="grid gap-4 xl:grid-cols-2">
          <Card title="Current agreements and compensation structure">
            <DataTable headers={['Program', 'Contract status', 'Contractor share', 'Trailer rent/week', 'Tires', 'Executed']} rows={contractorData.contracts.length ? contractorData.contracts.map((row) => [row.program_label, row.status, `${row.contractor_percent}%`, formatCents(row.weekly_trailer_rent_cents), row.ordinary_trailer_tires_included ? 'included' : 'excluded', row.executed_at ?? 'not executed']) : [['No agreement', 'not yet created', '—', '—', '—', '—']]} /><p className="mt-2 text-xs text-muted">Contractor share is the stated percentage of documented linehaul revenue; documented customer-billed accessorials pass through at 100% and are not subject to the percentage split.</p>
          </Card>
          <Card title="Registration, insurance, authority, tax and safety records">
            <DataTable headers={['Type', 'Status', 'Identifier', 'Effective', 'Expires', 'Verified']} rows={contractorData.compliance.length ? contractorData.compliance.map((row) => [row.record_type, effectiveComplianceStatus(row.status, row.expiration_date), row.identifier ?? '—', row.effective_date ?? '—', row.expiration_date ?? '—', verificationAgeText(row.verified_at)]) : [['No records yet', 'insufficient data', '—', '—', '—', '—']]} />
          </Card>
          <Card title="Optional IFTA and supplemental insurance disclosures">
            <DataTable headers={['Program/coverage', 'Status', 'Modeled monthly charge', 'Control']} rows={[
              ...contractorData.ifta.map((row) => ['IFTA administration', row.status, formatCents(row.monthly_administration_charge_cents), row.contractor_disclosure_text]),
              ...contractorData.insurance.map((row) => [row.coverage_type, row.status, formatCents(row.contractor_monthly_charge_cents), row.participation_voluntary ? 'voluntary; choice preserved' : 'choice review required'])
            ]} />
            {contractorData.iftaEvents.length ? <div className="mt-4"><h3 className="text-sm font-semibold">IFTA deadlines and pass-through items</h3><DataTable headers={['Event', 'Period/due', 'Status', 'Government pass-through', 'Admin charge']} rows={contractorData.iftaEvents.map((row) => [`${row.event_type}${row.event_subtype ? ` / ${row.event_subtype}` : ''}`, `${row.period_year ?? '—'}${row.period_quarter ? ` Q${row.period_quarter}` : ''}${row.due_date ? ` due ${row.due_date}` : ''}`, row.status, formatCents(row.government_pass_through_cents), formatCents(row.administration_revenue_cents)])} /></div> : null}
            <p className="mt-3 text-xs text-muted">These are synthetic modeling disclosures only. No IFTA administration fee, insurance charge, markup, commission, referral fee, or supplemental product is active. Government taxes/fees are pass-through items and are not company profit.</p>
          </Card>
        </div>

        <div id="services"><Card title="Optional services and equipment rentals">
          <DataTable caption="Contractor optional service catalog" tableKey="contractor-service-catalog" headers={['Service', 'Exact disclosed price/terms', 'Provider/cancellation', 'Availability', 'Synthetic election']} rows={serviceCatalogRows.length ? serviceCatalogRows.map(({ row, termsHash, electionRequestKey }) => [
            `${row.name} — ${row.description}`,
            termsHash ? <div className="max-w-md text-xs"><div>{formatCents(row.contractor_price_cents)} / {row.billing_frequency}; version {row.version}, effective {row.effective_from}{row.effective_to ? ` to ${row.effective_to}` : ' onward'}</div><div className="mt-1">Financial treatment: {row.revenue_classification}; proration: {row.cancellation_proration_method}; terms: {row.terms_summary ?? 'no additional terms'}</div><div className="mt-1 break-all font-mono text-[10px]">disclosure hash {termsHash}</div></div> : 'no currently effective approved price version',
            `${row.third_party_provider ?? 'provider pending'}; cancellation: ${row.contractor_cancellation_summary}`,
            row.active && (!row.required_legal_approval || row.legal_approval_status === 'approved') ? 'available' : `pending approval/activation (${row.legal_approval_status})`,
            activeAncillaryElectionByServiceId.has(row.id) ? `election recorded: ${activeAncillaryElectionByServiceId.get(row.id)?.status}` : termsHash ? <form key={row.id} action={electOptionalServiceAction} className="flex min-w-64 items-center gap-2 text-xs"><input type="hidden" name="serviceCatalogId" value={row.id} /><input type="hidden" name="electionRequestKey" value={electionRequestKey} /><input type="hidden" name="termsDisclosureHash" value={termsHash} /><input type="date" name="effectiveStart" aria-label={`Election effective start date for ${row.name}`} className="input-compact" /><label className="flex items-center gap-1"><input type="checkbox" name="affirmativeElection" required /> I affirmatively elect these exact disclosed terms</label><button className="rounded bg-slate-800 px-2 py-1 text-white" type="submit">Elect</button></form> : 'election unavailable until approved active service and price version exist'
          ]) : [['No optional services', 'insufficient data', '—', '—', '—']]} />
          <div className="mt-4 grid gap-4 xl:grid-cols-2">
            <div className="min-w-0"><h3 className="mb-2 text-sm font-semibold">My service elections</h3><DataTable headers={['Service','Status','Elected','Cancellation/refund']} rows={contractorData.serviceElections.length ? contractorData.serviceElections.map((row) => [row.service_name,row.status,row.elected_at,`${row.contractor_cancellation_summary}; refund ${formatCents(row.cancellation_refund_cents)}`]) : [['No elections','—','—','—']]} /></div>
            <div className="min-w-0"><h3 className="mb-2 text-sm font-semibold">My ancillary invoices</h3><DataTable headers={['Invoice/service','Date/status','Charge','Pass-through/refund']} rows={ancillaryPortalData?.charges.length ? ancillaryPortalData.charges.map((row) => [`${row.invoice_number} — ${row.service_name}`,`${row.service_date} / ${row.status}`,formatCents(row.contractor_charge_cents),`gov/premium/tax ${formatCents(Number(row.government_fee_cents)+Number(row.premium_reimbursement_cents)+Number(row.tax_collected_cents))}; credits/refunds ${formatCents(Number(row.discount_credit_cents)+Number(row.refund_cents))}`]) : [['No invoices','—','—','—']]} /></div>
            <div className="min-w-0"><h3 className="mb-2 text-sm font-semibold">My rental equipment</h3><DataTable headers={['Item','Status','Weekly/deposit','Return/damage']} rows={ancillaryPortalData?.rentals.length ? ancillaryPortalData.rentals.map((row) => [`${row.inventory_tag} — ${row.description}`,row.status,`${formatCents(row.weekly_charge_cents)} / ${formatCents(row.deposit_cents)}`,`refunded ${formatCents(row.deposit_refunded_cents)}; damage ${formatCents(row.damage_charge_cents)}`]) : [['No rentals','—','—','—']]} /></div>
            <div className="min-w-0"><h3 className="mb-2 text-sm font-semibold">My maintenance service invoices</h3><DataTable headers={['Invoice','Service','Price','Status']} rows={ancillaryPortalData?.maintenance.length ? ancillaryPortalData.maintenance.map((row) => [row.invoice_number,`${row.service_category} — ${row.description}`,row.covered_by_agreement ? 'included/no separate charge' : formatCents(row.selling_price_cents),row.status]) : [['No maintenance invoices','—','—','—']]} /></div>
          </div>
          <p className="mt-3 text-xs text-muted">Optional-service elections are immutable synthetic workflow records recording your intent. Activation is never automatic: it requires completion of the independent multi-party verification chain, after which the operative election is recorded citing your verified intent. Charges cannot be created before that chain completes. If you cancel an election, the cancellation is recorded with any documented refund and the election history is preserved. An election that never completes verification never activates and never bills. Prices and disclosed service-specific cost components are contractor-facing disclosures; internal margins, compensation arrangements and entity economics are excluded.</p>
        </Card></div>

        <div id="earnings"><Card title="My earnings versus cash available — synthetic methodology">
          {weeklyMeasureRows.length ? <DataTable headers={['Week', 'Net settlement cash', 'Outside expenses', 'Operating income before tax', 'Principal reduction', 'Financing expense', 'Refundable reserves', 'Cash after current obligations', 'Ownership economics']} rows={weeklyMeasureRows.map(({ row, measures }) => [
            row.week_start,
            measures ? formatCents(measures.netSettlementCashCents) : 'missing data',
            measures ? formatCents(measures.expensesPaidOutsideSettlementCents) : 'missing data',
            measures ? formatCents(measures.operatingIncomeBeforeIncomeTaxCents) : 'missing data',
            measures ? formatCents(measures.financingPrincipalReductionCents) : 'missing data',
            measures ? formatCents(measures.financingExpenseCents) : 'missing data',
            measures ? formatCents(measures.refundableEscrowReserveContributionCents) : 'missing data',
            measures ? formatCents(measures.cashAvailableAfterCurrentPaymentObligationsCents) : 'missing data',
            measures ? formatCents(measures.equipmentOwnershipEconomicsCents) : 'missing data'
          ])} /> : <p className="text-sm text-muted">No weekly contractor financial-measure records are available. Missing data is not treated as zero earnings.</p>}
          <p className="mt-3 text-xs text-muted">Operating income before income tax is not spendable cash. Financing principal reduction builds equipment ownership economics but is not an expense; depreciation is an expense but not current cash; refundable escrow/reserve contributions remain contractor-owned allocations. Final accounting approval is required before operational reliance.</p>
        </Card></div>

        <div id="settlements" className="grid gap-4 xl:grid-cols-2">
          <Card title="Settlement history and deductions">
            {contractorData.settlements.length ? <DataTable headers={['Period', 'Status', 'Gross linehaul', 'Compensation', 'Deductions', 'Net settlement']} rows={contractorData.settlements.map((row) => [<a key={row.id} className="font-semibold text-primary" href={`/portal/settlements/${row.id}`}>{`${row.period_start} – ${row.period_end}`}</a>, row.status, formatCents(row.gross_linehaul_cents), formatCents(row.contractor_compensation_cents), formatCents(row.total_deductions_cents), formatCents(row.net_settlement_cents)])} /> : <p className="text-sm text-muted">No settlement history is available. Missing settlement data is not treated as zero earnings.</p>}
          </Card>
          <div id="reserves" className="min-w-0"><Card title="Escrow and maintenance reserves">
            {escrowSummaries.length ? <DataTable headers={['Account', 'Status', 'Principal balance', 'Interest payable', 'Interest paid']} rows={escrowSummaries.map((row) => [row.account_type, row.status, formatCents(row.principal), formatCents(row.interestPayable), formatCents(row.interestPaid)])} /> : <p className="text-sm text-muted">No escrow or reserve account is available. No balance is fabricated.</p>}
          </Card></div>
        </div>

        <Card title="Negative settlement balance posture">
          <p className="mb-3 text-xs text-muted">When a weekly settlement nets negative, the balance is handled by the method recorded on that settlement — carrier receivable or recovery through future settlements. Balances below derive from the posted financial record exactly. Recovery applies only through future positive settlements above your protected floor, is always shown as its own line on the settlement where it applies, and carries no interest, penalty, or administrative fee. If management closes a balance through documented write-off, that decision and its basis are visible here — closure is never silent.</p>
          {contractorData.negativeBalances.length ? <DataTable headers={['Origin week ending', 'Handling method', 'Original balance', 'Recovered to date', 'Outstanding', 'Chain state']} rows={contractorData.negativeBalances.map((row) => {
            const outstanding = Number(row.outstanding_cents);

            const chainState = row.write_off_status === 'completed' ? `closed by documented write-off — basis: ${row.write_off_basis}` : row.origin_status !== 'posted' ? 'cancelled — the originating settlement was reversed; no recovery occurred and no balance is owed' : row.write_off_status === 'prepared' ? 'write-off closure prepared by management — awaiting completion by a second authorized principal; the balance remains outstanding until completion' : outstanding <= 0 ? 'fully recovered — closed' : 'open — recovering through future settlements above the protected floor';
            return [row.origin_period_end, row.negative_handling === 'deduct_future_settlement' ? 'recovery through future settlements' : 'carrier receivable', formatCents(row.original_amount_cents), formatCents(row.recovered_cents), formatCents(outstanding), chainState];
          })} /> : <p className="text-sm text-muted">No negative settlement balance exists. No obligation is fabricated.</p>}
        </Card>

        <div id="ownership"><Card title="Truck payment history, remaining purchase obligations, and ownership progress">
          {purchaseRows.length ? <DataTable headers={['Equipment', 'Purchase price', 'Paid', 'Principal paid', 'Remaining principal', 'Remaining obligation', 'Projected payoff', 'Title transfer']} rows={purchaseRows.map(({ schedule, summary }) => [schedule.unit_number, formatCents(schedule.agreed_equipment_value_cents), formatCents(summary.paidAmount), formatCents(summary.principalPaid), formatCents(summary.remainingPrincipal), formatCents(summary.remainingContractualObligation), summary.projectedOwnershipDate?.slice(0, 10) ?? '—', schedule.title_transfer_status])} /> : <p className="text-sm text-muted">No purchase schedule is available yet. Ownership progress is not implied.</p>}
          <p className="mt-3 text-xs text-muted">Payment progress is contractual progress only and is not represented as vested ownership equity unless the approved transaction structure expressly provides it.</p>
          <p className="mt-2 text-xs text-muted">Financing charges are distributed across the payment schedule with remainder cents applied to the earliest installments, consistent with conventional financing where earlier payments carry more financing cost.</p>
        </Card></div>

        <div className="grid gap-4 xl:grid-cols-2">
          <div id="documents" className="min-w-0"><Card title="Supporting documents">
            {contractorData.documents.length ? <DataTable headers={['Document', 'Type', 'Classification', 'Uploaded', 'Download']} rows={contractorData.documents.map((row) => [row.original_filename, row.content_type, row.classification, row.created_at, <a key={row.id} className="text-blue-700 underline" href={`/api/documents/${row.id}/download`}>secure download</a>])} /> : <p className="text-sm text-muted">No contractor-owned documents are available.</p>}
            <a className="mt-3 inline-block rounded-lg border border-border px-3 py-2 text-sm font-semibold" href="/portal/statement.csv">Download synthetic account statement CSV</a>
          </Card></div>
          <Card title="Notices and lifecycle events">
            {contractorData.notices.length ? <DataTable headers={['Event', 'Date']} rows={contractorData.notices.map((row) => [row.event_type, row.occurred_at])} /> : <p className="text-sm text-muted">No notices yet.</p>}
          </Card>
        </div>

        <div id="support" className="grid gap-4 xl:grid-cols-2">
          <Card title="Submit complaint or dispute">
            <form action={submitContractorDisputeAction} className="grid gap-3">
              <div className="grid gap-3 md:grid-cols-2"><Field label="Category"><select className={inputClass} name="category"><option value="settlement">Settlement</option><option value="equipment">Equipment</option><option value="maintenance">Maintenance</option><option value="escrow">Escrow</option><option value="contract">Contract</option><option value="safety">Safety</option><option value="service">Service</option><option value="title">Title</option><option value="other">Other</option></select></Field><Field label="Priority"><select className={inputClass} name="priority"><option value="normal">Normal</option><option value="low">Low</option><option value="high">High</option><option value="urgent">Urgent</option></select></Field></div>
              <Field label="Subject"><ValidatedInput className={inputClass} name="subject" required minLength={3} /></Field>
              <Field label="Description"><AutosavedTextarea storageKey={`contractor-dispute-description-${contractorId}`} className={inputClass} name="description" required minLength={10} rows={4} /></Field>
              <button className={buttonClass} type="submit">Submit confidential dispute</button>
            </form>
          </Card>
          <Card title="My dispute tracking">
            {contractorData.disputes.length ? <DataTable headers={['Subject', 'Category', 'Priority', 'Status', 'Resolution']} rows={contractorData.disputes.map((row) => [row.subject, row.category, row.priority, row.status, row.resolution_summary ?? '—'])} /> : <p className="text-sm text-muted">No disputes submitted.</p>}
          </Card>
        </div>
      </> : null}
    </div>
  </main>;
}
