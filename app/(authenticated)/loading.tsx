export default function AuthenticatedLoading() {
  return <div className="space-y-5" aria-live="polite" aria-label="Loading page">
    <div className="h-8 w-64 animate-pulse rounded-lg bg-slate-200" />
    <div className="grid gap-4 md:grid-cols-3">
      {[1, 2, 3].map((item) => <div key={item} className="h-28 animate-pulse rounded-xl border border-border bg-white p-4 shadow-sm"><div className="h-4 w-24 rounded bg-slate-200" /><div className="mt-4 h-8 w-32 rounded bg-slate-200" /></div>)}
    </div>
    <div className="h-96 animate-pulse rounded-xl border border-border bg-white p-4 shadow-sm"><div className="h-4 w-40 rounded bg-slate-200" /><div className="mt-5 space-y-3">{[1, 2, 3, 4, 5].map((item) => <div key={item} className="h-8 rounded bg-slate-100" />)}</div></div>
    <p className="text-sm text-muted">Loading synthetic workspace data…</p>
  </div>;
}
