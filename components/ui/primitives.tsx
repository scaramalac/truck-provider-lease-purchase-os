import Link from 'next/link';
import { clsx } from 'clsx';
import { InteractiveTable } from '@/components/ui/interactive-table';
import { inputClassName, secondaryButtonClassName } from '@/components/ui/form-classes';

export function Card({ title, subtitle, children, className, actions }: { title?: string; subtitle?: string; children: React.ReactNode; className?: string; actions?: React.ReactNode }) {
  return <section className={clsx('premium-panel min-w-0 rounded-2xl p-5 transition-shadow duration-200 ease-premium hover:shadow-card', className)}>
    {title || subtitle || actions ? <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">{title ? <h2 className="text-base font-semibold tracking-tight text-foreground">{title}</h2> : null}{subtitle ? <p className="mt-1 text-sm text-muted">{subtitle}</p> : null}</div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div> : null}
    {children}
  </section>;
}

export function Pill({ tone = 'gray', children }: { tone?: 'gray' | 'green' | 'amber' | 'red' | 'blue' | 'violet' | 'cyan'; children: React.ReactNode }) {
  const styles = {
    gray: 'border-border bg-panel text-muted',
    green: 'border-emerald-500/25 bg-emerald-500/10 text-success',
    amber: 'border-amber-500/30 bg-amber-500/15 text-warning',
    red: 'border-rose-500/30 bg-rose-500/15 text-danger',
    blue: 'border-blue-500/30 bg-blue-500/10 text-primary',
    violet: 'border-violet-500/30 bg-violet-500/15 text-violet',
    cyan: 'border-cyan-500/30 bg-cyan-500/15 text-cyan'
  } as const;
  return <span className={clsx('inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold leading-none', styles[tone])}>{children}</span>;
}

function tableText(value: React.ReactNode): string {
  if (value == null || typeof value === 'boolean') return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(tableText).filter(Boolean).join(' ');
  if (typeof value === 'object' && 'props' in value) {
    const props = (value as { props?: { children?: React.ReactNode } }).props;
    return tableText(props?.children);
  }
  return '';
}

function tableSortValue(value: React.ReactNode): string | number {
  if (typeof value === 'number') return value;
  const text = tableText(value).trim();
  const numericText = text.replace(/[$,]/g, '');
  if (/^-?\d+(\.\d+)?%?$/.test(numericText)) return Number(numericText.replace('%', ''));
  return text;
}

export function DataTable({ headers, rows, caption, tableKey, totalCount, orderingDescription }: { headers: string[]; rows: React.ReactNode[][]; caption?: string; tableKey?: string; totalCount?: number | undefined; orderingDescription?: string }) {
  const accessibleCaption = caption ?? `${headers.slice(0, 3).join(' ')} table`;
  const usedIds = new Set<string>();
  const interactiveRows = rows.map((row, index) => {
    const searchText = row.map(tableText).filter(Boolean).join(' ');
    const baseId = searchText.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || `row-${index}`;
    const id = usedIds.has(baseId) ? `${baseId}-${index}` : baseId;
    usedIds.add(id);
    return { id, cells: row, searchText, sortValues: row.map(tableSortValue) };
  });
  if (rows.length <= 3) {
    return <div className="max-w-full overflow-x-auto rounded-xl border border-border" tabIndex={0} role="region" aria-label={accessibleCaption}>
      <table className="w-full min-w-[720px] border-collapse text-sm">
        <caption className="sr-only">{accessibleCaption}</caption>
        <thead className="sticky top-0 z-[1]"><tr>{headers.map((header) => <th key={header} className="border-b border-border bg-panel/90 px-3 py-2.5 text-left text-[11px] font-bold uppercase tracking-[0.08em] text-muted backdrop-blur">{header}</th>)}</tr></thead>
        <tbody>{rows.map((row, index) => <tr key={index} className="border-b border-border/70 transition-colors last:border-0 hover:bg-primary/[0.035]">{row.map((cell, cellIndex) => <td key={cellIndex} className="px-3 py-2.5 align-top text-foreground">{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>;
  }
  return <InteractiveTable tableKey={tableKey ?? accessibleCaption.toLowerCase().replace(/[^a-z0-9]+/g, '-')} caption={accessibleCaption} headers={headers} rows={interactiveRows} totalCount={totalCount} orderingDescription={orderingDescription} />;
}

export function MetricCard({ label, value, detail, tone = 'blue', icon }: { label: string; value: React.ReactNode; detail?: React.ReactNode; tone?: 'blue' | 'green' | 'violet' | 'cyan' | 'amber' | 'red' | 'gray'; icon?: React.ReactNode }) {
  const tones = {
    blue: 'from-blue-500/10 to-cyan-500/10 text-primary',
    green: 'from-emerald-500/15 to-emerald-500/5 text-success',
    violet: 'from-violet-500/15 to-blue-500/10 text-violet',
    cyan: 'from-cyan-500/15 to-blue-500/10 text-cyan',
    amber: 'from-amber-500/15 to-orange-500/10 text-warning',
    red: 'from-rose-500/15 to-rose-500/5 text-danger',
    gray: 'from-slate-500/10 to-slate-500/5 text-muted'
  } as const;
  return <div className="premium-panel relative min-w-0 overflow-hidden rounded-2xl p-4">
    <div className={clsx('pointer-events-none absolute inset-0 bg-gradient-to-br', tones[tone])} aria-hidden="true" />
    <div className="relative flex items-start justify-between gap-3">
      <div className="min-w-0"><div className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">{label}</div><div className="mt-2 text-2xl font-bold leading-8 tracking-tight text-foreground">{value}</div>{detail ? <div className="mt-1 text-xs leading-5 text-muted">{detail}</div> : null}</div>
      {icon ? <div className="rounded-xl bg-white/50 p-2 text-current shadow-sm dark:bg-white/10">{icon}</div> : null}
    </div>
  </div>;
}

export function EmptyModule({ module, status = 'Not yet implemented', children }: { module: string; status?: string; children?: React.ReactNode }) {
  return <Card title={module}><Pill tone="amber">{status}</Pill><p className="mt-3 text-sm text-muted">{children ?? 'This module is represented in navigation but its operational workflow has not been implemented. No production statistics or compliance outcomes are shown.'}</p></Card>;
}

export function NavLink({ href, label }: { href: string; label: string }) {
  return <Link href={href} className="block rounded-lg px-3 py-2 text-sm text-slate-200 transition-colors hover:bg-white/10 hover:text-white">{label}</Link>;
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return <label className="block text-sm font-semibold text-foreground"><span className="mb-1.5 block">{label}</span>{children}{hint ? <span className="mt-1 block text-xs font-normal text-muted">{hint}</span> : null}</label>;
}

export function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: React.ReactNode; title: string; description?: string; actions?: React.ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div className="min-w-0 max-w-4xl">{eyebrow ? <div className="mb-3 flex flex-wrap gap-2">{eyebrow}</div> : null}<h1 className="premium-gradient-text text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>{description ? <p className="mt-2 text-sm leading-6 text-muted sm:text-base">{description}</p> : null}</div>
    {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
  </div>;
}

export const inputClass = inputClassName;
export const buttonClass = 'inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:from-blue-500 hover:to-violet-500 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50';
export const secondaryButtonClass = secondaryButtonClassName;
