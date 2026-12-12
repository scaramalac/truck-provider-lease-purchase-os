import Link from 'next/link';
import { AlertTriangle, ArrowUpRight, BadgeCheck, ClipboardCheck, DatabaseZap, GaugeCircle, ShieldAlert, UsersRound } from 'lucide-react';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { Card, DataTable, MetricCard, PageHeader, Pill, secondaryButtonClass } from '@/components/ui/primitives';
import { PerformanceCategoryBar, PerformanceScoreHero, PerformanceTrendChart, RatingPill, performanceCategoryLabels } from '@/components/performance/score-visuals';
import { performanceCategoryColors, performanceCategoryWeights, type PerformanceCategory } from '@/lib/performance/scoring';

const categories = Object.keys(performanceCategoryWeights) as PerformanceCategory[];
const validDate = /^\d{4}-\d{2}-\d{2}$/;

function numeric(value: unknown) { return Number(value ?? 0); }
function scoreText(value: unknown) { const number = Number(value); return Number.isFinite(number) ? number.toFixed(1) : '—'; }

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
};

export default async function PerformanceCommandCenterPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const context = await requireManagementContext('performance.read');
  const requestedPeriod = validDate.test(params.periodEnd ?? '') ? params.periodEnd! : null;
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const latestPeriod = await db.query<{ period_end: string | null }>(`select max(period_end)::text period_end from performance_score_snapshots where organization_id=$1 and subject_type='contractor'`, [context.organizationId]);
    const periodEnd = requestedPeriod ?? latestPeriod.rows[0]?.period_end ?? null;
    const snapshots = periodEnd ? await db.query<SnapshotRow>(
      `select ss.id snapshot_id,ss.contractor_id,c.legal_name,ss.period_end::text,ss.final_score::text,ss.raw_score::text,ss.grade,ss.classification,ss.rating_status,ss.coverage_percent::text,ss.safety_ceiling::text,
        (select count(*)::text from performance_drivers d where d.organization_id=ss.organization_id and d.contractor_id=ss.contractor_id and d.status='active') driver_count
       from performance_score_snapshots ss join contractors c on c.id=ss.contractor_id and c.organization_id=ss.organization_id
       where ss.organization_id=$1 and ss.subject_type='contractor' and ss.period_end=$2::date
       order by ss.final_score asc nulls last,c.legal_name`,
      [context.organizationId, periodEnd]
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
      `select period_end::text,avg(final_score)::text average_score,avg(coverage_percent)::text average_coverage
       from performance_score_snapshots where organization_id=$1 and subject_type='contractor' group by period_end order by period_end`,
      [context.organizationId]
    );
    const coaching = await db.query<{ open: string; overdue: string }>(`select count(*) filter(where status in ('open','in_progress','overdue'))::text open,count(*) filter(where status='overdue' or (status in ('open','in_progress') and target_completion_date < current_date))::text overdue from performance_coaching_plans where organization_id=$1`, [context.organizationId]);
    const disputes = await db.query<{ open: string }>(`select count(*) filter(where status in ('submitted','acknowledged','initial_review','complex_extension','appeal_requested','appeal_review'))::text open from performance_score_disputes where organization_id=$1`, [context.organizationId]);
    const ingestion = await db.query<{ provider: string; status: string; completed_at: string | null; rows_read: string; rows_inserted: string; rows_duplicate: string }>(`select provider,status,completed_at::text,rows_read::text,rows_inserted::text,rows_duplicate::text from performance_ingestion_runs where organization_id=$1 order by created_at desc limit 1`, [context.organizationId]);
    const safetyAlerts = periodEnd ? await db.query<{ count: string }>(`select count(*)::text count from performance_score_snapshots where organization_id=$1 and subject_type='contractor' and period_end=$2::date and rating_status='safety_review_required'`, [context.organizationId, periodEnd]) : { rows: [{ count: '0' }] };
    const periods = await db.query<{ period_end: string }>(`select distinct period_end::text from performance_score_snapshots where organization_id=$1 and subject_type='contractor' order by period_end desc limit 12`, [context.organizationId]);
    return { periodEnd, snapshots: snapshots.rows, categoryRows: categoryRows.rows, trend: trend.rows, coaching: coaching.rows[0]!, disputes: disputes.rows[0]!, ingestion: ingestion.rows[0], safetyAlertCount: numeric(safetyAlerts.rows[0]?.count), periods: periods.rows };
  });

  const scores = data.snapshots.map((row) => Number(row.final_score)).filter((score) => Number.isFinite(score));
  const averageScore = scores.length ? scores.reduce((sum, score) => sum + score, 0) / scores.length : null;
  const averageCoverage = data.snapshots.length ? data.snapshots.reduce((sum, row) => sum + Number(row.coverage_percent), 0) / data.snapshots.length : 0;
  const provisionalCount = data.snapshots.filter((row) => ['provisional','insufficient_data'].includes(row.rating_status)).length;
  const excellentCount = data.snapshots.filter((row) => ['A+','A'].includes(row.grade ?? '')).length;
  const concernCount = data.snapshots.filter((row) => ['D','F'].includes(row.grade ?? '') || row.rating_status === 'safety_review_required').length;
  const bySnapshot = new Map<string, Map<PerformanceCategory, { score: number | null; completeness: string }>>();
  for (const row of data.categoryRows) {
    const existing = bySnapshot.get(row.snapshot_id) ?? new Map<PerformanceCategory, { score: number | null; completeness: string }>();
    existing.set(row.category_code, { score: row.score === null ? null : Number(row.score), completeness: `${row.complete_metrics}/${row.total_metrics}` });
    bySnapshot.set(row.snapshot_id, existing);
  }
  const fleetCategoryAverages = categories.map((category) => {
    const values = data.categoryRows.filter((row) => row.category_code === category && row.score !== null).map((row) => Number(row.score));
    return { category, score: values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null, weight: performanceCategoryWeights[category] };
  });
  const exemplar = [...data.snapshots].sort((a, b) => Number(b.final_score ?? -1) - Number(a.final_score ?? -1))[0];
  const exemplarCategories = categories.map((category) => ({ category, score: bySnapshot.get(exemplar?.snapshot_id ?? '')?.get(category)?.score ?? null, confidenceStatus: 'complete' }));
  const improvementRows = data.snapshots.map((snapshot) => {
    const categoryMap = bySnapshot.get(snapshot.snapshot_id);
    const lowest = categories.map((category) => ({ category, score: categoryMap?.get(category)?.score ?? null })).filter((row) => row.score !== null).sort((a, b) => Number(a.score) - Number(b.score))[0];
    return { snapshot, lowest };
  }).filter((row) => row.lowest).slice(0, 8);
  const trendPoints = data.trend.map((row) => ({ label: row.period_end.slice(5, 7) + '/' + row.period_end.slice(2, 4), score: row.average_score === null ? null : Number(row.average_score), coverage: Number(row.average_coverage) }));
  const distributionTotal = Math.max(1, data.snapshots.length);
  const alertItems = [
    ...data.snapshots.filter((row) => row.rating_status === 'safety_review_required').map((row) => ({ severity: 'critical' as const, title: `${row.legal_name}: safety review required`, detail: `Score capped at ${row.safety_ceiling}; revenue cannot offset the verified gate.`, href: `/performance/snapshots/${row.snapshot_id}` })),
    ...data.snapshots.filter((row) => Number(row.coverage_percent) < 85).map((row) => ({ severity: 'warning' as const, title: `${row.legal_name}: reduced data confidence`, detail: `${Number(row.coverage_percent).toFixed(0)}% metric-level coverage; missing data is not treated as clean performance.`, href: `/performance/snapshots/${row.snapshot_id}` })),
    ...improvementRows.filter((row) => Number(row.lowest?.score ?? 100) < 70).slice(0, 5).map((row) => ({ severity: 'coaching' as const, title: `${row.snapshot.legal_name}: ${performanceCategoryLabels[row.lowest!.category]} coaching opportunity`, detail: `Observed category score ${Number(row.lowest!.score).toFixed(1)}; create evidence-based coaching rather than automatic penalty.`, href: `/performance/snapshots/${row.snapshot.snapshot_id}` }))
  ].slice(0, 10);

  return <div className="space-y-7">
    <PageHeader
      eyebrow={<><Pill tone="amber">Synthetic modeling only</Pill><Pill tone="red">no automated adverse action</Pill><Pill tone="cyan">{data.periodEnd ?? 'no calculated period'}</Pill></>}
      title="Performance Intelligence"
      description="Explainable driver and contracting-business scorecards. This proprietary synthetic model is not an FMCSA, CSA, SMS, insurance or government rating and cannot by itself trigger termination, repossession, compensation withholding or other adverse action."
      actions={<><Link className={secondaryButtonClass} href="/performance/analytics">Profitability analytics<ArrowUpRight className="h-4 w-4" /></Link><Link className={secondaryButtonClass} href="/performance/operations">Operations center<ArrowUpRight className="h-4 w-4" /></Link><Link className={secondaryButtonClass} href="/performance/screening">Screening</Link><Link className={secondaryButtonClass} href="/performance/policy">Policy workspace<ArrowUpRight className="h-4 w-4" /></Link><Link className={secondaryButtonClass} href="/performance/design-system">Design reference</Link></>}
    />

    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Fleet performance indicators">
      <MetricCard label="Fleet average score" value={averageScore === null ? 'Insufficient data' : averageScore.toFixed(1)} detail={`${data.snapshots.length} contractor-business subjects · simple unweighted synthetic average`} tone="blue" icon={<GaugeCircle className="h-5 w-5" />} />
      <MetricCard label="Safety review required" value={data.safetyAlertCount} detail="Revenue and productivity can never offset verified safety ceilings." tone={data.safetyAlertCount ? 'red' : 'green'} icon={<ShieldAlert className="h-5 w-5" />} />
      <MetricCard label="Provisional / insufficient" value={provisionalCount} detail={`${averageCoverage.toFixed(0)}% average metric-level data coverage`} tone={provisionalCount ? 'amber' : 'green'} icon={<AlertTriangle className="h-5 w-5" />} />
      <MetricCard label="Coaching / disputes" value={`${data.coaching.open}/${data.disputes.open}`} detail={`${data.coaching.overdue} coaching plans overdue · disputes require independent review`} tone="violet" icon={<ClipboardCheck className="h-5 w-5" />} />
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
      <Card title="Monthly fleet score trend" subtitle="Average contractor-business score by immutable monthly snapshot; missing data is excluded rather than converted to zero.">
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
            <label className="text-sm font-semibold">Period<select name="periodEnd" defaultValue={data.periodEnd ?? ''} className="input-compact mt-1 block min-w-40">{data.periods.map((period) => <option key={period.period_end} value={period.period_end}>{period.period_end}</option>)}</select></label>
            <button className={secondaryButtonClass} type="submit">Apply</button>
          </form>
        </div>
      </Card>
    </section>

    <Card title="Contractor-business scorecards" subtitle="Each row opens an explainable immutable snapshot. Driver behavior is separately attributed and never automatically copied to every driver in a business.">
      <DataTable caption="Contractor performance scorecards" tableKey="performance-scorecards" headers={['Contractor','Score','Grade/status','Coverage','Safety ceiling','Drivers','Weakest category','Scorecard']} rows={data.snapshots.map((row) => {
        const lowest = improvementRows.find((item) => item.snapshot.snapshot_id === row.snapshot_id)?.lowest;
        return [
          <span key={`${row.snapshot_id}-name`} className="font-semibold">{row.legal_name}</span>,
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
      <DriverSnapshotStrip organizationId={context.organizationId} periodEnd={data.periodEnd} />
    </Card>
  </div>;
}

async function DriverSnapshotStrip({ organizationId, periodEnd }: { organizationId: string; periodEnd: string | null }) {
  if (!periodEnd) return <p className="text-sm text-muted">No driver snapshots are available.</p>;
  const rows = await withDbContext({ actorType: 'management', organizationId }, async (db) => db.query<{
    snapshot_id: string; display_name: string; driver_type: string; legal_name: string; final_score: string | null; grade: string | null; rating_status: string; coverage_percent: string;
  }>(
    `select ss.id snapshot_id,d.display_name,d.driver_type,c.legal_name,ss.final_score::text,ss.grade,ss.rating_status,ss.coverage_percent::text
     from performance_score_snapshots ss join performance_drivers d on d.id=ss.driver_id and d.organization_id=ss.organization_id left join contractors c on c.id=d.contractor_id and c.organization_id=d.organization_id
     where ss.organization_id=$1 and ss.subject_type='driver' and ss.period_end=$2::date order by ss.final_score asc nulls last limit 60`,
    [organizationId, periodEnd]
  ));
  return <DataTable caption="Driver performance snapshots" tableKey="driver-performance-snapshots" headers={['Driver','Type','Business','Score','Grade/status','Coverage','Open']} rows={rows.rows.map((row) => [
    row.display_name,
    row.driver_type.replaceAll('_',' '),
    row.legal_name ?? 'company driver',
    row.final_score === null ? 'insufficient data' : scoreText(row.final_score),
    <span key={`${row.snapshot_id}-driver-status`} className="inline-flex flex-wrap gap-1"><Pill tone="gray">{row.grade ?? '—'}</Pill><RatingPill status={row.rating_status} /></span>,
    `${Number(row.coverage_percent).toFixed(0)}%`,
    <Link key={`${row.snapshot_id}-driver-open`} className="font-semibold text-primary" href={`/performance/snapshots/${row.snapshot_id}`}>Open</Link>
  ])} />;
}

export const dynamic = 'force-dynamic';
