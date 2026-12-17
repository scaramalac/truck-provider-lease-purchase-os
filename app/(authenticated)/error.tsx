'use client';

import { useEffect } from 'react';
import { buttonClass } from '@/components/ui/primitives';

export default function AuthenticatedError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const digest = error instanceof Error && 'digest' in error ? String((error as Error & { digest?: unknown }).digest ?? '') : '';
  return <main className="flex min-h-[60vh] items-center justify-center p-6">
    <section className="premium-panel max-w-xl rounded-2xl p-8 text-center" role="alert">
      <p className="text-xs font-bold uppercase tracking-[.12em] text-danger">Application error</p>
      <h1 className="mt-3 text-2xl font-bold tracking-tight">This workspace could not be loaded</h1>
      <p className="mt-3 text-sm leading-6 text-muted">No financial record was intentionally changed by this error page. Try loading the workspace again. If the problem continues, provide the reference below to the administrator.</p>
      {digest ? <p className="mt-3 rounded-xl bg-panel p-2 text-xs text-muted">Reference: {digest}</p> : null}
      <button className={`${buttonClass} mt-5`} type="button" onClick={() => retry()}>Try again</button>
    </section>
  </main>;
}
