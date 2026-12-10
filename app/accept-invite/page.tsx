import { redirect } from 'next/navigation';
import { acceptInvitationAction } from '@/lib/actions/admin-users';
import { buttonClass, Card, Field, inputClass } from '@/components/ui/primitives';

async function acceptAction(formData: FormData) {
  'use server';
  await acceptInvitationAction(formData);
  redirect('/login?reset=accepted');
}

export default async function AcceptInvitePage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  return <main className="flex min-h-screen items-center justify-center p-6"><Card title="Accept invitation" className="w-full max-w-md">
    <form action={acceptAction} className="space-y-4">
      <Field label="Invitation token"><input className={inputClass} name="token" defaultValue={params.token ?? ''} required /></Field>
      <Field label="New password (minimum 12 characters)"><input className={inputClass} name="password" type="password" minLength={12} required /></Field>
      <button className={buttonClass} type="submit">Accept invitation</button>
    </form>
  </Card></main>;
}
