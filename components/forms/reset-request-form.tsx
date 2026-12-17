'use client';

import { useActionState } from 'react';
import { requestPasswordResetAction, requestPublicPasswordResetAction, type ResetState } from '@/lib/actions/admin-users';
import { buttonClass, Field, inputClass } from '@/components/ui/primitives';

const initial: ResetState = { status: 'idle', message: '' };

export function ResetRequestForm({ administrative = false, idempotencyKey }: { administrative?: boolean; idempotencyKey: string }) {
  const [state, action] = useActionState(administrative ? requestPasswordResetAction : requestPublicPasswordResetAction, initial);
  return <form action={action} className="space-y-4" data-testid="password-reset-request-form">
    <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
    <Field label="Account email"><input className={inputClass} name="email" type="email" required /></Field>
    <button className={buttonClass} type="submit">Request reset</button>
    {state.message ? <div className="rounded-lg bg-slate-50 p-3 text-sm">{state.message}</div> : null}
    {state.resetUrl ? <textarea readOnly className="h-20 w-full rounded-lg border border-border bg-amber-50 p-2 text-xs" value={state.resetUrl} /> : null}
  </form>;
}
