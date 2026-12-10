import type { PoolClient } from 'pg';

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

export async function computeOperatingKpis(db: PoolClient, organizationId: string, periodStart: string, periodEnd: string): Promise<KpiComputation[]> {
  const computations: KpiComputation[] = [];
  const add = (metricKey: string, numerator: number | null, denominator: number | null, value: number | null, valueText: string, sourceSummary: Record<string, unknown>, minimumRows = 2) => {
    computations.push({ metricKey, numerator, denominator, value, valueText, dataQualityStatus: quality(denominator, minimumRows), sourceSummary });
  };
  const insufficient = (metricKey: string, reason: string) => {
    computations.push({ metricKey, numerator: null, denominator: null, value: null, valueText: 'insufficient data', dataQualityStatus: INSUFFICIENT, sourceSummary: { reason } });
  };

  const mature = await scalar(db, `select count(*) filter(where contractual_maturity_date <= $3)::text denominator,count(*) filter(where contractual_maturity_date <= $3 and status='completed')::text numerator from purchase_schedules where organization_id=$1 and created_at::date between $2 and $3`, [organizationId, periodStart, periodEnd]);
  {
    const denominator = Number(mature.denominator ?? 0); const numerator = Number(mature.numerator ?? 0); const value = percent(numerator, denominator);
    add('lease_completion_rate', numerator, denominator, value, value === null ? 'insufficient mature cohort data' : `${value.toFixed(1)}%`, { source: 'purchase_schedules mature by contractual_maturity_date', maturityCohortOnly: true });
  }

  const exits = await scalar(db, `select count(*)::text denominator,count(*) filter(where status in ('terminated','void'))::text numerator from purchase_schedules where organization_id=$1 and created_at::date between $2 and $3`, [organizationId, periodStart, periodEnd]);
  {
    const denominator = Number(exits.denominator ?? 0); const numerator = Number(exits.numerator ?? 0); const value = percent(numerator, denominator);
    add('early_exit_rate', numerator, denominator, value, value === null ? 'insufficient started cohort data' : `${value.toFixed(1)}%`, { source: 'purchase_schedules terminated_or_void / all schedules', investigationOnly: true });
  }

  const settlement = await scalar(db, `select count(*)::text denominator,count(*) filter(where net_settlement_cents < 0)::text numerator,percentile_cont(0.5) within group(order by net_settlement_cents)::text median_net_cents from settlement_statements where organization_id=$1 and status in ('posted','corrected') and period_start >= $2::date and period_end <= $3::date`, [organizationId, periodStart, periodEnd]);
  {
    const denominator = Number(settlement.denominator ?? 0);
    const medianCents = settlement.median_net_cents === null ? null : Number(settlement.median_net_cents);
    const medianDollars = medianCents === null ? null : medianCents / 100;
    add('median_weekly_contractor_net', medianCents, denominator, medianDollars, medianDollars === null ? 'insufficient posted settlement data' : `$${medianDollars.toFixed(2)}`, { source: 'settlement_statements posted/corrected', mileageQualification: 'authoritative mileage source unavailable; 2,400–2,700 mile qualification not applied' });
    const negative = Number(settlement.numerator ?? 0); const negativePercent = percent(negative, denominator);
    add('negative_settlement_frequency', negative, denominator, negativePercent, negativePercent === null ? 'insufficient posted settlement data' : `${negativePercent.toFixed(1)}%`, { source: 'settlement_statements negative net / posted settlements' });
  }

  insufficient('maintenance_reserve_sufficiency', 'No documented projected maintenance obligation model exists; reserve balances are not substituted for sufficiency.');
  insufficient('load_decline_rate', 'No authoritative accepted-load time series is available in synthetic foundation data.');
  insufficient('average_deadhead_percent', 'No authoritative loaded/empty mileage source records are available; Datatruck live integration is disabled.');

  const ownershipTimes = await scalar(db, `select count(distinct ps.id)::text denominator,avg(extract(epoch from (title_completed.event_date::timestamp - ci.executed_at))/86400)::text time_to_ownership,avg(extract(epoch from (title_completed.event_date::timestamp - final_payment.event_date::timestamp))/86400)::text title_days from purchase_schedules ps join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id join title_transfer_events final_payment on final_payment.purchase_schedule_id=ps.id and final_payment.organization_id=ps.organization_id and final_payment.event_type='final_payment_confirmed' and final_payment.status='completed' join title_transfer_events title_completed on title_completed.purchase_schedule_id=ps.id and title_completed.organization_id=ps.organization_id and title_completed.event_type='title_transfer_completed' and title_completed.status='completed' where ps.organization_id=$1 and title_completed.event_date between $2::date and $3::date`, [organizationId, periodStart, periodEnd]);
  {
    const denominator = Number(ownershipTimes.denominator ?? 0);
    const ownershipDays = ownershipTimes.time_to_ownership === null ? null : Number(ownershipTimes.time_to_ownership);
    add('time_to_ownership_days', null, denominator, ownershipDays, ownershipDays === null ? 'insufficient completed ownership outcomes' : `${ownershipDays.toFixed(1)} days`, { source: 'contract execution to title_transfer_completed' }, 1);
    const titleDays = ownershipTimes.title_days === null ? null : Number(ownershipTimes.title_days);
    add('title_administration_days', null, denominator, titleDays, titleDays === null ? 'insufficient completed title-transfer outcomes' : `${titleDays.toFixed(1)} days`, { source: 'final_payment_confirmed to title_transfer_completed', businessDayRule: 'calendar-day approximation; counsel-approved business-day calculation required' }, 1);
  }

  const refunds = await scalar(db, `select count(*)::text denominator,avg(t.transaction_date - a.termination_date)::text avg_days from escrow_transactions t join escrow_accounts a on a.id=t.escrow_account_id and a.organization_id=t.organization_id where t.organization_id=$1 and t.transaction_type='refund' and a.termination_date is not null and t.transaction_date between $2::date and $3::date`, [organizationId, periodStart, periodEnd]);
  {
    const denominator = Number(refunds.denominator ?? 0); const value = refunds.avg_days === null ? null : Number(refunds.avg_days);
    add('escrow_refund_cycle_days', null, denominator, value, value === null ? 'insufficient refund completion data' : `${value.toFixed(1)} days`, { source: 'escrow refund transaction_date minus legally relevant termination_date' }, 1);
  }

  const disputes = await scalar(db, `select count(*)::text denominator,avg(extract(epoch from (coalesce(resolved_at,updated_at)-created_at))/86400)::text avg_days from contractor_disputes where organization_id=$1 and status in ('resolved','closed','withdrawn') and created_at::date between $2::date and $3::date`, [organizationId, periodStart, periodEnd]);
  {
    const denominator = Number(disputes.denominator ?? 0); const value = disputes.avg_days === null ? null : Number(disputes.avg_days);
    add('dispute_closure_days', null, denominator, value, value === null ? 'insufficient closed dispute data' : `${value.toFixed(1)} days`, { source: 'contractor_disputes creation to resolution/closure' }, 1);
  }

  insufficient('post_title_retention_6m', 'No mature post-title six-month cohort exists.');
  insufficient('post_title_retention_12m', 'No mature post-title twelve-month cohort exists.');

  const ifta = await scalar(db, `select count(*)::text denominator,count(*) filter(where status in ('filed_synthetic','completed') and (completed_date is null or due_date is null or completed_date <= due_date))::text numerator from ifta_compliance_events where organization_id=$1 and due_date is not null and due_date between $2::date and $3::date`, [organizationId, periodStart, periodEnd]);
  {
    const denominator = Number(ifta.denominator ?? 0); const numerator = Number(ifta.numerator ?? 0); const value = percent(numerator, denominator);
    add('ifta_deadline_compliance', numerator, denominator, value, value === null ? 'insufficient IFTA deadline data' : `${value.toFixed(1)}%`, { source: 'ifta_compliance_events due in period; synthetic filing/completion only' });
  }

  const insurance = await scalar(db, `select count(*)::text denominator,count(*) filter(where status='verified' and (expiration_date is null or expiration_date >= current_date))::text numerator from contractor_compliance_records where organization_id=$1 and record_type='insurance'`, [organizationId]);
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

export async function computeAndStoreKpis(db: PoolClient, organizationId: string, actorUserId: string, periodStart: string, periodEnd: string) {
  const computations = await computeOperatingKpis(db, organizationId, periodStart, periodEnd);
  const stored: Array<{ metricKey: string; valueText: string; alert: boolean; dataQualityStatus: string }> = [];
  for (const computation of computations) {
    const definition = await db.query<{ id: string; name: string; alert_operator: string | null; alert_threshold: string | null }>(`select id,name,alert_operator,alert_threshold::text from kpi_metric_definitions where organization_id=$1 and metric_key=$2 and active=true`, [organizationId, computation.metricKey]);
    if (!definition.rows[0]) continue;
    const snapshot = await db.query<{ id: string }>(
      `insert into kpi_snapshots(organization_id,metric_definition_id,period_start,period_end,cohort_key,numerator,denominator,value_numeric,value_text,data_quality_status,source_summary,computed_by)
       values($1,$2,$3::date,$4::date,'all',$5,$6,$7,$8,$9,$10,$11)
       on conflict(organization_id,metric_definition_id,period_start,period_end,cohort_key) do update set numerator=excluded.numerator,denominator=excluded.denominator,value_numeric=excluded.value_numeric,value_text=excluded.value_text,data_quality_status=excluded.data_quality_status,source_summary=excluded.source_summary,computed_by=excluded.computed_by,computed_at=now()
       returning id`,
      [organizationId, definition.rows[0].id, periodStart, periodEnd, computation.numerator, computation.denominator, computation.value, computation.valueText, computation.dataQualityStatus, JSON.stringify(computation.sourceSummary), actorUserId]
    );
    const threshold = definition.rows[0].alert_threshold === null ? null : Number(definition.rows[0].alert_threshold);
    const triggered = computation.dataQualityStatus !== INSUFFICIENT && alertTriggered(definition.rows[0].alert_operator, threshold, computation.value);
    if (triggered) {
      const alert = await db.query<{ id: string }>(
        `insert into kpi_alert_events(organization_id,kpi_snapshot_id,severity,title,message)
         values($1,$2,'warning',$3,$4)
         on conflict(organization_id,kpi_snapshot_id) do update set severity=excluded.severity,title=excluded.title,message=excluded.message,status='open'
         returning id`,
        [organizationId, snapshot.rows[0]!.id, `${definition.rows[0].name} outside target`, `${computation.valueText}; investigate causes and data quality. Do not use this alert for automatic contractor punishment.`]
      );
      const recipients = await db.query<{ user_id: string }>(`select distinct user_id from user_roles where organization_id=$1 and role_code in ('company_owner','executive_management','compliance') and revoked_at is null`, [organizationId]);
      for (const recipient of recipients.rows) {
        const existing = await db.query(`select id from notifications where organization_id=$1 and recipient_user_id=$2 and kpi_alert_event_id=$3`, [organizationId, recipient.user_id, alert.rows[0]!.id]);
        if (!existing.rows[0]) {
          await db.query(`insert into notifications(organization_id,recipient_user_id,kpi_alert_event_id,severity,title,body,action_url) values($1,$2,$3,'warning',$4,$5,'/operating-kpis')`, [organizationId, recipient.user_id, alert.rows[0]!.id, `${definition.rows[0].name} alert`, `${computation.valueText}. Review data quality and operational causes. Never use this alert for automatic contractor punishment.`]);
        }
      }
    }
    stored.push({ metricKey: computation.metricKey, valueText: computation.valueText, alert: triggered, dataQualityStatus: computation.dataQualityStatus });
  }
  return stored;
}
