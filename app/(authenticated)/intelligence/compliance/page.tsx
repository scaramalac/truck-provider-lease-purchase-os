import { requireManagementContext } from '@/lib/auth/guard';
import { Card, DataTable, MetricCard, PageHeader, Pill } from '@/components/ui/primitives';
import { KindPill, formatMs } from '@/components/intelligence/surface';
import { classifySafetyEvidence } from '@/lib/intelligence/safety/read-model';
import { composeCompliancePosition } from '@/lib/intelligence/compliance/read-model';
import { classificationTone, documentLapseTone } from '@/lib/intelligence/surfacing/classification-tone';
import {
  SYNTHETIC_COMPLIANCE_WARNING_WINDOW_MS,
  SYNTHETIC_REFERENCE_NOW_MS,
  syntheticComplianceDocuments,
  syntheticSafetyFeeds,
} from '@/lib/intelligence/synthetic/fixtures';

export default async function ComplianceIntelligencePage() {
  await requireManagementContext('dashboard.executive.read');
  const safety = classifySafetyEvidence(syntheticSafetyFeeds());
  const position = composeCompliancePosition({
    safety,
    documents: syntheticComplianceDocuments(),
    nowMs: SYNTHETIC_REFERENCE_NOW_MS,
    warningWindowMs: SYNTHETIC_COMPLIANCE_WARNING_WINDOW_MS,
  });
  const spec = classificationTone(position.verdict);

  return <div className="space-y-6">
    <PageHeader
      eyebrow={<><Pill tone="cyan">Compliance intelligence</Pill><Pill tone="red">Synthetic data exclusively</Pill></>}
      title="Compliance intelligence surface"
      description="Projection of the canon compliance read model. Weakest-link cascade: any unattributable upstream position caps the composite regardless of how clean every other surface looks. Audit-readiness deductions are deterministic and enumerated — the score derivation is auditable from the output alone."
    />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Verdict" value={<KindPill spec={spec} />} detail={position.orderingDeclaration} tone="violet" />
      <MetricCard label="HOS risk" value={position.hosRisk} detail="derived FROM the safety classification kind — never recomputed from feed internals" tone={position.hosRisk === 'guarded' ? 'green' : position.hosRisk === 'elevated' ? 'amber' : 'red'} />
      <MetricCard label="Audit readiness score" value={position.auditReadiness.scoreBasisPoints === null ? 'capped — unattributable' : `${(position.auditReadiness.scoreBasisPoints / 100).toFixed(2)}%`} detail={position.compositeCapped ? 'composite capped — score never fabricated over evidence gaps' : 'integer basis points'} tone={position.compositeCapped ? 'red' : 'blue'} />
      <MetricCard label="Document positions" value={`${position.lapsedCount} lapsed · ${position.imminentCount} imminent · ${position.unattestedCount} unattested`} detail="unattested expiry is never current" tone={position.lapsedCount + position.unattestedCount > 0 ? 'red' : position.imminentCount > 0 ? 'amber' : 'green'} />
    </div>
    {position.compositeCapped && <Card title="Composite capping reasons" subtitle="The composite is capped — no favorable score can be computed over unattributable positions.">
      <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
        {position.cappingReasons.map((reason) => <li key={reason}>{reason}</li>)}
      </ul>
    </Card>}
    {position.auditReadiness.deductions.length > 0 && <Card title="Audit-readiness deductions" subtitle="Deterministic, enumerated — auditable from output alone.">
      <DataTable headers={['Axis', 'Points']} rows={position.auditReadiness.deductions.map((deduction) => [deduction.axis, String(deduction.points)])} />
    </Card>}
    <Card title="Document lapse findings" subtitle="Canonical ordering, verbatim. Unattested expiry renders loud — undocumented expiry is not a valid document.">
      <DataTable
        headers={['Document', 'Kind', 'Lapse class', 'Time to expiry']}
        rows={position.documentFindings.map((finding) => [
          finding.documentIdentity,
          finding.documentKind,
          <KindPill key={finding.documentIdentity} spec={documentLapseTone(finding.lapseClass)} />,
          formatMs(finding.msUntilExpiry),
        ])}
      />
    </Card>
    <Card title="Epistemic declaration" subtitle="Verbatim from the read model.">
      <p className="text-sm text-muted">{position.epistemicDeclaration}</p>
    </Card>
  </div>;
}
