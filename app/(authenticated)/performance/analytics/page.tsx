import Link from 'next/link';
import { ArrowUpRight, BellRing, ChartSpline, Download, FileSpreadsheet, FileText, ShieldAlert, TrendingUp } from 'lucide-react';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { getPerformanceProfitabilityRows } from '@/lib/performance/financial-correlation';
import { correlationLabel, estimatePerformanceBenefit, pearsonCorrelation } from '@/lib/performance/analytics';
import { formatCents } from '@/lib/lifecycle';
import { updatePerformanceAlertEventAction, updatePerformanceAlertRuleAction } from '@/lib/actions/performance-analytics';
import { buttonClass, Card, DataTable, Field, inputClass, MetricCard, PageHeader, Pill, secondaryButtonClass } from '@/components/ui/primitives';
import { PerformanceCorrelationScatter } from '@/components/performance/analytics-visuals';

function percentParam(value: string | undefined, fallback: number) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 && number <= 100 ? number : fallback;
}

function currencyInputParam(value: string | undefined, fallbackCents: number) {
  const dollars = Number(value);
  if (!Number.isFinite(dollars) || dollars < 0 || dollars > 100000000) return fallbackCents;
  return Math.round(dollars * 100);
}

// wave-2A performance-analytics copy repair (refusal-coverage census completion 2027-01-01):
// the prior catch-all rendered key-material-as-user-copy (raw key echo) for every refusal.
// Every emitted key now carries truthful per-key copy byte-verified against emission-site
// semantics; the fallback is the outcome-uncertain class asserting no write state.
const analyticsRefusalCopy: Record<string, string> = {
  'invalid-alert-rule': 'Alert rule rejected. Check the threshold, severity, and row version fields.',
  'invalid-alert-status': 'Alert update rejected. Check the status transition and row version fields.',
  'resolution-evidence-required': 'Alert update rejected. Resolving or dismissing an alert requires a resolution note of at least 8 characters.',
  'stale-alert-event': 'Alert update rejected. The alert event is missing or no longer current — refresh the row and retry.',
  'stale-alert-rule': 'Alert rule rejected. The rule is missing or no longer current — refresh and retry.'
};
const analyticsRefusalFallback = 'This alert action’s outcome could not be confirmed. Verify the alert record on this page before retrying.';

