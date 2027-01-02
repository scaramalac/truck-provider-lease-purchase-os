import Link from 'next/link';
import { isUuidString } from '@/lib/validation-guards';
import { ArrowLeft, BadgeCheck, FileText, ShieldCheck } from 'lucide-react';
import { requireContractorContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { submitPerformanceDisputeAction } from '@/lib/actions/performance';
import { buttonClass, Card, DataTable, Field, inputClass, MetricCard, Pill, secondaryButtonClass } from '@/components/ui/primitives';
import { PerformanceCategoryBar, PerformanceScoreHero, PerformanceTrendChart, RatingPill, performanceCategoryLabels } from '@/components/performance/score-visuals';
import { performanceCategoryColors, performanceCategoryWeights, type PerformanceCategory } from '@/lib/performance/scoring';
import { RefusalFallbackBanner } from '@/components/refusal-banner';
import { PermissionRefusalBanner } from '@/components/permission-refusal-banner';

const categories = Object.keys(performanceCategoryWeights) as PerformanceCategory[];
function numeric(value: unknown) { return Number(value ?? 0); }

export default async function ContractorPerformancePortalPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const context = await requireContractorContext('performance.read_self');
  const data = await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId: context.contractorId }, async (db) => {
    const snapshot = await db.query<{
      id: string; period_start: string; period_end: string; raw_score: string | null; final_score: string | null; grade: string | null; classification: string; safety_ceiling: string; coverage_percent: string; rating_status: string; lower_bound_score: string | null; upper_bound_score: string | null;
    }>(`select id,period_start::text,period_end::text,raw_score::text,final_score::text,grade,classification,safety_ceiling::text,coverage_percent::text,rating_status,lower_bound_score::text,upper_bound_score::text from performance_score_snapshots where organization_id=$1 and contractor_id=$2 and subject_type='contractor' and period_type='rolling_90' order by period_end desc limit 1`, [context.organizationId, context.contractorId]);
    const current = snapshot.rows[0];
    const metrics = current ? await db.query<{
      id: string; category_code: PerformanceCategory; metric_code: string; max_points: string; earned_points: string | null; confidence_status: string; improvement_explanation: string | null; observed_value: string | null; numerator: string | null; denominator: string | null;
    }>(`select id,category_code,metric_code,max_points::text,earned_points::text,confidence_status,improvement_explanation,observed_value::text,numerator::text,denominator::text from performance_metric_results where organization_id=$1 and snapshot_id=$2 order by category_code,metric_code`, [context.organizationId, current.id]) : { rows: [] as { id: string; category_code: PerformanceCategory; metric_code: string; max_points: string; earned_points: string | null; confidence_status: string; improvement_explanation: string | null; observed_value: string | null; numerator: string | null; denominator: string | null }[] };
    const history = await db.query<{ period_end: string; final_score: string | null; coverage_percent: string }>(`select * from (select period_end::text,final_score::text,coverage_percent::text from performance_score_snapshots where organization_id=$1 and contractor_id=$2 and subject_type='contractor' and period_type='rolling_90' order by period_end desc limit 24) t order by t.period_end`, [context.organizationId, context.contractorId]);
    const drivers = await db.query<{ id: string; display_name: string; final_score: string | null; grade: string | null; rating_status: string; coverage_percent: string }>(
      `select ss.id,d.display_name,ss.final_score::text,ss.grade,ss.rating_status,ss.coverage_percent::text
       from performance_score_snapshots ss join performance_drivers d on d.id=ss.driver_id and d.organization_id=ss.organization_id
       where ss.organization_id=$1 and ss.contractor_id=$2 and ss.subject_type='driver' and ss.period_type='rolling_90' and ss.period_end=(select max(period_end) from performance_score_snapshots where organization_id=$1 and contractor_id=$2 and subject_type='driver' and period_type='rolling_90')
       order by d.display_name`,
      [context.organizationId, context.contractorId]
    );
    const coaching = await db.query<{ id: string; coaching_type: string; plan_classification: string; identified_issue: string; applicable_standard: string; agreed_corrective_action: string; target_completion_date: string | null; status: string; measured_improvement: string | null }>(`select id,coaching_type,plan_classification,identified_issue,applicable_standard,agreed_corrective_action,target_completion_date::text,status,measured_improvement from performance_coaching_plans where organization_id=$1 and contractor_id=$2 order by created_at desc limit 10`, [context.organizationId, context.contractorId]);
    const protectedActivity = await db.query<{ count: string }>(`select count(*)::text count from performance_availability_records where organization_id=$1 and contractor_id=$2 and scoring_treatment='excluded_protected'`, [context.organizationId, context.contractorId]).catch(() => ({ rows: [{ count: '0' }] }));
    const disputes = await db.query<{ id: string; status: string; disagreement_text: string; decision_text: string | null; created_at: string }>(`select id,status,disagreement_text,decision_text,created_at::text from performance_score_disputes where organization_id=$1 and contractor_id=$2 order by created_at desc limit 8`, [context.organizationId, context.contractorId]);
    const disputesCount = await db.query<{ total: string }>(`select count(*)::text as total from performance_score_disputes where organization_id=$1 and contractor_id=$2`, [context.organizationId, context.contractorId]);
    const parsedDisputesTotal = Number(disputesCount.rows[0]?.total ?? 0);
    const disputeRef = typeof params.dispute === 'string' && isUuidString(params.dispute) ? params.dispute : null;
    const disputeVerified = disputeRef ? (await db.query(`select id from performance_score_disputes where id=$1 and organization_id=$2 and contractor_id=$3 limit 1`, [disputeRef, context.organizationId, context.contractorId])).rows.length > 0 : false;
    return { current, metrics: metrics.rows, history: history.rows, drivers: drivers.rows, coaching: coaching.rows, protectedCount: numeric(protectedActivity.rows[0]?.count), disputes: disputes.rows, disputesTotalCount: parsedDisputesTotal > 0 || disputes.rows.length === 0 ? parsedDisputesTotal : undefined, disputeVerified };
  });

  const current = data.current;
  const categorySummaries = categories.map((category) => {
    const rows = data.metrics.filter((metric) => metric.category_code === category);
    const earned = rows.reduce((sum, metric) => sum + numeric(metric.earned_points), 0);
    const knownMax = rows.filter((metric) => metric.earned_points !== null).reduce((sum, metric) => sum + numeric(metric.max_points), 0);
    const missing = rows.filter((metric) => metric.earned_points === null && !['not_applicable','excluded'].includes(metric.confidence_status)).length;
    return { category, score: knownMax > 0 ? earned / knownMax * 100 : null, missing, confidenceStatus: missing ? 'provisional' : 'complete' };
  });
  const improvementMetrics = data.metrics.filter((metric) => metric.earned_points !== null && Number(metric.earned_points) < Number(metric.max_points) * .75).slice(0, 8);
  const trendPoints = data.history.map((row) => ({ label: row.period_end.slice(5, 7) + '/' + row.period_end.slice(2, 4), score: row.final_score === null ? null : Number(row.final_score), coverage: Number(row.coverage_percent) }));

  return <main className="min-h-screen bg-background px-4 py-5 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link className={secondaryButtonClass} href="/portal"><ArrowLeft className="h-4 w-4" />Contractor portal</Link>
        <div className="flex flex-wrap gap-2"><a className={secondaryButtonClass} href="/api/portal/performance-report.pdf"><FileText className="h-4 w-4" />Download PDF</a><Pill tone="amber">synthetic modeling preview</Pill></div>
      </div>
      {data.disputeVerified ? <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-semibold text-success">Your performance dispute was submitted for independent review.</div> : null}
      <PermissionRefusalBanner errorKey={params.permission_error} className="rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-foreground" /><RefusalFallbackBanner errorKey={params.error} coveredKeys={['contractor-not-active','dispute-reference-not-found']} className="rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-foreground" />{params.error === 'contractor-not-active' ? <div className="rounded-2xl border border-danger/30 bg-danger/10 p-4 text-sm font-semibold text-foreground">Your contractor record is no longer active, so this portal is read-only: score history remains visible but disputes cannot be submitted.</div> : null}{params.error === 'dispute-reference-not-found' ? <div className="rounded-2xl border border-danger/30 bg-danger/10 p-4 text-sm font-semibold text-foreground">The score, metric or event record referenced by your dispute was not found, so the dispute was not submitted. Reload the page and try again.</div> : null}
      <section className="premium-panel rounded-3xl p-5 sm:p-7">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div><h1 className="premium-gradient-text text-3xl font-bold tracking-tight sm:text-4xl">My performance scorecard</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-muted">Transparent synthetic score preview with exact evidence, missing-data status and improvement explanations. This is not an FMCSA/CSA/SMS, insurance or government rating and cannot by itself trigger termination, repossession, withheld compensation or other adverse action.</p></div>
          {current ? <RatingPill status={current.rating_status} /> : null}
        </div>
        {current ? <PerformanceScoreHero compact score={current.final_score === null ? null : Number(current.final_score)} rawScore={current.raw_score === null ? null : Number(current.raw_score)} grade={current.grade} classification={current.classification} ratingStatus={current.rating_status} coveragePercent={Number(current.coverage_percent)} safetyCeiling={Number(current.safety_ceiling)} periodLabel={`${current.period_start} – ${current.period_end}`} categories={categorySummaries} /> : <div className="rounded-2xl border border-border bg-panel/45 p-5 text-sm text-muted">No performance scorecard is available yet. Missing information is not treated as a perfect or failing score.</div>}
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <MetricCard label="Data coverage" value={current ? `${Number(current.coverage_percent).toFixed(0)}%` : '—'} detail="Missing/outage data lowers confidence rather than becoming zero violations or clean performance." tone="cyan" />
        <MetricCard label="Protected activity exclusions" value={data.protectedCount} detail="Planned home time, legally required rest and protected refusal categories are excluded from penalty logic." tone="green" />
        <MetricCard label="Safety ceiling" value={current ? Number(current.safety_ceiling) : '—'} detail="Revenue can never offset a verified serious, major or critical safety gate." tone={current && Number(current.safety_ceiling) < 100 ? 'red' : 'green'} />
      </section>

      <section className="grid gap-5 xl:grid-cols-[.9fr_1.1fr]">
        <Card title="Category breakdown" subtitle="Each bar shows actual category performance; the percentage shown beside it is the configured category weight.">
          <div className="space-y-4">{categorySummaries.map((row) => <PerformanceCategoryBar key={row.category} label={performanceCategoryLabels[row.category]} score={row.score} weight={performanceCategoryWeights[row.category]} color={performanceCategoryColors[row.category]} {...(row.missing ? { detail: `${row.missing} item${row.missing === 1 ? '' : 's'} missing or provisional` } : {})} />)}</div>
        </Card>
        <Card title="Rolling 90-day trend" subtitle="Synthetic immutable rolling 90-day snapshots; missing months are not fabricated.">
          <PerformanceTrendChart points={trendPoints} />
        </Card>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <Card title="What can improve" subtitle="Exact evidence-backed explanations. No improvement item is an automatic penalty or punishment.">
          {improvementMetrics.length ? <div className="space-y-3">{improvementMetrics.map((metric) => <div key={metric.id} className="rounded-2xl border border-border bg-panel/45 p-4"><div className="flex flex-wrap items-center gap-2"><Pill tone="blue">{performanceCategoryLabels[metric.category_code]}</Pill><span className="text-xs text-muted">{Number(metric.earned_points).toFixed(1)}/{metric.max_points} points</span></div><h3 className="mt-2 font-semibold">{metric.metric_code.replaceAll('_',' ')}</h3><p className="mt-1 text-sm text-muted">{metric.improvement_explanation ?? 'Review the underlying evidence and source coverage with support.'}</p></div>)}</div> : <p className="text-sm text-muted">No material improvement opportunity was identified in calculable metrics for this period.</p>}
        </Card>
        <Card title="Individual driver separation" subtitle="Driver behavior is measured individually; one driver’s violation is not copied to every driver in your business.">
          {data.drivers.length ? <DataTable caption="My driver performance summary" headers={['Driver','Score','Grade/status','Coverage']} rows={data.drivers.map((driver) => [driver.display_name,driver.final_score === null ? 'insufficient data' : Number(driver.final_score).toFixed(1),<span key={driver.id} className="inline-flex flex-wrap gap-1"><Pill tone="gray">{driver.grade ?? '—'}</Pill><RatingPill status={driver.rating_status} /></span>,`${Number(driver.coverage_percent).toFixed(0)}%`])} /> : <p className="text-sm text-muted">No individual driver snapshot is available for this period.</p>}
        </Card>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <Card title="Coaching and improvement plans" subtitle="Visible action plans, applicable standards and completion status.">
          {data.coaching.length ? <div className="space-y-3">{data.coaching.map((plan) => <div key={plan.id} className="rounded-2xl border border-border bg-panel/45 p-4"><div className="flex flex-wrap gap-2"><Pill tone={['completed','verified_improvement'].includes(plan.status) ? 'green' : plan.status === 'overdue' ? 'red' : 'amber'}>{plan.status.replaceAll('_',' ')}</Pill><Pill tone={plan.plan_classification === 'legally_required_corrective_action' ? 'red' : 'blue'}>{plan.plan_classification.replaceAll('_',' ')}</Pill></div><h3 className="mt-2 font-semibold">{plan.identified_issue}</h3><p className="mt-1 text-sm text-muted">Standard: {plan.applicable_standard}. Action: {plan.agreed_corrective_action}. Target: {plan.target_completion_date ?? '—'}.</p>{plan.measured_improvement ? <p className="mt-2 text-sm font-semibold text-success">Measured improvement: {plan.measured_improvement}</p> : null}</div>)}</div> : <p className="text-sm text-muted">No coaching plan is currently open.</p>}
        </Card>
        <Card title="Dispute or correct my score data" subtitle="Submit disagreement with evidence. Filing a dispute is protected and cannot be used against you.">
          <form action={submitPerformanceDisputeAction} className="grid gap-3">
            <input type="hidden" name="snapshotId" value={current?.id ?? ''} />
            <Field label="What do you disagree with?"><textarea className={inputClass} name="disagreementText" rows={4} required minLength={10} placeholder="Identify the event, metric, attribution, duplicate record, outage or other data concern" /></Field>
            <Field label="Supporting evidence"><textarea className={inputClass} name="supportingEvidence" rows={3} placeholder="Optional documents, dates, witnesses, inspection numbers or explanation" /></Field>
            <button className={buttonClass} type="submit">Submit protected dispute</button>
          </form>
          {data.disputes.length ? <div className="mt-5"><h3 className="mb-2 text-sm font-semibold">My performance disputes</h3><DataTable caption="Contractor performance disputes" headers={['Submitted','Status','Concern','Decision']} rows={data.disputes.map((dispute) => [dispute.created_at.slice(0,10),dispute.status.replaceAll('_',' '),dispute.disagreement_text,dispute.decision_text ?? 'pending'])} totalCount={data.disputesTotalCount} /></div> : null}
        </Card>
      </section>

      <Card title="Your protections" subtitle="These safeguards apply before any human review.">
        <div className="grid gap-3 md:grid-cols-2">
          {[
            'No penalty for planned home time, legally required rest, protected complaints, DataQs, good-faith disputes or lawful unsafe-load refusals.',
            'No automatic deduction, termination, repossession, compensation withholding or adverse decision from this composite score.',
            'Missing telematics or company-system data reduces confidence; it is not counted as a violation or as clean performance.',
            'Preexisting damage, normal wear, manufacturer defects, maintenance failures and damage outside your control are excluded unless verified attribution is completed.'
          ].map((text) => <div key={text} className="flex gap-3 rounded-xl border border-border bg-panel/45 p-3 text-sm text-muted"><ShieldCheck className="h-5 w-5 shrink-0 text-success" /><span>{text}</span></div>)}
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-foreground"><BadgeCheck className="h-5 w-5 text-success" />Transparent score methodology and exact source explanations are available for every metric.</div>
      </Card>
    </div>
  </main>;
}

export const dynamic = 'force-dynamic';
