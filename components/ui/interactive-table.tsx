'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowDownWideNarrow, ArrowUpNarrowWide, RotateCcw, Search } from 'lucide-react';
import { inputClassName, secondaryButtonClassName } from '@/components/ui/form-classes';

export type InteractiveTableRow = {
  id?: string;
  cells: ReactNode[];
  searchText: string;
  sortValues?: Array<string | number | null>;
};

type PersistedView = {
  query: string;
  filterColumn: string;
  filterText: string;
  sortColumn: number;
  sortDirection: 'asc' | 'desc';
  pageSize: number;
  hiddenColumns: number[];
  dateFrom: string;
  dateTo: string;
};

const defaultView: PersistedView = { query: '', filterColumn: 'all', filterText: '', sortColumn: -1, sortDirection: 'asc', pageSize: 25, hiddenColumns: [], dateFrom: '', dateTo: '' };

function normalizePersistedView(value: Partial<PersistedView>): PersistedView {
  const merged = { ...defaultView, ...value };
  return {
    query: typeof merged.query === 'string' ? merged.query : '',
    filterColumn: typeof merged.filterColumn === 'string' ? merged.filterColumn : 'all',
    filterText: typeof merged.filterText === 'string' ? merged.filterText : '',
    sortColumn: Number.isInteger(merged.sortColumn) ? merged.sortColumn : -1,
    sortDirection: merged.sortDirection === 'desc' ? 'desc' : 'asc',
    pageSize: [10, 25, 50].includes(merged.pageSize) ? merged.pageSize : 25,
    hiddenColumns: Array.isArray(merged.hiddenColumns) ? merged.hiddenColumns.filter((column) => Number.isInteger(column) && column >= 0) : [],
    dateFrom: typeof merged.dateFrom === 'string' ? merged.dateFrom : '',
    dateTo: typeof merged.dateTo === 'string' ? merged.dateTo : ''
  };
}

