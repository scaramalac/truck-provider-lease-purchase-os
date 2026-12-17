export default function AuthenticatedLoading() {
  return <div className="space-y-5" aria-live="polite" aria-label="Loading page">
    <div className="h-8 w-64 animate-pulse rounded-xl bg-panel" />
    <div className="grid gap-4 md:grid-cols-3">
      {[1, 2, 3].map((item) => <div key={item} className="premium-panel h-28 animate-pulse rounded-2xl p-4"><div className="h-4 w-24 rounded bg-panel" /><div className="mt-4 h-8 w-32 rounded bg-panel" /></div>)}
    </div>
    <div className="premium-panel h-96 animate-pulse rounded-2xl p-4"><div className="h-4 w-40 rounded bg-panel" /><div className="mt-5 space-y-3">{[1, 2, 3, 4, 5].map((item) => <div key={item} className="h-8 rounded bg-panel" />)}</div></div>
    <p className="text-sm text-muted">Loading synthetic workspace data…</p>
  </div>;
}
