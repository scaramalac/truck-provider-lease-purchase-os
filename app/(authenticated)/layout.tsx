import Link from 'next/link';
import { logoutAction } from '@/lib/actions/auth';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { Pill } from '@/components/ui/primitives';
import { AppShell, type ShellNavSection } from '@/components/shell/app-shell';

// authenticated surfaces are session-bound per-request renderers — never prerendered at build time
export const dynamic = 'force-dynamic';

const navigation: ShellNavSection[] = [
  {
    title: 'Executive Intelligence',
    items: [
      { label: 'Executive Dashboard', href: '/dashboard', description: 'Business intelligence command center' },
      { label: 'Profitability', href: '/profitability', description: 'Financial scenarios and margin planning' },
      { label: 'Operating KPIs', href: '/operating-kpis', description: 'Operational performance and cohort evidence' },
      { label: 'Performance Intelligence', href: '/performance', description: 'Driver and contractor scorecard command center' },
      { label: 'Intelligence Plane', href: '/intelligence', description: 'Canon intelligence read-model surfaces — synthetic, read-only' },
      { label: 'Reports', href: '/reports', description: 'Financial and compliance exports' }
    ]
  },
  {
    title: 'Contractors and Operations',
    items: [
      { label: 'Contractors', href: '/contractors', description: 'Contractor lifecycle and profiles' },
      { label: 'Operations Readiness', href: '/operations', description: 'Acceptance, pilot and scaling workflows' },
      { label: 'Equipment', href: '/equipment', description: 'Tractors, trailers and assignments' },
      { label: 'Ownership Progress', href: '/ownership-progress', description: 'Purchase schedules and payoff milestones' },
      { label: 'Lease Agreements', href: '/lease-agreements', description: 'Contract lifecycle and preparation' },
      { label: 'Disputes', href: '/disputes', description: 'Settlement and operational dispute handling' }
    ]
  },
  {
    title: 'Financial Management',
    items: [
      { label: 'Settlements', href: '/settlements', description: 'Settlement generation and reconciliation' },
      { label: 'Escrow and Reserves', href: '/escrow-reserves', description: 'Contractor-owned funds and interest' },
      { label: 'Equipment Financing', href: '/equipment-financing', description: 'In-house financing portfolio' },
      { label: 'Ancillary Revenue', href: '/ancillary-revenue', description: 'Optional services and entity profitability' }
    ]
  },
  {
    title: 'Legal and Compliance',
    items: [
      { label: 'Legal Documents', href: '/legal-documents', description: 'Controlled templates and approvals' },
      { label: 'Legal Workflows', href: '/legal-workflows', description: 'Contractor signing lifecycle and document matrix' },
      { label: 'Compliance', href: '/compliance', description: 'Launch gates, controls and workflows' },
      { label: 'Management Decisions', href: '/administration/decisions', description: 'Unresolved legal and business decisions' }
    ]
  },
  {
    title: 'Platform Administration',
    items: [
      { label: 'Integrations', href: '/integrations', description: 'Synthetic import/export provider controls' },
      { label: 'Administration', href: '/administration', description: 'Users, configuration and security controls' },
      { label: 'Management UAT', href: '/uat', description: 'Interactive synthetic acceptance walkthrough' }
    ]
  }
];

const permissions: Record<string, string> = {
  '/dashboard': 'dashboard.executive.read',
  '/uat': 'dashboard.executive.read',
  '/contractors': 'contractor.read',
  '/equipment': 'equipment.read',
  '/lease-agreements': 'contracts.read',
  '/ownership-progress': 'purchase.read',
  '/equipment-financing': 'purchase.read',
  '/profitability': 'finance.profitability.read',
  '/ancillary-revenue': 'ancillary.read',
  '/settlements': 'settlement.read',
  '/escrow-reserves': 'escrow.read',
  '/operating-kpis': 'operations.kpi.read',
  '/operations': 'operations.kpi.read',
  '/performance': 'performance.read',
  '/intelligence': 'dashboard.executive.read',
  '/compliance': 'launch_gate.read',
  '/disputes': 'dispute.read',
  '/legal-documents': 'documents.read',
  '/legal-workflows': 'legal.workflow.read',
  '/reports': 'audit.read_scoped',
  '/integrations': 'integrations.manage',
  '/administration': 'users.manage',
  '/administration/decisions': 'decisions.manage'
};

export default async function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const context = await requireManagementContext();
  if (context.session.mfaRequired && !context.session.mfaVerified) {
    return <main className="flex min-h-screen items-center justify-center p-6"><div className="premium-panel max-w-lg rounded-2xl p-8 text-center"><Pill tone="amber">MFA required</Pill><h1 className="mt-4 text-2xl font-bold">Multifactor authentication is required</h1><p className="mt-3 text-sm text-muted">This privileged account cannot access management records until MFA is enrolled and verified.</p><Link className="mt-5 inline-flex rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-glow" href="/mfa-setup">Set up MFA</Link></div></main>;
  }
  const unread = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query<{ count: string }>('select count(*)::text count from notifications where recipient_user_id=$1 and read_at is null', [context.session.userId]));
  const visibleNavigation = navigation.map((section) => ({
    ...section,
    items: section.items.filter((item) => context.permissions.has(permissions[item.href] ?? ''))
  })).filter((section) => section.items.length > 0);
  const homeHref = context.permissions.has('dashboard.executive.read') ? '/dashboard' : visibleNavigation[0]?.items[0]?.href ?? '/help';
  const logoutControl = <form action={logoutAction}><button className="w-full rounded-xl border border-border bg-panel px-3 py-2 text-sm font-semibold text-foreground transition hover:border-danger/40 hover:text-danger" type="submit">Sign out</button></form>;
  return <AppShell organizationName={context.organizationName ?? 'Truck Provider LLC'} userName={context.session.fullName} roles={context.roles} environment={process.env.APP_ENV ?? 'development'} unreadCount={Number(unread.rows[0]?.count ?? 0)} navSections={visibleNavigation} homeHref={homeHref} logoutControl={logoutControl}>{children}</AppShell>;
}
