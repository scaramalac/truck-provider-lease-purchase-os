import Link from 'next/link';
import { requireManagementContext } from '@/lib/auth/guard';
import { Card, PageHeader, Pill } from '@/components/ui/primitives';
import { KindPill } from '@/components/intelligence/surface';
import { classifySafetyEvidence } from '@/lib/intelligence/safety/read-model';
import { classifyMaintenanceEvidence } from '@/lib/intelligence/maintenance/read-model';
import { classifyDispatchEvidence } from '@/lib/intelligence/dispatch/read-model';
import { classifyFuelOptimizationEvidence } from '@/lib/intelligence/fuel/read-model';
import { composeCompliancePosition } from '@/lib/intelligence/compliance/read-model';
import { classifyCrossPlaneConsistency, extractMovementWindows, extractPurchaseObservations } from '@/lib/intelligence/reconciliation/cross-plane';
import { classificationTone } from '@/lib/intelligence/surfacing/classification-tone';
import {
  SYNTHETIC_COMPLIANCE_WARNING_WINDOW_MS,
  SYNTHETIC_REFERENCE_NOW_MS,
  SYNTHETIC_RECONCILIATION_KEYS,
  SYNTHETIC_RECONCILIATION_TOLERANCE_MS,
  SYNTHETIC_RECONCILIATION_WINDOW_KEYS,
  syntheticComplianceDocuments,
  syntheticDispatchFeeds,
  syntheticFuelFeeds,
  syntheticMaintenanceFeeds,
  syntheticReconciliationEnvelopes,
  syntheticSafetyFeeds,
} from '@/lib/intelligence/synthetic/fixtures';

export default async function IntelligenceIndexPage() {
  await requireManagementContext('dashboard.executive.read');

  const safety = classifySafetyEvidence(syntheticSafetyFeeds());
  const maintenance = classifyMaintenanceEvidence(syntheticMaintenanceFeeds());
  const dispatch = classifyDispatchEvidence(syntheticDispatchFeeds());
  const fuel = classifyFuelOptimizationEvidence(syntheticFuelFeeds());
  const compliance = composeCompliancePosition({
    safety,
    documents: syntheticComplianceDocuments(),
    nowMs: SYNTHETIC_REFERENCE_NOW_MS,
    warningWindowMs: SYNTHETIC_COMPLIANCE_WARNING_WINDOW_MS,
  });
  const envelopes = syntheticReconciliationEnvelopes();
  const purchases = extractPurchaseObservations(envelopes, 'fuel_purchase', SYNTHETIC_RECONCILIATION_KEYS);
  const windows = extractMovementWindows(envelopes, ['eld_movement'], SYNTHETIC_RECONCILIATION_WINDOW_KEYS);
  const reconciliation = classifyCrossPlaneConsistency(
    purchases.observations,
    windows.windows,
    purchases.failures.length + windows.failures.length,
    SYNTHETIC_RECONCILIATION_TOLERANCE_MS,
  );

  const planes = [
    { key: 'safety', title: 'Safety intelligence', href: '/intelligence/safety', kind: safety.kind, summary: safety.detail },
    { key: 'profitability', title: 'Profitability intelligence', href: '/intelligence/profitability', kind: 'computed', summary: 'carrier-margin decomposition rollup over synthetic settlements' },
    { key: 'maintenance', title: 'Maintenance intelligence', href: '/intelligence/maintenance', kind: maintenance.kind, summary: maintenance.detail },
    { key: 'reconciliation', title: 'Cross-plane reconciliation', href: '/intelligence/reconciliation', kind: reconciliation.verdict, summary: reconciliation.epistemicDeclaration },
    { key: 'fuel', title: 'Fuel intelligence', href: '/intelligence/fuel', kind: fuel.kind, summary: fuel.detail },
    { key: 'compliance', title: 'Compliance intelligence', href: '/intelligence/compliance', kind: compliance.verdict, summary: compliance.epistemicDeclaration },
    { key: 'dispatch', title: 'Dispatch intelligence', href: '/intelligence/dispatch', kind: dispatch.kind, summary: dispatch.detail },
  ];

  return <div className="space-y-6">
    <PageHeader
      eyebrow={<><Pill tone="cyan">Round-10 intelligence surfacing</Pill><Pill tone="red">Synthetic data exclusively</Pill><Pill tone="gray">Read-only by construction</Pill></>}
      title="Intelligence plane — management read-only surfaces"
      description="Pure projection of the seven canon intelligence read models. Zero recomputation in this plane: every rendered classification is the read model's own output, verbatim. Unknown, unattributable, and stale positions render as explicit loud unknowns — never as favorable or clean states. These surfaces observe and classify; they never act."
    />

    <div className="grid gap-4 xl:grid-cols-2">
      {planes.map((plane) => {
        const spec = classificationTone(plane.kind);
        return <Card key={plane.key} title={plane.title} subtitle={plane.summary}>
          <div className="flex flex-wrap items-center gap-3">
            <KindPill spec={spec} />
            <Link className="text-sm font-semibold text-primary underline-offset-2 hover:underline" href={plane.href}>Open surface →</Link>
          </div>
        </Card>;
      })}
    </div>
  </div>;
}
