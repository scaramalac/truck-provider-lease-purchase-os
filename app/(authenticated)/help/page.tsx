import Link from 'next/link';
import { requireManagementContext } from '@/lib/auth/guard';
import { Card, Pill } from '@/components/ui/primitives';

const guides = [
  { title: 'Settlements', href: '/settlements', body: 'Prepare, review, approve and post synthetic weekly settlements. Confirm freight control totals, deduction bases, negative-settlement treatment and three-person separation before posting.' },
  { title: 'Escrow and reserves', href: '/escrow-reserves', body: 'Review contractor-owned principal, interest, maintenance and tire reserves. These balances are liabilities, not carrier revenue.' },
  { title: 'Ownership progress', href: '/ownership-progress', body: 'Track installments, principal, financing charges, early payoff, completion, termination, lien release and title-transfer status.' },
  { title: 'Ancillary revenue', href: '/ancillary-revenue', body: 'Use affirmative elections and approved price versions. Government and premium pass-throughs are not commercial profit.' },
  { title: 'Compliance workflows', href: '/compliance#workflows', body: 'Complete workflow deadlines with required evidence. In-app notifications are real; email/SMS delivery is not configured.' },
  { title: 'Legal documents', href: '/legal-documents', body: 'Review blank synthetic document versions, hashes, dependencies and approval blockers. They are not attorney-approved executable contracts.' },
  { title: 'Integrations', href: '/integrations', body: 'Validate synthetic Datatruck CSV files, control totals, duplicates and corrections. No live API or production write-back is configured.' },
  { title: 'Reports', href: '/reports', body: 'Use authorized audit search and CSV evidence exports. Spreadsheet formula values are escaped for safety.' }
] as const;

export default async function HelpPage() {
  await requireManagementContext();
  return <div className="space-y-6">
    <div><Pill tone="blue">Contextual help</Pill><h1 className="mt-3 text-3xl font-bold">How to use this synthetic workspace</h1><p className="mt-2 max-w-3xl text-sm text-muted">This environment uses synthetic data only. It does not activate real enrollment, execute contracts, move money, issue permits, purchase insurance, transfer titles, or write to production Datatruck.</p></div>
    <div className="grid gap-4 xl:grid-cols-2">{guides.map((guide) => <Card key={guide.href} title={guide.title}><p className="text-sm text-muted">{guide.body}</p><Link className="mt-3 inline-block text-sm font-semibold text-primary" href={guide.href}>Open {guide.title}</Link></Card>)}</div>
    <Card title="Critical operating rules"><ul className="list-disc space-y-2 pl-5 text-sm text-muted"><li>Preparer, approver and poster must be distinct where financial separation of duties applies.</li><li>Posted financial history is corrected through reversal/replacement records, never edited or deleted.</li><li>Contractor-owned escrow and reserve balances must not be treated as carrier revenue.</li><li>A charge shown as pending or modeled is not authorized merely because it appears in a calculator.</li><li>Insufficient-data KPI states mean evidence is missing; they are not zeros or favorable results.</li><li>Launch gates require evidence-backed legal, accounting, security, financial-control and management approvals.</li></ul></Card>
  </div>;
}
