import { requireManagementContext } from '@/lib/auth/guard';
import { Card, DataTable, MetricCard, PageHeader, Pill } from '@/components/ui/primitives';
import { KindPill, formatBasisPoints, formatCents } from '@/components/intelligence/surface';
import { classifyDispatchEvidence } from '@/lib/intelligence/dispatch/read-model';
import { classificationTone, loadOfferTone } from '@/lib/intelligence/surfacing/classification-tone';
import { syntheticDispatchFeeds } from '@/lib/intelligence/synthetic/fixtures';

export default async function DispatchIntelligencePage() {
  await requireManagementContext('dashboard.executive.read');
  const feeds = syntheticDispatchFeeds();
  const classification = classifyDispatchEvidence(feeds);
  const spec = classificationTone(classification.kind);
  const metricTone = spec.tone === 'green' ? 'green' : spec.tone === 'amber' ? 'amber' : 'red';

  const allOffers = feeds.flatMap((feed) => feed.content?.loadOffers ?? []);

  return <div className="space-y-6">
    <PageHeader
      eyebrow={<><Pill tone="cyan">Dispatch intelligence</Pill><Pill tone="red">Synthetic data exclusively</Pill></>}
      title="Dispatch intelligence surface"
      description="Projection of the canon dispatch read model. Exact integer arithmetic: deadhead ratios ceiling basis points (never laundered downward), per-mile rates floor division (never inflated). Vacuity fail-closed — zero loads is never a clean verdict."
    />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <MetricCard label="Classification" value={<KindPill spec={spec} />} detail={classification.detail} tone={metricTone} />
      <MetricCard label="Recommendation" value={classification.recommendation} detail="typed recommendation only — this surface never acts" tone="gray" />
      {'fleetDeadheadBasisPoints' in classification && <MetricCard label="Fleet deadhead ratio" value={formatBasisPoints(classification.fleetDeadheadBasisPoints)} detail="aggregate-then-divide over exact integer sums — never average-of-averages" tone="blue" />}
    </div>
    {'unfavorableLoads' in classification && classification.unfavorableLoads.length > 0 && <Card title="Marginal and unfavorable loads" subtitle="Per-load classifications verbatim from the read model. unattributable-cost is never assumed favorable.">
      <DataTable
        headers={['Load', 'Lane', 'Classification', 'Rate / loaded mile', 'Deadhead ratio', 'Profitability', 'Detail']}
        rows={classification.unfavorableLoads.map((load) => [
          load.loadIdentity,
          load.laneKey,
          <KindPill key={load.loadIdentity} spec={loadOfferTone(load.classification)} />,
          load.ratePerLoadedMileCents === null ? 'unattributable' : formatCents(load.ratePerLoadedMileCents),
          formatBasisPoints(load.deadheadBasisPoints),
          formatCents(load.profitabilityCents),
          load.detail,
        ])}
      />
    </Card>}
    <Card title="Attested load offers" subtitle="Synthetic feed inputs, verbatim.">
      <DataTable
        headers={['Load', 'Lane', 'Revenue', 'Loaded miles', 'Deadhead miles', 'Allocated cost']}
        rows={allOffers.map((offer) => [
          offer.loadIdentity,
          offer.laneKey,
          formatCents(offer.revenueCents),
          String(offer.loadedMiles),
          String(offer.deadheadMiles),
          formatCents(offer.allocatedCostCents),
        ])}
      />
    </Card>
  </div>;
}
