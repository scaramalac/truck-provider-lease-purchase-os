'use client';

import { useSearchParams } from 'next/navigation';
import { PermissionRefusalBanner } from '@/components/permission-refusal-banner';

// Isolated behind Suspense by AppShell per the Next.js useSearchParams prerender
// contract; the shell itself must not client-side-render bail out merely because
// a mutation refusal key is present in the URL.
export function ShellPermissionRefusalBanner() {
  const searchParams = useSearchParams();
  return <PermissionRefusalBanner errorKey={searchParams.get('permission_error') ?? undefined} className="mb-4 rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-foreground" />;
}
