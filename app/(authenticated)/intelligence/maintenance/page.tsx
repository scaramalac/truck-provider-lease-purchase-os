import { requireManagementContext } from '@/lib/auth/guard';
import { Card, DataTable, MetricCard, PageHeader, Pill } from '@/components/ui/primitives';
import { KindPill } from '@/components/intelligence/surface';
import { classifyMaintenanceEvidence } from '@/lib/intelligence/maintenance/read-model';
import { classificationTone } from '@/lib/intelligence/surfacing/classification-tone';
import { syntheticMaintenanceFeeds } from '@/lib/intelligence/synthetic/fixtures';

export default async function MaintenanceIntelligencePage() {
  await requireManagementContext('dashboard.executive.read');
  const feeds = syntheticMaintenanceFeeds();
  const classification = classifyMaintenanceEvidence(feeds);
  const spec = classificationTone(classification.kind);
  const metricTone = spec.tone === 'green' ? 'green' : spec.tone === 'amber' ? 'amber' : 'red';

  return <div className="space-y-6">
    <PageHeader
      eyebrow={<><Pill tone="cyan">Maintenance intelligence</Pill><Pill tone="red">Synthetic data exclusively</Pill></>}
      title="Maintenance intelligence surface"
      description="Projection of the canon maintenance read model. Fault codes are never ignorable — even one active fault attests attention. Freshness gates precede content; absent evidence never renders clean."
    />
    <div className="grid gap-3 sm:grid-cols-2">
      <MetricCard label="Classification" value={<KindPill spec={spec} />} detail={classification.detail} tone={metricTone} />
      <MetricCard label="Recommendation" value={classification.recommendation} detail="typed recommendation only — this surface never acts" tone="gray" />
    </div>
    <Card title="Feed positions" subtitle="Attested machine state and typed signal content per evidence feed.">
      <DataTable
        headers={['Feed', 'Machine state', 'High-mileage units', 'Active fault codes', 'Fuel degradation %']}
        rows={feeds.map((feed) => [
          feed.feedKey,
          feed.machine.state,
          feed.signals === null ? 'payload absent' : String(feed.signals.highMileageUnitCount ?? 0),
          feed.signals === null ? 'payload absent' : String(feed.signals.activeFaultCodeCount ?? 0),
          feed.signals === null ? 'payload absent' : String(feed.signals.fuelEfficiencyDegradationPercent ?? 0),
        ])}
      />
    </Card>
    {'attestedSignals' in classification && classification.attestedSignals.length > 0 && <Card title="Attested signals" subtitle="Exact magnitudes in typed shapes, verbatim.">
      <DataTable
        headers={['Signal kind', 'Feed', 'Magnitude', 'Detail']}
        rows={classification.attestedSignals.map((signal) => [signal.signalKind, signal.feedKey, String(signal.magnitude), signal.detail])}
      />
    </Card>}
  </div>;
}
