import { redirect } from 'next/navigation';
import { confirmMfaAction, rotateMfaSecretAction } from '@/lib/actions/auth';
import { getSessionUser } from '@/lib/auth/session';
import { query } from '@/lib/db';
import { decryptSecret } from '@/lib/crypto';
import { generateTotpSecret, totpUri } from '@/lib/mfa';
import { encryptSecret } from '@/lib/crypto';
import { buttonClass, Card, Field, inputClass, Pill } from '@/components/ui/primitives';

export default async function MfaSetupPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const session = await getSessionUser();
  if (!session) redirect('/login');
  const existing = await query<{ secret_ciphertext: string; confirmed_at: string | null }>('select secret_ciphertext,confirmed_at from mfa_enrollments where user_id=$1 and disabled_at is null order by created_at desc limit 1', [session.userId]);
  let row = existing.rows[0];
  if (!row) {
    const secret = generateTotpSecret();
    await query('insert into mfa_enrollments(user_id,secret_ciphertext) values($1,$2) on conflict(user_id) do nothing', [session.userId, encryptSecret(secret)]);
    const created = await query<{ secret_ciphertext: string; confirmed_at: string | null }>('select secret_ciphertext,confirmed_at from mfa_enrollments where user_id=$1 and disabled_at is null order by created_at desc limit 1', [session.userId]);
    if (!created.rows[0]) throw new Error('MFA enrollment could not be initialized');
    row = created.rows[0];
  }
  const secret = row.confirmed_at ? null : decryptSecret(row.secret_ciphertext);
  const uri = secret ? totpUri(secret, session.email) : null;
  return <main className="flex min-h-screen items-center justify-center p-6">
    <Card className="w-full max-w-2xl" title="Multifactor authentication setup">
      <Pill tone="amber">Required before privileged access</Pill>
      {params.error ? <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">Invalid or missing setup information.</p> : null}
      {uri ? <>
        <p className="mt-4 text-sm text-muted">Add this otpauth URI to an authenticator application that supports manual entry. In production this should be rendered as a QR code or managed by the selected authentication provider.</p>
        <textarea readOnly className="mt-3 h-28 w-full rounded-lg border border-border bg-slate-50 p-3 text-xs" value={uri} />
        <form action={confirmMfaAction} className="mt-4 flex gap-3">
          <Field label="6-digit authenticator code"><input className={inputClass} name="code" inputMode="numeric" required /></Field>
          <button className={buttonClass} type="submit">Confirm MFA</button>
        </form>
      </> : <>
        <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">MFA is enrolled for this account. The confirmed authenticator secret is not redisplayed.</p>
        {!session.mfaVerified ? <form action={confirmMfaAction} className="mt-4 flex gap-3 rounded-lg border border-border p-3">
          <Field label="Current 6-digit authenticator code"><input className={inputClass} name="code" inputMode="numeric" autoComplete="one-time-code" required /></Field>
          <button className={buttonClass} type="submit">Verify this session</button>
        </form> : null}
        <p className="mt-4 text-sm text-muted">Use rotation below with your password and current MFA code if enrollment must be replaced.</p>
      </>}
      <form action={rotateMfaSecretAction} className="mt-4 grid gap-3 rounded-lg border border-border p-3">
        <p className="text-xs text-muted">Rotating MFA requires the current password and, once enabled, the current authenticator code.</p>
        <Field label="Current password"><input className={inputClass} name="password" type="password" autoComplete="current-password" required /></Field>
        {session.mfaEnabled ? <Field label="Current MFA code"><input className={inputClass} name="otp" inputMode="numeric" autoComplete="one-time-code" required /></Field> : null}
        <button className="text-left text-sm text-primary" type="submit">Generate a different setup secret</button>
      </form>
    </Card>
  </main>;
}
