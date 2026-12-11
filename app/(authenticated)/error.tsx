'use client';

import { useEffect } from 'react';

export default function AuthenticatedError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const digest = error instanceof Error && 'digest' in error ? String((error as Error & { digest?: unknown }).digest ?? '') : '';
  return <main className="flex min-h-[60vh] items-center justify-center p-6">
    <section className="max-w-xl rounded-xl border border-border bg-card p-8 text-center shadow-sm" role="alert">
      <p className="text-xs font-semibold uppercase tracking-wide text-red-700">Application error</p>
      <h1 className="mt-3 text-2xl font-bold">This workspace could not be loaded</h1>
      <p className="mt-3 text-sm text-muted">No financial record was intentionally changed by this error page. Try loading the workspace again. If the problem continues, provide the reference below to the administrator.</p>
      {digest ? <p className="mt-3 rounded-lg bg-slate-100 p-2 text-xs text-muted">Reference: {digest}</p> : null}
      <button className="mt-5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white" type="button" onClick={() => retry()}>Try again</button>
    </section>
  </main>;
}
