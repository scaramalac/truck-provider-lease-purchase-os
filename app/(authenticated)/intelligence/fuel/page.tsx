import { requireManagementContext } from '@/lib/auth/guard';
import { Card, DataTable, MetricCard, PageHeader, Pill } from '@/components/ui/primitives';
import { KindPill, formatCents } from '@/components/intelligence/surface';
import { classifyFuelOptimizationEvidence } from '@/lib/intelligence/fuel/read-model';
import { classificationTone } from '@/lib/intelligence/surfacing/classification-tone';
import { syntheticFuelFeeds } from '@/lib/intelligence/synthetic/fixtures';

export default async function FuelIntelligencePage() {
  await requireManagementContext('dashboard.executive.read');
  const feeds = syntheticFuelFeeds();
  const classification = classifyFuelOptimizationEvidence(feeds);
  const spec = classificationTone(classification.kind);

  return <div className="space-y-6">
    <PageHeader
      eyebrow={<><Pill tone="cyan">Fuel intelligence</Pill><Pill tone="red">Synthetic data exclusively</Pill></>}
      title="Fuel intelligence surface"
      description="Projection of the canon fuel-optimization read model. This surface deliberately exercises the UNKNOWN-position rendering path: the synthetic feed's extraction evidence is unattributable, so the classification is unknown — rendered as an explicit loud unknown, never as a favorable or clean state, even though the payload happens to carry zero-signal content."
    />
    <div className="grid gap-3 sm:grid-cols-2">
      <MetricCard label="Classification" value={<KindPill spec={spec} />} detail={classification.detail} tone={spec.tone === 'green' ? 'green' : spec.tone === 'amber' ? 'amber' : 'red'} />
      <MetricCard label="Recommendation" value={classification.recommendation} detail="typed recommendation only — this surface never acts" tone="gray" />
    </div>
    {'unattributableFeeds' in classification && <Card title="Unattributable feed positions" subtitle="UNKNOWN never renders favorable. Extraction evidence unattributable — the machine cannot attest freshness, so payload content never speaks.">
      <DataTable
        headers={['Feed', 'Position']}
        rows={classification.unattributableFeeds.map((feed) => [feed, 'extraction evidence unattributable — explicit unknown'])}
      />
    </Card>}
    {'opportunities' in classification && classification.opportunities.length > 0 && <Card title="Optimization opportunities" subtitle="Sign-aware exact integer cents — never rounded toward nominal.">
      <DataTable
        headers={['Purchase', 'Stop', 'Best stop', 'Paid price', 'Best price', 'Overpaid']}
        rows={classification.opportunities.map((opportunity) => [
          opportunity.purchaseKey,
          opportunity.stopKey,
          opportunity.bestStopKey,
          formatCents(opportunity.paidPriceCentsPerGallon),
          formatCents(opportunity.bestPriceCentsPerGallon),
          formatCents(opportunity.overpaidCents),
        ])}
      />
    </Card>}
    {'iftaAttribution' in classification && classification.iftaAttribution.length > 0 && <Card title="IFTA consumption attribution" subtitle="Exact integer thousandths of a gallon per jurisdiction.">
      <DataTable
        headers={['Jurisdiction', 'Quantity (thousandths gallon)']}
        rows={classification.iftaAttribution.map((attribution) => [attribution.jurisdiction, String(attribution.quantityThousandthsGallon)])}
      />
    </Card>}
    {'unattributedPurchaseKeys' in classification && classification.unattributedPurchaseKeys.length > 0 && <Card title="Unattributed purchases" subtitle="Null jurisdiction is an evidence gap, never silently allocated.">
      <DataTable headers={['Purchase']} rows={classification.unattributedPurchaseKeys.map((key) => [key])} />
    </Card>}
  </div>;
}
