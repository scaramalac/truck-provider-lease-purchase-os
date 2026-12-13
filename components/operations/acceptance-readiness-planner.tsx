'use client';

import { useMemo, useState } from 'react';
import { Pill } from '@/components/ui/primitives';
import { acceptanceFrameworkItems, evaluateOperationalReadiness, type ReadinessStatus } from '@/lib/operations/business-systems';

function statusTone(status: ReadinessStatus) {
  if (status === 'ready') return 'green' as const;
  if (status === 'evidence_required') return 'amber' as const;
  return 'red' as const;
}

function statusLabel(status: ReadinessStatus) {
  return status.replaceAll('_', ' ');
}

export function AcceptanceReadinessPlanner() {
  const [evidencePresent, setEvidencePresent] = useState<Record<string, boolean>>({});
  const stages = useMemo(() => evaluateOperationalReadiness(evidencePresent), [evidencePresent]);
  const selectedCount = acceptanceFrameworkItems.filter((item) => evidencePresent[item.id]).length;
  const readyStages = stages.filter((stage) => stage.status === 'ready').length;

  function toggle(id: string) {
    setEvidencePresent((current) => ({ ...current, [id]: !current[id] }));
  }

  return <div className="space-y-5">
    <div className="rounded-2xl border border-warning/40 bg-warning/10 p-4 text-sm text-foreground">
      <strong>Hypothetical evidence checklist.</strong> These checkboxes only evaluate readiness logic in this browser session. They are not evidence, approval, signoff, a launch-gate record, or permission to activate real operations.
    </div>
    <div className="grid gap-3 sm:grid-cols-3">
      <div className="rounded-xl border border-border bg-panel/60 p-3"><div className="text-xs font-semibold uppercase text-muted">Evidence items hypothetically present</div><div className="mt-1 text-2xl font-bold">{selectedCount}/{acceptanceFrameworkItems.length}</div></div>
      <div className="rounded-xl border border-border bg-panel/60 p-3"><div className="text-xs font-semibold uppercase text-muted">Readiness stages logically ready</div><div className="mt-1 text-2xl font-bold">{readyStages}/{stages.length}</div></div>
      <div className="rounded-xl border border-border bg-panel/60 p-3"><div className="text-xs font-semibold uppercase text-muted">Pilot authorization</div><div className="mt-1 text-2xl font-bold">{stages.find((stage) => stage.id === 'OPS-05')?.status === 'ready' ? 'logically ready' : 'not ready'}</div><div className="mt-1 text-xs text-muted">Still requires real evidence and written approval.</div></div>
    </div>
    <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
      <section className="rounded-2xl border border-border bg-panel/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="text-sm font-bold">Management acceptance/evidence checklist</h3><p className="mt-1 text-xs text-muted">Select items only to model dependency impact. Do not use this as a record of actual evidence.</p></div>
          <button className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-panel" type="button" onClick={() => setEvidencePresent({})}>Reset simulation</button>
        </div>
        <div className="mt-4 space-y-3">
          {acceptanceFrameworkItems.map((item) => <label key={item.id} className="block rounded-xl border border-border bg-card/70 p-3 transition hover:border-primary/40">
            <span className="flex items-start gap-3">
              <input aria-label={`${item.id} hypothetical evidence present`} className="mt-1 h-4 w-4 accent-blue-600" type="checkbox" checked={evidencePresent[item.id] === true} onChange={() => toggle(item.id)} />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2"><span className="font-mono text-xs font-bold text-primary">{item.id}</span><Pill tone="gray">{item.domain}</Pill></span>
                <span className="mt-1 block text-sm font-semibold text-foreground">{item.approvalRequired}</span>
                <span className="mt-2 block text-xs text-muted"><strong className="text-foreground">Required artifacts:</strong> {item.evidenceChecklist.join('; ')}</span>
                <span className="mt-1 block text-xs text-warning"><strong className="text-foreground">Boundary:</strong> {item.activationBoundary}</span>
                <span className="mt-1 block text-[11px] text-muted">Source: {item.source}</span>
              </span>
            </span>
          </label>)}
        </div>
      </section>
      <section className="rounded-2xl border border-border bg-panel/40 p-4">
        <h3 className="text-sm font-bold">Operational readiness workflow</h3>
        <p className="mt-1 text-xs text-muted">Dependency evaluation is deterministic: a stage cannot become ready while required evidence or predecessor stages are missing.</p>
        <div className="mt-4 space-y-3">
          {stages.map((stage) => <article key={stage.id} className="rounded-xl border border-border bg-card/70 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2"><div><span className="font-mono text-xs font-bold text-primary">{stage.id}</span><h4 className="mt-1 text-sm font-semibold">{stage.title}</h4></div><Pill tone={statusTone(stage.status)}>{statusLabel(stage.status)}</Pill></div>
            <p className="mt-2 text-xs leading-5 text-muted">{stage.objective}</p>
            <p className="mt-2 text-xs text-warning"><strong className="text-foreground">Boundary:</strong> {stage.activationBoundary}</p>
            {stage.missingEvidence.length ? <p className="mt-2 text-xs text-danger">Missing evidence: {stage.missingEvidence.join(', ')}</p> : null}
            {stage.missingDependencies.length ? <p className="mt-1 text-xs text-danger">Waiting on stages: {stage.missingDependencies.join(', ')}</p> : null}
          </article>)}
        </div>
      </section>
    </div>
  </div>;
}
