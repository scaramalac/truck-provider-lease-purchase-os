'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowUpRight, Search, SlidersHorizontal } from 'lucide-react';
import { inputClass, Pill } from '@/components/ui/primitives';

export type ContractorDirectoryRow = {
  id: string;
  legal_name: string;
  email: string | null;
  phone: string | null;
  status: string;
  onboarding_started_at: string | null;
  activated_at: string | null;
  active_equipment_count: string | number;
  open_dispute_count: string | number;
  expiring_compliance_count: string | number;
  active_contract_count: string | number;
};

function toneFor(status: string) {
  if (['active', 'completed', 'retained_post_title'].includes(status)) return 'green' as const;
  if (['terminated', 'suspended', 'default_review'].includes(status)) return 'red' as const;
  if (['onboarding', 'applicant', 'qualified'].includes(status)) return 'amber' as const;
  return 'blue' as const;
}

export function ContractorDirectory({ rows }: { rows: ContractorDirectoryRow[] }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('name');
  const statuses = useMemo(() => Array.from(new Set(rows.map((row) => row.status))).sort(), [rows]);
  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesSearch = !needle || [row.legal_name, row.email, row.phone, row.status].filter(Boolean).join(' ').toLowerCase().includes(needle);
      const matchesStatus = status === 'all' || row.status === status;
      return matchesSearch && matchesStatus;
    }).sort((a, b) => {
      if (sort === 'status') return a.status.localeCompare(b.status) || a.legal_name.localeCompare(b.legal_name);
      if (sort === 'risk') return Number(b.open_dispute_count) - Number(a.open_dispute_count) || Number(b.expiring_compliance_count) - Number(a.expiring_compliance_count);
      if (sort === 'activated') return String(b.activated_at ?? '').localeCompare(String(a.activated_at ?? ''));
      return a.legal_name.localeCompare(b.legal_name);
    });
  }, [rows, search, status, sort]);

  return <section className="premium-panel overflow-hidden rounded-2xl">
    <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
      <div><h2 className="text-base font-bold tracking-tight">Contractor directory</h2><p className="mt-1 text-xs text-muted">Search, filter, sort and open comprehensive contractor profiles. Counts are synthetic operating records.</p></div>
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_170px_180px] lg:w-[620px]">
        <label className="relative block"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><input aria-label="Search contractors" className={`${inputClass} pl-9`} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, phone or status" /></label>
        <label className="relative block"><select aria-label="Filter contractor status" className={inputClass} value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option>{statuses.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
        <label className="relative block"><SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><select aria-label="Sort contractors" className={`${inputClass} pl-9`} value={sort} onChange={(event) => setSort(event.target.value)}><option value="name">Sort by name</option><option value="status">Sort by status</option><option value="risk">Sort by attention needed</option><option value="activated">Recently activated</option></select></label>
      </div>
    </div>
    {filtered.length ? <div className="divide-y divide-border">{filtered.map((row) => <Link key={row.id} href={`/contractors/${row.id}`} className="grid gap-3 p-4 transition hover:bg-panel/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-600 md:grid-cols-[minmax(180px,1.4fr)_minmax(150px,1fr)_repeat(4,minmax(80px,.7fr))_32px] md:items-center">
      <span className="min-w-0"><span className="block truncate text-sm font-bold tracking-tight">{row.legal_name}</span><span className="mt-1 block truncate text-xs text-muted">{row.email ?? 'no email'}{row.phone ? ` · ${row.phone}` : ''}</span></span>
      <span><Pill tone={toneFor(row.status)}>{row.status}</Pill><span className="mt-1 block text-[11px] text-muted">activated {row.activated_at?.slice(0, 10) ?? 'not yet'}</span></span>
      {[['Equipment', row.active_equipment_count], ['Contracts', row.active_contract_count], ['Disputes', row.open_dispute_count], ['Expiring', row.expiring_compliance_count]].map(([label, value]) => <span key={String(label)} className="rounded-xl bg-panel/70 px-3 py-2"><span className="block text-[10px] font-semibold uppercase tracking-wide text-muted">{label}</span><span className="text-sm font-bold">{value}</span></span>)}
      <ArrowUpRight className="hidden h-4 w-4 text-muted md:block" />
    </Link>)}</div> : <div className="p-8 text-center"><div className="text-sm font-bold">No contractors match the current filters</div><p className="mt-1 text-xs text-muted">Clear search or choose a different lifecycle status. No contractor records are fabricated.</p><button type="button" onClick={() => { setSearch(''); setStatus('all'); }} className="mt-4 rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold">Clear filters</button></div>}
  </section>;
}
