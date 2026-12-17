'use client';

import { useActionState } from 'react';
import { inviteUserAction, type InviteState } from '@/lib/actions/admin-users';
import { buttonClass, Field, inputClass } from '@/components/ui/primitives';

const initial: InviteState = { status: 'idle', message: '' };

export function InviteUserForm({ roles, contractors, idempotencyKey }: { roles: { code: string; name: string }[]; contractors: { id: string; legal_name: string }[]; idempotencyKey: string }) {
  const [state, action] = useActionState(inviteUserAction, initial);
  return <form action={action} className="space-y-4" data-testid="invite-user-form">
    <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <Field label="Email"><input className={inputClass} name="email" type="email" required /></Field>
      <Field label="Full name"><input className={inputClass} name="fullName" required /></Field>
      <Field label="Role"><select className={inputClass} name="roleCode">{roles.map((role) => <option key={role.code} value={role.code}>{role.name}</option>)}</select></Field>
      <Field label="Contractor (required for contractor role)"><select className={inputClass} name="contractorId"><option value="">Management/no contractor scope</option>{contractors.map((contractor) => <option key={contractor.id} value={contractor.id}>{contractor.legal_name}</option>)}</select></Field>
    </div>
    <button className={buttonClass} type="submit">Create invitation</button>
    {state.message ? <div className="rounded-lg bg-slate-50 p-3 text-sm">{state.message}</div> : null}
    {state.inviteUrl ? <textarea readOnly className="h-20 w-full rounded-lg border border-border bg-amber-50 p-2 text-xs" value={state.inviteUrl} /> : null}
  </form>;
}
