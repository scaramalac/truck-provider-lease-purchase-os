import Link from 'next/link';
import { AlertTriangle, ArrowUpRight, BadgeCheck, ClipboardCheck, DatabaseZap, GaugeCircle, ShieldAlert, UsersRound } from 'lucide-react';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { Card, DataTable, MetricCard, PageHeader, Pill, secondaryButtonClass } from '@/components/ui/primitives';
import { PerformanceCategoryBar, PerformanceRadarChart, PerformanceScoreHero, PerformanceTrendChart, RatingPill, performanceCategoryLabels } from '@/components/performance/score-visuals';
import { performanceCategoryColors, performanceCategoryWeights, type PerformanceCategory } from '@/lib/performance/scoring';
import { formatCents } from '@/lib/lifecycle';

const categories = Object.keys(performanceCategoryWeights) as PerformanceCategory[];
const periodTypeOptions = [
  ['rolling_90', 'Rolling 90 days'],
  ['rolling_30', 'Rolling 30 days'],
  ['rolling_180', 'Rolling 180 days'],
  ['rolling_365', 'Rolling 365 days'],
  ['calendar_month', 'Calendar month'],
  ['calendar_quarter', 'Calendar quarter'],
  ['year_to_date', 'Year to date'],
  ['lifetime', 'Lifetime']
] as const;

function periodTypeLabel(periodType: string) {
  return periodTypeOptions.find(([value]) => value === periodType)?.[1] ?? periodType.replaceAll('_', ' ');
}
const validDate = /^\d{4}-\d{2}-\d{2}$/;

function numeric(value: unknown) { return Number(value ?? 0); }
function scoreText(value: unknown) { const number = Number(value); return Number.isFinite(number) ? number.toFixed(1) : '—'; }

function heatStyle(score: number | null, color: string) {
  if (score === null) return { backgroundColor: 'rgb(var(--color-panel) / .45)' };
  const alpha = Math.round((0.18 + Math.max(0, Math.min(100, score)) / 100 * 0.42) * 255).toString(16).padStart(2, '0');
  return { backgroundColor: `${color}${alpha}` };
}

function metricRate(rows: MetricRateRow[], code: string) {
  const row = rows.find((item) => item.metric_code === code);
  const numerator = Number(row?.numerator ?? 0);
  const denominator = Number(row?.denominator ?? 0);
  return denominator > 0 ? numerator / denominator * 100 : null;
}


type MovementRow = { contractor_id: string; period_end: string; final_score: string | null; previous_score: string | null };
type MetricRateRow = { metric_code: string; numerator: string | null; denominator: string | null };
type CountRow = { count: string };
type OperationalSummaryRow = {
  unverified_incidents: string;
  clean_inspections: string;
  violation_count: string;
  preventable_incidents: string;
  equipment_incidents: string;
  equipment_repair_cents: string;
  contractor_months: string;
};
type BreakdownRow = { label: string; count: string; total_cents?: string };
type FrequencyRow = { period: string; count: string; serious_count: string };

type SnapshotRow = {
  snapshot_id: string;
  contractor_id: string;
  legal_name: string;
  period_end: string;
  final_score: string | null;
  raw_score: string | null;
  grade: string | null;
  classification: string;
  rating_status: string;
  coverage_percent: string;
  safety_ceiling: string;
  driver_count: string;
  driver_types: string | null;
  equipment_types: string | null;
  tenure_days: string;
};

const performanceErrorBanners: Record<string, string> = {
  'coaching-snapshot-mismatch': 'The coaching plan no longer matches the current performance snapshot. Review the refreshed snapshot before continuing.',
  'completion-evidence-required': 'Completion evidence is required before a coaching plan can be marked complete.',
    'contractor-not-found': 'The selected contractor record was not found.',
  'dispute-decision-required': 'A dispute decision is required before continuing.',
  'dispute-not-found': 'The referenced dispute record was not found.',
    'driver-not-found': 'The selected driver record was not found.',
  'driver-population-required': 'Select at least one driver type when the driver subject population is enabled.',
  'enabled-metric-points-must-match-category-weight': 'Enabled metric points must total the category weight in every category. Review the metric definitions before continuing.',
  'independent-dispute-review-required': 'Dispute review requires independence from the original decision.',
  'independent-policy-approval-required': 'Policy approval requires review by someone other than the version author.',
  'invalid-policy-numeric-input': 'A policy numeric input is not a valid number or is outside its allowed range. Correct the value before continuing.',
  'invalid-target-date': 'The target completion date is not a valid date.',
  'legally-required-coaching-needs-compliance-authority': 'Legally required coaching requires compliance-authority review before assignment.',
  'only-draft-or-pending-policy-versions-can-be-rejected': 'Only draft or pending-approval policy versions can be rejected.',
  'only-draft-policy-versions-can-be-submitted': 'Only draft policy versions can be submitted for approval.',
  'performance-policy-version-not-found': 'The selected policy version record was not found.',
  'performance-subject-population-required': 'Select at least one subject population for the policy.',
  'policy-category-weights-total-100': 'Category weights must total exactly 100. Adjust the weights before continuing.',
  'policy-configuration-totals-invalid': 'The policy configuration totals are inconsistent: category weights, per-category metric points and enabled totals must each total 100.',
  'policy-source-version-not-found': 'The source policy version record was not found.',
  'policy-version-not-pending-approval': 'Only policy versions pending approval can be approved.',
  'provisional-coverage-below-standard-required': 'Provisional coverage must be lower than the standard coverage requirement.',
  'recency-weights-non-increasing-required': 'Recency weights must be non-increasing from the most recent period to the oldest.',
  'stale-or-missing-coaching-plan': 'The coaching plan is missing or no longer current. Reload and retry.',
  'stale-or-missing-performance-dispute': 'The performance dispute is missing or no longer current. Reload and retry.',
  'stale-or-missing-performance-policy-version': 'The performance policy version is missing or no longer current. Reload and retry.'
};

