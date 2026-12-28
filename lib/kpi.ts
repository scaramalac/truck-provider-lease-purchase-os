import type { PoolClient } from 'pg';
import { resolveOrganizationAuthorityRecipientIds } from '@/lib/auth/authority-recipients';
import { CONTRACTOR_EARNINGS_METHODOLOGY } from './contractor-earnings';

export type KpiReportingMode =
  | 'selected_date_range'
  | 'monthly'
  | 'quarterly'
  | 'year_to_date'
  | 'lifetime_cumulative'
  | 'original_participant_cohort'
  | 'historical_point_in_time';

const CUMULATIVE_MODES = new Set<KpiReportingMode>(['lifetime_cumulative', 'original_participant_cohort', 'historical_point_in_time']);

function validIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validateKpiReportingPeriod(periodStart: string, periodEnd: string, reportingMode: KpiReportingMode) {
  if (!validIsoDate(periodStart) || !validIsoDate(periodEnd) || periodEnd < periodStart) throw new Error('invalid KPI reporting period');
  const [startYear = 0, startMonth = 0] = periodStart.split('-').map(Number);
  const [endYear = 0, endMonth = 0] = periodEnd.split('-').map(Number);
  if (reportingMode === 'monthly') {
    const lastDay = new Date(Date.UTC(startYear, startMonth, 0)).getUTCDate();
    if (periodStart.slice(8) !== '01' || startYear !== endYear || startMonth !== endMonth || Number(periodEnd.slice(8)) !== lastDay) throw new Error('monthly KPI mode requires one complete calendar month');
  }
  if (reportingMode === 'quarterly') {
    const quarterStartMonth = Math.floor((startMonth - 1) / 3) * 3 + 1;
    const quarterEndMonth = quarterStartMonth + 2;
    const quarterEnd = new Date(Date.UTC(startYear, quarterEndMonth, 0)).toISOString().slice(0, 10);
    const expectedStart = `${startYear}-${String(quarterStartMonth).padStart(2, '0')}-01`;
    if (periodStart !== expectedStart || periodEnd !== quarterEnd) throw new Error('quarterly KPI mode requires one complete calendar quarter');
  }
  if (reportingMode === 'year_to_date' && (periodStart !== `${endYear}-01-01` || startYear !== endYear)) throw new Error('year-to-date KPI mode requires January 1 of the end-date year');
}

export type KpiComputation = {
  metricKey: string;
  numerator: number | null;
  denominator: number | null;
  value: number | null;
  valueText: string;
  dataQualityStatus: 'insufficient_data' | 'partial_synthetic' | 'complete_synthetic' | 'actual_verified';
  sourceSummary: Record<string, unknown>;
};

const INSUFFICIENT = 'insufficient_data';

function quality(denominator: number | null, partialBelow = 2) {
  if (!denominator || denominator <= 0) return INSUFFICIENT;
  return denominator < partialBelow ? 'partial_synthetic' : 'complete_synthetic';
}

function percent(numerator: number | null, denominator: number | null) {
  return numerator !== null && denominator !== null && denominator > 0 ? numerator / denominator * 100 : null;
}

async function scalar(db: PoolClient, sql: string, params: unknown[]) {
  const result = await db.query<Record<string, string | number | null>>(sql, params);
  return result.rows[0] ?? {};
}

