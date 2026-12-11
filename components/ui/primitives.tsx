import Link from 'next/link';
import { clsx } from 'clsx';

export function Card({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  return <section className={clsx('min-w-0 rounded-xl border border-border bg-card p-5 shadow-sm', className)}>{title ? <h2 className="mb-3 text-base font-semibold">{title}</h2> : null}{children}</section>;
}

export function Pill({ tone = 'gray', children }: { tone?: 'gray' | 'green' | 'amber' | 'red' | 'blue'; children: React.ReactNode }) {
  const styles = {
    gray: 'bg-slate-100 text-slate-700',
    green: 'bg-emerald-100 text-emerald-800',
    amber: 'bg-amber-100 text-amber-900',
    red: 'bg-red-100 text-red-800',
    blue: 'bg-blue-100 text-blue-800'
  } as const;
  return <span className={clsx('inline-flex rounded-full px-2.5 py-1 text-xs font-semibold', styles[tone])}>{children}</span>;
}

export function DataTable({ headers, rows }: { headers: string[]; rows: React.ReactNode[][] }) {
  return <div className="max-w-full overflow-x-auto" tabIndex={0} role="region" aria-label="Scrollable data table"><table className="w-full min-w-[720px] border-collapse text-sm"><thead><tr>{headers.map((header) => <th key={header} className="border-b border-border bg-slate-50 px-3 py-2 text-left text-xs uppercase tracking-wide text-muted">{header}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index} className="border-b border-border/70">{row.map((cell, cellIndex) => <td key={cellIndex} className="px-3 py-2 align-top">{cell}</td>)}</tr>)}</tbody></table></div>;
}

export function EmptyModule({ module, status = 'Not yet implemented', children }: { module: string; status?: string; children?: React.ReactNode }) {
  return <Card title={module}><Pill tone="amber">{status}</Pill><p className="mt-3 text-sm text-muted">{children ?? 'This module is represented in navigation but its operational workflow has not been implemented in Phase 2 foundation. No production statistics or compliance outcomes are shown.'}</p></Card>;
}

export function NavLink({ href, label }: { href: string; label: string }) {
  return <Link href={href} className="block rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-slate-800 hover:text-white">{label}</Link>;
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-sm font-medium"><span className="mb-1 block">{label}</span>{children}</label>;
}

export const inputClass = 'w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100';
export const buttonClass = 'rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50';
