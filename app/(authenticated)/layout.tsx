import Link from 'next/link';
import { logoutAction } from '@/lib/actions/auth';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { NavLink, Pill } from '@/components/ui/primitives';

const navigation = [
  ['Executive Dashboard', '/dashboard', 'dashboard.executive.read'],
  ['Management UAT', '/uat', 'dashboard.executive.read'],
  ['Contractors', '/contractors', 'contractor.read'],
  ['Equipment', '/equipment', 'equipment.read'],
  ['Lease Agreements', '/lease-agreements', 'contracts.read'],
  ['Ownership Progress', '/ownership-progress', 'purchase.read'],
  ['Equipment Financing', '/equipment-financing', 'purchase.read'],
  ['Profitability', '/profitability', 'finance.profitability.read'],
  ['Ancillary Revenue', '/ancillary-revenue', 'ancillary.read'],
  ['Settlements', '/settlements', 'settlement.read'],
  ['Escrow and Reserves', '/escrow-reserves', 'escrow.read'],
  ['Operating KPIs', '/operating-kpis', 'operations.kpi.read'],
  ['Compliance', '/compliance', 'launch_gate.read'],
  ['Disputes', '/disputes', 'dispute.read'],
  ['Legal Documents', '/legal-documents', 'documents.read'],
  ['Reports', '/reports', 'audit.read_scoped'],
  ['Integrations', '/integrations', 'integrations.manage'],
  ['Administration', '/administration', 'users.manage']
] as const;

export default async function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const context = await requireManagementContext();
  if (context.session.mfaRequired && !context.session.mfaVerified) {
    return <main className="flex min-h-screen items-center justify-center p-6"><div className="max-w-lg rounded-xl border border-border bg-card p-8 text-center shadow-sm"><Pill tone="amber">MFA required</Pill><h1 className="mt-4 text-2xl font-bold">Multifactor authentication is required</h1><p className="mt-3 text-sm text-muted">This privileged account cannot access management records until MFA is enrolled and verified.</p><Link className="mt-5 inline-block rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white" href="/mfa-setup">Set up MFA</Link></div></main>;
  }
  const unread = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query<{ count: string }>('select count(*)::text count from notifications where recipient_user_id=$1 and read_at is null', [context.session.userId]));
  return <div className="min-h-screen lg:flex">
    <aside className="bg-slate-950 text-white lg:fixed lg:inset-y-0 lg:w-72 lg:overflow-y-auto">
      <div className="border-b border-slate-800 p-5">
        <div className="text-lg font-bold">Truck Provider OS</div>
        <div className="mt-1 text-xs text-slate-400">{context.organizationName}</div>
        <div className="mt-3 flex flex-wrap gap-2"><Pill tone="blue">{process.env.APP_ENV ?? 'development'}</Pill><Pill tone="amber">synthetic data</Pill></div>
      </div>
      <nav className="grid grid-cols-2 gap-1 p-3 lg:grid-cols-1">
        {navigation.filter(([, , permission]) => context.permissions.has(permission)).map(([label, href]) => <NavLink key={href} href={href} label={label} />)}
      </nav>
    </aside>
    <div className="min-w-0 flex-1 lg:pl-72">
      <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border bg-white/95 px-4 py-3 backdrop-blur sm:px-5">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{context.session.fullName}</div>
          <div className="truncate text-xs text-muted">Roles: {context.roles.join(', ') || 'none'}</div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2">
          <Link href="/select-organization" className="text-sm text-primary">Organization</Link>
          <Link href="/help" className="text-sm text-primary">Help</Link>
          <Link href="/compliance#workflows" className="text-sm text-primary">Notifications{Number(unread.rows[0]?.count ?? 0) ? ` (${unread.rows[0]!.count})` : ''}</Link>
          <Link href="/portal" className="text-sm text-primary">Contractor portal</Link>
          <form action={logoutAction}><button className="rounded-lg border border-border px-3 py-1.5 text-sm" type="submit">Sign out</button></form>
        </div>
      </header>
      <main className="p-5 lg:p-8">{children}</main>
    </div>
  </div>;
}