export async function computeOperatingKpis(db: PoolClient, organizationId: string, periodStart: string, periodEnd: string, reportingMode: KpiReportingMode = 'selected_date_range'): Promise<KpiComputation[]> {
  const computations: KpiComputation[] = [];
  const add = (metricKey: string, numerator: number | null, denominator: number | null, value: number | null, valueText: string, sourceSummary: Record<string, unknown>, minimumRows = 2) => {
    computations.push({ metricKey, numerator, denominator, value, valueText, dataQualityStatus: quality(denominator, minimumRows), sourceSummary: { ...reporting, ...sourceSummary } });
  };
  validateKpiReportingPeriod(periodStart, periodEnd, reportingMode);
  const activityStart = CUMULATIVE_MODES.has(reportingMode) ? '0001-01-01' : periodStart;
  const reporting = { reportingMode, activityStart, pointInTimeAsOf: periodEnd, futureEventsExcluded: true };


  const completion = await scalar(db, `
    with original_cohorts as (
      select ps.id,ps.contractual_maturity_date,ci.contractor_id
      from purchase_schedules ps
      join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id
      where ps.organization_id=$1 and ps.original_purchase_schedule_id is null and ps.contractual_maturity_date <= $2::date
    ), verified_titles as (
      select distinct ps.original_purchase_schedule_id as cohort_id
      from purchase_schedules ps
      join title_transfer_events t on t.purchase_schedule_id=ps.id and t.organization_id=ps.organization_id
      where ps.organization_id=$1 and t.event_type='title_transfer_completed' and t.status='completed' and t.event_date <= $2::date
      union
      select distinct ps.id as cohort_id
      from purchase_schedules ps
      join title_transfer_events t on t.purchase_schedule_id=ps.id and t.organization_id=ps.organization_id
      where ps.organization_id=$1 and ps.original_purchase_schedule_id is null and t.event_type='title_transfer_completed' and t.status='completed' and t.event_date <= $2::date
    )
    select count(*)::text denominator,count(*) filter(where verified_titles.cohort_id is not null)::text numerator
    from original_cohorts left join verified_titles on verified_titles.cohort_id=original_cohorts.id`, [organizationId, periodEnd]);
  {
    const denominator = Number(completion.denominator ?? 0); const numerator = Number(completion.numerator ?? 0); const value = percent(numerator, denominator);
    add('lease_completion_rate', numerator, denominator, value, value === null ? 'insufficient mature cohort data' : `${value.toFixed(1)}%`, { source: 'original participant cohorts; verified title_transfer_completed evidence required', cohortResetPrevention: 'refinancing, replacement, or recreation rows do not reset original cohort' });
  }

  const exits = await scalar(db, `
    select count(*)::text denominator,
      count(*) filter(where contract_outcome_type is not null and outcome_recorded_at between $3::date and $2::date)::text numerator,
      count(*) filter(where contract_outcome_type='voluntary_exit' and outcome_recorded_at between $3::date and $2::date)::text voluntary,
      count(*) filter(where contract_outcome_type='default_exit' and outcome_recorded_at between $3::date and $2::date)::text defaults,
      count(*) filter(where contract_outcome_type='repossession' and outcome_recorded_at between $3::date and $2::date)::text repossessions,
      count(*) filter(where contract_outcome_type='carrier_initiated_termination' and outcome_recorded_at between $3::date and $2::date)::text carrier_initiated,
      count(*) filter(where contract_outcome_type='refinancing' and outcome_recorded_at between $3::date and $2::date)::text refinancing,
      count(*) filter(where contract_outcome_type='administrative_void' and outcome_recorded_at between $3::date and $2::date)::text administrative_voids
    from purchase_schedules ps join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id
    where ps.organization_id=$1 and ps.original_purchase_schedule_id is null and coalesce(ci.executed_at::date,ps.created_at::date) <= $2::date`, [organizationId, periodEnd, activityStart]);
  {
    const denominator = Number(exits.denominator ?? 0); const numerator = Number(exits.numerator ?? 0); const value = percent(numerator, denominator);
    add('early_exit_rate', numerator, denominator, value, value === null ? 'insufficient original participant data' : `${value.toFixed(1)}%`, { source: 'original participant schedules; immature cohorts included immediately', breakdown: { voluntary: Number(exits.voluntary ?? 0), defaults: Number(exits.defaults ?? 0), repossessions: Number(exits.repossessions ?? 0), carrierInitiated: Number(exits.carrier_initiated ?? 0), refinancing: Number(exits.refinancing ?? 0), administrativeVoids: Number(exits.administrative_voids ?? 0) }, investigationOnly: true });
  }

  const earnings = await scalar(db, `
    select count(*)::text denominator,
      percentile_cont(0.5) within group(order by (settlement_cash_cents-outside_business_expense_cents-financing_expense_cents-depreciation_expense_cents))::text median_operating_cents,
      percentile_cont(0.5) within group(order by (settlement_cash_cents-outside_business_expense_cents-financing_principal_cents-financing_expense_cents-refundable_reserve_contribution_cents-other_current_payment_obligation_cents))::text median_cash_available_cents,
      percentile_cont(0.5) within group(order by (financing_principal_cents-depreciation_expense_cents))::text median_equipment_ownership_cents,
      count(*) filter(where settlement_statement_id is not null)::text settlement_weeks,
      count(*) filter(where settlement_statement_id is null)::text calendar_weeks_without_settlement,
      sum(financing_principal_cents)::text financing_principal_cents,
      sum(refundable_reserve_contribution_cents)::text refundable_reserve_cents,
      sum(financing_expense_cents)::text financing_expense_cents,
      sum(depreciation_expense_cents)::text depreciation_expense_cents,
      sum(other_current_payment_obligation_cents)::text other_payment_obligation_cents
    from contractor_weekly_operating_records
    where organization_id=$1 and week_start between $3::date and $2::date and active=true and expense_record_complete=true
      and settlement_cash_cents is not null and outside_business_expense_cents is not null
      and financing_principal_cents is not null and financing_expense_cents is not null and refundable_reserve_contribution_cents is not null and depreciation_expense_cents is not null and other_current_payment_obligation_cents is not null
      and qualified_miles between 2400 and 2700`, [organizationId, periodEnd, activityStart]);
  const missingExpenses = await scalar(db, `select count(*)::text count from contractor_weekly_operating_records where organization_id=$1 and week_start between $3::date and $2::date and active=true and (expense_record_complete=false or settlement_cash_cents is null or outside_business_expense_cents is null or financing_principal_cents is null or financing_expense_cents is null or refundable_reserve_contribution_cents is null or depreciation_expense_cents is null or other_current_payment_obligation_cents is null)`, [organizationId, periodEnd, activityStart]);
  {
    const denominator = Number(earnings.denominator ?? 0);
    const medianCents = earnings.median_operating_cents === null ? null : Number(earnings.median_operating_cents);
    const medianDollars = medianCents === null ? null : medianCents / 100;
    add('median_weekly_contractor_net', medianCents, denominator, medianDollars, medianDollars === null ? 'insufficient complete mileage-qualified earnings data' : `$${medianDollars.toFixed(2)}`, { source: 'contractor_weekly_operating_records; complete weekly contractor financial measure components', methodology: CONTRACTOR_EARNINGS_METHODOLOGY, mileageQualification: '2,400–2,700 qualified miles applied', settlementCashWeeks: Number(earnings.settlement_weeks ?? 0), calendarWeeksWithoutSettlementIncluded: Number(earnings.calendar_weeks_without_settlement ?? 0), missingOutsideExpenseRecordsExcluded: Number(missingExpenses.count ?? 0), financingPrincipalCentsDistinguished: Number(earnings.financing_principal_cents ?? 0), refundableReserveContributionCentsDistinguished: Number(earnings.refundable_reserve_cents ?? 0), financingExpenseCentsDistinguished: Number(earnings.financing_expense_cents ?? 0), depreciationExpenseCentsDistinguished: Number(earnings.depreciation_expense_cents ?? 0), otherCurrentPaymentObligationCentsDistinguished: Number(earnings.other_payment_obligation_cents ?? 0), medianCashAvailableAfterCurrentPaymentObligationsCents: earnings.median_cash_available_cents === null ? null : Number(earnings.median_cash_available_cents), medianEquipmentOwnershipEconomicsCents: earnings.median_equipment_ownership_cents === null ? null : Number(earnings.median_equipment_ownership_cents), labels: { operatingIncome: 'operating income before income tax; not spendable cash', cashAvailable: 'cash available after current payment obligations; not operating income', equipmentOwnershipEconomics: 'principal reduction less depreciation; not current cash' }, accountingApprovalRequiredBeforeOperationalUse: true, warning: 'Do not describe this as verified actual contractor profit until actual expense and mileage imports are validated' });
  }

  const negative = await scalar(db, `
    with authoritative as (
      select distinct on (contractor_id,period_start,period_end) contractor_id,period_start,period_end,net_settlement_cents
      from settlement_statements
      where organization_id=$1 and status='posted' and period_end between $3::date and $2::date
      order by contractor_id,period_start,period_end,(corrected_statement_id is not null) desc,created_at desc,id desc
    )
    select count(*)::text denominator,count(*) filter(where net_settlement_cents < 0)::text numerator from authoritative`, [organizationId, periodEnd, activityStart]);
  {
    const denominator = Number(negative.denominator ?? 0); const numerator = Number(negative.numerator ?? 0); const value = percent(numerator, denominator);
    add('negative_settlement_frequency', numerator, denominator, value, value === null ? 'insufficient posted settlement data' : `${value.toFixed(1)}%`, { source: 'unique contractor settlement weeks; corrected and void statements excluded; replacement statements selected once' });
  }

  const maintenance = await scalar(db, `
    with obligations as (
      select contractor_id,sum(projected_amount_cents)::numeric projected_cents from maintenance_projected_obligations
      where organization_id=$1 and status='projected' and projected_date between $3::date and $2::date group by contractor_id
    ), balances as (
      select a.contractor_id,coalesce(sum(t.principal_effect_cents+t.interest_effect_cents),0)::numeric available_cents
      from escrow_accounts a left join escrow_transactions t on t.escrow_account_id=a.id and t.organization_id=a.organization_id and t.transaction_date <= $2::date
      where a.organization_id=$1 and a.account_type='maintenance_reserve' group by a.contractor_id
    ), coverage as (
      select o.contractor_id,b.available_cents,o.projected_cents,case when o.projected_cents>0 then b.available_cents/o.projected_cents*100 else null end coverage_percent,greatest(o.projected_cents-b.available_cents,0) shortfall_cents
      from obligations o join balances b on b.contractor_id=o.contractor_id
    )
    select count(*)::text denominator,count(*) filter(where available_cents >= projected_cents)::text numerator,
      percentile_cont(0.5) within group(order by coverage_percent)::text median_coverage,
      sum(shortfall_cents)::text shortfall_cents,
      avg(coverage_percent)::text average_coverage
    from coverage`, [organizationId, periodEnd, activityStart]);
  {
    const denominator = Number(maintenance.denominator ?? 0); const numerator = Number(maintenance.numerator ?? 0); const value = maintenance.median_coverage === null ? null : Number(maintenance.median_coverage);
    add('maintenance_reserve_sufficiency', numerator, denominator, value, value === null ? 'insufficient reserve balance or projected obligation data' : `${value.toFixed(1)}% median coverage`, { source: 'individual maintenance reserve balances divided by documented projected obligations', sufficientAccounts: numerator, accountsWithProjectedObligations: denominator, projectedShortfallCents: Number(maintenance.shortfall_cents ?? 0), averageCoveragePercent: maintenance.average_coverage === null ? null : Number(maintenance.average_coverage) });
  }

  const offers = await scalar(db, `
    select count(*)::text denominator,count(*) filter(where outcome='declined')::text numerator,
      count(*) filter(where validity_status='duplicate')::text duplicates,
      count(*) filter(where validity_status='withdrawn')::text withdrawn,
      count(*) filter(where validity_status='unavailable')::text unavailable
    from freight_offer_records
    where organization_id=$1 and offer_date between $3::date and $2::date and validity_status='valid'`, [organizationId, periodEnd, activityStart]);
  {
    const denominator = Number(offers.denominator ?? 0); const numerator = Number(offers.numerator ?? 0); const value = percent(numerator, denominator);
    add('load_decline_rate', numerator, denominator, value, value === null ? 'insufficient valid freight offer data' : `${value.toFixed(1)}%`, { source: 'valid freight_offer_records; duplicate, withdrawn and unavailable offers excluded', excludedInvalidOffers: { duplicate: Number(offers.duplicates ?? 0), withdrawn: Number(offers.withdrawn ?? 0), unavailable: Number(offers.unavailable ?? 0) }, nonRetaliationSafeguard: 'management investigation only; never automatic punishment or freight-access retaliation' });
  }

  const miles = await scalar(db, `
    select count(*)::text denominator,sum(empty_miles)::text empty_miles,sum(loaded_miles+empty_miles)::text total_miles
    from contractor_weekly_operating_records
    where organization_id=$1 and week_start between $3::date and $2::date and active=true and source_quality <> 'synthetic_incomplete' and (loaded_miles+empty_miles)>0`, [organizationId, periodEnd, activityStart]);
  {
    const denominator = Number(miles.denominator ?? 0); const empty = Number(miles.empty_miles ?? 0); const total = Number(miles.total_miles ?? 0); const value = total > 0 ? empty / total * 100 : null;
    add('average_deadhead_percent', empty, total > 0 ? total : 0, value, value === null ? 'insufficient validated mileage data' : `${value.toFixed(1)}%`, { source: 'validated synthetic weekly empty miles divided by total miles', denominatorNote: `${denominator} active mileage weeks` });
  }

  const ownershipTimes = await scalar(db, `
    with outcomes as (
      select distinct on (ps.id) ps.id,nullif(ti.payload->>'commencementDate','')::date lease_commencement_date,final_payment.event_date final_payment_date,title_completed.event_date title_completed_date
      from purchase_schedules ps
      join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id
      join contract_transaction_inputs ti on ti.contract_instance_id=ci.id and ti.organization_id=ci.organization_id
      join title_transfer_events final_payment on final_payment.purchase_schedule_id=ps.id and final_payment.organization_id=ps.organization_id and final_payment.event_type='final_payment_confirmed' and final_payment.status='completed'
      join title_transfer_events title_completed on title_completed.purchase_schedule_id=ps.id and title_completed.organization_id=ps.organization_id and title_completed.event_type='title_transfer_completed' and title_completed.status='completed'
      where ps.organization_id=$1 and ps.original_purchase_schedule_id is null and nullif(ti.payload->>'commencementDate','')::date is not null and title_completed.event_date between $3::date and $2::date and final_payment.event_date <= title_completed.event_date
    )
    select count(*)::text denominator,
      percentile_cont(0.5) within group(order by extract(epoch from (title_completed_date::timestamp - lease_commencement_date::timestamp))/86400/30.4375)::text median_months,
      percentile_cont(0.5) within group(order by title_completed_date-final_payment_date)::text median_title_days
    from outcomes`, [organizationId, periodEnd, activityStart]);
  {
    const denominator = Number(ownershipTimes.denominator ?? 0);
    const months = ownershipTimes.median_months === null ? null : Number(ownershipTimes.median_months);
    add('time_to_ownership_months', null, denominator, months, months === null ? 'insufficient verified title-transfer outcomes' : `${months.toFixed(1)} months`, { source: 'median months from original lease commencement evidence in contract_transaction_inputs.payload.commencementDate to verified title_transfer_completed; averages and contract execution timestamps not substituted', missingCommencementEvidenceExcluded: true }, 1);
    const titleDays = ownershipTimes.median_title_days === null ? null : Number(ownershipTimes.median_title_days);
    add('title_administration_days', null, denominator, titleDays, titleDays === null ? 'insufficient completed title-transfer outcomes' : `${titleDays.toFixed(1)} days`, { source: 'median elapsed calendar days from cleared final payment to completed title transfer', lessorControlledDeadlineTrackedSeparately: true, governmentProcessingNotIncludedInLessorControlAssertion: true }, 1);
  }

  const refunds = await scalar(db, `
    with refund_accounts as (
      select a.id,a.termination_date,a.refund_status,a.status,
        coalesce(sum(t.principal_effect_cents+t.interest_effect_cents),0)::numeric remaining_cents,
        max(t.transaction_date) filter(where t.transaction_type='refund') final_refund_date,
        count(*) filter(where t.transaction_type='refund') refund_transaction_count
      from escrow_accounts a left join escrow_transactions t on t.escrow_account_id=a.id and t.organization_id=a.organization_id and t.transaction_date <= $2::date
      where a.organization_id=$1 and a.termination_date is not null and a.termination_date <= $2::date
      group by a.id,a.termination_date,a.refund_status,a.status
    )
    select count(*) filter(where refund_status='paid' and remaining_cents=0 and final_refund_date between $3::date and $2::date)::text denominator,
      percentile_cont(0.5) within group(order by final_refund_date-termination_date) filter(where refund_status='paid' and remaining_cents=0 and final_refund_date between $3::date and $2::date)::text median_days
    from refund_accounts`, [organizationId, periodEnd, activityStart]);
  const refundExceptions = await scalar(db, `
    select count(*) filter(where a.refund_status='pending' and exists(select 1 from escrow_transactions t where t.escrow_account_id=a.id and t.organization_id=a.organization_id and t.transaction_type='refund'))::text partial_open_accounts,
      count(*) filter(where a.refund_status='pending' and a.legal_refund_due_date < $2::date)::text overdue_accounts,
      count(*) filter(where a.refund_status='pending')::text open_accounts
    from escrow_accounts a where a.organization_id=$1 and a.termination_date is not null`, [organizationId, periodEnd]);
  {
    const denominator = Number(refunds.denominator ?? 0); const value = refunds.median_days === null ? null : Number(refunds.median_days);
    add('escrow_refund_cycle_days', null, denominator, value, value === null ? 'insufficient completed final refund data' : `${value.toFixed(1)} days`, { source: 'account-level completed final refund timing; partial refunds do not count as completion. Mutable refund_status cannot fully reconstruct historical status changes without immutable status events; transaction dates are nevertheless as-of period end.', historicalMutableStatusLimitation: true, partialOpenAccounts: Number(refundExceptions.partial_open_accounts ?? 0), overdueAccounts: Number(refundExceptions.overdue_accounts ?? 0), openAccounts: Number(refundExceptions.open_accounts ?? 0) }, 1);
  }

  const disputes = await scalar(db, `select count(*)::text denominator,percentile_cont(0.5) within group(order by extract(epoch from (resolved_at-created_at))/86400)::text median_days from contractor_disputes where organization_id=$1 and status in ('resolved','closed','withdrawn') and resolved_at is not null and resolved_at::date between $3::date and $2::date`, [organizationId, periodEnd, activityStart]);
  const disputeLimitations = await scalar(db, `select count(*)::text missing_resolution_event_count from contractor_disputes where organization_id=$1 and status in ('resolved','closed','withdrawn') and resolved_at is null`, [organizationId]);
  {
    const denominator = Number(disputes.denominator ?? 0); const value = disputes.median_days === null ? null : Number(disputes.median_days);
    add('dispute_closure_days', null, denominator, value, value === null ? 'insufficient closed dispute data' : `${value.toFixed(1)} days`, { source: 'median contractor_disputes creation to actual resolved_at event; updated_at is never substituted', missingResolutionEventRecordsExcluded: Number(disputeLimitations.missing_resolution_event_count ?? 0) }, 1);
  }

  for (const months of [6, 12] as const) {
    const retention = await scalar(db, `
      with mature as (
        select distinct ci.contractor_id,t.event_date
        from title_transfer_events t
        join purchase_schedules ps on ps.id=t.purchase_schedule_id and ps.organization_id=t.organization_id
        join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id
        where t.organization_id=$1 and t.event_type='title_transfer_completed' and t.status='completed' and t.event_date + ($2 || ' months')::interval <= $3::date
      )
      select count(*)::text denominator,count(*) filter(where exists(
        select 1 from contractor_lifecycle_events e where e.organization_id=$1 and e.contractor_id=mature.contractor_id and e.event_type=$4 and coalesce((e.payload->>'stillOperating')::boolean,false)=true
      ))::text numerator
      from mature`, [organizationId, String(months), periodEnd, `post_title_retention_${months}m_verified`]);
    const denominator = Number(retention.denominator ?? 0); const numerator = Number(retention.numerator ?? 0); const value = percent(numerator, denominator);
    add(`post_title_retention_${months}m`, numerator, denominator, value, value === null ? `insufficient mature ${months}-month post-title cohort data` : `${value.toFixed(1)}%`, { source: `verified title recipients with mature ${months}-month cohort and explicit retention evidence`, insufficientDataOnlyWhenNoQualifyingRecords: true }, 1);
  }

  const ifta = await scalar(db, `select count(*)::text denominator,count(*) filter(where status in ('filed_synthetic','completed') and (completed_date is null or due_date is null or completed_date <= due_date))::text numerator from ifta_compliance_events where organization_id=$1 and due_date is not null and due_date between $2::date and $3::date`, [organizationId, activityStart, periodEnd]);
  {
    const denominator = Number(ifta.denominator ?? 0); const numerator = Number(ifta.numerator ?? 0); const value = percent(numerator, denominator);
    add('ifta_deadline_compliance', numerator, denominator, value, value === null ? 'insufficient IFTA deadline data' : `${value.toFixed(1)}%`, { source: 'ifta_compliance_events due in period; synthetic filing/completion only' });
  }

  const insurance = await scalar(db, `select count(*)::text denominator,count(*) filter(where status='verified' and (expiration_date is null or expiration_date >= $2::date))::text numerator from contractor_compliance_records where organization_id=$1 and record_type='insurance'`, [organizationId, periodEnd]);
  {
    const denominator = Number(insurance.denominator ?? 0); const numerator = Number(insurance.numerator ?? 0); const value = percent(numerator, denominator);
    add('insurance_evidence_currency', numerator, denominator, value, value === null ? 'insufficient insurance evidence data' : `${value.toFixed(1)}%`, { source: 'contractor_compliance_records insurance evidence' });
  }

  return computations;
}

