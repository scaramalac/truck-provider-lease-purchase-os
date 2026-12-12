'use client';

import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardCheck, Database, RotateCcw } from 'lucide-react';
import { buttonClass, MetricCard, Pill, secondaryButtonClass } from '@/components/ui/primitives';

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
  const progressPercent = Math.round((reviewedCount / steps.length) * 100);
  function markReviewed(value: boolean) {
    setReviewed((current) => {
      const next = { ...current, [step.id]: value };
      try { window.localStorage.setItem('synthetic-uat-reviewed-v1', JSON.stringify(next)); } catch {}
      return next;
    });
  }
  return <div className="space-y-5">
    <div className="grid gap-3 md:grid-cols-3">
      <MetricCard label="Interactive review progress" value={`${reviewedCount}/${steps.length}`} detail="Local browser checklist only; not approval evidence" tone="blue" icon={<ClipboardCheck className="h-5 w-5" />} />
      <MetricCard label="Steps with synthetic evidence" value={`${evidenceCount}/${steps.length}`} detail="Live tenant record counts shown below" tone="green" icon={<Database className="h-5 w-5" />} />
      <MetricCard label="Current step" value={step.id} detail={step.title} tone="violet" icon={<CheckCircle2 className="h-5 w-5" />} />
    </div>
    <div className="premium-panel rounded-2xl p-4">
      <div className="flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-wide text-muted"><span>Local walkthrough completion</span><span>{progressPercent}%</span></div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-panel" role="img" aria-label={`${progressPercent}% of UAT steps marked reviewed locally`}><div className="h-full rounded-full bg-gradient-to-r from-blue-600 via-violet-600 to-cyan-500 transition-all duration-300" style={{ width: `${progressPercent}%` }} /></div>
    </div>

    <div className="premium-panel rounded-2xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0"><Pill tone={step.evidenceCount > 0 ? 'green' : 'amber'}>{step.evidenceCount > 0 ? 'system evidence present' : 'no system evidence yet'}</Pill><h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground">{step.id}. {step.title}</h2></div>
        <a className={buttonClass} href={step.href}>Open module</a>
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <section><h3 className="text-sm font-semibold text-foreground">Action for management tester</h3><p className="mt-1 text-sm leading-6 text-muted">{step.action}</p>{step.fixtureHref ? <a className="mt-2 inline-block text-sm font-semibold text-primary hover:underline" href={step.fixtureHref}>Download synthetic freight CSV fixture</a> : null}</section>
          <section><h3 className="text-sm font-semibold text-foreground">Suggested synthetic input</h3><p className="mt-1 whitespace-pre-line text-sm leading-6 text-muted">{step.syntheticExample}</p></section>
          <section><h3 className="text-sm font-semibold text-foreground">Responsible demo roles</h3><div className="mt-2 flex flex-wrap gap-2">{step.roles.map((role) => <Pill key={role} tone="blue">{role}</Pill>)}</div></section>
        </div>
        <div className="space-y-4">
          <section><h3 className="text-sm font-semibold text-foreground">Expected result</h3><p className="mt-1 text-sm leading-6 text-muted">{step.expected}</p></section>
          <section className="rounded-xl border border-border bg-panel/70 p-4"><h3 className="text-sm font-semibold text-foreground">Current synthetic evidence</h3><p className="mt-1 text-sm text-muted">{step.evidenceLabel}: <strong className="text-foreground">{step.evidenceCount}</strong></p><p className="mt-2 text-xs leading-5 text-muted">A positive count proves matching synthetic records exist, not that a human accepted the result. Use the checklist only after reviewing the actual screen, document, export or reconciliation.</p></section>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button className={secondaryButtonClass} type="button" disabled={index === 0} onClick={() => setIndex((current) => Math.max(0, current - 1))}><ArrowLeft className="h-4 w-4" />Previous</button>
        <button className={secondaryButtonClass} type="button" disabled={index === steps.length - 1} onClick={() => setIndex((current) => Math.min(steps.length - 1, current + 1))}>Next<ArrowRight className="h-4 w-4" /></button>
        <button className={buttonClass} type="button" onClick={() => { markReviewed(true); if (index < steps.length - 1) setIndex(index + 1); }}>Mark reviewed and continue</button>
        {reviewed[step.id] ? <button className={secondaryButtonClass} type="button" onClick={() => markReviewed(false)}><RotateCcw className="h-4 w-4" />Clear reviewed mark</button> : null}
      </div>
    </div>

    <div className="grid gap-2 md:grid-cols-4 xl:grid-cols-8">{steps.map((entry, stepIndex) => <button key={entry.id} className={`min-w-0 break-words rounded-xl border px-3 py-2 text-left text-xs shadow-sm transition ${stepIndex === index ? 'border-primary bg-primary/10 text-primary ring-2 ring-primary/15' : reviewed[entry.id] ? 'border-emerald-500/30 bg-emerald-500/10 text-success' : 'border-border bg-card text-foreground hover:border-primary/40'}`} type="button" onClick={() => setIndex(stepIndex)}><span className="font-semibold">{entry.id}. {entry.title}</span><br /><span className="text-muted">{reviewed[entry.id] ? 'reviewed locally' : entry.evidenceCount > 0 ? `${entry.evidenceCount} evidence` : 'not started'}</span></button>)}</div>
  </div>;
}
