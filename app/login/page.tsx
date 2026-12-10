import { loginAction } from '@/lib/actions/auth';
import { buttonClass, Field, inputClass, Pill } from '@/components/ui/primitives';

const errors: Record<string, string> = {
  missing: 'Email and password are required.',
  invalid: 'Invalid email or password.',
  mfa: 'Invalid or missing multifactor authentication code.'
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const error = params.error ? errors[params.error] : null;
  return <main className="flex min-h-screen items-center justify-center p-6">
    <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-sm">
      <Pill tone="blue">Private synthetic-data development system</Pill>
      <h1 className="mt-4 text-2xl font-bold">Truck Provider Lease-Purchase OS</h1>
      <p className="mt-2 text-sm text-muted">Sign in to the Phase 2 foundation. Production enrollment, execution, financial posting, escrow movement, and integrations remain disabled.</p>
      {error ? <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</div> : null}
      <form action={loginAction} className="mt-6 space-y-4">
        <Field label="Email"><input className={inputClass} name="email" type="email" autoComplete="email" required /></Field>
        <Field label="Password"><input className={inputClass} name="password" type="password" autoComplete="current-password" required /></Field>
        <Field label="MFA code, if enabled"><input className={inputClass} name="otp" inputMode="numeric" autoComplete="one-time-code" placeholder="6-digit code" /></Field>
        <button className={buttonClass} type="submit">Sign in</button>
      </form>
      <p className="mt-5 text-xs text-muted">Sessions expire and can be revoked. Privileged roles require MFA. Use synthetic data only.</p><p className="mt-3 text-sm"><a className="text-primary" href="/reset-password">Reset password</a></p>
    </div>
  </main>;
}
