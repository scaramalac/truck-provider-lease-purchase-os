import Link from 'next/link';
import { ArrowLeft, LockKeyhole, ShieldCheck } from 'lucide-react';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { buttonClass, Card, DataTable, Field, inputClass, PageHeader, Pill, secondaryButtonClass } from '@/components/ui/primitives';
import { createPerformancePolicyDraftAction, transitionPerformancePolicyVersionAction } from '@/lib/actions/performance';
import { performanceCategoryColors, performanceCategoryWeights, type PerformanceCategory } from '@/lib/performance/scoring';
import { performanceCategoryLabels } from '@/components/performance/score-visuals';
import { backtestPerformancePolicyVersion, comparePolicyBacktests } from '@/lib/performance/policy-backtest';

const categories = Object.keys(performanceCategoryWeights) as PerformanceCategory[];

function scoreText(value: number | null) {
  return value === null ? '—' : value.toFixed(2);
}

type VersionRow = {
  id: string; version_number: number; status: string; effective_from: string; immutable: boolean; config_hash: string; created_by: string | null; management_approved_at: string | null; category_weights: Record<string, number>; safety_ceilings: Record<string, number>; exposure_requirements: Record<string, unknown>; recency_weights: Record<string, unknown>; data_quality_rules: Record<string, unknown>; prohibited_use_rules: Record<string, unknown>; row_version: number;
};
type MetricRow = {
  id: string; policy_version_id: string; category_code: PerformanceCategory; metric_code: string; display_name: string; max_points: string; direction: string; exposure_type: string; standard_exposure_unit: string; target_rate: string; zero_threshold: string; minimum_exposure: string; enabled: boolean; display_order: number;
};

function metricSummary(metric: MetricRow | undefined) {
  if (!metric) return 'not present';
  return `${metric.enabled ? 'enabled' : 'disabled'} · ${Number(metric.max_points).toFixed(2)} pts · target ${Number(metric.target_rate)} · zero ${Number(metric.zero_threshold)} · min exposure ${Number(metric.minimum_exposure)}`;
}

