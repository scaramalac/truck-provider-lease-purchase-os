'use client';

import { useMemo, useState } from 'react';
import { buttonClass, Pill } from '@/components/ui/primitives';

export type UatStep = {
  id: number;
  title: string;
  href: string;
  roles: string[];
  action: string;
  expected: string;
  evidenceLabel: string;
  evidenceCount: number;
  syntheticExample: string;
  fixtureHref?: string;
};

export function UatWalkthrough({ steps }: { steps: UatStep[] }) {
  const [index, setIndex] = useState(0);
  const [reviewed, setReviewed] = useState<Record<number, boolean>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = window.localStorage.getItem('synthetic-uat-reviewed-v1');
      return raw ? JSON.parse(raw) as Record<number, boolean> : {};
    } catch {
      return {};
    }
  });
  const step = steps[index]!;
  const reviewedCount = useMemo(() => steps.filter((entry) => reviewed[entry.id]).length, [steps, reviewed]);
  const evidenceCount = useMemo(() => steps.filter((entry) => entry.evidenceCount > 0).length, [steps]);
  function markReviewed(value: boolean) {
    setReviewed((current) => {
      const next = { ...current, [step.id]: value };
      try { window.localStorage.setItem('synthetic-uat-reviewed-v1', JSON.stringify(next)); } catch {}
      return next;
    });
  }
  return <div className="space-y-5">
    <div className="grid gap-3 md:grid-cols-3">
      <div className="rounded-xl border border-border bg-card p-4"><div className="text-xs text-muted">Interactive review progress</div><div className="text-3xl font-bold">{reviewedCount}/{steps.length}</div><div className="text-xs text-muted">Local browser checklist only; not approval evidence</div></div>
      <div className="rounded-xl border border-border bg-card p-4"><div className="text-xs text-muted">Steps with synthetic system evidence</div><div className="text-3xl font-bold">{evidenceCount}/{steps.length}</div><div className="text-xs text-muted">Live tenant record counts shown below</div></div>
      <div className="rounded-xl border border-border bg-card p-4"><div className="text-xs text-muted">Current step</div><div className="text-3xl font-bold">{step.id}</div><div className="truncate text-xs text-muted">{step.title}</div></div>
    </div>

    <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><Pill tone={step.evidenceCount > 0 ? 'green' : 'amber'}>{step.evidenceCount > 0 ? 'system evidence present' : 'no system evidence yet'}</Pill><h2 className="mt-3 text-2xl font-bold">{step.id}. {step.title}</h2></div>
        <a className={buttonClass} href={step.href}>Open module</a>
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <section><h3 className="text-sm font-semibold">Action for management tester</h3><p className="mt-1 text-sm text-muted">{step.action}</p>{step.fixtureHref ? <a className="mt-2 inline-block text-sm font-semibold text-primary" href={step.fixtureHref}>Download synthetic freight CSV fixture</a> : null}</section>
          <section><h3 className="text-sm font-semibold">Suggested synthetic input</h3><p className="mt-1 whitespace-pre-line text-sm text-muted">{step.syntheticExample}</p></section>
          <section><h3 className="text-sm font-semibold">Responsible demo roles</h3><div className="mt-2 flex flex-wrap gap-2">{step.roles.map((role) => <Pill key={role} tone="blue">{role}</Pill>)}</div></section>
        </div>
        <div className="space-y-4">
          <section><h3 className="text-sm font-semibold">Expected result</h3><p className="mt-1 text-sm text-muted">{step.expected}</p></section>
          <section className="rounded-lg border border-border bg-slate-50 p-4"><h3 className="text-sm font-semibold">Current synthetic evidence</h3><p className="mt-1 text-sm text-muted">{step.evidenceLabel}: <strong>{step.evidenceCount}</strong></p><p className="mt-2 text-xs text-muted">A positive count proves matching synthetic records exist, not that a human accepted the result. Use the checklist only after reviewing the actual screen, document, export or reconciliation.</p></section>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button className="rounded-lg border border-border px-4 py-2 text-sm disabled:opacity-40" type="button" disabled={index === 0} onClick={() => setIndex((current) => Math.max(0, current - 1))}>Previous</button>
        <button className="rounded-lg border border-border px-4 py-2 text-sm disabled:opacity-40" type="button" disabled={index === steps.length - 1} onClick={() => setIndex((current) => Math.min(steps.length - 1, current + 1))}>Next</button>
        <button className={buttonClass} type="button" onClick={() => { markReviewed(true); if (index < steps.length - 1) setIndex(index + 1); }}>Mark reviewed and continue</button>
        {reviewed[step.id] ? <button className="rounded-lg border border-border px-4 py-2 text-sm" type="button" onClick={() => markReviewed(false)}>Clear reviewed mark</button> : null}
      </div>
    </div>

    <div className="grid gap-2 md:grid-cols-4 xl:grid-cols-8">{steps.map((entry, stepIndex) => <button key={entry.id} className={`min-w-0 break-words rounded-lg border px-3 py-2 text-left text-xs ${stepIndex === index ? 'border-primary bg-blue-50' : 'border-border bg-card'}`} type="button" onClick={() => setIndex(stepIndex)}><span className="font-semibold">{entry.id}. {entry.title}</span><br /><span className="text-muted">{reviewed[entry.id] ? 'reviewed locally' : entry.evidenceCount > 0 ? `${entry.evidenceCount} evidence` : 'not started'}</span></button>)}</div>
  </div>;
}
