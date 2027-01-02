import Link from 'next/link';
import { requireSession } from '@/lib/auth/guard';
import { Card } from '@/components/ui/primitives';
import { PERMISSION_REFUSAL_KEY } from '@/lib/permission-refusal';

export default async function ForbiddenPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireSession();
  const params = await searchParams;
  const keyedRefusal = params.permission_error === PERMISSION_REFUSAL_KEY;
  return <main className="flex min-h-screen items-center justify-center p-6">
    <Card className="max-w-lg" title="Access not permitted">
      {keyedRefusal ? <p className="text-sm text-muted" role="alert">The requested workspace or action was refused because your authenticated account does not have the required authority. No record was written.</p> : <p className="text-sm text-muted">Your authenticated account does not have permission for the requested management workspace. Contact an authorized administrator if you believe access is required.</p>}
      {keyedRefusal ? <p className="mt-3 text-sm text-muted">Contact an authorized administrator if you believe this authority is required for your role.</p> : null}
      <Link className="mt-4 inline-block text-sm font-medium text-primary" href="/">Return to your permitted landing page</Link>
    </Card>
  </main>;
}