export function InteractiveTable({ tableKey, headers, rows, caption, emptyMessage = 'No records match the current view', totalCount }: {
  tableKey: string;
  headers: string[];
  rows: InteractiveTableRow[];
  caption: string;
  emptyMessage?: string;
  totalCount?: number;
}) {
  const storageKey = `tp-table-view-${tableKey}`;
  const [view, setView] = useState<PersistedView>(defaultView);
  const [page, setPage] = useState(1);
  const hydratedRef = useRef(false);

  useEffect(() => {
    try {
      const storedLayout = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as Partial<PersistedView> | null;
      const storedSessionView = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null') as Partial<PersistedView> | null;
      if (storedLayout || storedSessionView) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate the operator's saved table view once after mount
        setView(normalizePersistedView({ ...storedLayout, ...storedSessionView }));
      }
    } catch { /* ignore malformed local view preferences */ }
    hydratedRef.current = true;
  }, [storageKey]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      const structuralView = { sortColumn: view.sortColumn, sortDirection: view.sortDirection, pageSize: view.pageSize, hiddenColumns: view.hiddenColumns };
      localStorage.setItem(storageKey, JSON.stringify(structuralView));
      sessionStorage.setItem(storageKey, JSON.stringify(view));
    } catch { /* ignore unavailable local preferences */ }
  }, [storageKey, view]);

  const rowsHaveDates = useMemo(() => rows.some((row) => (row.sortValues ?? []).some((value) => /\d{4}-\d{2}-\d{2}/.test(String(value ?? '')))), [rows]);
  const filteredRows = useMemo(() => {
    const query = view.query.trim().toLowerCase();
    const columnQuery = view.filterText.trim().toLowerCase();
    const columnIndex = view.filterColumn === 'all' ? -1 : Number(view.filterColumn);
    return rows.filter((row) => {
      const matchesGlobal = !query || row.searchText.toLowerCase().includes(query);
      const cellText = columnIndex >= 0 ? String(row.sortValues?.[columnIndex] ?? '') : '';
      const matchesColumn = columnIndex < 0 || !columnQuery || cellText.toLowerCase().includes(columnQuery);
      const dateValues = (row.sortValues ?? []).flatMap((value) => String(value ?? '').match(/\d{4}-\d{2}-\d{2}/g) ?? []);
      const matchesDateFrom = !rowsHaveDates || !view.dateFrom || dateValues.some((value) => value >= view.dateFrom);
      const matchesDateTo = !rowsHaveDates || !view.dateTo || dateValues.some((value) => value <= view.dateTo);
      return matchesGlobal && matchesColumn && matchesDateFrom && matchesDateTo;
    }).sort((a, b) => {
      if (view.sortColumn < 0) return 0;
      const left = a.sortValues?.[view.sortColumn];
      const right = b.sortValues?.[view.sortColumn];
      const result = typeof left === 'number' && typeof right === 'number' ? left - right : String(left ?? '').localeCompare(String(right ?? ''), undefined, { numeric: true, sensitivity: 'base' });
      return view.sortDirection === 'desc' ? -result : result;
    });
  }, [rows, rowsHaveDates, view]);

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / view.pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleRows = filteredRows.slice((currentPage - 1) * view.pageSize, currentPage * view.pageSize);
  const visibleColumns = headers.map((_, index) => index).filter((index) => !view.hiddenColumns.includes(index));
  const hasTotalCount = typeof totalCount === 'number' && Number.isFinite(totalCount) && totalCount >= 0;
  const bounded = hasTotalCount && (totalCount as number) > rows.length;
  const activeFilter = view.query.trim().length > 0 || view.filterText.trim().length > 0 || view.dateFrom.length > 0 || view.dateTo.length > 0;
  const footerCountText = bounded
    ? `${filteredRows.length} of ${rows.length} loaded records`
    : `${filteredRows.length} of ${rows.length} records`;
      <div>{footerPrefix} - page {currentPage} of {pageCount} - layout saved locally; filters retained only in this tab session</div>
    ? `showing first ${rows.length} by recency of ${totalCount} organizational records - ${footerCountText}`
    : footerCountText;
  const searchPlaceholder = bounded ? `Search first ${rows.length} of ${totalCount} records` : 'Search visible records';
  const boundedEmptyMessage = bounded && activeFilter
    ? `no match in the first ${rows.length} of ${totalCount} organizational records - the record may exist beyond the loaded subset`
    : `${emptyMessage}. Source records are never fabricated.`;

  const update = (patch: Partial<PersistedView>) => {
    setPage(1);
    setView((current) => ({ ...current, ...patch }));
  };
  const toggleColumn = (index: number) => {
    if (!view.hiddenColumns.includes(index) && headers.length - view.hiddenColumns.length === 1) return;
    update({ hiddenColumns: view.hiddenColumns.includes(index) ? view.hiddenColumns.filter((column) => column !== index) : [...view.hiddenColumns, index] });
  };

  return <div className="space-y-3">
    <div className="grid gap-2 rounded-2xl border border-border bg-panel/50 p-3 sm:grid-cols-2 xl:grid-cols-4">
      <label className="relative block"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><input aria-label={`Search ${caption}`} className={`${inputClassName} pl-9`} value={view.query} onChange={(event) => update({ query: event.target.value })} placeholder={searchPlaceholder} /></label>
      <label><span className="sr-only">Choose column filter</span><select aria-label={`Choose ${caption} column filter`} className={inputClassName} value={view.filterColumn} onChange={(event) => update({ filterColumn: event.target.value })}><option value="all">All columns</option>{headers.map((header, index) => <option key={`${header}-${index}`} value={index}>{header}</option>)}</select></label>
      <label><span className="sr-only">Column filter text</span><input aria-label={`Filter ${caption} column`} className={inputClassName} value={view.filterText} onChange={(event) => update({ filterText: event.target.value })} placeholder="Column filter" disabled={view.filterColumn === 'all'} /></label>
      <div className="flex flex-wrap gap-2">
        <label className="min-w-0 flex-1"><span className="sr-only">Sort column</span><select aria-label={`Sort ${caption}`} className={inputClassName} value={view.sortColumn} onChange={(event) => update({ sortColumn: Number(event.target.value) })}><option value={-1}>Original order</option>{headers.map((header, index) => <option key={`${header}-${index}`} value={index}>Sort: {header}</option>)}</select></label>
        <button type="button" aria-label={view.sortDirection === 'asc' ? 'Sort descending' : 'Sort ascending'} className="rounded-xl border border-border bg-card px-3 text-muted shadow-sm" onClick={() => update({ sortDirection: view.sortDirection === 'asc' ? 'desc' : 'asc' })}>{view.sortDirection === 'asc' ? <ArrowUpNarrowWide className="h-4 w-4" /> : <ArrowDownWideNarrow className="h-4 w-4" />}</button>
      </div>
      <div className="flex flex-wrap gap-2">
        <details className="relative"><summary className="cursor-pointer list-none rounded-xl border border-border bg-card px-3 py-2.5 text-sm font-semibold shadow-sm">Columns</summary><div role="group" aria-label="Visible column controls" className="fixed left-4 right-4 top-36 z-50 max-h-[60vh] overflow-y-auto rounded-xl border border-border bg-card p-3 shadow-elevated sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 sm:max-h-72 sm:w-56"><div className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Visible columns</div>{headers.map((header, index) => <label key={`${header}-${index}`} className="flex items-center gap-2 py-1 text-sm"><input type="checkbox" checked={!view.hiddenColumns.includes(index)} onChange={() => toggleColumn(index)} />{header}</label>)}</div></details>
        <button type="button" className={`${secondaryButtonClassName} px-3`} onClick={() => { setPage(1); setView(defaultView); }}><RotateCcw className="h-4 w-4" /><span>Reset</span></button>
      </div>
      {rowsHaveDates ? <div className="grid gap-2 sm:col-span-2 sm:grid-cols-2 xl:col-span-4 xl:max-w-md">
        <label><span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-muted">Date from</span><input aria-label={`Filter ${caption} from date`} className={inputClassName} type="date" value={view.dateFrom} onChange={(event) => update({ dateFrom: event.target.value })} /></label>
        <label><span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-muted">Date through</span><input aria-label={`Filter ${caption} through date`} className={inputClassName} type="date" value={view.dateTo} onChange={(event) => update({ dateTo: event.target.value })} /></label>
      </div> : null}
    </div>
    <div className="max-w-full overflow-x-auto rounded-xl border border-border" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full min-w-[720px] border-collapse text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="sticky top-0 z-[1]"><tr>{visibleColumns.map((index) => <th key={`${headers[index]}-${index}`} className="border-b border-border bg-panel/90 px-3 py-2.5 text-left text-[11px] font-bold uppercase tracking-[0.08em] text-muted backdrop-blur">{headers[index]}</th>)}</tr></thead>
        <tbody>{visibleRows.length ? visibleRows.map((row, rowIndex) => <tr key={row.id ?? `${currentPage}-${rowIndex}`} className="border-b border-border/60 align-top last:border-b-0">{visibleColumns.map((columnIndex) => <td key={`${rowIndex}-${columnIndex}`} className="px-3 py-2.5">{row.cells[columnIndex]}</td>)}</tr>) : <tr><td className="px-3 py-8 text-center text-sm text-muted" colSpan={Math.max(1, visibleColumns.length)}>{bounded ? boundedEmptyMessage : `${emptyMessage}. Source records are never fabricated.`}</td></tr>}</tbody>
      </table>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
      <div>{footerPrefix} {'\u00B7'} page {currentPage} of {pageCount} {'\u00B7'} layout saved locally; filters retained only in this tab session</div>
      <div className="flex items-center gap-2"><select aria-label={`${caption} rows per page`} className="rounded-lg border border-border bg-card px-2 py-1" value={view.pageSize} onChange={(event) => update({ pageSize: Number(event.target.value) })}>{[10, 25, 50].map((size) => <option key={size} value={size}>{size}/page</option>)}</select><button type="button" className="rounded-lg border border-border bg-card px-2 py-1 disabled:opacity-50" disabled={currentPage <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Previous</button><button type="button" className="rounded-lg border border-border bg-card px-2 py-1 disabled:opacity-50" disabled={currentPage >= pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))}>Next</button></div>
    </div>
  </div>;
}