export default async function PerformanceAnalyticsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const context = await requireManagementContext('performance.analytics.read');
  const canManage = context.permissions.has('performance.manage');
  const canExport = context.permissions.has('reports.export_scoped');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const rows = await getPerformanceProfitabilityRows(db, context.organizationId);
    const rules = await db.query(`select id,code,name,rule_type,threshold::text,comparison,severity,enabled,configuration,row_version from performance_alert_rules where organization_id=$1 order by severity desc,code`, [context.organizationId]);
    const events = await db.query(`select e.id,e.severity,e.title,e.detail,e.status,e.last_detected_at::text,e.row_version,c.legal_name,r.name rule_name from performance_alert_events e left join contractors c on c.id=e.contractor_id and c.organization_id=e.organization_id left join performance_alert_rules r on r.id=e.alert_rule_id and r.organization_id=e.organization_id where e.organization_id=$1 order by case e.severity when 'critical' then 0 when 'warning' then 1 else 2 end,e.last_detected_at desc limit 24`, [context.organizationId]);
    const coaching = await db.query<{ status: string; count: string }>(`select status,count(*)::text from performance_coaching_plans where organization_id=$1 group by status`, [context.organizationId]);
    return { rows, rules: rules.rows, events: events.rows, coaching: coaching.rows };
  });

  const verifiedGross = data.rows.reduce((sum, row) => sum + row.grossLinehaulCents, 0);
  const verifiedNet = data.rows.reduce((sum, row) => sum + row.netSettlementCents, 0);
  const repairCosts = data.rows.reduce((sum, row) => sum + row.repairCostCents, 0);
  const overdue = data.rows.reduce((sum, row) => sum + row.overdueCents, 0);
  const inputConfig = {
    preventableDamageReductionPercent: percentParam(params.damageReduction, 20),
    claimExpenseReductionPercent: percentParam(params.claimReduction, 10),
    onTimeImprovementPercent: percentParam(params.onTimeImprovement, 5),
    deadheadReductionPercent: percentParam(params.deadheadReduction, 10),
    productivityImprovementPercent: percentParam(params.productivityImprovement, 5),
    retentionImprovementPercent: percentParam(params.retentionImprovement, 15),
    estimatedClaimExposureCents: currencyInputParam(params.claimExposure, repairCosts),
    administrativeCostCents: currencyInputParam(params.adminCost, 2500000)
  };
  const scenario = estimatePerformanceBenefit({ verifiedGrossCents: verifiedGross, verifiedRepairCostCents: repairCosts, ...inputConfig });
  const correlations = [
    { label: 'Safety score vs attributable repair cost', value: pearsonCorrelation(data.rows, 'safetyScore', 'repairCostCents') },
    { label: 'Reliability score vs verified gross freight revenue', value: pearsonCorrelation(data.rows, 'reliabilityScore', 'grossLinehaulCents') },
    { label: 'Productivity score vs net settlement evidence', value: pearsonCorrelation(data.rows, 'productivityScore', 'netSettlementCents') },
    { label: 'Equipment stewardship vs attributable repair cost', value: pearsonCorrelation(data.rows, 'equipmentScore', 'repairCostCents') },
    { label: 'Safety score vs violation frequency', value: pearsonCorrelation(data.rows, 'safetyScore', 'violationCount') },
    { label: 'Compliance score vs violation frequency', value: pearsonCorrelation(data.rows, 'complianceScore', 'violationCount') },
    { label: 'Financial timeliness vs overdue obligations', value: pearsonCorrelation(data.rows, 'financialScore', 'overdueCents') },
    { label: 'Revenue/productivity vs verified gross revenue', value: pearsonCorrelation(data.rows, 'productivityScore', 'grossLinehaulCents') }
  ];
  const averageScoreValues = data.rows.map((row) => row.finalScore).filter((score): score is number => score !== null);
  const averageScore = averageScoreValues.length ? averageScoreValues.reduce((sum, value) => sum + value, 0) / averageScoreValues.length : null;
  const titleTransfers = data.rows.reduce((sum, row) => sum + row.titleTransfers, 0);
  const coachingOpen = data.coaching.filter((row) => ['open','in_progress','overdue'].includes(row.status)).reduce((sum, row) => sum + Number(row.count), 0);
  const coachingVerified = Number(data.coaching.find((row) => row.status === 'verified_improvement')?.count ?? 0);
  const alertOpen = data.events.filter((row) => row.status === 'open').length;

  return <div className="space-y-7">
    <PageHeader
      eyebrow={<><Pill tone="violet">Profitability correlation analytics</Pill><Pill tone="amber">synthetic associations only</Pill><Pill tone="red">not causal proof</Pill></>}
      title="Performance profitability intelligence"
      description="Compares explainable performance scores with authoritative synthetic settlement, repair, overdue-obligation, coaching and completion evidence. Correlations are small-sample associations, not proof that performance caused profit or loss."
      actions={<><Link className={secondaryButtonClass} href="/performance">Command center</Link>{canExport ? <><Link className={secondaryButtonClass} href="/api/reports/performance.csv"><Download className="h-4 w-4" />CSV</Link><Link className={secondaryButtonClass} href="/api/reports/performance.xlsx"><FileSpreadsheet className="h-4 w-4" />XLSX</Link><Link className={secondaryButtonClass} href="/api/reports/performance.pdf"><FileText className="h-4 w-4" />PDF</Link></> : null}</>}
    />

    {params.error ? <div className="rounded-2xl border border-danger/25 bg-danger/10 p-4 text-sm text-danger">{analyticsRefusalCopy[params.error] ?? analyticsRefusalFallback}</div> : null}

    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Performance financial indicators">
      <MetricCard label="Verified synthetic gross freight" value={formatCents(verifiedGross)} detail={`${data.rows.length} contractor-business subjects · rolling 12-month source-typed financial fixture`} tone="blue" icon={<ChartSpline className="h-5 w-5" />} />
      <MetricCard label="Net settlement evidence" value={formatCents(verifiedNet)} detail="Posted synthetic performance fixture settlements; not an earnings promise." tone="green" icon={<TrendingUp className="h-5 w-5" />} />
      <MetricCard label="Attributable repair cost" value={formatCents(repairCosts)} detail={`${formatCents(overdue)} overdue obligation evidence awaiting review`} tone={repairCosts ? 'amber' : 'green'} icon={<ShieldAlert className="h-5 w-5" />} />
      <MetricCard label="Open alerts / title transfers" value={`${alertOpen}/${titleTransfers}`} detail={`${coachingOpen} open coaching plans · ${coachingVerified} verified-improvement plans`} tone={alertOpen ? 'red' : 'green'} icon={<BellRing className="h-5 w-5" />} />
    </section>

    <section className="grid gap-5 xl:grid-cols-2">
      <Card title="Safety score versus repair cost" subtitle="Each point compares rolling 12-month contractor-business performance with rolling 12-month verified evidence. Lower cost does not excuse unresolved safety evidence.">
        <PerformanceCorrelationScatter title="Safety score versus attributable repair cost" xLabel="Safety score" yLabel="Attributable repair cost" xKey="safetyScore" yKey="repairCostCents" rows={data.rows} moneyY />
      </Card>
      <Card title="Safety score versus verified freight revenue" subtitle="Gross freight revenue is shown beside safety without allowing revenue to offset safety ceilings, missing evidence or investigation status.">
        <PerformanceCorrelationScatter title="Safety score versus verified freight revenue" xLabel="Safety score" yLabel="Gross freight revenue" xKey="safetyScore" yKey="grossLinehaulCents" rows={data.rows} moneyY />
      </Card>
      <Card title="Reliability score versus verified freight revenue" subtitle="Exposure-adjusted reliability is compared with rolling 12-month verified synthetic settlement revenue; revenue can never offset safety ceilings.">
        <PerformanceCorrelationScatter title="Reliability score versus verified freight revenue" xLabel="Reliability score" yLabel="Gross freight revenue" xKey="reliabilityScore" yKey="grossLinehaulCents" rows={data.rows} moneyY />
      </Card>
      <Card title="Safety score versus loaded RPM" subtitle="Rolling accepted/completed synthetic load-offer rate per loaded mile is operational evidence, not a rate guarantee or minimum production quota.">
        <PerformanceCorrelationScatter title="Safety score versus loaded RPM" xLabel="Safety score" yLabel="Loaded RPM dollars" xKey="safetyScore" yKey="loadedRpm" rows={data.rows} />
      </Card>
    </section>

    <Card title="Correlation evidence" subtitle="Pearson coefficients across the rolling 12-month synthetic contractor cohort; coefficients below five comparable rows or zero variance are suppressed.">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {correlations.map((row) => <div key={row.label} className="rounded-2xl border border-border bg-panel/50 p-4">
          <p className="text-sm font-semibold text-foreground">{row.label}</p>
          <p className="mt-3 text-3xl font-black tracking-tight text-foreground">{row.value === null ? '—' : row.value.toFixed(2)}</p>
          <p className="mt-2 text-xs leading-5 text-muted">{correlationLabel(row.value)}. Association is not causation and must not be used for automated credit, underwriting or adverse action.</p>
        </div>)}
      </div>
    </Card>

    <Card title="Unavailable actual financial datasets" subtitle="Required relationships that cannot be honestly calculated from the current synthetic evidence are disclosed rather than fabricated.">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5 text-sm">
        {[
          ['Claim expenses','No authoritative synthetic claim/insurance loss register exists; claim sensitivity uses explicit editable exposure assumptions only.'],
          ['Carrier contribution margin','Settlement fixture rows do not yet include complete dispatch cost, overhead allocation or carrier margin detail.'],
          ['Equipment Group cash flow','Performance obligations are visible, but financing cash-flow timing is not yet joined to the equipment-finance ledger.'],
          ['Administrative cost','No measured per-contractor administrative time/cost register exists; admin sensitivity uses editable assumptions only.'],
          ['Retention/completion','Title transfers and coaching status are shown where present; the synthetic performance fixture does not yet contain a complete retention cohort history.']
        ].map(([label,body]) => <div key={label} className="rounded-xl border border-border bg-panel/45 p-3"><p className="font-semibold text-foreground">{label}</p><p className="mt-1 text-xs leading-5 text-muted">{body}</p></div>)}
      </div>
    </Card>

    <section className="grid gap-5 xl:grid-cols-[.95fr_1.05fr]">
      <Card title="Configurable benefit scenario" subtitle="Editable management sensitivity assumptions applied to rolling 12-month verified synthetic financial evidence. This is a forecast model, not realized profit or a performance guarantee.">
        <form method="get" className="grid gap-4 sm:grid-cols-2">
          {[
            ['damageReduction','Preventable damage reduction %',inputConfig.preventableDamageReductionPercent],
            ['claimReduction','Claim-expense reduction %',inputConfig.claimExpenseReductionPercent],
            ['onTimeImprovement','On-time improvement %',inputConfig.onTimeImprovementPercent],
            ['deadheadReduction','Deadhead reduction %',inputConfig.deadheadReductionPercent],
            ['productivityImprovement','Productivity improvement %',inputConfig.productivityImprovementPercent],
            ['retentionImprovement','Retention improvement %',inputConfig.retentionImprovementPercent]
          ].map(([name,label,value]) => <Field key={String(name)} label={String(label)}><input className={inputClass} type="number" min="0" max="100" step="1" name={String(name)} defaultValue={Number(value)} /></Field>)}
          <Field label="Estimated claim exposure dollars"><input className={inputClass} type="number" min="0" max="100000000" step="100" name="claimExposure" defaultValue={(inputConfig.estimatedClaimExposureCents / 100).toFixed(0)} /></Field>
          <Field label="Administrative cost baseline dollars"><input className={inputClass} type="number" min="0" max="100000000" step="100" name="adminCost" defaultValue={(inputConfig.administrativeCostCents / 100).toFixed(0)} /></Field>
          <div className="sm:col-span-2"><button className={buttonClass} type="submit">Update scenario</button></div>
        </form>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {[
            ['Damage-cost sensitivity',scenario.damageBenefit],['Claim-expense sensitivity',scenario.claimBenefit],['Service-performance sensitivity',scenario.serviceBenefit],['Deadhead sensitivity',scenario.deadheadBenefit],['Productivity sensitivity',scenario.productivityBenefit],['Retention/admin sensitivity',scenario.retentionBenefit]
          ].map(([label,value]) => <div key={String(label)} className="rounded-xl border border-border bg-panel/40 p-3"><p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p><p className="mt-1 text-lg font-bold text-foreground">{formatCents(Number(value))}</p></div>)}
        </div>
        <div className="mt-4 rounded-2xl border border-success/25 bg-success/10 p-4"><p className="text-sm font-semibold text-foreground">Scenario sensitivity total: {formatCents(scenario.totalBenefit)}</p><p className="mt-1 text-xs leading-5 text-muted">Formula uses configurable percentages against verified synthetic gross revenue/repair cost plus explicitly editable claim-exposure and administrative-cost assumptions. It is not incremental actual profit and excludes taxes, overhead variability, litigation, safety externality and unknown implementation costs.</p></div>
      </Card>

      <Card title="Configurable alert rules" subtitle="Synthetic alert thresholds support investigation and coaching. Alerts never execute adverse action, deductions, repossession or qualification decisions." actions={<Pill tone="red">human review required</Pill>}>
        <div className="space-y-3">
          {data.rules.map((rule) => <form key={rule.id} action={updatePerformanceAlertRuleAction} className="grid gap-3 rounded-2xl border border-border bg-panel/40 p-4 lg:grid-cols-[1.4fr_.55fr_.65fr_.5fr_auto] lg:items-end">
            <input type="hidden" name="alertRuleId" value={rule.id} /><input type="hidden" name="expectedRowVersion" value={rule.row_version} />
            <div><p className="font-semibold text-foreground">{rule.name}</p><p className="mt-1 text-xs text-muted">{rule.rule_type.replaceAll('_',' ')} · {rule.comparison} threshold</p></div>
            <Field label="Threshold"><input className={inputClass} name="threshold" type="number" step="0.01" min="0" defaultValue={Number(rule.threshold)} disabled={!canManage} /></Field>
            <Field label="Severity"><select className={inputClass} name="severity" defaultValue={rule.severity} disabled={!canManage}><option value="info">info</option><option value="warning">warning</option><option value="critical">critical</option></select></Field>
            <label className="flex items-center gap-2 pb-2 text-sm font-medium text-foreground"><input type="checkbox" name="enabled" defaultChecked={rule.enabled} disabled={!canManage} className="h-4 w-4 rounded border-border" />Enabled</label>
            {canManage ? <button className={secondaryButtonClass} type="submit">Save</button> : <Pill tone="gray">read only</Pill>}
          </form>)}
        </div>
      </Card>
    </section>

    <Card title="Notification and investigation center" subtitle="Deduplicated synthetic alert-event records with acknowledgement, resolution evidence and audit logging. Delivery to external systems is not production enabled.">
      <div className="space-y-3">
        {data.events.map((event) => <article key={event.id} className="rounded-2xl border border-border bg-panel/40 p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1"><p className="font-semibold text-foreground">{event.title}</p><p className="mt-1 text-xs leading-5 text-muted">{event.detail}</p><div className="mt-2 flex flex-wrap gap-2"><Pill tone={event.severity === 'critical' ? 'red' : event.severity === 'warning' ? 'amber' : 'cyan'}>{event.severity}</Pill><Pill tone="gray">{event.rule_name ?? 'unlinked rule'}</Pill><Pill tone={event.status === 'open' ? 'amber' : event.status === 'resolved' ? 'green' : 'gray'}>{event.status}</Pill></div></div>
            <div className="text-xs text-muted"><p className="font-semibold text-foreground">{event.legal_name ?? 'fleet / unresolved subject'}</p><p className="mt-1">Detected {event.last_detected_at?.slice(0,10) ?? '—'}</p></div>
          </div>
          {canManage ? <form action={updatePerformanceAlertEventAction} className="mt-4 flex flex-wrap items-end gap-2"><input type="hidden" name="alertEventId" value={event.id} /><input type="hidden" name="expectedRowVersion" value={event.row_version} /><label className="min-w-36 flex-1 sm:flex-none"><span className="mb-1 block text-xs font-semibold text-muted">Status action</span><select className={inputClass} name="status" defaultValue="acknowledged"><option value="acknowledged">Acknowledge</option><option value="resolved">Resolve</option><option value="dismissed">Dismiss</option></select></label><label className="min-w-52 flex-1"><span className="mb-1 block text-xs font-semibold text-muted">Evidence / rationale</span><input className={inputClass} name="resolutionNote" placeholder="Evidence / rationale" /></label><button className={secondaryButtonClass} type="submit">Update</button></form> : <p className="mt-3 text-xs text-muted">management action permission required</p>}
        </article>)}
        {!data.events.length ? <p className="text-sm text-muted">No alert events have been generated.</p> : null}
      </div>
    </Card>

    <Card title="Contractor profitability correlation register" subtitle="Rolling contractor-business score evidence joined to rolling 12-month authoritative synthetic settlement, obligation and equipment evidence; the scorecard link opens the latest immutable snapshot. Use row-level evidence before any manual business decision.">
      <DataTable
        caption="Performance profitability correlation rows"
        headers={['Contractor','Score / rating','Safety','Productivity','Compliance','Violations','Loaded RPM','Gross freight','Net settlement','Repair cost','Overdue','Title transfers','Scorecard']}
        rows={data.rows.map((row) => [
          <span key={`${row.snapshotId}-name`} className="font-semibold text-foreground">{row.legalName}</span>,
          <div key={`${row.snapshotId}-score`}><p className="font-semibold">{row.finalScore === null ? 'Insufficient' : row.finalScore.toFixed(1)} · {row.grade ?? '—'}</p><p className="text-xs text-muted">{row.ratingStatus.replaceAll('_',' ')} · {row.coveragePercent.toFixed(0)}% coverage · {row.periodsIncluded} periods</p></div>,
          row.safetyScore === null ? '—' : row.safetyScore.toFixed(1),
          row.productivityScore === null ? '—' : row.productivityScore.toFixed(1),
          row.complianceScore === null ? '—' : row.complianceScore.toFixed(1),
          row.violationCount,
          row.loadedRpm === null ? '—' : `$${row.loadedRpm.toFixed(2)}`,
          formatCents(row.grossLinehaulCents),
          formatCents(row.netSettlementCents),
          formatCents(row.repairCostCents),
          formatCents(row.overdueCents),
          row.titleTransfers,
          <Link key={`${row.snapshotId}-link`} className={secondaryButtonClass} href={`/performance/snapshots/${row.snapshotId}`}>Open<ArrowUpRight className="h-4 w-4" /></Link>
        ])}
      />
    </Card>
  </div>;
}
