'use client';

import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, Truck } from 'lucide-react';
import { inputClass, Pill } from '@/components/ui/primitives';

export type EquipmentDirectoryRow = {
  id: string;
  unit_type: string;
  unit_number: string;
  vin: string | null;
  model_year: number | null;
  make: string | null;
  model: string | null;
  status: string;
  condition_status: string | null;
  title_status: string | null;
  owner_legal_entity_name: string | null;
  mileage: number | null;
  active_assignments: number;
};

export function EquipmentDirectory({ rows }: { rows: EquipmentDirectoryRow[] }) {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [sort, setSort] = useState('unit');
  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesSearch = !needle || [row.unit_number,row.vin,row.make,row.model,row.status,row.condition_status,row.owner_legal_entity_name].filter(Boolean).join(' ').toLowerCase().includes(needle);
      return matchesSearch && (type === 'all' || row.unit_type === type);
    }).sort((a,b) => {
      if (sort === 'year') return Number(b.model_year ?? 0) - Number(a.model_year ?? 0);
      if (sort === 'status') return a.status.localeCompare(b.status) || a.unit_number.localeCompare(b.unit_number);
      return a.unit_number.localeCompare(b.unit_number);
    });
  }, [rows, search, type, sort]);
  return <section className="premium-panel overflow-hidden rounded-2xl">
    <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between"><div><h2 className="text-base font-bold tracking-tight">Equipment directory</h2><p className="mt-1 text-xs text-muted">Search, filter and sort tractor/trailer master records without altering lifecycle history.</p></div><div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_140px_160px] lg:w-[560px]"><label className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><input aria-label="Search equipment" className={`${inputClass} pl-9`} value={search} onChange={(event)=>setSearch(event.target.value)} placeholder="Search unit, VIN, make or owner" /></label><select aria-label="Filter equipment type" className={inputClass} value={type} onChange={(event)=>setType(event.target.value)}><option value="all">All types</option><option value="tractor">Tractors</option><option value="trailer">Trailers</option></select><label className="relative"><SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><select aria-label="Sort equipment" className={`${inputClass} pl-9`} value={sort} onChange={(event)=>setSort(event.target.value)}><option value="unit">Sort by unit</option><option value="year">Newest first</option><option value="status">Sort by status</option></select></label></div></div>
    {filtered.length ? <div className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">{filtered.map((row) => <article key={row.id} className="rounded-2xl border border-border bg-panel/50 p-4"><div className="flex items-start justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><div className="rounded-xl bg-primary/10 p-2 text-primary"><Truck className="h-5 w-5" /></div><div className="min-w-0"><div className="truncate text-sm font-bold">{row.unit_number}</div><div className="text-xs text-muted">{row.unit_type} · {row.model_year ?? 'year unknown'} {row.make ?? ''} {row.model ?? ''}</div></div></div><Pill tone={row.status === 'active' ? 'green' : row.status === 'disposed' ? 'red' : 'blue'}>{row.status}</Pill></div><div className="mt-4 grid grid-cols-2 gap-2 text-xs"><div className="rounded-xl bg-card p-2"><div className="text-muted">VIN</div><div className="mt-1 truncate font-semibold">{row.vin ?? '—'}</div></div><div className="rounded-xl bg-card p-2"><div className="text-muted">Condition/title</div><div className="mt-1 font-semibold">{row.condition_status ?? '—'} / {row.title_status ?? '—'}</div></div><div className="rounded-xl bg-card p-2"><div className="text-muted">Mileage</div><div className="mt-1 font-semibold">{row.mileage?.toLocaleString() ?? '—'}</div></div><div className="rounded-xl bg-card p-2"><div className="text-muted">Active assignments</div><div className="mt-1 font-semibold">{row.active_assignments}</div></div></div><div className="mt-3 truncate text-xs text-muted">Owner evidence: {row.owner_legal_entity_name ?? 'unassigned evidence needed'}</div></article>)}</div> : <div className="p-8 text-center text-sm font-semibold">No equipment matches the current filters</div>}
  </section>;
}
