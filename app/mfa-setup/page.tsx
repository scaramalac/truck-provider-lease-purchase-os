import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { confirmMfaAction, rotateMfaSecretAction } from '@/lib/actions/auth';
import { getSessionUser, SESSION_COOKIE } from '@/lib/auth/session';
import { query } from '@/lib/db';
import { decryptSecret, hashToken } from '@/lib/crypto';
import { totpUri } from '@/lib/mfa';
import { buttonClass, Card, Field, inputClass, Pill } from '@/components/ui/primitives';

type MfaEnrollmentProjection = {
  secret_package: string;
  confirmed_at: Date | string | null;
  disabled_at: Date | string | null;
  created_at: Date | string;
};

async function readSessionMfaEnrollment() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const result = await query<MfaEnrollmentProjection>(
    'select * from public.auth_mfa_enrollment_read($1)',
    [hashToken(token)]
  );
  return result.rows[0] ?? null;
}

export default async function MfaSetupPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const session = await getSessionUser();
  if (!session) redirect('/login');
  const enrollment = await readSessionMfaEnrollment();
  let secret: string | null = null;
  let setupPackageUnreadable = false;
  if (enrollment && !enrollment.confirmed_at) {
    try {
      secret = decryptSecret(enrollment.secret_package);
    } catch {
      setupPackageUnreadable = true;
    }
  }
  const uri = secret ? totpUri(secret, session.email) : null;
  const confirmed = Boolean(enrollment?.confirmed_at);
  return <main className="flex min-h-screen items-center justify-center p-4 sm:p-6">
    <Card className="w-full max-w-2xl" title="Multifactor authentication setup">
      <Pill tone="amber">Required before privileged access</Pill>
      {params.error ? <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">Invalid or missing setup information.</p> : null}
      {uri ? <>
        <p className="mt-4 text-sm text-muted">Add this otpauth URI to an authenticator application that supports manual entry. In production this should be rendered as a QR code or managed by the selected authentication provider.</p>
        <textarea readOnly className="mt-3 h-28 w-full rounded-lg border border-border bg-slate-50 p-3 text-xs" value={uri} aria-label="Authenticator setup URI" />
        <form action={confirmMfaAction} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1"><Field label="6-digit authenticator code"><input className={inputClass} name="code" inputMode="numeric" autoComplete="one-time-code" required /></Field></div>
          <button className={`${buttonClass} w-full sm:w-auto`} type="submit">Confirm MFA</button>
        </form>
      </> : confirmed ? <>
        <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">MFA is enrolled for this account. The confirmed authenticator secret is not redisplayed.</p>
        {!session.mfaVerified ? <form action={confirmMfaAction} className="mt-4 flex flex-col gap-3 rounded-lg border border-border p-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1"><Field label="Current 6-digit authenticator code"><input className={inputClass} name="code" inputMode="numeric" autoComplete="one-time-code" required /></Field></div>
          <button className={`${buttonClass} w-full sm:w-auto`} type="submit">Verify this session</button>
        </form> : null}
        <p className="mt-4 text-sm text-muted">Use rotation below with your password and current MFA code if enrollment must be replaced.</p>
      </> : <>
        <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{setupPackageUnreadable ? 'The existing unconfirmed setup package cannot be read.' : 'No authenticator secret has been created yet.'} Viewing this page does not create one; verify your current password below to generate setup material.</p>
        {setupPackageUnreadable ? <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">The existing unconfirmed setup package cannot be read. Rotate it with your current password.</p> : null}
      </>}
      <form action={rotateMfaSecretAction} className="mt-4 grid gap-3 rounded-lg border border-border p-3">
        <p className="text-xs text-muted">{enrollment ? 'Rotating MFA requires the current password and, once enabled, the current authenticator code.' : 'Initial enrollment requires the current password. The unconfirmed secret package is created only after password verification.'}</p>
        <Field label="Current password"><input className={inputClass} name="password" type="password" autoComplete="current-password" required /></Field>
        {session.mfaEnabled ? <Field label="Current MFA code"><input className={inputClass} name="otp" inputMode="numeric" autoComplete="one-time-code" required /></Field> : null}
        <button className={`${buttonClass} w-full sm:w-fit`} type="submit">{enrollment ? 'Generate a different setup secret' : 'Generate setup secret'}</button>
      </form>
    </Card>
  </main>;
}
