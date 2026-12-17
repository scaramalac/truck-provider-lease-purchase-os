import { redirect } from 'next/navigation';
import { confirmPasswordResetAction } from '@/lib/actions/admin-users';
import { randomUUID } from 'node:crypto';
import { ResetRequestForm } from '@/components/forms/reset-request-form';
import { buttonClass, Card, Field, inputClass } from '@/components/ui/primitives';

async function resetAction(formData: FormData) {
  'use server';
  await confirmPasswordResetAction(formData);
  redirect('/login?reset=complete');
}

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  if (!params.token) {
    return <main className="flex min-h-screen items-center justify-center p-6"><Card title="Request password reset" className="w-full max-w-md"><ResetRequestForm idempotencyKey={randomUUID()} /></Card></main>;
  }
  return <main className="flex min-h-screen items-center justify-center p-6"><Card title="Set new password" className="w-full max-w-md">
    <form action={resetAction} className="space-y-4">
      <input type="hidden" name="token" value={params.token} />
      <Field label="New password (minimum 12 characters)"><input className={inputClass} name="password" type="password" minLength={12} required /></Field>
      <button className={buttonClass} type="submit">Reset password</button>
    </form>
  </Card></main>;
}