export default async function PerformancePolicyWorkspacePage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const context = await requireManagementContext('performance.manage');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const policy = await db.query<{ id: string; code: string; name: string; population_type: string; status: string; operational_activation_status: string }>(`select id,code,name,population_type,status,operational_activation_status from performance_scorecard_policies where organization_id=$1 order by created_at limit 1`, [context.organizationId]);
    const versions = policy.rows[0] ? await db.query<VersionRow>(`select id,version_number,status,effective_from::text,immutable,config_hash,created_by,management_approved_at::text,category_weights,safety_ceilings,exposure_requirements,recency_weights,data_quality_rules,prohibited_use_rules,row_version from performance_scorecard_policy_versions where organization_id=$1 and policy_id=$2 order by version_number desc`, [context.organizationId, policy.rows[0]!.id]) : { rows: [] as VersionRow[] };
    const activeVersion = versions.rows.find((row) => ['approved_for_synthetic_modeling','approved_for_shadow','active'].includes(row.status)) ?? versions.rows[0];
    const metrics = activeVersion ? await db.query<MetricRow>(`select id,policy_version_id,category_code,metric_code,display_name,max_points::text,direction,exposure_type,standard_exposure_unit::text,target_rate::text,zero_threshold::text,minimum_exposure::text,enabled,display_order from performance_metric_definitions where organization_id=$1 and policy_version_id=$2 order by display_order,metric_code`, [context.organizationId, activeVersion.id]) : { rows: [] as MetricRow[] };
    const allMetrics = policy.rows[0] ? await db.query<MetricRow>(`select md.id,md.policy_version_id,md.category_code,md.metric_code,md.display_name,md.max_points::text,md.direction,md.exposure_type,md.standard_exposure_unit::text,md.target_rate::text,md.zero_threshold::text,md.minimum_exposure::text,md.enabled,md.display_order from performance_metric_definitions md join performance_scorecard_policy_versions pv on pv.id=md.policy_version_id and pv.organization_id=md.organization_id where md.organization_id=$1 and pv.policy_id=$2 order by md.display_order,md.metric_code`, [context.organizationId, policy.rows[0]!.id]) : { rows: [] as MetricRow[] };
    const periods = await db.query<{ period_end: string }>(`select distinct period_end::text from performance_metric_observations where organization_id=$1 and subject_type='contractor' order by period_end desc limit 12`, [context.organizationId]);
    return { policy: policy.rows[0], versions: versions.rows, activeVersion, metrics: metrics.rows, allMetrics: allMetrics.rows, periods: periods.rows };
  });

  if (!data.policy || !data.activeVersion) {
    return <div><PageHeader title="Performance policy workspace" description="No synthetic performance policy exists. Run the synthetic seed before configuring policy versions." /></div>;
  }
  const active = data.activeVersion;
  const driverTypeOptions = [
    ['company_driver', 'Company driver'],
    ['owner_operator', 'Owner-operator'],
    ['lease_purchase_contractor', 'Lease-purchase contractor'],
    ['contractor_owned_tractor', 'Contractor-owned tractor'],
    ['additional_contractor_driver', 'Additional contractor driver'],
    ['team_driver', 'Team driver']
  ] as const;
  const configuredSubjectTypes = Array.isArray(active.exposure_requirements.applicableSubjectTypes) ? active.exposure_requirements.applicableSubjectTypes : ['driver', 'contractor'];
  const configuredDriverTypes = Array.isArray(active.exposure_requirements.applicableDriverTypes) ? active.exposure_requirements.applicableDriverTypes : driverTypeOptions.map(([value]) => value);
  const totalMetricPoints = data.metrics.filter((metric) => metric.enabled).reduce((sum, metric) => sum + Number(metric.max_points), 0);
  const versionIds = new Set(data.versions.map((version) => version.id));
  const baselineVersion = data.versions.find((version) => version.id === params.compareA && versionIds.has(version.id)) ?? active;
  const fallbackCandidate = data.versions.find((version) => version.id !== baselineVersion.id) ?? baselineVersion;
  const candidateVersion = data.versions.find((version) => version.id === params.compareB && versionIds.has(version.id)) ?? fallbackCandidate;
  const periodEnd = data.periods.some((period) => period.period_end === params.periodEnd) ? params.periodEnd! : data.periods[0]?.period_end;
  const backtests = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const baseline = await backtestPerformancePolicyVersion(db, context.organizationId, baselineVersion.id, { ...(periodEnd ? { periodEnd } : {}) });
    const candidate = await backtestPerformancePolicyVersion(db, context.organizationId, candidateVersion.id, { ...(periodEnd ? { periodEnd } : {}) });
    return { baseline, candidate };
  });
  const comparisonRows = comparePolicyBacktests(backtests.baseline.rows, backtests.candidate.rows);
  const deltaValues = comparisonRows.map((row) => row.delta).filter((value): value is number => value !== null);
  const averageDelta = deltaValues.length ? deltaValues.reduce((sum, value) => sum + value, 0) / deltaValues.length : null;
  const increasedCount = deltaValues.filter((value) => value >= 0.5).length;
  const decreasedCount = deltaValues.filter((value) => value <= -0.5).length;
  const metricsByVersion = new Map<string, Map<string, MetricRow>>();
  for (const version of data.versions) {
    metricsByVersion.set(version.id, new Map(data.allMetrics.filter((metric) => metric.policy_version_id === version.id).map((metric) => [metric.metric_code, metric])));
  }
  const metricCodes = [...new Set(data.allMetrics.map((metric) => metric.metric_code))];
  const metricDiffs = metricCodes.map((code) => {
    const base = metricsByVersion.get(baselineVersion.id)?.get(code);
    const candidate = metricsByVersion.get(candidateVersion.id)?.get(code);
    const changed = !base || !candidate || base.enabled !== candidate.enabled || Number(base.max_points) !== Number(candidate.max_points) || Number(base.target_rate) !== Number(candidate.target_rate) || Number(base.zero_threshold) !== Number(candidate.zero_threshold) || Number(base.minimum_exposure) !== Number(candidate.minimum_exposure);
    return { code, label: candidate?.display_name ?? base?.display_name ?? code, category: candidate?.category_code ?? base?.category_code, base, candidate, changed };
  });
  const configurationDiffs = [
    ...categories.map((category) => ({ label: `${performanceCategoryLabels[category]} weight`, baseline: Number(baselineVersion.category_weights[category] ?? performanceCategoryWeights[category]), candidate: Number(candidateVersion.category_weights[category] ?? performanceCategoryWeights[category]), suffix: 'points' })),
    ...(['serious','major','critical'] as const).map((level) => ({ label: `${level} safety ceiling`, baseline: Number(baselineVersion.safety_ceilings[level] ?? { serious: 79, major: 59, critical: 39 }[level]), candidate: Number(candidateVersion.safety_ceilings[level] ?? { serious: 79, major: 59, critical: 39 }[level]), suffix: 'score cap' })),
    ...([
      ['lookback window', 'recency_weights', 'lookbackDays', 90, 'days'],
      ['current-month recency weight', 'recency_weights', 'days0To30', 1, 'weight'],
      ['31–60 day recency weight', 'recency_weights', 'days31To60', 0.75, 'weight'],
      ['61–90 day recency weight', 'recency_weights', 'days61To90', 0.5, 'weight'],
      ['91+ day recency weight', 'recency_weights', 'days91Plus', 0.25, 'weight'],
      ['minimum elapsed time', 'exposure_requirements', 'minimumElapsedDays', 21, 'days'],
      ['standard coverage threshold', 'exposure_requirements', 'standardCoveragePercent', 85, '%'],
      ['provisional coverage threshold', 'exposure_requirements', 'provisionalCoveragePercent', 70, '%']
    ] as const).map(([label, group, key, fallback, suffix]) => ({ label, baseline: Number((baselineVersion[group] as Record<string, unknown>)[key] ?? fallback), candidate: Number((candidateVersion[group] as Record<string, unknown>)[key] ?? fallback), suffix })),
    { label: 'applicable subject population count', baseline: Array.isArray(baselineVersion.exposure_requirements.applicableSubjectTypes) ? baselineVersion.exposure_requirements.applicableSubjectTypes.length : 2, candidate: Array.isArray(candidateVersion.exposure_requirements.applicableSubjectTypes) ? candidateVersion.exposure_requirements.applicableSubjectTypes.length : 2, suffix: 'subject types' },
    { label: 'applicable driver population count', baseline: Array.isArray(baselineVersion.exposure_requirements.applicableDriverTypes) ? baselineVersion.exposure_requirements.applicableDriverTypes.length : 6, candidate: Array.isArray(candidateVersion.exposure_requirements.applicableDriverTypes) ? candidateVersion.exposure_requirements.applicableDriverTypes.length : 6, suffix: 'driver types' }
  ];
  const changedConfigurationCount = configurationDiffs.filter((row) => row.baseline !== row.candidate).length + metricDiffs.filter((row) => row.changed).length;

  return <div className="space-y-7">
    <PageHeader
      eyebrow={<><Pill tone="amber">synthetic configuration</Pill><Pill tone="red">{data.policy.operational_activation_status.replaceAll('_',' ')}</Pill><Pill tone="cyan">{data.policy.population_type.replaceAll('_',' ')}</Pill></>}
      title="Performance policy workspace"
      description="Versioned deterministic scoring configuration. Drafts can be copied and adjusted, but unapproved versions are not used by the calculation engine. Production operational activation remains blocked."
      actions={<Link className={secondaryButtonClass} href="/performance"><ArrowLeft className="h-4 w-4" />Performance center</Link>}
    />

    <section className="grid gap-4 md:grid-cols-3">
      <Card title="Activation boundary"><div className="flex gap-3"><LockKeyhole className="h-6 w-6 text-danger" /><p className="text-sm text-muted">This schema intentionally blocks production authorization. Real operational use requires counsel, privacy, management approval, shadow calibration and separate activation authorization.</p></div></Card>
      <Card title="Current scoring version"><div className="text-2xl font-bold">v{active.version_number}</div><p className="mt-1 text-sm text-muted">{active.status.replaceAll('_',' ')} · effective {active.effective_from}</p><p className="mt-2 break-all font-mono text-xs text-muted">{active.config_hash}</p></Card>
      <Card title="Configuration integrity"><div className="text-2xl font-bold">{totalMetricPoints.toFixed(0)}/100</div><p className="mt-1 text-sm text-muted">Enabled metric points must exactly equal category weights. Approved synthetic versions become immutable.</p></Card>
    </section>

    <Card title="Policy versions" subtitle="Creator and approver must differ for synthetic approval. Approval here is modeling approval only, never production authorization.">
      <DataTable caption="Performance policy versions" headers={['Version','Status','Effective','Immutable','Approved','Action']} rows={data.versions.map((version) => [
        `v${version.version_number}`,
        <Pill key={`${version.id}-status`} tone={version.status === 'approved_for_synthetic_modeling' ? 'green' : version.status === 'rejected' ? 'red' : version.status === 'draft' ? 'gray' : 'amber'}>{version.status.replaceAll('_',' ')}</Pill>,
        version.effective_from,
        version.immutable ? 'yes' : 'no',
        version.management_approved_at?.slice(0,10) ?? '—',
        <span key={`${version.id}-actions`} className="flex flex-wrap gap-2">
          {version.status === 'draft' ? <form action={transitionPerformancePolicyVersionAction}><input type="hidden" name="policyVersionId" value={version.id} /><input type="hidden" name="expectedRowVersion" value={version.row_version} /><input type="hidden" name="transition" value="submit" /><button className={secondaryButtonClass} type="submit">Submit</button></form> : null}
          {version.status === 'pending_management_approval' ? <form action={transitionPerformancePolicyVersionAction}><input type="hidden" name="policyVersionId" value={version.id} /><input type="hidden" name="expectedRowVersion" value={version.row_version} /><input type="hidden" name="transition" value="approve_synthetic" /><button className={secondaryButtonClass} type="submit">Approve synthetic</button></form> : null}
          {['draft','pending_management_approval'].includes(version.status) ? <form action={transitionPerformancePolicyVersionAction}><input type="hidden" name="policyVersionId" value={version.id} /><input type="hidden" name="expectedRowVersion" value={version.row_version} /><input type="hidden" name="transition" value="reject" /><button className={secondaryButtonClass} type="submit">Reject</button></form> : '—'}
        </span>
      ])} />
    </Card>

    <Card title="Compare and backtest policy versions" subtitle="Deterministically recalculates stored synthetic observations in memory. No immutable snapshots are written, source evidence is not reingested, and approval/activation controls remain unchanged.">
      <form method="get" className="mb-5 flex flex-wrap items-end gap-3">
        <label className="text-sm font-semibold">Baseline version<select name="compareA" defaultValue={baselineVersion.id} className="input-compact mt-1 block min-w-44">{data.versions.map((version) => <option key={`base-${version.id}`} value={version.id}>v{version.version_number} · {version.status.replaceAll('_',' ')}</option>)}</select></label>
        <label className="text-sm font-semibold">Candidate version<select name="compareB" defaultValue={candidateVersion.id} className="input-compact mt-1 block min-w-44">{data.versions.map((version) => <option key={`candidate-${version.id}`} value={version.id}>v{version.version_number} · {version.status.replaceAll('_',' ')}</option>)}</select></label>
        <label className="text-sm font-semibold">Backtest period<select name="periodEnd" defaultValue={periodEnd ?? ''} className="input-compact mt-1 block min-w-40">{data.periods.map((period) => <option key={period.period_end} value={period.period_end}>{period.period_end}</option>)}</select></label>
        <button className={secondaryButtonClass} type="submit">Compare and backtest</button>
      </form>
      <div className="mb-5 grid gap-3 md:grid-cols-4">
        <div className="rounded-2xl border border-border bg-panel/45 p-4"><div className="text-xs font-semibold uppercase tracking-wide text-muted">Changed settings</div><div className="mt-1 text-2xl font-black text-foreground">{changedConfigurationCount}</div></div>
        <div className="rounded-2xl border border-border bg-panel/45 p-4"><div className="text-xs font-semibold uppercase tracking-wide text-muted">Average score delta</div><div className="mt-1 text-2xl font-black text-foreground">{averageDelta === null ? '—' : `${averageDelta >= 0 ? '+' : ''}${averageDelta.toFixed(2)}`}</div></div>
        <div className="rounded-2xl border border-border bg-panel/45 p-4"><div className="text-xs font-semibold uppercase tracking-wide text-muted">Increase / decrease</div><div className="mt-1 text-2xl font-black text-foreground">{increasedCount}/{decreasedCount}</div></div>
        <div className="rounded-2xl border border-border bg-panel/45 p-4"><div className="text-xs font-semibold uppercase tracking-wide text-muted">Evidence period</div><div className="mt-1 text-2xl font-black text-foreground">{backtests.candidate.periodEnd ?? '—'}</div><div className="mt-1 text-xs text-muted">{backtests.candidate.rows.length} contractor-business subjects</div></div>
      </div>
      {[...backtests.baseline.warnings, ...backtests.candidate.warnings].length ? <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-muted">{[...new Set([...backtests.baseline.warnings, ...backtests.candidate.warnings])].join(' ')}</div> : null}
      <div className="grid gap-5 xl:grid-cols-[.9fr_1.1fr]">
        <div className="min-w-0">
          <h3 className="mb-3 text-sm font-semibold text-foreground">Static configuration comparison</h3>
          <DataTable caption="Policy static configuration comparison" tableKey="performance-policy-compare" headers={['Setting','Baseline','Candidate','Change']} rows={[
            ...configurationDiffs.map((row) => [
              row.label,
              `${row.baseline} ${row.suffix}`,
              `${row.candidate} ${row.suffix}`,
              row.baseline === row.candidate ? 'unchanged' : `${row.candidate >= row.baseline ? '+' : ''}${(row.candidate - row.baseline).toFixed(2)}`
            ]),
            ...metricDiffs.map((row) => [
              row.label,
              metricSummary(row.base),
              metricSummary(row.candidate),
              row.changed ? <Pill key={`${row.code}-changed`} tone="amber">changed</Pill> : 'unchanged'
            ])
          ]} />
        </div>
        <div className="min-w-0">
          <h3 className="mb-3 text-sm font-semibold text-foreground">Synthetic backtest impact preview</h3>
          <DataTable caption="Policy backtest score comparison" tableKey="performance-policy-backtest" headers={['Contractor','Baseline','Candidate','Delta','Grade change','Coverage/rating']} rows={comparisonRows.map((row) => [
            <span key={`${row.contractorId}-name`} className="font-semibold">{row.legalName}</span>,
            scoreText(row.baselineScore),
            scoreText(row.candidateScore),
            <span key={`${row.contractorId}-delta`} className={row.delta === null ? '' : row.delta >= 0 ? 'font-bold text-success' : 'font-bold text-danger'}>{row.delta === null ? '—' : `${row.delta >= 0 ? '+' : ''}${row.delta.toFixed(2)}`}</span>,
            `${row.baselineGrade ?? '—'} → ${row.candidateGrade ?? '—'}`,
            `${row.baselineCoverage === null ? '—' : row.baselineCoverage.toFixed(0)}%/${row.baselineRatingStatus ?? '—'} → ${row.candidateCoverage.toFixed(0)}%/${row.candidateRatingStatus}`
          ])} />
        </div>
      </div>
      <p className="mt-4 text-xs leading-5 text-muted">Backtest scope: existing deduplicated synthetic metric observations and existing safety-gate activation facts are recalculated with the selected version&apos;s weights, thresholds, exposure minimums, lookback/recency/data-quality configuration and configured ceiling values. It is a sensitivity preview, not evidence that a different policy is fair, calibrated, legally permissible or production-ready.</p>
    </Card>

    <form action={createPerformancePolicyDraftAction} className="space-y-5">
      <input type="hidden" name="sourceVersionId" value={active.id} />
      <Card title="Create adjusted draft from current version" subtitle="Numerical configuration is validated server-side. Creating a draft does not affect scoring until separately submitted and approved for synthetic modeling.">
        <div className="grid gap-5 xl:grid-cols-[320px_1fr]">
          <div className="space-y-4">
            <Field label="Draft effective date"><input className={inputClass} type="date" name="effectiveFrom" required /></Field>
            <div className="rounded-2xl border border-border bg-panel/45 p-4"><h3 className="font-semibold">Safety ceilings</h3><div className="mt-3 grid gap-3">{(['serious','major','critical'] as const).map((level) => <Field key={level} label={`${level} ceiling`}><input className={inputClass} type="number" step="1" min="0" max="100" name={`ceiling:${level}`} defaultValue={Number(active.safety_ceilings[level] ?? { serious: 79, major: 59, critical: 39 }[level])} /></Field>)}</div></div>
            <div className="rounded-2xl border border-border bg-panel/45 p-4"><h3 className="font-semibold">Category weights</h3><div className="mt-3 grid gap-3">{categories.map((category) => <label key={category} className="flex items-center gap-3 text-sm font-semibold"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: performanceCategoryColors[category] }} /><span className="min-w-0 flex-1">{performanceCategoryLabels[category]}</span><input className="input-compact w-20" type="number" step="0.01" min="0" max="100" name={`weight:${category}`} defaultValue={Number(active.category_weights[category] ?? performanceCategoryWeights[category])} aria-label={`${performanceCategoryLabels[category]} weight`} /></label>)}</div><p className="mt-3 text-xs text-muted">Weights must total exactly 100. Enabled metric max points must sum to each category weight.</p></div>
            <div className="rounded-2xl border border-border bg-panel/45 p-4"><h3 className="font-semibold">Rolling window and recency</h3><div className="mt-3 grid gap-3">
              <Field label="Lookback days"><input className={inputClass} type="number" min="30" max="365" step="1" name="recency:lookbackDays" defaultValue={Number(active.recency_weights.lookbackDays ?? 90)} /></Field>
              <Field label="0–30 day weight"><input className={inputClass} type="number" min="0" max="1" step="0.01" name="recency:days0To30" defaultValue={Number(active.recency_weights.days0To30 ?? 1)} /></Field>
              <Field label="31–60 day weight"><input className={inputClass} type="number" min="0" max="1" step="0.01" name="recency:days31To60" defaultValue={Number(active.recency_weights.days31To60 ?? 0.75)} /></Field>
              <Field label="61–90 day weight"><input className={inputClass} type="number" min="0" max="1" step="0.01" name="recency:days61To90" defaultValue={Number(active.recency_weights.days61To90 ?? 0.5)} /></Field>
              <Field label="91+ day weight"><input className={inputClass} type="number" min="0" max="1" step="0.01" name="recency:days91Plus" defaultValue={Number(active.recency_weights.days91Plus ?? 0.25)} /></Field>
            </div><p className="mt-3 text-xs text-muted">Weights must not increase for older periods and apply equally to event numerators and eligible exposure denominators.</p></div>
            <div className="rounded-2xl border border-border bg-panel/45 p-4"><h3 className="font-semibold">Exposure and data quality</h3><div className="mt-3 grid gap-3">
              <Field label="Minimum elapsed days"><input className={inputClass} type="number" min="1" max="365" step="1" name="exposure:minimumElapsedDays" defaultValue={Number(active.exposure_requirements.minimumElapsedDays ?? 21)} /></Field>
              <Field label="Standard coverage percent"><input className={inputClass} type="number" min="50" max="100" step="1" name="quality:standardCoveragePercent" defaultValue={Number(active.exposure_requirements.standardCoveragePercent ?? 85)} /></Field>
              <Field label="Provisional coverage percent"><input className={inputClass} type="number" min="0" max="100" step="1" name="quality:provisionalCoveragePercent" defaultValue={Number(active.exposure_requirements.provisionalCoveragePercent ?? 70)} /></Field>
            </div><p className="mt-3 text-xs text-muted">Missing or outage-affected numerator and denominator evidence is excluded; protected events and canonical duplicate handling are mandatory locked controls.</p></div>
            <div className="rounded-2xl border border-border bg-panel/45 p-4"><h3 className="font-semibold">Applicable populations</h3><div className="mt-3 grid gap-3 text-sm font-semibold">
              <label className="flex items-center gap-2"><input type="checkbox" name="population:subject:driver" defaultChecked={configuredSubjectTypes.includes('driver')} /> Individual drivers</label>
              <label className="flex items-center gap-2"><input type="checkbox" name="population:subject:contractor" defaultChecked={configuredSubjectTypes.includes('contractor')} /> Contracting businesses</label>
              <div className="mt-2 border-t border-border pt-3">{driverTypeOptions.map(([value, label]) => <label key={value} className="mb-2 flex items-center gap-2"><input type="checkbox" name={`population:driver:${value}`} defaultChecked={configuredDriverTypes.includes(value)} /> {label}</label>)}</div>
            </div><p className="mt-3 text-xs text-muted">Population restrictions determine which subjects receive calculated snapshots; they never transfer one driver&apos;s event to another driver.</p></div>
          </div>
          <div className="min-w-0">
            <DataTable caption="Editable performance metric policy configuration" tableKey="performance-policy-metrics" headers={['Category','Metric','Enabled','Max points','Target','Zero threshold','Minimum exposure','Exposure']} rows={data.metrics.map((metric) => [
              performanceCategoryLabels[metric.category_code],
              <span key={metric.id} className="font-semibold">{metric.display_name}</span>,
              <input key={`${metric.id}-enabled`} type="checkbox" name={`metric:${metric.metric_code}:enabled`} defaultChecked={metric.enabled} aria-label={`Enable ${metric.display_name}`} />,
              <input key={`${metric.id}-max`} className="input-compact w-20" type="number" step="0.0001" min="0.0001" name={`metric:${metric.metric_code}:maxPoints`} defaultValue={Number(metric.max_points)} aria-label={`${metric.display_name} max points`} />,
              <input key={`${metric.id}-target`} className="input-compact w-24" type="number" step="0.00000001" name={`metric:${metric.metric_code}:targetRate`} defaultValue={Number(metric.target_rate)} aria-label={`${metric.display_name} target rate`} />,
              <input key={`${metric.id}-zero`} className="input-compact w-24" type="number" step="0.00000001" name={`metric:${metric.metric_code}:zeroThreshold`} defaultValue={Number(metric.zero_threshold)} aria-label={`${metric.display_name} zero threshold`} />,
              <input key={`${metric.id}-minimum`} className="input-compact w-24" type="number" step="0.00000001" min="0" name={`metric:${metric.metric_code}:minimumExposure`} defaultValue={Number(metric.minimum_exposure)} aria-label={`${metric.display_name} minimum exposure`} />,
              `${metric.exposure_type.replaceAll('_',' ')} / ${metric.standard_exposure_unit}`
            ])} />
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3"><button className={buttonClass} type="submit">Create immutable-review draft</button><p className="text-sm text-muted">Draft creation is auditable and does not alter the active deterministic calculation policy.</p></div>
      </Card>
    </form>

    <Card title="Prohibited-use rules" subtitle="Stored policy constraints remain visible to reviewers.">
      <div className="grid gap-3 md:grid-cols-2">
        {Object.entries(active.prohibited_use_rules ?? {}).map(([key, value]) => <div key={key} className="flex gap-3 rounded-xl border border-border bg-panel/45 p-3"><ShieldCheck className="h-5 w-5 shrink-0 text-success" /><div><div className="font-semibold">{key.replaceAll('_',' ')}</div><div className="mt-1 text-sm text-muted">{typeof value === 'string' ? value : JSON.stringify(value)}</div></div></div>)}
      </div>
    </Card>
  </div>;
}

export const dynamic = 'force-dynamic';
