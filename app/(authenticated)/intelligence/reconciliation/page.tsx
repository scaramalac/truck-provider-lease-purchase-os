import { requireManagementContext } from '@/lib/auth/guard';
import { Card, DataTable, MetricCard, PageHeader, Pill } from '@/components/ui/primitives';
import { KindPill, formatMs } from '@/components/intelligence/surface';
import { classifyCrossPlaneConsistency, extractMovementWindows, extractPurchaseObservations } from '@/lib/intelligence/reconciliation/cross-plane';
import { classificationTone, correspondenceTone } from '@/lib/intelligence/surfacing/classification-tone';
import {
  SYNTHETIC_RECONCILIATION_KEYS,
  SYNTHETIC_RECONCILIATION_TOLERANCE_MS,
  SYNTHETIC_RECONCILIATION_WINDOW_KEYS,
  syntheticReconciliationEnvelopes,
} from '@/lib/intelligence/synthetic/fixtures';

export default async function ReconciliationIntelligencePage() {
  await requireManagementContext('dashboard.executive.read');
  const envelopes = syntheticReconciliationEnvelopes();
  const purchases = extractPurchaseObservations(envelopes, 'fuel_purchase', SYNTHETIC_RECONCILIATION_KEYS);
  const windows = extractMovementWindows(envelopes, ['eld_movement'], SYNTHETIC_RECONCILIATION_WINDOW_KEYS);
  const extractionFailureCount = purchases.failures.length + windows.failures.length;
  const report = classifyCrossPlaneConsistency(purchases.observations, windows.windows, extractionFailureCount, SYNTHETIC_RECONCILIATION_TOLERANCE_MS);
  const spec = classificationTone(report.verdict);

  return <div className="space-y-6">
    <PageHeader
      eyebrow={<><Pill tone="cyan">Cross-plane reconciliation</Pill><Pill tone="red">Synthetic data exclusively</Pill></>}
      title="Cross-plane reconciliation surface"
      description="Projection of the canon cross-plane reconciliation read model: fuel-purchase observations corroborated against ELD movement windows. Missing correspondence is a signal classification for human review — never an accusation. Absence of corroborating evidence is not evidence of wrongdoing."
    />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Verdict" value={<KindPill spec={spec} />} detail={report.orderingDeclaration} tone="violet" />
      <MetricCard label="Corroborated" value={String(report.corroboratedCount)} detail="purchases within movement windows plus tolerance" tone="green" />
      <MetricCard label="Missing correspondence" value={String(report.missingCorrespondenceCount)} detail="signal for review — never accusation" tone={report.missingCorrespondenceCount > 0 ? 'amber' : 'gray'} />
      <MetricCard label="Uncorrelatable" value={String(report.uncorrelatableCount)} detail="extraction failures are loud — never silently dropped" tone={report.uncorrelatableCount > 0 ? 'red' : 'gray'} />
    </div>
    <Card title="Findings" subtitle="Canonical ordering ADJ-7: ascending-by-stable-composite-identity. Distance information, not just classification.">
      <DataTable
        headers={['Purchase record', 'Source system', 'Unit', 'Classification', 'Nearest window gap']}
        rows={report.findings.map((finding) => [
          finding.purchaseRecordIdentity,
          finding.purchaseSourceSystem,
          finding.unitIdentity,
          <KindPill key={`${finding.purchaseSourceSystem}-${finding.purchaseRecordIdentity}`} spec={correspondenceTone(finding.classification)} />,
          finding.nearestWindowGapMs === null ? 'no window for unit' : formatMs(finding.nearestWindowGapMs),
        ])}
      />
    </Card>
    {(purchases.failures.length > 0 || windows.failures.length > 0) && <Card title="Extraction failures" subtitle="Records missing correlation keys surface as loud extraction failures — never silently dropped.">
      <DataTable
        headers={['Record', 'Source system', 'Missing keys']}
        rows={[...purchases.failures, ...windows.failures].map((failure) => [
          failure.recordIdentity,
          failure.sourceSystem,
          failure.missingKeys.join(', '),
        ])}
      />
    </Card>}
    <Card title="Epistemic declaration" subtitle="Verbatim from the read model.">
      <p className="text-sm text-muted">{report.epistemicDeclaration}</p>
    </Card>
  </div>;
}