function alertTriggered(operator: string | null, threshold: number | null, value: number | null) {
  if (!operator || threshold === null || value === null) return false;
  if (operator === 'lt') return value < threshold;
  if (operator === 'lte') return value <= threshold;
  if (operator === 'gt') return value > threshold;
  if (operator === 'gte') return value >= threshold;
  return value === threshold;
}

export async function computeAndStoreKpis(db: PoolClient, organizationId: string, actorUserId: string, periodStart: string, periodEnd: string, reportingMode: KpiReportingMode, sessionTokenHash: string | null) {
  const computations = await computeOperatingKpis(db, organizationId, periodStart, periodEnd, reportingMode);
  const definitionsResult = await db.query<{ id: string; metric_key: string; name: string; alert_operator: string | null; alert_threshold: string | null }>(`select id,metric_key,name,alert_operator,alert_threshold::text from kpi_metric_definitions where organization_id=$1 and active=true`, [organizationId]);
  const definitionsByKey = new Map(definitionsResult.rows.map((row) => [row.metric_key, row]));
  let alertRecipientIds: string[] | null = null;
  const stored: Array<{ snapshotId: string; metricKey: string; valueText: string; alert: boolean; dataQualityStatus: string }> = [];
  for (const computation of computations) {
    const definitionRow = definitionsByKey.get(computation.metricKey);
    if (!definitionRow) continue;
    const snapshot = await db.query<{ id: string }>(
      `insert into kpi_snapshots(organization_id,metric_definition_id,period_start,period_end,cohort_key,numerator,denominator,value_numeric,value_text,data_quality_status,source_summary,computed_by)
       values($1,$2,$3::date,$4::date,$12,$5,$6,$7,$8,$9,$10,$11)
       on conflict(organization_id,metric_definition_id,period_start,period_end,cohort_key) do update set numerator=excluded.numerator,denominator=excluded.denominator,value_numeric=excluded.value_numeric,value_text=excluded.value_text,data_quality_status=excluded.data_quality_status,source_summary=excluded.source_summary,computed_by=excluded.computed_by,computed_at=now()
       returning id`,
      [organizationId, definitionRow.id, periodStart, periodEnd, computation.numerator, computation.denominator, computation.value, computation.valueText, computation.dataQualityStatus, JSON.stringify(computation.sourceSummary), actorUserId, reportingMode]
    );
    const threshold = definitionRow.alert_threshold === null ? null : Number(definitionRow.alert_threshold);
    const triggered = computation.dataQualityStatus !== INSUFFICIENT && alertTriggered(definitionRow.alert_operator, threshold, computation.value);
    if (triggered) {
      const alert = await db.query<{ id: string }>(
        `insert into kpi_alert_events(organization_id,kpi_snapshot_id,severity,title,message)
         values($1,$2,'warning',$3,$4)
         on conflict(organization_id,kpi_snapshot_id) do update set severity=excluded.severity,title=excluded.title,message=excluded.message,status='open'
         returning id`,
        [organizationId, snapshot.rows[0]!.id, `${definitionRow.name} outside target`, `${computation.valueText}; investigate causes and data quality. Do not use this alert for automatic contractor punishment.`]
      );
      alertRecipientIds ??= await resolveOrganizationAuthorityRecipientIds(db, {
        organizationId,
        sessionTokenHash,
        roleCodes: ['company_owner', 'executive_management', 'compliance']
      });
      await db.query(
        `insert into notifications(organization_id,recipient_user_id,kpi_alert_event_id,severity,title,body,action_url)
         select $1,r.recipient_user_id,$3,'warning',$4,$5,'/operating-kpis'
         from (select distinct recipient_user_id from unnest($2::uuid[]) u(recipient_user_id)) r
         where not exists(select 1 from notifications n where n.organization_id=$1 and n.recipient_user_id=r.recipient_user_id and n.kpi_alert_event_id=$3)`,
        [organizationId, alertRecipientIds, alert.rows[0]!.id, `${definitionRow.name} alert`, `${computation.valueText}. Review data quality and operational causes. Never use this alert for automatic contractor punishment.`]
      );
    }
    stored.push({ snapshotId: snapshot.rows[0]!.id, metricKey: computation.metricKey, valueText: computation.valueText, alert: triggered, dataQualityStatus: computation.dataQualityStatus });
  }
  return stored;
}
