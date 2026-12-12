import Link from 'next/link';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { buttonClass, Card, DataTable, Field, inputClass, MetricCard, PageHeader, Pill, secondaryButtonClass } from '@/components/ui/primitives';
import { recordPerformanceQualificationStatusAction } from '@/lib/actions/performance-operations';

export default async function PerformanceScreeningPage() {
  const context = await requireManagementContext('performance.screening.review');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    await db.query(
      `insert into performance_access_logs(organization_id,actor_user_id,actor_type,purpose,resource_type,access_type)
       values($1,$2,'management','restricted qualification workspace review for synthetic fleet status management','performance_qualification_workspace','screening_review')`,
      [context.organizationId, context.session.userId]
    );
    const drivers = await db.query<{ id: string; display_name: string; driver_type: string; legal_name: string | null }>(
      `select d.id,d.display_name,d.driver_type,c.legal_name from performance_drivers d left join contractors c on c.id=d.contractor_id and c.organization_id=d.organization_id where d.organization_id=$1 order by d.display_name limit 100`,
      [context.organizationId]
    );
    const statuses = await db.query<{ id: string; driver_id: string; display_name: string; legal_name: string | null; status: string; effective_from: string; effective_to: string | null; reason: string; license_expiration: string | null; medical_qualification_status: string | null; clearinghouse_status: string | null; access_purpose: string | null }>(
      `select qs.id,qs.driver_id,d.display_name,c.legal_name,qs.status,qs.effective_from::text,qs.effective_to::text,qs.reason,qs.license_expiration::text,qs.medical_qualification_status,qs.clearinghouse_status,qs.access_purpose
       from performance_qualification_statuses qs join performance_drivers d on d.id=qs.driver_id and d.organization_id=qs.organization_id left join contractors c on c.id=d.contractor_id and c.organization_id=d.organization_id
       where qs.organization_id=$1 order by qs.effective_from desc,qs.created_at desc limit 120`,
      [context.organizationId]
    );
    const access = await db.query<{ created_at: string; purpose: string; access_type: string; resource_type: string }>(
      `select created_at::text,purpose,access_type,resource_type from performance_access_logs where organization_id=$1 order by created_at desc limit 20`, [context.organizationId]
    );
    const counts = await db.query<{ review: string; restricted: string; ineligible: string; total: string }>(
      `select count(*) filter (where status='qualification_review_required')::text review,count(*) filter (where status='temporarily_restricted')::text restricted,count(*) filter (where status='legally_ineligible_to_operate')::text ineligible,count(*)::text total from performance_qualification_statuses where organization_id=$1`, [context.organizationId]
    );
    return { drivers: drivers.rows, statuses: statuses.rows, access: access.rows, counts: counts.rows[0]! };
  });

  return <div className="space-y-7">
    <PageHeader
      eyebrow={<><Pill tone="red">Restricted qualification workspace</Pill><Pill tone="amber">No raw PSP/MVR storage</Pill></>}
      title="Driver qualification and screening status"
      description="Purpose-limited qualification status management. This workspace stores status metadata only; raw MVR, PSP, CDL images, medical details and pre-employment screening reports must remain outside the ongoing scorecard database."
      actions={<Link className={secondaryButtonClass} href="/performance"><ArrowLeft className="h-4 w-4" />Fleet command center</Link>}
    />
    <div className="rounded-2xl border border-danger/25 bg-danger/10 p-4 text-sm text-muted"><span className="font-semibold text-foreground">Permissible-use boundary:</span> PSP information is limited to lawful pre-employment screening and cannot enter ongoing scoring. Every workspace view and status record is access-logged. A numerical score never overrides mandatory regulatory eligibility restrictions.</div>

    <section className="grid gap-4 md:grid-cols-4">
      <MetricCard label="Status records" value={data.counts.total} detail="restricted metadata records" tone="blue" icon={<ShieldAlert className="h-5 w-5" />} />
      <MetricCard label="Review required" value={data.counts.review} detail="manual qualification review queue" tone="amber" icon={<ShieldAlert className="h-5 w-5" />} />
      <MetricCard label="Temporary restrictions" value={data.counts.restricted} detail="operational restriction status records" tone="red" icon={<ShieldAlert className="h-5 w-5" />} />
      <MetricCard label="Legal ineligibility" value={data.counts.ineligible} detail="must be enforced independently of score" tone="red" icon={<ShieldAlert className="h-5 w-5" />} />
    </section>

    <section className="grid gap-5 xl:grid-cols-[.85fr_1.15fr]">
      <Card title="Record qualification status" subtitle="Use status metadata only. Do not upload or paste raw screening reports, medical details or personal identifiers.">
        <form action={recordPerformanceQualificationStatusAction} className="grid gap-4">
          <Field label="Driver"><select name="driverId" required className={inputClass}>{data.drivers.map((driver) => <option key={driver.id} value={driver.id}>{driver.display_name} · {driver.driver_type.replaceAll('_',' ')} · {driver.legal_name ?? 'unassigned'}</option>)}</select></Field>
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Status"><select name="status" required className={inputClass}>{['qualified','qualification_review_required','temporarily_restricted','legally_ineligible_to_operate'].map((value) => <option key={value} value={value}>{value.replaceAll('_',' ')}</option>)}</select></Field><Field label="Effective from"><input id="effectiveFrom" name="effectiveFrom" type="date" required className={inputClass} /></Field></div>
          <div className="grid gap-4 sm:grid-cols-3"><Field label="License expiration"><input id="licenseExpiration" name="licenseExpiration" type="date" className={inputClass} /></Field><Field label="Medical qualification status"><select name="medicalQualificationStatus" className={inputClass} defaultValue="unknown">{['current','expiring','expired','unknown'].map((value) => <option key={value} value={value}>{value}</option>)}</select></Field><Field label="Clearinghouse status"><select name="clearinghouseStatus" className={inputClass} defaultValue="unknown">{['not_applicable','clear','limited_query_required','full_query_required','prohibited','unknown'].map((value) => <option key={value} value={value}>{value.replaceAll('_',' ')}</option>)}</select></Field></div>
          <Field label="Reason / evidence summary"><textarea id="reason" name="reason" required minLength={10} className={inputClass} placeholder="Document objective status evidence without medical details or raw screening report content" /></Field>
          <Field label="Access purpose"><textarea id="accessPurpose" name="accessPurpose" required minLength={10} className={inputClass} placeholder="Purpose-limited qualification review" /></Field>
          <button className={buttonClass} type="submit">Record restricted status</button>
        </form>
      </Card>
      <Card title="Current qualification status history" subtitle="Management-only RLS protects these records from contractor portal access.">
        <DataTable caption="Qualification status history" tableKey="performance-qualification-statuses" headers={['Driver','Status','Effective','License / medical / clearinghouse','Reason / purpose']} rows={data.statuses.map((row) => [
          <span key={`${row.id}-driver`}><span className="font-semibold">{row.display_name}</span><span className="block text-xs text-muted">{row.legal_name ?? 'unassigned'}</span></span>,
          <Pill key={`${row.id}-status`} tone={row.status === 'qualified' ? 'green' : row.status === 'qualification_review_required' ? 'amber' : 'red'}>{row.status.replaceAll('_',' ')}</Pill>,
          `${row.effective_from}${row.effective_to ? ` – ${row.effective_to}` : ''}`,
          `${row.license_expiration ?? '—'} / ${row.medical_qualification_status ?? '—'} / ${row.clearinghouse_status?.replaceAll('_',' ') ?? '—'}`,
          <span key={`${row.id}-reason`} className="block max-w-lg text-xs leading-5 text-muted">{row.reason}<br />Purpose: {row.access_purpose ?? 'not recorded'}</span>
        ])} />
      </Card>
    </section>

    <Card title="Restricted access log" subtitle="Append-only purpose and access evidence. Logs are not editable through the interface.">
      <DataTable caption="Performance restricted access logs" tableKey="performance-access-logs" headers={['Time','Access type','Resource','Purpose']} rows={data.access.map((row, index) => [row.created_at.slice(0,19).replace('T',' '), row.access_type.replaceAll('_',' '), row.resource_type.replaceAll('_',' '), <span key={`access-${index}`} className="text-xs text-muted">{row.purpose}</span>])} />
    </Card>
  </div>;
}
