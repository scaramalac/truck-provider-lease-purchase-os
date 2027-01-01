import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { acknowledgeKpiAlertAction, recalculateKpiSnapshotsAction } from '@/lib/actions/governance';
import { computeOperatingKpis, validateKpiReportingPeriod, type KpiReportingMode } from '@/lib/kpi';
import { Card, DataTable, Field, inputClass, buttonClass, Pill } from '@/components/ui/primitives';
import { KpiTrendChart } from '@/components/kpi/kpi-trend-chart';

function quarterDefaults() {
  const now = new Date();
  const quarter = Math.floor(now.getUTCMonth() / 3);
  return {
    start: new Date(Date.UTC(now.getUTCFullYear(), quarter * 3, 1)).toISOString().slice(0, 10),
    end: new Date(Date.UTC(now.getUTCFullYear(), quarter * 3 + 3, 0)).toISOString().slice(0, 10)
  };
}

function centsLabel(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? `$${(value / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : 'insufficient data';
}

export default async function OperatingKpisPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const context = await requireManagementContext('operations.kpi.read');
  const params = await searchParams;
  const defaults = quarterDefaults();
  const periodStart = params.periodStart && /^\d{4}-\d{2}-\d{2}$/.test(params.periodStart) ? params.periodStart : defaults.start;
  const periodEnd = params.periodEnd && /^\d{4}-\d{2}-\d{2}$/.test(params.periodEnd) ? params.periodEnd : defaults.end;
  const validModes: KpiReportingMode[] = ['selected_date_range','monthly','quarterly','year_to_date','lifetime_cumulative','original_participant_cohort','historical_point_in_time'];
  const reportingMode = validModes.includes(params.reportingMode as KpiReportingMode) ? params.reportingMode as KpiReportingMode : 'quarterly';
  let periodModeError: string | null = null;
  try { validateKpiReportingPeriod(periodStart, periodEnd, reportingMode); } catch { periodModeError = 'Reporting period does not match the selected mode.'; }
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const live = periodModeError ? [] : await computeOperatingKpis(db, context.organizationId, periodStart, periodEnd, reportingMode);
    const definitions = await db.query(`select id,metric_key,name,category,target_text,methodology,alert_operator,alert_threshold::text from kpi_metric_definitions order by category,metric_key`);
    const snapshots = await db.query(`select s.id,d.metric_key,d.name,s.period_start::text,s.period_end::text,s.value_numeric::text,s.value_text,s.data_quality_status,s.source_summary,s.computed_at::text from kpi_snapshots s join kpi_metric_definitions d on d.id=s.metric_definition_id and d.organization_id=s.organization_id where s.period_start=$1::date and s.period_end=$2::date and s.cohort_key=$3 order by d.category,d.metric_key`, [periodStart, periodEnd, reportingMode]);
    const trend = await db.query(`select * from (select d.name,s.period_end::text,s.value_numeric::text from kpi_snapshots s join kpi_metric_definitions d on d.id=s.metric_definition_id and d.organization_id=s.organization_id where d.metric_key in ('negative_settlement_frequency','dispute_closure_days','escrow_refund_cycle_days','early_exit_rate','lease_completion_rate') and s.value_numeric is not null order by s.period_end desc limit 60) t order by t.period_end`);
    const alerts = await db.query(`select a.id,a.severity,a.title,a.message,a.status,a.created_at::text,a.row_version,d.name from kpi_alert_events a join kpi_snapshots s on s.id=a.kpi_snapshot_id and s.organization_id=a.organization_id join kpi_metric_definitions d on d.id=s.metric_definition_id and d.organization_id=s.organization_id order by a.created_at desc limit 50`);
    const alertsCountResult = await db.query(`select count(*)::text as total from kpi_alert_events a join kpi_snapshots s on s.id=a.kpi_snapshot_id and s.organization_id=a.organization_id join kpi_metric_definitions d on d.id=s.metric_definition_id and d.organization_id=s.organization_id`);
    const settlementRows = await db.query(`select c.legal_name,s.period_start::text,s.period_end::text,s.net_settlement_cents,s.status from settlement_statements s join contractors c on c.id=s.contractor_id and c.organization_id=s.organization_id order by s.period_end desc limit 12`);
    const settlementCountResult = await db.query(`select count(*)::text as total from settlement_statements s join contractors c on c.id=s.contractor_id and c.organization_id=s.organization_id`);
    const disputeRows = await db.query(`select c.legal_name,d.subject,d.status,d.created_at::text,d.resolved_at::text,d.non_retaliation_status from contractor_disputes d join contractors c on c.id=d.contractor_id and c.organization_id=d.organization_id order by d.created_at desc limit 12`);
    const disputeCountResult = await db.query(`select count(*)::text as total from contractor_disputes d join contractors c on c.id=d.contractor_id and c.organization_id=d.organization_id`);
    const escrowRows = await db.query(`select c.legal_name,a.refund_status,a.termination_date::text,a.internal_refund_due_date::text,a.legal_refund_due_date::text from escrow_accounts a join contractors c on c.id=a.contractor_id and c.organization_id=a.organization_id where a.refund_status <> 'not_applicable' order by a.legal_refund_due_date nulls last limit 12`);
    const escrowCountResult = await db.query(`select count(*)::text as total from escrow_accounts a join contractors c on c.id=a.contractor_id and c.organization_id=a.organization_id where a.refund_status <> 'not_applicable'`);
    const parsedAlertsTotal = Number(alertsCountResult.rows[0]?.total ?? 0);
    const parsedSettlementTotal = Number(settlementCountResult.rows[0]?.total ?? 0);
    const parsedDisputeTotal = Number(disputeCountResult.rows[0]?.total ?? 0);
    const parsedEscrowTotal = Number(escrowCountResult.rows[0]?.total ?? 0);
    const acknowledgedAlertId = typeof params.acknowledged === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(params.acknowledged) ? params.acknowledged : null;
    const acknowledgedAlert = acknowledgedAlertId ? await db.query<{ id: string }>(`select a.id from kpi_alert_events a join kpi_snapshots s on s.id=a.kpi_snapshot_id and s.organization_id=a.organization_id where a.organization_id=$1 and a.id=$2 and a.status='acknowledged' limit 1`, [context.organizationId, acknowledgedAlertId]) : null;
    const recalculatedSnapshotId = typeof params.recalculated === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(params.recalculated) ? params.recalculated : null;
    const recalculatedSnapshot = recalculatedSnapshotId ? await db.query<{ id: string }>(`select id from kpi_snapshots where organization_id=$1 and id=$2 and period_start=$3::date and period_end=$4::date and cohort_key=$5 limit 1`, [context.organizationId, recalculatedSnapshotId, periodStart, periodEnd, reportingMode]) : null;
    return { live, definitions, snapshots, trend, alerts, settlementRows, disputeRows, escrowRows, acknowledgedAlertVerified: Boolean(acknowledgedAlert?.rows[0]), recalculatedSnapshotVerified: Boolean(recalculatedSnapshot?.rows[0]), alertsTotalCount: parsedAlertsTotal > 0 || alerts.rows.length === 0 ? parsedAlertsTotal : undefined, settlementTotalCount: parsedSettlementTotal > 0 || settlementRows.rows.length === 0 ? parsedSettlementTotal : undefined, disputeTotalCount: parsedDisputeTotal > 0 || disputeRows.rows.length === 0 ? parsedDisputeTotal : undefined, escrowTotalCount: parsedEscrowTotal > 0 || escrowRows.rows.length === 0 ? parsedEscrowTotal : undefined };
  });
  const liveByKey = new Map(data.live.map((row) => [row.metricKey, row]));
  const snapshotByKey = new Map(data.snapshots.rows.map((row) => [row.metric_key, row]));
  const rows = data.definitions.rows.map((definition) => {
    const live = liveByKey.get(definition.metric_key);
    const snapshot = snapshotByKey.get(definition.metric_key);
    return { definition, live, snapshot };
  });
  const trendPoints = data.trend.rows.map((row) => ({ period: row.period_end, metric: row.name, value: row.value_numeric === null ? null : Number(row.value_numeric) }));
  // wave-2A whitelist-gated silence construction hardened (refusal-coverage census completion
// 2027-01-01): the errorMessages map is manually synchronized with the emission keyspace — any
// future or drifted key previously rendered NOTHING (texture-4 silence). The fallback is the
// outcome-uncertain class, universally truthful for unmapped paths and asserting no write state.
const kpiRefusalFallback = 'KPI action outcome could not be confirmed. Verify the alert and snapshot records on this page before retrying.';
const errorMessages: Record<string, string> = {
    'invalid-period': 'KPI validation failed: Invalid reporting period.',
    'invalid-reporting-period': 'KPI validation failed: Reporting period does not match the selected mode.',
    'alert-not-found': 'KPI alert could not be found.',
    'stale-or-missing-alert': 'KPI alert is stale or no longer open. Refresh and try again.'
  };
  const errorMessage = periodModeError ? `KPI validation failed: ${periodModeError}` : (typeof params.error === 'string' ? (errorMessages[params.error] ?? kpiRefusalFallback) : null);
  return <div className="space-y-6">
    <div><Pill tone="amber">Synthetic data quality separated from actual results</Pill><h1 className="mt-3 text-3xl font-bold">Operating KPIs</h1><p className="mt-2 max-w-4xl text-sm text-muted">Metrics use source records in the development database. Missing data is shown as insufficient rather than zero. Alerts are management investigation signals only and must never trigger automatic punishment for freight rejection, complaints, or contractual rights.</p></div>
    {errorMessage ? <p className="rounded-lg bg-red-50 p-3 text-sm text-red-900">{errorMessage}</p> : null}
    {data.recalculatedSnapshotVerified ? <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Synthetic KPI snapshot recalculated for the selected period.</p> : null}
    {data.acknowledgedAlertVerified ? <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">KPI alert acknowledged.</p> : null}
    <Card title="Calculate synthetic KPI snapshot"><form action={recalculateKpiSnapshotsAction} className="grid gap-3 md:grid-cols-4"><Field label="Reporting mode"><select className={inputClass} name="reportingMode" defaultValue={reportingMode}><option value="selected_date_range">Selected date range</option><option value="monthly">Monthly</option><option value="quarterly">Quarterly</option><option value="year_to_date">Year-to-date</option><option value="lifetime_cumulative">Lifetime cumulative</option><option value="original_participant_cohort">Original participant cohort</option><option value="historical_point_in_time">Historical point-in-time</option></select></Field><Field label="Period start"><input className={inputClass} name="periodStart" type="date" defaultValue={periodStart} required /></Field><Field label="Period end"><input className={inputClass} name="periodEnd" type="date" defaultValue={periodEnd} required /></Field><div className="flex items-end"><button className={buttonClass} type="submit">Recalculate snapshot</button></div></form><p className="mt-3 text-xs text-muted">Snapshots preserve reporting mode, period methodology, source counts and data-quality state. Cumulative, original-participant-cohort, and point-in-time modes intentionally use event history through the selected end date while excluding later events. They are synthetic control evidence, not actual operating results.</p></Card>
    {(() => {
      const metric = liveByKey.get('median_weekly_contractor_net');
      const summary = metric?.sourceSummary ?? {};
      return <Card title="Contractor earnings versus spendable cash methodology">
        <div className="grid gap-3 md:grid-cols-4">
          <div><div className="text-xs font-semibold uppercase text-muted">Operating income before income tax</div><div className="mt-1 text-xl font-bold">{metric?.valueText ?? 'insufficient data'}</div><p className="mt-1 text-xs text-muted">Settlement cash less outside expenses, financing expense, and depreciation. Principal and refundable reserves are not deducted as expenses.</p></div>
          <div><div className="text-xs font-semibold uppercase text-muted">Cash after current obligations</div><div className="mt-1 text-xl font-bold">{centsLabel(summary.medianCashAvailableAfterCurrentPaymentObligationsCents)}</div><p className="mt-1 text-xs text-muted">Separately deducts financing principal, financing expense, refundable reserve contributions, outside expenses, and other current payment obligations.</p></div>
          <div><div className="text-xs font-semibold uppercase text-muted">Equipment ownership economics</div><div className="mt-1 text-xl font-bold">{centsLabel(summary.medianEquipmentOwnershipEconomicsCents)}</div><p className="mt-1 text-xs text-muted">Principal reduction less depreciation; this is ownership/equity economics, not current spendable cash.</p></div>
          <div><div className="text-xs font-semibold uppercase text-muted">Distinguished amounts</div><div className="mt-1 text-sm font-semibold">Principal {centsLabel(summary.financingPrincipalCentsDistinguished)} · reserves {centsLabel(summary.refundableReserveContributionCentsDistinguished)}</div><p className="mt-1 text-xs text-muted">Methodology uses the approved 2,400–2,700 mileage qualification and remains subject to final accounting approval before operational use.</p></div>
        </div>
      </Card>;
    })()}
    <div className="grid gap-4 xl:grid-cols-2">
      <Card title="KPI scorecard"><DataTable headers={['KPI', 'Target/trigger', 'Current value', 'Data quality', 'Status']} rows={rows.map(({ definition, live, snapshot }) => {
        const result = snapshot ?? live;
        const quality = result?.data_quality_status ?? live?.dataQualityStatus ?? 'insufficient_data';
        const value = result?.value_text ?? live?.valueText ?? 'insufficient data';
        return [definition.name, definition.target_text, value, quality, quality === 'insufficient_data' ? <Pill key="q" tone="amber">insufficient data</Pill> : <Pill key="q" tone="blue">synthetic measurement</Pill>];
      })} /></Card>
      <Card title="KPI methodology and source drill-down"><DataTable headers={['KPI', 'Methodology', 'Source/data quality']} rows={rows.map(({ definition, live }) => [definition.name, definition.methodology, live ? JSON.stringify(live.sourceSummary) : 'not computed'])} /></Card>
      <Card title="Trend chart"><KpiTrendChart points={trendPoints} /><p className="mt-3 text-xs text-muted">Trend lines require snapshots across multiple periods. A single-period snapshot is not a trend.</p></Card>
      <Card title="Management alerts"><DataTable tableKey="kpi-alert-events" totalCount={data.alertsTotalCount} headers={['Alert', 'Severity', 'Status', 'Created', 'Action']} rows={data.alerts.rows.length ? data.alerts.rows.map((row) => [row.title, row.severity, row.status, row.created_at, row.status === 'open' ? <form key={row.id} action={acknowledgeKpiAlertAction}><input type="hidden" name="alertId" value={row.id} /><input type="hidden" name="expectedRowVersion" value={row.row_version} /><button className="rounded bg-slate-800 px-2 py-1 text-xs text-white" type="submit">Acknowledge</button></form> : '—']) : [['No KPI alerts', '—', '—', '—', '—']]} /><p className="mt-3 text-xs text-muted">Alerts require human investigation and data-quality review. They are not automated adverse-action triggers.</p></Card>
    </div>
    <div className="grid gap-4 xl:grid-cols-3">
      <Card title="Settlement drill-down"><DataTable tableKey="kpi-settlement-drilldown" totalCount={data.settlementTotalCount} headers={['Contractor', 'Period', 'Net', 'Status']} rows={data.settlementRows.rows.length ? data.settlementRows.rows.map((row) => [row.legal_name, `${row.period_start} – ${row.period_end}`, `$${(Number(row.net_settlement_cents) / 100).toFixed(2)}`, row.status]) : [['No settlement rows', 'insufficient data', '—', '—']]} /></Card>
      <Card title="Dispute drill-down"><DataTable tableKey="kpi-dispute-drilldown" totalCount={data.disputeTotalCount} headers={['Contractor', 'Subject', 'Status', 'Non-retaliation']} rows={data.disputeRows.rows.length ? data.disputeRows.rows.map((row) => [row.legal_name, row.subject, row.status, row.non_retaliation_status]) : [['No disputes', 'insufficient data', '—', '—']]} /></Card>
      <Card title="Escrow refund drill-down"><DataTable tableKey="kpi-escrow-refund-drilldown" totalCount={data.escrowTotalCount} headers={['Contractor', 'Status', 'Termination', 'Deadlines']} rows={data.escrowRows.rows.length ? data.escrowRows.rows.map((row) => [row.legal_name, row.refund_status, row.termination_date ?? '—', `internal ${row.internal_refund_due_date ?? '—'} / legal ${row.legal_refund_due_date ?? '—'}`]) : [['No refund-tracked accounts', 'insufficient data', '—', '—']]} /></Card>
    </div>
  </div>;
}
