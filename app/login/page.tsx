import { Truck, ShieldCheck, LockKeyhole } from 'lucide-react';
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
  return <main className="relative flex min-h-screen items-center justify-center overflow-hidden p-4 sm:p-6">
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgb(37_99_235/0.22),transparent_34%),radial-gradient(circle_at_85%_80%,rgb(124_58_237/0.18),transparent_32%)]" aria-hidden="true" />
    <div className="premium-panel relative grid w-full max-w-5xl overflow-hidden rounded-3xl shadow-elevated lg:grid-cols-[1fr_0.9fr]">
      <section className="hidden min-h-[620px] flex-col justify-between bg-gradient-to-br from-navy-900 via-blue-950 to-violet-950 p-10 text-white lg:flex">
        <div className="flex items-center gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 via-violet-500 to-cyan-400 shadow-glow"><Truck className="h-6 w-6" /></span><div><div className="text-lg font-bold tracking-tight">Truck Provider OS</div><div className="text-sm text-slate-300">Lease-purchase operations platform</div></div></div>
        <div><Pill tone="cyan">Synthetic beta workspace</Pill><h1 className="mt-5 max-w-md text-4xl font-bold tracking-tight">Financially controlled lease-purchase operations.</h1><p className="mt-4 max-w-md text-sm leading-7 text-slate-300">Executive intelligence, contractor settlements, equipment financing, escrow accounting and legal controls in one controlled operating system.</p></div>
        <div className="grid gap-3 text-sm text-slate-200"><div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-300" />Production execution remains blocked</div><div className="flex items-center gap-2"><LockKeyhole className="h-4 w-4 text-cyan-300" />MFA and scoped authorization enforced</div></div>
      </section>
      <section className="p-6 sm:p-10">
        <Pill tone="blue">Private synthetic-data development system</Pill>
        <h2 className="mt-4 text-3xl font-bold tracking-tight">Sign in</h2>
        <p className="mt-2 text-sm leading-6 text-muted">Production enrollment, binding execution, financial posting, escrow movement, and live integrations remain disabled.</p>
        {error ? <div className="mt-4 rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm font-medium text-danger" role="alert">{error}</div> : null}
        <form action={loginAction} className="mt-7 space-y-4">
          <Field label="Email"><input className={inputClass} name="email" type="email" autoComplete="email" required /></Field>
          <Field label="Password"><input className={inputClass} name="password" type="password" autoComplete="current-password" required /></Field>
          <Field label="MFA code, if enabled"><input className={inputClass} name="otp" inputMode="numeric" autoComplete="one-time-code" placeholder="6-digit code" /></Field>
          <button className={`${buttonClass} w-full`} type="submit">Sign in</button>
        </form>
        <p className="mt-5 text-xs leading-5 text-muted">Sessions expire and can be revoked. Privileged roles require MFA. Use synthetic data only.</p><p className="mt-3 text-sm"><a className="font-semibold text-primary hover:underline" href="/reset-password">Reset password</a></p>
      </section>
    </div>
  </main>;
}
