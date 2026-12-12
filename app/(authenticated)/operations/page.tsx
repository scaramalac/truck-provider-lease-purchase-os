import Link from 'next/link';
import { requireManagementContext } from '@/lib/auth/guard';
import { buildSyntheticPilotSchedule, weeklyPilotOperatingRhythm, pilotStopWorkCriteria } from '@/lib/operations/business-systems';
import { AcceptanceReadinessPlanner } from '@/components/operations/acceptance-readiness-planner';
import { CommercialCapacitySimulator } from '@/components/operations/commercial-capacity-simulator';
import { Card, DataTable, MetricCard, PageHeader, Pill, secondaryButtonClass } from '@/components/ui/primitives';

const illustrativePilotSchedule = buildSyntheticPilotSchedule('2027-01-04');

export default async function OperationsReadinessPage() {
  await requireManagementContext('operations.kpi.read');

  return <div className="space-y-6">
    <PageHeader
      eyebrow={<><Pill tone="amber">Phases 15–17 implementation</Pill><Pill tone="red">Synthetic planning only</Pill></>}
      title="Operations readiness and commercial scaling"
      description="Evidence-bound acceptance workflows, controlled synthetic pilot planning, and operational capacity simulation. This page does not enroll real contractors, activate legal or financial operations, purchase equipment or services, commit capital, deploy infrastructure, or fabricate professional approval."
    />

    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Pilot population ceiling" value="5 contractors" detail="hard controlled-pilot ceiling; expansion requires retrospective and separate approval" tone="blue" />
      <MetricCard label="Acceptance posture" value="evidence required" detail="no professional, management, security, or accounting approval is represented" tone="amber" />
      <MetricCard label="Pilot workflow" value="16 synthetic weeks" detail="wave structure after readiness: 4 + 4 + 8 weeks" tone="cyan" />
      <MetricCard label="Scaling model" value="capacity constrained" detail="onboarding, equipment, settlement, compliance, and support bottlenecks" tone="violet" />
    </div>

    <Card title="Phase 15 — management acceptance framework and readiness workflow" subtitle="Structured evidence checklist with deterministic dependency evaluation. Checkbox state is hypothetical browser-only modeling, not evidence or approval.">
      <AcceptanceReadinessPlanner />
    </Card>

    <Card title="Phase 16 — controlled synthetic pilot workflow" subtitle="Illustrative schedule beginning 2027-01-04 for planning only. Real pilot activation remains blocked until every launch gate and external approval is complete.">
      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <div className="min-w-0">
          <DataTable
            headers={['Wave', 'Population ceiling', 'Duration', 'Dates', 'Purpose', 'Exit requirement']}
            rows={illustrativePilotSchedule.waves.map((wave) => [
              wave.title,
              wave.maximumTotalContractors === 0 ? '0 contractors' : `up to ${wave.maximumTotalContractors}`,
              wave.durationWeeks ? `${wave.durationWeeks} weeks` : 'until gates pass',
              wave.startDate ? `${wave.startDate} – ${wave.endDate}` : 'not scheduled',
              wave.purpose,
              wave.exitRequirement
            ])}
          />
          <div className="mt-4 rounded-xl border border-danger/30 bg-danger/10 p-4">
            <h3 className="text-sm font-bold text-foreground">Mandatory stop-work criteria</h3>
            <div className="mt-3 flex flex-wrap gap-2">{pilotStopWorkCriteria.map((criterion) => <Pill key={criterion} tone="red">{criterion}</Pill>)}</div>
          </div>
        </div>
        <div className="min-w-0 rounded-xl border border-border bg-panel/40 p-4">
          <h3 className="text-sm font-bold">Weekly operating rhythm</h3>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-muted">
            {weeklyPilotOperatingRhythm.map((control) => <li key={control}>{control}</li>)}
          </ol>
          <p className="mt-4 text-xs leading-5 text-muted">The first month also requires daily review of security events, permission denials, user/role changes, quarantined documents, integration exceptions, launch-gate bypass evidence, workflow deadlines, and backup success.</p>
        </div>
      </div>
    </Card>

    <Card title="Phase 17 — fleet expansion and commercial capacity simulation" subtitle="Operational scaling capacity model. Financial capital deployment remains a separate synthetic model and does not authorize purchases or funding.">
      <CommercialCapacitySimulator />
      <div className="mt-5 rounded-xl border border-border bg-panel/40 p-4 text-sm text-muted">
        Need the existing Equipment Group capital deployment cross-check? Open <Link className="font-semibold text-primary underline-offset-4 hover:underline" href="/equipment-financing">Equipment Financing</Link>. Capital modeling is synthetic and does not commit funds or purchase equipment.
      </div>
    </Card>

    <Card title="Activation boundary">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-4xl text-sm leading-6 text-muted">This module intentionally has no persistence or approval mutation. Actual evidence must be attached through controlled evidence/launch-gate workflows after schema and authorization design are approved. Until then, all production activation controls remain closed.</p>
        <Link className={secondaryButtonClass} href="/compliance">Review launch gates</Link>
      </div>
    </Card>
  </div>;
}
