'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, FileText, GitCompareArrows, Search, SlidersHorizontal } from 'lucide-react';
import { inputClass, Pill } from '@/components/ui/primitives';

export type LegalDocumentLibraryRow = {
  id: string;
  document_identifier: string;
  slug: string;
  title: string;
  category: string;
  document_classification: string;
  status: string;
  version_id: string;
  version: string;
  html_sha256: string;
  docx_sha256: string;
  pdf_sha256: string | null;
  dependency_count: string | number;
  decision_count: string | number;
  execution_blocker_count: string | number;
  has_redline: boolean;
};

function categoryTone(category: string) {
  if (/financ|purchase|lease/i.test(category)) return 'violet' as const;
  if (/compliance|safety|insurance/i.test(category)) return 'blue' as const;
  if (/governance|corporate|policy/i.test(category)) return 'blue' as const;
  return 'amber' as const;
}

export function LegalDocumentLibrary({ rows, categories, canDownload, initialSearch = '', initialCategory = 'all', initialClassification = 'all', initialSort = 'identifier' }: { rows: LegalDocumentLibraryRow[]; categories: string[]; canDownload: boolean; initialSearch?: string; initialCategory?: string; initialClassification?: string; initialSort?: string }) {
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(categories.includes(initialCategory) ? initialCategory : 'all');
  const [classification, setClassification] = useState(rows.some((row) => row.document_classification === initialClassification) ? initialClassification : 'all');
  const [sort, setSort] = useState(['identifier', 'blockers', 'category', 'title'].includes(initialSort) ? initialSort : 'identifier');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (search.trim()) params.set('q', search.trim()); else params.delete('q');
    if (category !== 'all') params.set('category', category); else params.delete('category');
    if (classification !== 'all') params.set('classification', classification); else params.delete('classification');
    if (sort !== 'identifier') params.set('sort', sort); else params.delete('sort');
    const query = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
  }, [search, category, classification, sort]);
  const classifications = useMemo(() => Array.from(new Set(rows.map((row) => row.document_classification))).sort(), [rows]);
  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesSearch = !needle || [row.title, row.document_identifier, row.slug, row.category].join(' ').toLowerCase().includes(needle);
      const matchesCategory = category === 'all' || row.category === category;
      const matchesClassification = classification === 'all' || row.document_classification === classification;
      return matchesSearch && matchesCategory && matchesClassification;
    }).sort((a, b) => {
      if (sort === 'blockers') return Number(b.execution_blocker_count) - Number(a.execution_blocker_count) || a.document_identifier.localeCompare(b.document_identifier);
      if (sort === 'title') return a.title.localeCompare(b.title);
      if (sort === 'category') return a.category.localeCompare(b.category) || a.document_identifier.localeCompare(b.document_identifier);
      return a.document_identifier.localeCompare(b.document_identifier);
    });
  }, [rows, search, category, classification, sort]);

  return <section className="premium-panel overflow-hidden rounded-3xl">
    <div className="border-b border-border p-4 sm:p-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div><h2 className="text-lg font-bold tracking-tight">Controlled document library</h2><p className="mt-1 text-sm text-muted">Search the authoritative synthetic legal package, inspect dependencies and open approval-ready document workspaces.</p></div>
        <div className="grid gap-2 sm:grid-cols-2 xl:w-[760px] xl:grid-cols-[minmax(220px,1.3fr)_180px_190px_170px]">
          <label className="relative block"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><input aria-label="Search legal documents" className={`${inputClass} pl-9`} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search title, ID, slug or category" /></label>
          <label><span className="sr-only">Filter legal category</span><select aria-label="Filter legal category" className={inputClass} value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All categories</option>{categories.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
          <label><span className="sr-only">Filter document classification</span><select aria-label="Filter document classification" className={inputClass} value={classification} onChange={(event) => setClassification(event.target.value)}><option value="all">All classifications</option>{classifications.map((value) => <option key={value} value={value}>{value.replaceAll('_', ' ')}</option>)}</select></label>
          <label className="relative block"><SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><select aria-label="Sort legal documents" className={`${inputClass} pl-9`} value={sort} onChange={(event) => setSort(event.target.value)}><option value="identifier">Document ID</option><option value="blockers">Execution blockers</option><option value="category">Category</option><option value="title">Title</option></select></label>
        </div>
      </div>
    </div>
    {filtered.length ? <div className="grid gap-4 p-4 sm:p-5 xl:grid-cols-2 2xl:grid-cols-3">{filtered.map((row) => {
      const blockers = Number(row.execution_blocker_count);
      return <article key={row.id} className="group flex min-w-0 flex-col rounded-2xl border border-border bg-card p-4 shadow-sm transition hover:border-primary/35 hover:shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 gap-3"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary"><FileText className="h-5 w-5" /></div><div className="min-w-0"><div className="text-[11px] font-bold uppercase tracking-[.12em] text-muted">{row.document_identifier}</div><Link href={`/legal-documents/${row.id}`} className="mt-1 line-clamp-2 text-base font-bold tracking-tight text-foreground transition group-hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">{row.title}</Link></div></div>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-muted" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2"><Pill tone={categoryTone(row.category)}>{row.category}</Pill><Pill tone="blue">{row.document_classification.replaceAll('_', ' ')}</Pill><Pill tone="amber">{row.status}</Pill></div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          {[['Version', row.version], ['Dependencies', row.dependency_count], ['Decisions', row.decision_count]].map(([label, value]) => <div key={String(label)} className="rounded-xl bg-panel/70 px-2 py-2"><div className="text-[10px] font-bold uppercase tracking-wide text-muted">{label}</div><div className="mt-1 text-sm font-bold">{value}</div></div>)}
        </div>
        <div className={`mt-3 rounded-xl border px-3 py-2 text-xs font-semibold ${blockers ? 'border-danger/30 bg-danger/10 text-foreground' : 'border-success/30 bg-success/10 text-foreground'}`}>{blockers ? `${blockers} unresolved execution blocker${blockers === 1 ? '' : 's'}` : 'No mapped unresolved execution blockers'}</div>
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border pt-3 text-xs font-bold">
          <a className="text-primary" href={`/api/legal-documents/version/${row.version_id}/html`} target="_blank" rel="noreferrer">Full preview</a>
          {row.has_redline ? <a className="inline-flex items-center gap-1 text-primary" href={`/api/legal-documents/template/${row.id}/redline?format=html`} target="_blank" rel="noreferrer"><GitCompareArrows className="h-3.5 w-3.5" />Compare</a> : <span className="inline-flex items-center gap-1 text-muted" title="No redline exists for the initial authoritative version"><GitCompareArrows className="h-3.5 w-3.5" />No comparison</span>}
          {canDownload ? <><a className="text-primary" href={`/api/legal-documents/version/${row.version_id}/docx`}>DOCX</a><a className="text-primary" href={`/api/legal-documents/version/${row.version_id}/pdf`}>PDF</a></> : <span className="text-muted">downloads restricted</span>}
          <code className="ml-auto text-[10px] font-normal text-muted">SHA {row.html_sha256.slice(0, 8)}…</code>
        </div>
      </article>;
    })}</div> : <div className="p-10 text-center"><div className="text-sm font-bold">No legal documents match the current filters</div><p className="mt-1 text-sm text-muted">Clear search or choose a broader category. Missing legal records are never fabricated.</p><button type="button" onClick={() => { setSearch(''); setCategory('all'); setClassification('all'); }} className="mt-4 rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold">Clear filters</button></div>}
  </section>;
}
