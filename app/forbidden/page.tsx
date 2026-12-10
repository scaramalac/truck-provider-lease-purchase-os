import Link from 'next/link';
import { requireSession } from '@/lib/auth/guard';
import { Card } from '@/components/ui/primitives';

export default async function ForbiddenPage() {
  await requireSession();
  return <main className="flex min-h-screen items-center justify-center p-6">
    <Card className="max-w-lg" title="Access not permitted">
      <p className="text-sm text-muted">Your authenticated account does not have permission for the requested management workspace. Contact an authorized administrator if you believe access is required.</p>
      <Link className="mt-4 inline-block text-sm font-medium text-primary" href="/">Return to your permitted landing page</Link>
    </Card>
  </main>;
}