export default async function PerformanceCommandCenterPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const context = await requireManagementContext('performance.read');
  const requestedPeriod = validDate.test(params.periodEnd ?? '') ? params.periodEnd! : null;
  const periodType = periodTypeOptions.some(([value]) => value === params.periodType) ? params.periodType! : 'rolling_90';
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const latestPeriod = await db.query<{ period_end: string | null }>(`select max(period_end)::text period_end from performance_score_snapshots where organization_id=$1 and subject_type='contractor' and period_type=$2`, [context.organizationId, periodType]);
    const periodEnd = requestedPeriod ?? latestPeriod.rows[0]?.period_end ?? null;
    const snapshots = periodEnd ? await db.query<SnapshotRow>(
      `select ss.id snapshot_id,ss.contractor_id,c.legal_name,ss.period_end::text,ss.final_score::text,ss.raw_score::text,ss.grade,ss.classification,ss.rating_status,ss.coverage_percent::text,ss.safety_ceiling::text,
        (select count(*)::text from performance_drivers d where d.organization_id=ss.organization_id and d.contractor_id=ss.contractor_id and d.status='active') driver_count,
        (select string_agg(distinct d.driver_type, ',' order by d.driver_type) from performance_drivers d where d.organization_id=ss.organization_id and d.contractor_id=ss.contractor_id and d.status='active') driver_types,
        (select string_agg(distinct eu.unit_type, ',' order by eu.unit_type) from equipment_assignments ea join equipment_units eu on eu.id=ea.equipment_unit_id and eu.organization_id=ea.organization_id where ea.organization_id=ss.organization_id and ea.contractor_id=ss.contractor_id and ea.status='active') equipment_types,
        greatest(0, current_date - coalesce(c.activated_at::date, c.created_at::date))::text tenure_days
       from performance_score_snapshots ss join contractors c on c.id=ss.contractor_id and c.organization_id=ss.organization_id
       where ss.organization_id=$1 and ss.subject_type='contractor' and ss.period_type=$3 and ss.period_end=$2::date
       order by ss.final_score asc nulls last,c.legal_name`,
      [context.organizationId, periodEnd, periodType]
    ) : { rows: [] as SnapshotRow[] };
    const snapshotIds = snapshots.rows.map((row) => row.snapshot_id);
    const categoryRows = snapshotIds.length ? await db.query<{ snapshot_id: string; category_code: PerformanceCategory; score: string | null; complete_metrics: string; total_metrics: string }>(
      `select snapshot_id,category_code,
        (sum(earned_points) / nullif(sum(max_points) filter(where earned_points is not null),0) * 100)::text score,
        count(*) filter(where confidence_status='complete')::text complete_metrics,count(*)::text total_metrics
       from performance_metric_results where organization_id=$1 and snapshot_id = any($2::uuid[]) group by snapshot_id,category_code`,
      [context.organizationId, snapshotIds]
    ) : { rows: [] as { snapshot_id: string; category_code: PerformanceCategory; score: string | null; complete_metrics: string; total_metrics: string }[] };
    const trend = await db.query<{ period_end: string; average_score: string | null; average_coverage: string }>(
      `select * from (
         select period_end::text,avg(final_score)::text average_score,avg(coverage_percent)::text average_coverage
         from performance_score_snapshots where organization_id=$1 and subject_type='contractor' and period_type=$2 group by period_end order by period_end desc limit 24
       ) t order by period_end`,
      [context.organizationId, periodType]
    );
    const coaching = await db.query<{ open: string; overdue: string }>(`select count(*) filter(where status in ('open','in_progress','overdue'))::text open,count(*) filter(where status='overdue' or (status in ('open','in_progress') and target_completion_date < current_date))::text overdue from performance_coaching_plans where organization_id=$1`, [context.organizationId]);
    const disputes = await db.query<{ open: string }>(`select count(*) filter(where status in ('submitted','acknowledged','initial_review','complex_extension','appeal_requested','appeal_review'))::text open from performance_score_disputes where organization_id=$1`, [context.organizationId]);
    const ingestion = await db.query<{ provider: string; status: string; completed_at: string | null; rows_read: string; rows_inserted: string; rows_duplicate: string }>(`select provider,status,completed_at::text,rows_read::text,rows_inserted::text,rows_duplicate::text from performance_ingestion_runs where organization_id=$1 order by created_at desc limit 1`, [context.organizationId]);
    const safetyAlerts = periodEnd ? await db.query<{ count: string }>(`select count(*)::text count from performance_score_snapshots where organization_id=$1 and subject_type='contractor' and period_type=$3 and period_end=$2::date and rating_status='safety_review_required'`, [context.organizationId, periodEnd, periodType]) : { rows: [{ count: '0' }] };
    const periods = await db.query<{ period_end: string }>(`select distinct period_end::text from performance_score_snapshots where organization_id=$1 and subject_type='contractor' and period_type=$2 order by period_end desc limit 12`, [context.organizationId, periodType]);
    const movement = periodEnd ? await db.query<MovementRow>(
      `with ordered as (
         select contractor_id,period_end,final_score,lag(final_score) over(partition by contractor_id order by period_end) previous_score
         from performance_score_snapshots where organization_id=$1 and subject_type='contractor' and period_type=$3 and period_end<=$2::date
       ) select contractor_id,period_end::text,final_score::text,previous_score::text from ordered where period_end=$2::date`,
      [context.organizationId, periodEnd, periodType]
    ) : { rows: [] as MovementRow[] };
    const ratedDrivers = periodEnd ? await db.query<CountRow>(`select count(*)::text count from performance_score_snapshots where organization_id=$1 and subject_type='driver' and period_type=$3 and period_end=$2::date`, [context.organizationId, periodEnd, periodType]) : { rows: [{ count: '0' }] };
    const metricRates = periodEnd ? await db.query<MetricRateRow>(
      `select metric_code,sum(numerator)::text numerator,sum(denominator)::text denominator
       from performance_metric_observations
       where organization_id=$1 and subject_type='contractor' and applicable=true and period_end<=$2::date and period_end>($2::date - interval '12 months')::date
         and metric_code in ('on_time_pickup_delivery_rate','payment_timeliness_rate','logs_document_completion_rate','cargo_securement_compliance_rate','qualification_training_completion_rate','weekly_gross_revenue_attainment')
       group by metric_code`,
      [context.organizationId, periodEnd]
    ) : { rows: [] as MetricRateRow[] };
    const operational = periodEnd ? await db.query<OperationalSummaryRow>(
      `select
        (select count(*)::text from performance_canonical_events where organization_id=$1 and occurred_at>($2::date - interval '12 months') and occurred_at<=$2::date + interval '1 day' and attribution_status in ('pending_investigation','disputed','unresolved')) unverified_incidents,
        (select count(*)::text from performance_roadside_inspections where organization_id=$1 and inspection_date>($2::date - interval '12 months')::date and inspection_date<=$2::date and clean_inspection=true) clean_inspections,
        (select count(*)::text from performance_violations v join performance_roadside_inspections i on i.id=v.inspection_id and i.organization_id=v.organization_id where v.organization_id=$1 and i.inspection_date>($2::date - interval '12 months')::date and i.inspection_date<=$2::date) violation_count,
        (select count(*)::text from performance_canonical_events where organization_id=$1 and occurred_at>($2::date - interval '12 months') and occurred_at<=$2::date + interval '1 day' and preventability_status='preventable' and scoring_included=true) preventable_incidents,
        (select count(*)::text from performance_equipment_incidents where organization_id=$1 and incident_date>($2::date - interval '12 months')::date and incident_date<=$2::date) equipment_incidents,
        (select coalesce(sum(repair_estimate_cents),0)::text from performance_equipment_incidents where organization_id=$1 and incident_date>($2::date - interval '12 months')::date and incident_date<=$2::date) equipment_repair_cents,
        (select count(distinct (contractor_id,period_end))::text from performance_metric_observations where organization_id=$1 and subject_type='contractor' and period_end<=$2::date and period_end>($2::date - interval '12 months')::date) contractor_months`,
      [context.organizationId, periodEnd]
    ) : { rows: [] as OperationalSummaryRow[] };
    const violationBreakdown = periodEnd ? await db.query<BreakdownRow>(
      `select coalesce(v.violation_category,'uncategorized') label,count(*)::text count
       from performance_violations v join performance_roadside_inspections i on i.id=v.inspection_id and i.organization_id=v.organization_id
       where v.organization_id=$1 and i.inspection_date>($2::date - interval '12 months')::date and i.inspection_date<=$2::date group by 1 order by count(*) desc,1 limit 8`,
      [context.organizationId, periodEnd]
    ) : { rows: [] as BreakdownRow[] };
    const safetyFrequency = periodEnd ? await db.query<FrequencyRow>(
      `select to_char(date_trunc('month',occurred_at),'YYYY-MM') period,count(*)::text count,count(*) filter(where severity in ('serious','critical'))::text serious_count
       from performance_canonical_events where organization_id=$1 and event_category='safety' and occurred_at>($2::date - interval '12 months') and occurred_at<=$2::date + interval '1 day' group by 1 order by 1`,
      [context.organizationId, periodEnd]
    ) : { rows: [] as FrequencyRow[] };
    const equipmentAnalysis = periodEnd ? await db.query<BreakdownRow>(
      `select damage_category label,count(*)::text count,coalesce(sum(repair_estimate_cents),0)::text total_cents
       from performance_equipment_incidents where organization_id=$1 and incident_date>($2::date - interval '12 months')::date and incident_date<=$2::date group by 1 order by count(*) desc,1 limit 8`,
      [context.organizationId, periodEnd]
    ) : { rows: [] as BreakdownRow[] };
    const coachingStatuses = await db.query<{ status: string; count: string }>(`select status,count(*)::text from performance_coaching_plans where organization_id=$1 group by status order by status`, [context.organizationId]);
    return { periodEnd, snapshots: snapshots.rows, categoryRows: categoryRows.rows, trend: trend.rows, coaching: coaching.rows[0]!, disputes: disputes.rows[0]!, ingestion: ingestion.rows[0], safetyAlertCount: numeric(safetyAlerts.rows[0]?.count), periods: periods.rows, movement: movement.rows, ratedDriverCount: numeric(ratedDrivers.rows[0]?.count), metricRates: metricRates.rows, operational: operational.rows[0], violationBreakdown: violationBreakdown.rows, safetyFrequency: safetyFrequency.rows, equipmentAnalysis: equipmentAnalysis.rows, coachingStatuses: coachingStatuses.rows };
  });

  const ratingFilter = ['standard','provisional','insufficient_data','safety_review_required','disputed'].includes(params.rating ?? '') ? params.rating! : 'all';
  const driverTypeFilter = ['company_driver','owner_operator','lease_purchase_contractor','contractor_owned_tractor','additional_contractor_driver','team_driver'].includes(params.driverType ?? '') ? params.driverType! : 'all';
  const equipmentTypeFilter = ['tractor','trailer','both','unassigned'].includes(params.equipmentType ?? '') ? params.equipmentType! : 'all';
  const tenureFilter = ['under_1','1_to_2','over_2'].includes(params.tenure ?? '') ? params.tenure! : 'all';
  const scoreCategoryFilter = ['a','b','c','d','f','unscored'].includes(params.scoreCategory ?? '') ? params.scoreCategory! : 'all';
  const queryText = (params.q ?? '').trim().toLowerCase();
  const visibleSnapshots = data.snapshots.filter((row) => {
    if (ratingFilter !== 'all' && row.rating_status !== ratingFilter) return false;
    if (queryText && !row.legal_name.toLowerCase().includes(queryText)) return false;
    if (driverTypeFilter !== 'all' && !(row.driver_types ?? '').split(',').includes(driverTypeFilter)) return false;
    const equipmentTypes = (row.equipment_types ?? '').split(',').filter(Boolean);
    if (equipmentTypeFilter === 'tractor' && !equipmentTypes.includes('tractor')) return false;
    if (equipmentTypeFilter === 'trailer' && !equipmentTypes.includes('trailer')) return false;
    if (equipmentTypeFilter === 'both' && !(equipmentTypes.includes('tractor') && equipmentTypes.includes('trailer'))) return false;
    if (equipmentTypeFilter === 'unassigned' && equipmentTypes.length > 0) return false;
    const tenureDays = numeric(row.tenure_days);
    if (tenureFilter === 'under_1' && tenureDays >= 365) return false;
    if (tenureFilter === '1_to_2' && (tenureDays < 365 || tenureDays >= 730)) return false;
    if (tenureFilter === 'over_2' && tenureDays < 730) return false;
    if (scoreCategoryFilter === 'a' && !['A+','A'].includes(row.grade ?? '')) return false;
    if (scoreCategoryFilter === 'b' && row.grade !== 'B') return false;
    if (scoreCategoryFilter === 'c' && row.grade !== 'C') return false;
    if (scoreCategoryFilter === 'd' && row.grade !== 'D') return false;
    if (scoreCategoryFilter === 'f' && row.grade !== 'F') return false;
    if (scoreCategoryFilter === 'unscored' && row.grade !== null) return false;
    return true;
  });
  const visibleIds = new Set(visibleSnapshots.map((row) => row.snapshot_id));
  const visibleCategoryRows = data.categoryRows.filter((row) => visibleIds.has(row.snapshot_id));
  const scores = visibleSnapshots.map((row) => Number(row.final_score)).filter((score) => Number.isFinite(score)).sort((a, b) => a - b);
  const medianScore = scores.length ? scores.length % 2 ? scores[(scores.length - 1) / 2]! : (scores[scores.length / 2 - 1]! + scores[scores.length / 2]!) / 2 : null;
  const movementRows = data.movement.filter((row) => visibleIds.size === data.snapshots.length || visibleSnapshots.some((snapshot) => snapshot.contractor_id === row.contractor_id));
  const improvedCount = movementRows.filter((row) => row.final_score !== null && row.previous_score !== null && Number(row.final_score) - Number(row.previous_score) >= 0.5).length;
  const deterioratedCount = movementRows.filter((row) => row.final_score !== null && row.previous_score !== null && Number(row.previous_score) - Number(row.final_score) >= 0.5).length;
  const onTimeRate = metricRate(data.metricRates, 'on_time_pickup_delivery_rate');
  const paymentRate = metricRate(data.metricRates, 'payment_timeliness_rate');
  const complianceValues = ['logs_document_completion_rate','cargo_securement_compliance_rate','qualification_training_completion_rate'].map((code) => metricRate(data.metricRates, code)).filter((value): value is number => value !== null);
  const complianceRate = complianceValues.length ? complianceValues.reduce((sum, value) => sum + value, 0) / complianceValues.length : null;
  const revenueAttainment = metricRate(data.metricRates, 'weekly_gross_revenue_attainment');
  const contractorMonths = Math.max(1, numeric(data.operational?.contractor_months));
  const equipmentFrequency = numeric(data.operational?.equipment_incidents) / contractorMonths * 100;
  const averageScore = scores.length ? scores.reduce((sum, score) => sum + score, 0) / scores.length : null;
  const averageCoverage = visibleSnapshots.length ? visibleSnapshots.reduce((sum, row) => sum + Number(row.coverage_percent), 0) / visibleSnapshots.length : 0;
  const provisionalCount = visibleSnapshots.filter((row) => ['provisional','insufficient_data'].includes(row.rating_status)).length;
  const excellentCount = visibleSnapshots.filter((row) => ['A+','A'].includes(row.grade ?? '')).length;
  const concernCount = visibleSnapshots.filter((row) => ['D','F'].includes(row.grade ?? '') || row.rating_status === 'safety_review_required').length;
  const bySnapshot = new Map<string, Map<PerformanceCategory, { score: number | null; completeness: string }>>();
  for (const row of visibleCategoryRows) {
    const existing = bySnapshot.get(row.snapshot_id) ?? new Map<PerformanceCategory, { score: number | null; completeness: string }>();
    existing.set(row.category_code, { score: row.score === null ? null : Number(row.score), completeness: `${row.complete_metrics}/${row.total_metrics}` });
    bySnapshot.set(row.snapshot_id, existing);
  }
  const fleetCategoryAverages = categories.map((category) => {
    const values = visibleCategoryRows.filter((row) => row.category_code === category && row.score !== null).map((row) => Number(row.score));
    return { category, score: values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null, weight: performanceCategoryWeights[category] };
  });
  const exemplar = [...visibleSnapshots].sort((a, b) => Number(b.final_score ?? -1) - Number(a.final_score ?? -1))[0];
  const exemplarCategories = categories.map((category) => ({ category, score: bySnapshot.get(exemplar?.snapshot_id ?? '')?.get(category)?.score ?? null, confidenceStatus: 'complete' }));
  const improvementRows = visibleSnapshots.map((snapshot) => {
    const categoryMap = bySnapshot.get(snapshot.snapshot_id);
    const lowest = categories.map((category) => ({ category, score: categoryMap?.get(category)?.score ?? null })).filter((row) => row.score !== null).sort((a, b) => Number(a.score) - Number(b.score))[0];
    return { snapshot, lowest };
  }).filter((row) => row.lowest).slice(0, 8);
  const cohortRows = [
    ['Single-driver businesses', visibleSnapshots.filter((row) => numeric(row.driver_count) <= 1)],
    ['Multi-driver businesses', visibleSnapshots.filter((row) => numeric(row.driver_count) > 1)],
    ['Provisional / insufficient cohort', visibleSnapshots.filter((row) => ['provisional','insufficient_data'].includes(row.rating_status))],
    ['Safety-review cohort', visibleSnapshots.filter((row) => row.rating_status === 'safety_review_required')]
  ].map(([label, rows]) => {
    const typedRows = rows as typeof visibleSnapshots;
    const values = typedRows.map((row) => Number(row.final_score)).filter((score) => Number.isFinite(score));
    return { label: String(label), count: typedRows.length, average: values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null };
  });
  const heatmapRows = visibleSnapshots.slice(0, 12);
  const maxSafetyCount = Math.max(1, ...data.safetyFrequency.map((row) => numeric(row.count)));
  const maxViolationCount = Math.max(1, ...data.violationBreakdown.map((row) => numeric(row.count)));
  const coachingCompleted = data.coachingStatuses.filter((row) => ['completed','verified_improvement'].includes(row.status)).reduce((sum, row) => sum + numeric(row.count), 0);
  const coachingTotal = Math.max(1, data.coachingStatuses.reduce((sum, row) => sum + numeric(row.count), 0));
  const trendPoints = data.trend.map((row) => ({ label: row.period_end.slice(5, 7) + '/' + row.period_end.slice(2, 4), score: row.average_score === null ? null : Number(row.average_score), coverage: Number(row.average_coverage) }));
  const distributionTotal = Math.max(1, visibleSnapshots.length);
  const alertItems = [
    ...visibleSnapshots.filter((row) => row.rating_status === 'safety_review_required').map((row) => ({ severity: 'critical' as const, title: `${row.legal_name}: safety review required`, detail: `Score capped at ${row.safety_ceiling}; revenue cannot offset the verified gate.`, href: `/performance/snapshots/${row.snapshot_id}` })),
    ...visibleSnapshots.filter((row) => Number(row.coverage_percent) < 85).map((row) => ({ severity: 'warning' as const, title: `${row.legal_name}: reduced data confidence`, detail: `${Number(row.coverage_percent).toFixed(0)}% metric-level coverage; missing data is not treated as clean performance.`, href: `/performance/snapshots/${row.snapshot_id}` })),
    ...improvementRows.filter((row) => Number(row.lowest?.score ?? 100) < 70).slice(0, 5).map((row) => ({ severity: 'coaching' as const, title: `${row.snapshot.legal_name}: ${performanceCategoryLabels[row.lowest!.category]} coaching opportunity`, detail: `Observed category score ${Number(row.lowest!.score).toFixed(1)}; create evidence-based coaching rather than automatic penalty.`, href: `/performance/snapshots/${row.snapshot.snapshot_id}` }))
  ].slice(0, 10);

  return <div className="space-y-7">
    <PageHeader
      eyebrow={<><Pill tone="amber">Synthetic modeling only</Pill><Pill tone="red">no automated adverse action</Pill><Pill tone="cyan">{periodType === 'rolling_90' ? 'rolling 90-day primary' : `${periodTypeLabel(periodType).toLowerCase()} auxiliary`} · {data.periodEnd ?? 'no calculated period'}</Pill></>}
      title="Performance Intelligence"
      description="Explainable driver and contracting-business scorecards. This proprietary synthetic model is not an FMCSA, CSA, SMS, insurance or government rating and cannot by itself trigger termination, repossession, compensation withholding or other adverse action."
      actions={<><Link className={secondaryButtonClass} href="/performance/analytics">Profitability analytics<ArrowUpRight className="h-4 w-4" /></Link><Link className={secondaryButtonClass} href="/performance/operations">Operations center<ArrowUpRight className="h-4 w-4" /></Link><Link className={secondaryButtonClass} href="/performance/screening">Screening</Link><Link className={secondaryButtonClass} href="/performance/policy">Policy workspace<ArrowUpRight className="h-4 w-4" /></Link><Link className={secondaryButtonClass} href="/performance/design-system">Design reference</Link></>}
    />
    {params.error ? <p role="alert" className="rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-foreground">{performanceErrorBanners[params.error] ?? 'The action could not be completed. Review the item and try again.'}</p> : null}

    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Fleet performance indicators">
      <MetricCard label="Fleet average score" value={averageScore === null ? 'Insufficient data' : averageScore.toFixed(1)} detail={`${visibleSnapshots.length} visible contractor-business subjects · simple unweighted synthetic average`} tone="blue" icon={<GaugeCircle className="h-5 w-5" />} />
      <MetricCard label="Safety review required" value={data.safetyAlertCount} detail="Revenue and productivity can never offset verified safety ceilings." tone={data.safetyAlertCount ? 'red' : 'green'} icon={<ShieldAlert className="h-5 w-5" />} />
      <MetricCard label="Provisional / insufficient" value={provisionalCount} detail={`${averageCoverage.toFixed(0)}% average metric-level data coverage`} tone={provisionalCount ? 'amber' : 'green'} icon={<AlertTriangle className="h-5 w-5" />} />
      <MetricCard label="Coaching / disputes" value={`${data.coaching.open}/${data.disputes.open}`} detail={`${data.coaching.overdue} coaching plans overdue · disputes require independent review`} tone="violet" icon={<ClipboardCheck className="h-5 w-5" />} />
      <MetricCard label="Rated contractors / drivers" value={`${visibleSnapshots.length}/${data.ratedDriverCount}`} detail="Contracting-business and individual driver subjects remain separated." tone="cyan" icon={<UsersRound className="h-5 w-5" />} />
      <MetricCard label="Median contractor score" value={medianScore === null ? '—' : medianScore.toFixed(1)} detail="Median of visible contractor-business final scores." tone="blue" icon={<GaugeCircle className="h-5 w-5" />} />
      <MetricCard label="Improving / deteriorating" value={`${improvedCount}/${deterioratedCount}`} detail="Month-over-month movement of at least 0.5 points in comparable immutable snapshots." tone={deterioratedCount ? 'amber' : 'green'} icon={<AlertTriangle className="h-5 w-5" />} />
      <MetricCard label="On-time / payment timeliness" value={`${onTimeRate === null ? '—' : onTimeRate.toFixed(0)}%/${paymentRate === null ? '—' : paymentRate.toFixed(0)}%`} detail={`${revenueAttainment === null ? '—' : revenueAttainment.toFixed(0)}% revenue attainment · ${complianceRate === null ? '—' : complianceRate.toFixed(0)}% compliance completion`} tone="green" icon={<ClipboardCheck className="h-5 w-5" />} />
    </section>

    <section className="grid gap-5 xl:grid-cols-[1.15fr_.85fr]">
      <Card title="Fleet scorecard model" subtitle={exemplar ? `Example shown for ${exemplar.legal_name}; individual scorecards remain subject-specific.` : 'No calculated scorecard is available.'} actions={exemplar ? <Link className={secondaryButtonClass} href={`/performance/snapshots/${exemplar.snapshot_id}`}>Open scorecard</Link> : null}>
        {exemplar ? <PerformanceScoreHero score={Number(exemplar.final_score)} rawScore={Number(exemplar.raw_score)} grade={exemplar.grade} classification={exemplar.classification} ratingStatus={exemplar.rating_status} coveragePercent={Number(exemplar.coverage_percent)} safetyCeiling={Number(exemplar.safety_ceiling)} periodLabel={`through ${exemplar.period_end}`} categories={exemplarCategories} /> : <p className="text-sm text-muted">No synthetic performance snapshots exist.</p>}
      </Card>
      <Card title="Fleet category health" subtitle="Simple synthetic averages across subjects with calculable category data.">
        <div className="space-y-4">{fleetCategoryAverages.map((row) => <PerformanceCategoryBar key={row.category} label={performanceCategoryLabels[row.category]} score={row.score} weight={row.weight} color={performanceCategoryColors[row.category]} {...(row.score === null ? { detail: 'No reliable category measurement; not treated as zero or perfect.' } : {})} />)}</div>
      </Card>
    </section>

    <section className="grid gap-5 xl:grid-cols-[1.1fr_.9fr]">
      <Card title={`${periodTypeLabel(periodType)} fleet score trend`} subtitle={`Average contractor-business score by immutable ${periodTypeLabel(periodType).toLowerCase()} snapshot; missing data is excluded rather than converted to zero.`}>
        <PerformanceTrendChart points={trendPoints} />
      </Card>
      <Card title="Distribution and data provenance" subtitle="Grade mix and latest synthetic ingestion evidence.">
        <div className="space-y-5">
          <div>
            <div className="flex h-4 overflow-hidden rounded-full bg-panel" role="img" aria-label={`${excellentCount} excellent or elite, ${Math.max(0, data.snapshots.length - excellentCount - concernCount)} intermediate, ${concernCount} concern or review`}>
              <div className="bg-emerald-500" style={{ width: `${excellentCount / distributionTotal * 100}%` }} />
              <div className="bg-cyan-500" style={{ width: `${Math.max(0, data.snapshots.length - excellentCount - concernCount) / distributionTotal * 100}%` }} />
              <div className="bg-[#DC2626]" style={{ width: `${concernCount / distributionTotal * 100}%` }} />
            </div>
            <div className="mt-2 grid gap-2 text-xs text-muted sm:grid-cols-3"><span><span className="mr-1 inline-block h-2 w-2 rounded-full bg-emerald-500" />{excellentCount} A/A+</span><span><span className="mr-1 inline-block h-2 w-2 rounded-full bg-cyan-500" />{Math.max(0, data.snapshots.length - excellentCount - concernCount)} B/C/other</span><span><span className="mr-1 inline-block h-2 w-2 rounded-full bg-[#DC2626]" />{concernCount} D/F/review</span></div>
          </div>
          <div className="rounded-2xl border border-border bg-panel/50 p-4">
            <div className="flex items-start gap-3"><DatabaseZap className="mt-0.5 h-5 w-5 text-cyan" /><div><h3 className="font-semibold">Latest ingestion run</h3>{data.ingestion ? <p className="mt-1 text-sm text-muted">{data.ingestion.provider}: {data.ingestion.status}; {data.ingestion.rows_inserted}/{data.ingestion.rows_read} rows accepted, {data.ingestion.rows_duplicate} duplicates merged. Dry-run synthetic fixture only.</p> : <p className="mt-1 text-sm text-muted">No ingestion run has been recorded.</p>}</div></div>
          </div>
          <form className="flex flex-wrap items-end gap-2" method="get">
            <label className="text-sm font-semibold">Score window<select name="periodType" defaultValue={periodType} className="input-compact mt-1 block min-w-36">{periodTypeOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}<option disabled>Current week — granular source required</option><option disabled>Previous week — granular source required</option><option disabled>Custom range — month-aligned source required</option></select></label>
            <label className="text-sm font-semibold">Period<select name="periodEnd" defaultValue={data.periodEnd ?? ''} className="input-compact mt-1 block min-w-40">{data.periods.map((period) => <option key={period.period_end} value={period.period_end}>{period.period_end}</option>)}</select></label>
            <label className="text-sm font-semibold">Data quality/status<select name="rating" defaultValue={ratingFilter} className="input-compact mt-1 block min-w-40"><option value="all">All statuses</option><option value="standard">Standard</option><option value="provisional">Provisional</option><option value="insufficient_data">Insufficient data</option><option value="safety_review_required">Safety review</option><option value="disputed">Disputed</option></select></label>
            <label className="text-sm font-semibold">Driver type<select name="driverType" defaultValue={driverTypeFilter} className="input-compact mt-1 block min-w-40"><option value="all">All driver types</option><option value="company_driver">Company driver</option><option value="owner_operator">Owner-operator</option><option value="lease_purchase_contractor">Lease-purchase contractor</option><option value="contractor_owned_tractor">Contractor-owned tractor</option><option value="additional_contractor_driver">Additional contractor driver</option><option value="team_driver">Team driver</option></select></label>
            <label className="text-sm font-semibold">Equipment<select name="equipmentType" defaultValue={equipmentTypeFilter} className="input-compact mt-1 block min-w-36"><option value="all">All equipment</option><option value="tractor">Tractor assigned</option><option value="trailer">Trailer assigned</option><option value="both">Tractor + trailer</option><option value="unassigned">No active assignment</option></select></label>
            <label className="text-sm font-semibold">Tenure<select name="tenure" defaultValue={tenureFilter} className="input-compact mt-1 block min-w-32"><option value="all">All tenure</option><option value="under_1">Under 1 year</option><option value="1_to_2">1–2 years</option><option value="over_2">Over 2 years</option></select></label>
            <label className="text-sm font-semibold">Score category<select name="scoreCategory" defaultValue={scoreCategoryFilter} className="input-compact mt-1 block min-w-36"><option value="all">All score categories</option><option value="a">A / A+</option><option value="b">B</option><option value="c">C</option><option value="d">D</option><option value="f">F</option><option value="unscored">Unscored</option></select></label>
            <label className="text-sm font-semibold">Contractor filter<input name="q" defaultValue={params.q ?? ''} className="input-compact mt-1 block min-w-40" placeholder="Name contains" /></label>
            <button className={secondaryButtonClass} type="submit">Apply</button>
          </form>
          <p className="text-xs text-muted">Filters affect visible contractor-business rows, category averages, distribution, heatmap and cohort comparisons. Dispatcher and program filters require authoritative production source mappings that are not present in the synthetic performance fixture and are therefore not fabricated. Current-week, previous-week and non-month-aligned custom windows are intentionally disabled rather than fabricated from monthly-grain synthetic evidence.</p>
        </div>
      </Card>
    </section>

    <section className="grid gap-5 xl:grid-cols-[.85fr_1.15fr]">
      <Card title="Seven-category fleet radar" subtitle="Average visible contractor-business category performance; values are numeric in the category-health bars and screen-reader text, not encoded by color alone.">
        <PerformanceRadarChart values={fleetCategoryAverages} />
        <div className="mt-4 space-y-2 border-t border-border pt-4">
          <h3 className="text-sm font-semibold text-foreground">Cohort comparison</h3>
          {cohortRows.map((row) => <div key={row.label} className="grid grid-cols-[1fr_4rem_4rem] items-center gap-2 rounded-xl border border-border bg-panel/40 px-3 py-2 text-xs"><span className="font-semibold text-foreground">{row.label}</span><span className="text-right text-muted">{row.count} subjects</span><span className="text-right font-black text-foreground">{row.average === null ? '—' : row.average.toFixed(1)}</span></div>)}
        </div>
      </Card>
      <Card title="Contractor category heatmap" subtitle="Visible contractor rows by seven weighted categories. Numeric values remain visible; blank/hatched states mean insufficient data rather than zero or perfect performance.">
        <div className="overflow-x-auto" role="region" aria-label="Scrollable contractor category performance heatmap" tabIndex={0}>
          <table className="min-w-full border-separate border-spacing-1 text-xs">
            <caption className="sr-only">Contractor category performance heatmap</caption>
            <thead><tr><th className="sticky left-0 z-10 rounded-lg bg-card px-2 py-1 text-left font-semibold text-muted">Contractor</th>{categories.map((category) => <th key={category} className="min-w-20 rounded-lg bg-panel px-2 py-1 text-left font-semibold text-muted">{performanceCategoryLabels[category].replace('Professional conduct','Conduct').replace('Revenue/Productivity','Revenue')}</th>)}</tr></thead>
            <tbody>
              {heatmapRows.map((row) => <tr key={`${row.snapshot_id}-heat`}>
                <th className="sticky left-0 z-10 max-w-44 truncate rounded-lg bg-card px-2 py-1 text-left font-semibold text-foreground">{row.legal_name.replace('Synthetic Performance Contractor ','C')}</th>
                {categories.map((category) => {
                  const value = bySnapshot.get(row.snapshot_id)?.get(category)?.score ?? null;
                  return <td key={`${row.snapshot_id}-${category}`} className="rounded-lg px-2 py-1 text-center font-semibold text-foreground" style={heatStyle(value, performanceCategoryColors[category])}>{value === null ? '—' : value.toFixed(0)}</td>;
                })}
              </tr>)}
            </tbody>
          </table>
        </div>
      </Card>
    </section>

    <Card title="Contractor-business scorecards" subtitle="Each row opens an explainable immutable snapshot. Driver behavior is separately attributed and never automatically copied to every driver in a business.">
      <DataTable caption="Contractor performance scorecards" tableKey="performance-scorecards" headers={['Contractor','Score','Grade/status','Coverage','Safety ceiling','Drivers','Weakest category','Scorecard']} rows={visibleSnapshots.map((row) => {
        const lowest = improvementRows.find((item) => item.snapshot.snapshot_id === row.snapshot_id)?.lowest;
        return [
          <span key={`${row.snapshot_id}-name`} className="block font-semibold">{row.legal_name}<span className="mt-1 block text-xs font-normal text-muted">{(row.driver_types ?? 'no driver type').replaceAll('_',' ')} · {(row.equipment_types ?? 'no active equipment').replaceAll('_',' ')} · {Math.floor(numeric(row.tenure_days) / 365)}y tenure</span></span>,
          row.final_score === null ? 'insufficient data' : scoreText(row.final_score),
          <span key={`${row.snapshot_id}-status`} className="inline-flex flex-wrap gap-1"><Pill tone="gray">{row.grade ?? '—'}</Pill><RatingPill status={row.rating_status} /></span>,
          `${Number(row.coverage_percent).toFixed(0)}%`,
          Number(row.safety_ceiling) < 100 ? <Pill key={`${row.snapshot_id}-ceiling`} tone="red">{row.safety_ceiling}</Pill> : 'none',
          row.driver_count,
          lowest ? `${performanceCategoryLabels[lowest.category]} ${Number(lowest.score).toFixed(1)}` : 'insufficient data',
          <Link key={`${row.snapshot_id}-link`} className="font-semibold text-primary underline-offset-4 hover:underline" href={`/performance/snapshots/${row.snapshot_id}`}>Open</Link>
        ];
      })} />
    </Card>

    <section className="grid gap-5 xl:grid-cols-3">
      <Card title="Operational evidence summary" subtitle="Rolling 12-month synthetic operational evidence; unresolved items remain visible and are not treated as proven contractor fault.">
        <div className="grid gap-3 text-sm">
          {[
            ['Unverified/unresolved incidents', numeric(data.operational?.unverified_incidents), 'pending investigation, disputed or unresolved'],
            ['Clean inspections', numeric(data.operational?.clean_inspections), 'positive evidence, never erasing critical concerns'],
            ['Violation records', numeric(data.operational?.violation_count), 'synthetic internal register, not an official FMCSA rating'],
            ['Preventable scored incidents', numeric(data.operational?.preventable_incidents), 'verified/preventable scoring-included evidence']
          ].map(([label, value, detail]) => <div key={String(label)} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-panel/45 p-3"><div><div className="font-semibold text-foreground">{label}</div><div className="mt-1 text-xs text-muted">{detail}</div></div><div className="text-2xl font-black text-foreground">{value}</div></div>)}
        </div>
      </Card>
      <Card title="Safety frequency and violation mix" subtitle="Monthly canonical safety-event frequency after deduplication; source-level duplicates do not multiply penalties.">
        <div className="space-y-3">
          {data.safetyFrequency.map((row) => <div key={row.period} className="grid grid-cols-[3.5rem_1fr_2rem] items-center gap-2 text-xs"><span className="font-semibold text-muted">{row.period.slice(2)}</span><div className="h-2.5 rounded-full bg-panel"><div className="h-full rounded-full bg-[#2563EB]" style={{ width: `${numeric(row.count) / maxSafetyCount * 100}%` }} /></div><span className="text-right font-bold text-foreground">{row.count}</span></div>)}
        </div>
        <div className="mt-5 space-y-2 border-t border-border pt-4">
          {data.violationBreakdown.map((row) => <div key={row.label} className="grid grid-cols-[1fr_2rem] gap-2 text-xs"><div><div className="flex justify-between gap-2"><span className="font-semibold text-foreground">{row.label.replaceAll('_',' ')}</span></div><div className="mt-1 h-2 rounded-full bg-panel"><div className="h-full rounded-full bg-[#7C3AED]" style={{ width: `${numeric(row.count) / maxViolationCount * 100}%` }} /></div></div><span className="text-right font-bold text-foreground">{row.count}</span></div>)}
        </div>
      </Card>
      <Card title="Equipment damage and corrective action" subtitle="Attributable damage remains adjudicated; normal wear, preexisting defects and carrier failures are excluded.">
        <div className="rounded-2xl border border-border bg-panel/45 p-4"><div className="text-sm font-semibold text-muted">Equipment incident frequency</div><div className="mt-1 text-3xl font-black text-foreground">{equipmentFrequency.toFixed(1)}</div><div className="mt-1 text-xs text-muted">incidents per 100 contractor-months · {formatCents(numeric(data.operational?.equipment_repair_cents))} repair estimate evidence</div></div>
        <div className="mt-4 space-y-2">{data.equipmentAnalysis.slice(0, 5).map((row) => <div key={row.label} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-panel/40 p-2.5 text-xs"><span className="min-w-0 flex-1 truncate font-semibold text-foreground">{row.label}</span><span className="text-muted">{row.count} incidents</span><span className="font-bold text-foreground">{formatCents(numeric(row.total_cents))}</span></div>)}</div>
        <div className="mt-4 rounded-2xl border border-border bg-panel/45 p-4"><div className="flex items-center justify-between text-sm"><span className="font-semibold text-foreground">Corrective-action completion</span><span className="font-black text-foreground">{Math.round(coachingCompleted / coachingTotal * 100)}%</span></div><div className="mt-2 h-2.5 rounded-full bg-panel"><div className="h-full rounded-full bg-[#10B981]" style={{ width: `${coachingCompleted / coachingTotal * 100}%` }} /></div><p className="mt-2 text-xs text-muted">{coachingCompleted} completed or verified-improvement plans out of {coachingTotal} synthetic coaching records.</p></div>
      </Card>
    </section>

    <section className="grid gap-5 xl:grid-cols-2">
      <Card title="Priority coaching opportunities" subtitle="Lowest calculable category per contractor. These are coaching signals, not automatic penalties.">
        <DataTable caption="Performance coaching opportunities" headers={['Contractor','Priority category','Observed category score','Status']} rows={improvementRows.map(({ snapshot, lowest }) => [
          snapshot.legal_name,
          performanceCategoryLabels[lowest!.category],
          Number(lowest!.score).toFixed(1),
          <RatingPill key={`${snapshot.snapshot_id}-improve`} status={snapshot.rating_status} />
        ])} />
      </Card>
      <Card title="Alert center" subtitle="Prioritized attention items. Alerts are review signals only and never execute adverse action.">
        {alertItems.length ? <div className="space-y-3">{alertItems.map((alert) => <Link key={`${alert.title}-${alert.href}`} href={alert.href} className="block rounded-2xl border border-border bg-panel/45 p-3 transition hover:border-primary/40">
          <div className="flex items-start gap-3"><AlertTriangle className={`mt-0.5 h-5 w-5 shrink-0 ${alert.severity === 'critical' ? 'text-danger' : alert.severity === 'warning' ? 'text-warning' : 'text-cyan'}`} /><div className="min-w-0"><div className="font-semibold text-foreground">{alert.title}</div><div className="mt-1 text-sm text-muted">{alert.detail}</div></div></div>
        </Link>)}</div> : <p className="text-sm text-muted">No current performance alerts in this synthetic period.</p>}
      </Card>
      <Card title="Model safeguards" subtitle="Mandatory controls enforced before management interpretation.">
        <div className="grid gap-3 text-sm">
          {[
            ['Protected activity', 'Home time, legally required rest, safety refusals, protected complaints, disputes and DataQs are excluded from penalty logic.'],
            ['Attribution', 'Unverified, disputed, duplicate, preexisting or non-preventable events cannot be scored as contractor fault.'],
            ['Safety supremacy', 'Serious/major/critical verified gates cap scores at 79/59/39 and cannot be offset by revenue.'],
            ['Data honesty', 'Outages and missing source data reduce confidence/coverage; they never fabricate clean performance.'],
            ['Human review', 'Scores are explanatory decision support only and cannot solely initiate adverse action.']
          ].map(([title, body]) => <div key={title} className="flex gap-3 rounded-xl border border-border bg-panel/45 p-3"><BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-success" /><div><div className="font-semibold">{title}</div><div className="mt-1 text-muted">{body}</div></div></div>)}
        </div>
      </Card>
    </section>

    <Card title="Driver-level latest snapshots" subtitle="Individual behavior is separated from business performance.">
      <DriverSnapshotStrip organizationId={context.organizationId} periodEnd={data.periodEnd} periodType={periodType} />
    </Card>
  </div>;
}

async function DriverSnapshotStrip({ organizationId, periodEnd, periodType }: { organizationId: string; periodEnd: string | null; periodType: string }) {
  if (!periodEnd) return <p className="text-sm text-muted">No driver snapshots are available.</p>;
  const rows = await withDbContext({ actorType: 'management', organizationId }, async (db) => {
    const result = await db.query<{
      snapshot_id: string; display_name: string; driver_type: string; legal_name: string; final_score: string | null; grade: string | null; rating_status: string; coverage_percent: string;
    }>(
      `select ss.id snapshot_id,d.display_name,d.driver_type,c.legal_name,ss.final_score::text,ss.grade,ss.rating_status,ss.coverage_percent::text
     from performance_score_snapshots ss join performance_drivers d on d.id=ss.driver_id and d.organization_id=ss.organization_id left join contractors c on c.id=d.contractor_id and c.organization_id=d.organization_id
     where ss.organization_id=$1 and ss.subject_type='driver' and ss.period_type=$3 and ss.period_end=$2::date order by ss.final_score asc nulls last limit 60`,
      [organizationId, periodEnd, periodType]
    );
    const countResult = await db.query<{ total: string }>(
      `select count(*)::text as total
     from performance_score_snapshots ss join performance_drivers d on d.id=ss.driver_id and d.organization_id=ss.organization_id left join contractors c on c.id=d.contractor_id and c.organization_id=d.organization_id
     where ss.organization_id=$1 and ss.subject_type='driver' and ss.period_type=$3 and ss.period_end=$2::date`,
      [organizationId, periodEnd, periodType]
    );
    const parsedTotal = Number(countResult.rows[0]?.total ?? 0);
    return { rows: result.rows, totalCount: parsedTotal > 0 || result.rows.length === 0 ? parsedTotal : undefined };
  });
  return <DataTable caption="Driver performance snapshots" tableKey="driver-performance-snapshots" headers={['Driver','Type','Business','Score','Grade/status','Coverage','Open']} rows={rows.rows.map((row) => [
    row.display_name,
    row.driver_type.replaceAll('_',' '),
    row.legal_name ?? 'company driver',
    row.final_score === null ? 'insufficient data' : scoreText(row.final_score),
    <span key={`${row.snapshot_id}-driver-status`} className="inline-flex flex-wrap gap-1"><Pill tone="gray">{row.grade ?? '—'}</Pill><RatingPill status={row.rating_status} /></span>,
    `${Number(row.coverage_percent).toFixed(0)}%`,
    <Link key={`${row.snapshot_id}-driver-open`} className="font-semibold text-primary" href={`/performance/snapshots/${row.snapshot_id}`}>Open</Link>
  ])} totalCount={rows.totalCount} orderingDescription="Ordered by final score ascending (lowest first), then driver name." />;
}

export const dynamic = 'force-dynamic';
