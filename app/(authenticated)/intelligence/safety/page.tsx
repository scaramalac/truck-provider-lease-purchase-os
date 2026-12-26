import { requireManagementContext } from '@/lib/auth/guard';
import { Card, DataTable, MetricCard, PageHeader, Pill } from '@/components/ui/primitives';
import { KindPill } from '@/components/intelligence/surface';
import { classifySafetyEvidence } from '@/lib/intelligence/safety/read-model';
import { classificationTone } from '@/lib/intelligence/surfacing/classification-tone';
import { syntheticSafetyFeeds, SYNTHETIC_REFERENCE_NOW_MS } from '@/lib/intelligence/synthetic/fixtures';

export default async function SafetyIntelligencePage() {
  await requireManagementContext('dashboard.executive.read');
  const feeds = syntheticSafetyFeeds();
  const classification = classifySafetyEvidence(feeds);
  const spec = classificationTone(classification.kind);
  const metricTone = spec.tone === 'green' ? 'green' : spec.tone === 'amber' ? 'amber' : spec.tone === 'violet' ? 'violet' : 'red';

  return <div className="space-y-6">
    <PageHeader
      eyebrow={<><Pill tone="cyan">Safety intelligence</Pill><Pill tone="red">Synthetic data exclusively</Pill></>}
      title="Safety intelligence surface"
      description="Projection of the canon safety read model. Composition order is the security property: unknown-position gate first, payload-absence gate, stale gate — only then content. Absent evidence can never yield a clean-safety verdict."
    />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <MetricCard label="Classification" value={<KindPill spec={spec} />} detail={classification.detail} tone={metricTone} />
      <MetricCard label="Recommendation" value={classification.recommendation} detail="typed recommendation only — this surface never acts" tone="gray" />
      <MetricCard label="Evidence reference instant" value={new Date(SYNTHETIC_REFERENCE_NOW_MS).toISOString()} detail="fixed synthetic reference — deterministic rendering" tone="blue" />
    </div>
    <Card title="Feed positions" subtitle="Attested machine state and payload position per evidence feed, verbatim from the read model inputs.">
      <DataTable
        headers={['Feed', 'Machine state', 'Adverse events attested']}
        rows={feeds.map((feed) => [
          feed.feedKey,
          feed.machine.state,
          feed.adverseEventCount === null ? 'payload absent' : String(feed.adverseEventCount),
        ])}
      />
    </Card>
    {'totalAdverseEvents' in classification && <Card title="Adverse signal detail" subtitle="Adverse events aggregate exactly — weakest-link composition, never averaged away.">
      <div className="grid gap-3 sm:grid-cols-2">
        <MetricCard label="Total adverse events" value={String(classification.totalAdverseEvents)} detail="exact integer aggregate across adverse feeds" tone="amber" />
        <MetricCard label="Adverse feeds" value={classification.adverseFeeds.join(', ')} detail="human review required" tone="amber" />
      </div>
    </Card>}
    {'unattributableFeeds' in classification && classification.unattributableFeeds.length > 0 && <Card title="Unattributable feeds" subtitle="These feeds cannot attest any position — explicit unknowns, never favorable.">
      <DataTable headers={['Feed']} rows={classification.unattributableFeeds.map((feed) => [feed])} />
    </Card>}
  </div>;
}
