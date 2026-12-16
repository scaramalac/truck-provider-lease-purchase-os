import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AlertTriangle, ArrowLeft, ClipboardCheck, FileWarning, ShieldAlert } from 'lucide-react';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { buttonClass, Card, DataTable, Field, inputClass, MetricCard, PageHeader, Pill, secondaryButtonClass } from '@/components/ui/primitives';
import { PerformanceCategoryBar, PerformanceScoreHero, PerformanceTrendChart, RatingPill, performanceCategoryLabels } from '@/components/performance/score-visuals';
import { createPerformanceCoachingPlanAction, reviewPerformanceDisputeAction, updatePerformanceCoachingPlanAction } from '@/lib/actions/performance';
import { performanceCategoryColors, performanceCategoryWeights, type PerformanceCategory } from '@/lib/performance/scoring';

const categories = Object.keys(performanceCategoryWeights) as PerformanceCategory[];
function numeric(value: unknown) { return Number(value ?? 0); }

export default async function PerformanceSnapshotDetailPage({ params }: { params: Promise<{ snapshotId: string }> }) {
  const { snapshotId } = await params;
  const context = await requireManagementContext('performance.read');
  const canCoach = context.permissions.has('performance.coach');
  const canReviewDisputes = context.permissions.has('performance.dispute.review');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const snapshot = await db.query<{
      id: string; contractor_id: string; driver_id: string | null; subject_type: 'driver' | 'contractor'; period_type: string; period_start: string; period_end: string; raw_score: string | null; final_score: string | null; grade: string | null; classification: string; safety_ceiling: string; coverage_percent: string; rating_status: string; lower_bound_score: string | null; upper_bound_score: string | null; calculation_hash: string; explanation: unknown; calculated_at: string; legal_name: string | null; driver_name: string | null; driver_type: string | null; policy_version: string; policy_status: string;
    }>(
      `select ss.id,ss.contractor_id,ss.driver_id,ss.subject_type,ss.period_type,ss.period_start::text,ss.period_end::text,ss.raw_score::text,ss.final_score::text,ss.grade,ss.classification,ss.safety_ceiling::text,ss.coverage_percent::text,ss.rating_status,ss.lower_bound_score::text,ss.upper_bound_score::text,ss.calculation_hash,ss.explanation,ss.calculated_at::text,c.legal_name,d.display_name driver_name,d.driver_type,pv.version_number::text policy_version,pv.status policy_status
       from performance_score_snapshots ss
       left join contractors c on c.id=ss.contractor_id and c.organization_id=ss.organization_id
       left join performance_drivers d on d.id=ss.driver_id and d.organization_id=ss.organization_id
       join performance_scorecard_policy_versions pv on pv.id=ss.policy_version_id and pv.organization_id=ss.organization_id
       where ss.organization_id=$1 and ss.id=$2`,
      [context.organizationId, snapshotId]
    );
    const row = snapshot.rows[0];
    if (!row) return null;
    const metrics = await db.query<{
      id: string; category_code: PerformanceCategory; metric_code: string; max_points: string; earned_points: string | null; lost_points: string | null; numerator: string | null; denominator: string | null; observed_value: string | null; target_rate: string; zero_threshold: string; confidence_status: string; exclusion_reason: string | null; reason_codes: string[] | null; calculation_formula: string; improvement_explanation: string | null;
    }>(`select id,category_code,metric_code,max_points::text,earned_points::text,lost_points::text,numerator::text,denominator::text,observed_value::text,target_rate::text,zero_threshold::text,confidence_status,exclusion_reason,reason_codes,calculation_formula,improvement_explanation from performance_metric_results where organization_id=$1 and snapshot_id=$2 order by category_code,metric_code`, [context.organizationId, snapshotId]);
    const history = await db.query<{ period_end: string; final_score: string | null; coverage_percent: string }>(
      `select period_end::text,final_score::text,coverage_percent::text from performance_score_snapshots where organization_id=$1 and subject_type=$2 and contractor_id=$3 and coalesce(driver_id::text,'')=coalesce($4::text,'') and period_type=$5 order by period_end`,
      [context.organizationId, row.subject_type, row.contractor_id, row.driver_id, row.period_type]
    );
    const events = await db.query<{ id: string; occurred_at: string; event_type: string; event_category: string; severity: string; attribution_status: string; attribution_percent: string; preventability_status: string; scoring_included: boolean; primary_reason_code: string | null }>(
      `select id,occurred_at::text,event_type,event_category,severity,attribution_status,attribution_percent::text,preventability_status,scoring_included,primary_reason_code from performance_canonical_events where organization_id=$1 and contractor_id=$2 and ($3::uuid is null or driver_id=$3) order by occurred_at desc limit 20`,
      [context.organizationId, row.contractor_id, row.driver_id]
    );
    const gates = await db.query<{ gate_level: string; ceiling_score: string; status: string; activated_at: string; evidence_summary: string | null; resolution_summary: string | null }>(
      `select gate_level,ceiling_score::text,status,activated_at::text,evidence_summary,resolution_summary from performance_safety_gates where organization_id=$1 and contractor_id=$2 and ($3::uuid is null or driver_id=$3) order by activated_at desc`,
      [context.organizationId, row.contractor_id, row.driver_id]
    );
    const coaching = await db.query<{ id: string; coaching_type: string; plan_classification: string; identified_issue: string; applicable_standard: string; agreed_corrective_action: string; target_completion_date: string | null; status: string; completion_evidence: string | null; row_version: number }>(
      `select id,coaching_type,plan_classification,identified_issue,applicable_standard,agreed_corrective_action,target_completion_date::text,status,completion_evidence,row_version from performance_coaching_plans where organization_id=$1 and contractor_id=$2 and ($3::uuid is null or driver_id=$3 or driver_id is null) order by created_at desc limit 12`,
      [context.organizationId, row.contractor_id, row.driver_id]
    );
    const disputes = await db.query<{ id: string; status: string; disagreement_text: string; supporting_evidence: string | null; decision_text: string | null; created_at: string; target_resolution_due_at: string | null; row_version: number }>(
      `select id,status,disagreement_text,supporting_evidence,decision_text,created_at::text,target_resolution_due_at::text,row_version from performance_score_disputes where organization_id=$1 and contractor_id=$2 order by created_at desc limit 12`,
      [context.organizationId, row.contractor_id]
    );
    const dataQuality = await db.query<{ scope: string; status: string; coverage_percent: string | null; limitations: string | null; assessed_at: string }>(
      `select assessment_scope as scope,status,coverage_percent::text,limitations,created_at::text as assessed_at from performance_data_quality_assessments where organization_id=$1 and contractor_id=$2 order by created_at desc limit 8`,
      [context.organizationId, row.contractor_id]
    );
    return { snapshot: row, metrics: metrics.rows, history: history.rows, events: events.rows, gates: gates.rows, coaching: coaching.rows, disputes: disputes.rows, dataQuality: dataQuality.rows };
  });
  if (!data) notFound();
  const { snapshot } = data;
  const categorySummaries = categories.map((category) => {
    const rows = data.metrics.filter((metric) => metric.category_code === category);
    const earned = rows.reduce((sum, metric) => sum + numeric(metric.earned_points), 0);
    const knownMax = rows.filter((metric) => metric.earned_points !== null).reduce((sum, metric) => sum + numeric(metric.max_points), 0);
    const score = knownMax > 0 ? earned / knownMax * 100 : null;
    const missing = rows.filter((metric) => metric.earned_points === null && !['not_applicable','excluded'].includes(metric.confidence_status)).length;
    return { category, score, missing, confidenceStatus: missing ? 'provisional' : 'complete' };
  });
  const subjectName = snapshot.subject_type === 'driver' ? snapshot.driver_name ?? 'Driver' : snapshot.legal_name ?? 'Contractor business';
  const trendPoints = data.history.map((row) => ({ label: row.period_end.slice(5, 7) + '/' + row.period_end.slice(2, 4), score: row.final_score === null ? null : Number(row.final_score), coverage: Number(row.coverage_percent) }));
  const returnPath = `/performance/snapshots/${snapshot.id}`;

  return <div className="space-y-7">
    <PageHeader
      eyebrow={<><Pill tone="amber">Immutable synthetic snapshot</Pill><Pill tone="cyan">policy v{snapshot.policy_version} · {snapshot.policy_status.replaceAll('_',' ')}</Pill><RatingPill status={snapshot.rating_status} /><Pill tone="red">no automated adverse action</Pill></>}
      title={`${subjectName} scorecard`}
      description={`${snapshot.subject_type === 'driver' ? `Individual driver behavior (${snapshot.driver_type?.replaceAll('_',' ') ?? 'driver'}) within ${snapshot.legal_name ?? 'the contracting business'}` : 'Contracting-business performance'} for ${snapshot.period_start} through ${snapshot.period_end}.`}
      actions={<Link className={secondaryButtonClass} href="/performance"><ArrowLeft className="h-4 w-4" />Fleet command center</Link>}
    />

    <section className="grid gap-5 xl:grid-cols-[1.25fr_.75fr]">
      <Card title="Explainable composite score" subtitle="Immutable calculation output; corrections require superseding snapshots rather than editing history.">
        <PerformanceScoreHero score={snapshot.final_score === null ? null : Number(snapshot.final_score)} rawScore={snapshot.raw_score === null ? null : Number(snapshot.raw_score)} grade={snapshot.grade} classification={snapshot.classification} ratingStatus={snapshot.rating_status} coveragePercent={Number(snapshot.coverage_percent)} safetyCeiling={Number(snapshot.safety_ceiling)} periodLabel={`${snapshot.period_start} – ${snapshot.period_end}`} categories={categorySummaries} />
      </Card>
      <div className="grid gap-4">
        <div className="rounded-2xl border border-danger/25 bg-danger/10 p-4 text-sm text-muted"><span className="font-semibold text-foreground">Adverse-action boundary:</span> this proprietary synthetic score cannot by itself trigger termination, repossession, compensation withholding or other adverse action. Evidence, protected activity, disputes and independent human review remain mandatory.</div>
        <MetricCard label="Data coverage" value={`${Number(snapshot.coverage_percent).toFixed(1)}%`} detail={`${snapshot.lower_bound_score ?? '—'} lower / ${snapshot.upper_bound_score ?? '—'} upper bound where calculable`} tone="cyan" icon={<FileWarning className="h-5 w-5" />} />
        <MetricCard label="Safety ceiling" value={Number(snapshot.safety_ceiling)} detail={Number(snapshot.safety_ceiling) < 100 ? 'Verified safety gate caps the score regardless of revenue.' : 'No active safety ceiling in this period.'} tone={Number(snapshot.safety_ceiling) < 100 ? 'red' : 'green'} icon={<ShieldAlert className="h-5 w-5" />} />
        <div className="rounded-2xl border border-border bg-panel/45 p-4 text-sm text-muted"><span className="font-semibold text-foreground">Safety supremacy:</span> a verified safety ceiling cannot be offset by revenue, productivity or any other business metric; protected-activity exclusions remain mandatory.</div>
        <MetricCard label="Calculation hash" value={<span className="break-all font-mono text-sm">{snapshot.calculation_hash.slice(0, 18)}…</span>} detail={`Calculated ${snapshot.calculated_at.slice(0, 19).replace('T',' ')} · immutable`} tone="violet" icon={<ClipboardCheck className="h-5 w-5" />} />
      </div>
    </section>

    <section className="grid gap-5 xl:grid-cols-[.9fr_1.1fr]">
      <Card title="Category explanations" subtitle="Category score is normalized over known applicable evidence; missing evidence remains visible.">
        <div className="space-y-4">{categorySummaries.map((row) => <PerformanceCategoryBar key={row.category} label={performanceCategoryLabels[row.category]} score={row.score} weight={performanceCategoryWeights[row.category]} color={performanceCategoryColors[row.category]} {...(row.missing ? { detail: `${row.missing} metric${row.missing === 1 ? '' : 's'} missing/provisional; not treated as zero.` } : {})} />)}</div>
      </Card>
      <Card title="Historical immutable trend" subtitle="Scores remain period snapshots. Do not interpret missing months as zero or perfect performance.">
        <PerformanceTrendChart points={trendPoints} />
      </Card>
    </section>

    {Number(snapshot.safety_ceiling) < 100 ? <Card title="Safety gate review" subtitle="Safety ceiling is attributable only after verification and cannot be offset by revenue or productivity.">
      <DataTable caption="Safety gates" headers={['Level','Ceiling','Status','Activated','Review notes']} rows={data.gates.length ? data.gates.map((gate) => [gate.gate_level, gate.ceiling_score, gate.status.replaceAll('_',' '), gate.activated_at.slice(0,10), gate.resolution_summary ?? gate.evidence_summary ?? '—']) : [['No gate detail','—','—','—','—']]} />
    </Card> : null}

    <Card title="Metric-level calculation evidence" subtitle="Exact numerator/denominator exposure, target thresholds, confidence and improvement explanations.">
      <DataTable caption="Metric performance evidence" tableKey={`metric-evidence-${snapshot.id}`} headers={['Category','Metric','Observed','Target / zero','Points','Confidence','Explanation']} rows={data.metrics.map((metric) => [
        performanceCategoryLabels[metric.category_code],
        <span key={metric.id} className="font-semibold">{metric.metric_code.replaceAll('_',' ')}</span>,
        metric.observed_value === null ? 'missing/insufficient' : `${Number(metric.observed_value).toFixed(3)} (${metric.numerator ?? '—'}/${metric.denominator ?? '—'})`,
        `${Number(metric.target_rate).toFixed(3)} / ${Number(metric.zero_threshold).toFixed(3)}`,
        metric.earned_points === null ? `0/${metric.max_points} unavailable` : `${Number(metric.earned_points).toFixed(2)}/${metric.max_points}`,
        <span key={`${metric.id}-confidence`} className="inline-flex flex-wrap gap-1"><Pill tone={metric.confidence_status === 'complete' ? 'green' : ['disputed','under_investigation'].includes(metric.confidence_status) ? 'red' : metric.confidence_status === 'not_applicable' || metric.confidence_status === 'excluded' ? 'gray' : 'amber'}>{metric.confidence_status.replaceAll('_',' ')}</Pill>{metric.exclusion_reason ? <Pill tone="gray">{metric.exclusion_reason}</Pill> : null}</span>,
        <span key={`${metric.id}-explain`} className="block max-w-xl text-xs leading-5 text-muted">{metric.improvement_explanation ?? metric.calculation_formula}</span>
      ])} />
    </Card>

    <section className="grid gap-5 xl:grid-cols-2">
      <Card title="Attributed event evidence" subtitle="Events under investigation, protected activity, duplicates and non-attributable events remain visible but are not numerically scored as fault.">
        <DataTable caption="Attributed performance events" tableKey={`events-${snapshot.id}`} headers={['Occurred','Event','Severity','Attribution','Preventability','Scored']} rows={data.events.length ? data.events.map((event) => [
          event.occurred_at.slice(0,10),
          `${event.event_type.replaceAll('_',' ')} · ${event.event_category}`,
          event.severity,
          `${event.attribution_status.replaceAll('_',' ')} ${Number(event.attribution_percent).toFixed(0)}%`,
          event.preventability_status.replaceAll('_',' '),
          event.scoring_included ? 'included after verification' : 'excluded/pending'
        ]) : [['No events','—','—','—','—','—']]} />
      </Card>
      <Card title="Data quality assessments" subtitle="Coverage and limitations provide context for interpreting the score.">
        {data.dataQuality.length ? <DataTable caption="Performance data quality assessments" headers={['Scope','Status','Coverage','Limitations','Assessed']} rows={data.dataQuality.map((row) => [row.scope,row.status,row.coverage_percent ?? '—',row.limitations ?? '—',row.assessed_at.slice(0,10)])} /> : <p className="text-sm text-muted">No separate data-quality assessment rows exist for this subject. Metric-level confidence remains authoritative for this synthetic snapshot.</p>}
      </Card>
    </section>

    <section className="grid gap-5 xl:grid-cols-2">
      <Card title="Coaching and improvement workflow" subtitle="Evidence-based coaching only. Completion requires evidence; financial or operational coaching is voluntary unless a lawful standard is identified.">
        {data.coaching.length ? <div className="mb-5 space-y-3">{data.coaching.map((plan) => <div key={plan.id} className="rounded-2xl border border-border bg-panel/45 p-4">
          <div className="flex flex-wrap items-center gap-2"><Pill tone={plan.status === 'overdue' ? 'red' : ['completed','verified_improvement'].includes(plan.status) ? 'green' : 'amber'}>{plan.status.replaceAll('_',' ')}</Pill><Pill tone={plan.plan_classification === 'legally_required_corrective_action' ? 'red' : 'blue'}>{plan.plan_classification.replaceAll('_',' ')}</Pill><span className="text-xs text-muted">target {plan.target_completion_date ?? '—'}</span></div>
          <h3 className="mt-2 font-semibold">{plan.identified_issue}</h3>
          <p className="mt-1 text-sm text-muted">Standard: {plan.applicable_standard}. Action: {plan.agreed_corrective_action}</p>
          {canCoach && !['completed','verified_improvement','cancelled'].includes(plan.status) ? <form action={updatePerformanceCoachingPlanAction} className="mt-3 flex flex-wrap items-end gap-2">
            <input type="hidden" name="coachingPlanId" value={plan.id} /><input type="hidden" name="expectedRowVersion" value={plan.row_version} /><input type="hidden" name="returnPath" value={returnPath} />
            <label className="text-xs font-semibold">Status<select name="status" className="input-compact mt-1 block"><option value="in_progress">in progress</option><option value="completed">completed</option><option value="verified_improvement">verified improvement</option><option value="overdue">overdue</option><option value="cancelled">cancelled</option></select></label>
            <label className="min-w-56 flex-1 text-xs font-semibold">Completion evidence<input name="completionEvidence" className="input-compact mt-1 block w-full" placeholder="required for completion" /></label>
            <button className={secondaryButtonClass} type="submit">Update</button>
          </form> : null}
        </div>)}</div> : <p className="mb-5 text-sm text-muted">No coaching plan exists for this subject.</p>}
        {canCoach ? <form action={createPerformanceCoachingPlanAction} className="grid gap-3 rounded-2xl border border-border bg-panel/35 p-4">
          <input type="hidden" name="contractorId" value={snapshot.contractor_id} /><input type="hidden" name="driverId" value={snapshot.driver_id ?? ''} /><input type="hidden" name="snapshotId" value={snapshot.id} /><input type="hidden" name="returnPath" value={returnPath} />
          <div className="grid gap-3 md:grid-cols-2"><Field label="Coaching type"><select className={inputClass} name="coachingType"><option value="safety">safety</option><option value="cargo_securement">cargo securement</option><option value="equipment_stewardship">equipment stewardship</option><option value="regulatory_compliance">regulatory compliance</option><option value="operational_reliability">operational reliability</option><option value="documentation_assistance">documentation assistance</option><option value="financial_obligation_support">financial obligation support</option><option value="revenue_optimization">revenue optimization</option></select></Field><Field label="Classification"><select className={inputClass} name="planClassification"><option value="voluntary_business_development">voluntary business development</option><option value="legally_required_corrective_action">legally required corrective action</option></select></Field></div>
          <Field label="Identified issue"><input className={inputClass} name="identifiedIssue" required minLength={10} /></Field>
          <Field label="Evidence summary"><textarea className={inputClass} name="evidenceSummary" required minLength={10} rows={3} /></Field>
          <Field label="Applicable standard"><input className={inputClass} name="applicableStandard" required minLength={3} placeholder="company policy, contract provision or regulation" /></Field>
          <Field label="Agreed corrective action"><textarea className={inputClass} name="agreedCorrectiveAction" required minLength={10} rows={3} /></Field>
          <Field label="Target completion date"><input className={inputClass} type="date" name="targetCompletionDate" required /></Field>
          <button className={buttonClass} type="submit">Create coaching plan</button>
        </form> : <p className="text-sm text-muted">You do not have coaching permission.</p>}
      </Card>

      <Card title="Dispute and appeal review" subtitle="Independent review is enforced; immutable snapshots are never silently edited.">
        {data.disputes.length ? <div className="space-y-3">{data.disputes.map((dispute) => <div key={dispute.id} className="rounded-2xl border border-border bg-panel/45 p-4">
          <div className="flex flex-wrap items-center gap-2"><Pill tone={['resolved_corrected','resolved_unchanged','closed'].includes(dispute.status) ? 'green' : 'amber'}>{dispute.status.replaceAll('_',' ')}</Pill><span className="text-xs text-muted">submitted {dispute.created_at.slice(0,10)} · target {dispute.target_resolution_due_at?.slice(0,10) ?? '—'}</span></div>
          <p className="mt-2 text-sm text-foreground">{dispute.disagreement_text}</p>
          {dispute.supporting_evidence ? <p className="mt-1 text-xs text-muted">Evidence: {dispute.supporting_evidence}</p> : null}
          {dispute.decision_text ? <p className="mt-2 rounded-xl bg-card p-2 text-xs text-muted">Decision: {dispute.decision_text}</p> : null}
          {canReviewDisputes && !['resolved_corrected','resolved_unchanged','closed'].includes(dispute.status) ? <form action={reviewPerformanceDisputeAction} className="mt-3 flex flex-wrap items-center gap-2">
            <input type="hidden" name="disputeId" value={dispute.id} /><input type="hidden" name="expectedRowVersion" value={dispute.row_version} /><input type="hidden" name="returnPath" value={returnPath} />
            <select name="status" className="input-compact" aria-label="Dispute review status"><option value="acknowledged">acknowledged</option><option value="initial_review">initial review</option><option value="complex_extension">complex extension</option><option value="resolved_corrected">resolved corrected</option><option value="resolved_unchanged">resolved unchanged</option><option value="closed">closed</option></select>
            <input name="decisionText" className="input-compact min-w-52 flex-1" placeholder="decision / review note" aria-label="Dispute decision text" />
            <button className={secondaryButtonClass} type="submit">Review</button>
          </form> : null}
        </div>)}</div> : <p className="text-sm text-muted">No performance disputes have been submitted for this contractor.</p>}
        <div className="mt-4 flex gap-3 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-sm text-muted"><AlertTriangle className="h-5 w-5 shrink-0 text-warning" /><span>Score disputes can correct data or attribution through a governed process. They do not rewrite immutable history and cannot be used to retaliate against protected complaints or safety refusals.</span></div>
      </Card>
    </section>
  </div>;
}

export const dynamic = 'force-dynamic';
