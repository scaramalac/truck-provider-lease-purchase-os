import { randomUUID } from 'node:crypto';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import {
  activateSyntheticContractorAction, completeOnboardingTaskAction, reviewContractorApplicationAction,
  recordContractorLifecycleTransitionAction, submitContractorApplicationAction, upsertComplianceRecordAction, verifyComplianceRecordAction
} from '@/lib/actions/lifecycle';
import { effectiveComplianceStatus, verificationAgeText } from '@/lib/compliance-display';
import { isUuidString } from '@/lib/validation-guards';
import { buttonClass, Card, DataTable, Field, inputClass, MetricCard, PageHeader, Pill } from '@/components/ui/primitives';
import { ContractorDirectory } from '@/components/contractors/contractor-directory';
import { AlertTriangle, ClipboardCheck, FileCheck2, UserRoundCheck, UsersRound } from 'lucide-react';

export default async function ContractorsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const context = await requireManagementContext('contractor.read');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const contractors = await db.query(`select c.id,c.legal_name,c.email,c.phone,c.status,c.synthetic,c.onboarding_started_at::text,c.activated_at::text,c.terminated_at::text,c.created_at::text,
      coalesce((select count(*) from equipment_assignments ea where ea.contractor_id=c.id and ea.organization_id=c.organization_id and ea.status='active'),0)::text active_equipment_count,
      coalesce((select count(*) from contractor_disputes d where d.contractor_id=c.id and d.organization_id=c.organization_id and d.status in ('open','under_review','resolution_proposed')),0)::text open_dispute_count,
      coalesce((select count(*) from contractor_compliance_records r where r.contractor_id=c.id and r.organization_id=c.organization_id and r.expiration_date is not null and r.expiration_date <= current_date + interval '45 days'),0)::text expiring_compliance_count,
      coalesce((select count(*) from contract_instances ci where ci.contractor_id=c.id and ci.organization_id=c.organization_id and ci.status='executed'),0)::text active_contract_count
      from contractors c order by c.created_at desc`);
    const applications = await db.query(`select ca.id,ca.contractor_id,c.legal_name,ca.application_number,ca.status,ca.business_entity_type,ca.dot_number,ca.mc_number,ca.years_experience,ca.program_interest,ca.submitted_at::text,ca.reviewed_at::text from contractor_applications ca join contractors c on c.id=ca.contractor_id and c.organization_id=ca.organization_id order by ca.submitted_at desc limit 50`);
    const applicationsCount = await db.query(`select count(*)::text as total from contractor_applications ca join contractors c on c.id=ca.contractor_id and c.organization_id=ca.organization_id`);
    const tasks = await db.query(`select t.id,c.legal_name,t.task_type,t.title,t.status,t.required_document_type,t.due_at::text,t.completed_at::text from contractor_onboarding_tasks t join contractors c on c.id=t.contractor_id and c.organization_id=t.organization_id order by t.created_at desc limit 100`);
    const tasksCount = await db.query(`select count(*)::text as total from contractor_onboarding_tasks t join contractors c on c.id=t.contractor_id and c.organization_id=t.organization_id`);
    const compliance = await db.query(`select r.id,c.legal_name,r.record_type,r.status,r.identifier,r.effective_date::text,r.expiration_date::text,r.verified_at::text from contractor_compliance_records r join contractors c on c.id=r.contractor_id and c.organization_id=r.organization_id order by r.created_at desc limit 100`);
    const complianceCount = await db.query(`select count(*)::text as total from contractor_compliance_records r join contractors c on c.id=r.contractor_id and c.organization_id=r.organization_id`);
    const events = await db.query(`select c.legal_name,e.event_type,e.occurred_at::text,e.payload from contractor_lifecycle_events e join contractors c on c.id=e.contractor_id and c.organization_id=e.organization_id order by e.occurred_at desc limit 50`);
    const eventsCount = await db.query(`select count(*)::text as total from contractor_lifecycle_events e join contractors c on c.id=e.contractor_id and c.organization_id=e.organization_id`);
    const applicationsTotal = Number(applicationsCount.rows[0]?.total ?? 0);
    const tasksTotal = Number(tasksCount.rows[0]?.total ?? 0);
    const complianceTotal = Number(complianceCount.rows[0]?.total ?? 0);
    const eventsTotal = Number(eventsCount.rows[0]?.total ?? 0);
    const uuidParam = (key: string) => typeof params[key] === 'string' && isUuidString(params[key]) ? params[key]! : null;
    const contractorRef = uuidParam('contractor');
    const applicationRef = uuidParam('application');
    const applicationReviewedRef = uuidParam('applicationReviewed');
    const reviewedDecision = typeof params.decision === 'string' ? params.decision : '';
    const taskCompletedRef = uuidParam('taskCompleted');
    const complianceRecordRef = uuidParam('complianceRecord');
    const complianceVerifiedRef = uuidParam('complianceVerified');
    const contractorActivatedRef = uuidParam('contractorActivated');
    const lifecycleEventRef = uuidParam('lifecycleEvent');
    const contractorVerified = contractorRef ? (await db.query(`select id from contractors where id=$1 and organization_id=$2 limit 1`, [contractorRef, context.organizationId])).rows.length > 0 : false;
    const applicationVerified = applicationRef ? (await db.query(`select id from contractor_applications where id=$1 and organization_id=$2 limit 1`, [applicationRef, context.organizationId])).rows.length > 0 : false;
    const applicationReviewedVerified = applicationReviewedRef && reviewedDecision ? (await db.query(`select id from contractor_applications where id=$1 and organization_id=$2 and status=$3 limit 1`, [applicationReviewedRef, context.organizationId, reviewedDecision])).rows.length > 0 : false;
    const taskCompletedVerified = taskCompletedRef ? (await db.query(`select id from contractor_onboarding_tasks where id=$1 and organization_id=$2 and status='completed' limit 1`, [taskCompletedRef, context.organizationId])).rows.length > 0 : false;
    const complianceRecordVerified = complianceRecordRef ? (await db.query(`select id from contractor_compliance_records where id=$1 and organization_id=$2 limit 1`, [complianceRecordRef, context.organizationId])).rows.length > 0 : false;
    const complianceVerified = complianceVerifiedRef ? (await db.query(`select id from contractor_compliance_records where id=$1 and organization_id=$2 and status='verified' limit 1`, [complianceVerifiedRef, context.organizationId])).rows.length > 0 : false;
    const contractorActivatedVerified = contractorActivatedRef ? (await db.query(`select id from contractors where id=$1 and organization_id=$2 and status='active' limit 1`, [contractorActivatedRef, context.organizationId])).rows.length > 0 : false;
    const lifecycleEventVerified = lifecycleEventRef ? (await db.query(`select id from contractor_lifecycle_events where id=$1 and organization_id=$2 limit 1`, [lifecycleEventRef, context.organizationId])).rows.length > 0 : false;
    return {
      contractors: contractors.rows,
      applications: applications.rows,
      applicationsTotalCount: applicationsTotal > 0 || applications.rows.length === 0 ? applicationsTotal : undefined,
      tasks: tasks.rows,
      tasksTotalCount: tasksTotal > 0 || tasks.rows.length === 0 ? tasksTotal : undefined,
      compliance: compliance.rows,
      complianceTotalCount: complianceTotal > 0 || compliance.rows.length === 0 ? complianceTotal : undefined,
      events: events.rows,
      eventsTotalCount: eventsTotal > 0 || events.rows.length === 0 ? eventsTotal : undefined,
      contractorVerified,
      applicationVerified,
      applicationReviewedVerified,
      taskCompletedVerified,
      complianceRecordVerified,
      complianceVerified,
      contractorActivatedVerified,
      lifecycleEventVerified
    };
  });
  const canReadDisputes = context.permissions.has('dispute.read');
  const directoryRows = data.contractors.map((row) => ({ ...row, open_dispute_count: canReadDisputes ? row.open_dispute_count : '0' }));
  const metrics = {
    total: data.contractors.length,
    active: data.contractors.filter((row) => row.status === 'active').length,
    onboarding: data.contractors.filter((row) => row.status === 'onboarding').length,
    attention: data.contractors.reduce((sum, row) => sum + (canReadDisputes ? Number(row.open_dispute_count) : 0) + Number(row.expiring_compliance_count), 0),
    executed: data.contractors.reduce((sum, row) => sum + Number(row.active_contract_count), 0)
  };

  return <div className="space-y-6">
    <PageHeader
      eyebrow={<Pill tone="amber">Synthetic lifecycle records only — real enrollment disabled</Pill>}
      title="Contractor lifecycle management"
      description="Application, qualification, onboarding, compliance records, program selection, activation status, disputes, termination and post-title lifecycle are tracked without authorizing real contractor enrollment."
    />
    {params.error ? <p className="rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-foreground">{params.error === 'invalid-application' ? 'Application rejected. Check required fields, email format, experience, program selection, and one-time request key.' : params.error === 'application-idempotency-conflict' ? 'Application rejected: this one-time request key was already used with different application details.' : params.error === 'invalid-application-transition' ? 'Application review rejected because the application is already in a later or terminal state.' : params.error === 'invalid-lifecycle-transition' ? 'Lifecycle transition rejected. The transition is not valid from the contractor\'s current state.' : 'This action\'s outcome could not be confirmed. The write may or may not have completed — verify the contractor record on this page before retrying.'}</p> : null}
    {params.duplicate === 'application' ? <p className="rounded-2xl border border-primary/30 bg-primary/10 p-3 text-sm text-foreground">Duplicate application retry recognized. The original application and lifecycle event were preserved without a second contractor record.</p> : null}
    {data.contractorVerified ? <p className="rounded-2xl border border-success/30 bg-success/10 p-3 text-sm text-foreground">Contractor record created.</p> : null}
    {data.applicationVerified ? <p className="rounded-2xl border border-success/30 bg-success/10 p-3 text-sm text-foreground">Contractor application recorded.</p> : null}
    {data.applicationReviewedVerified ? <p className="rounded-2xl border border-success/30 bg-success/10 p-3 text-sm text-foreground">Application review state is recorded on the exact application.</p> : null}
    {data.taskCompletedVerified ? <p className="rounded-2xl border border-success/30 bg-success/10 p-3 text-sm text-foreground">Onboarding task completion is recorded.</p> : null}
    {data.complianceRecordVerified ? <p className="rounded-2xl border border-success/30 bg-success/10 p-3 text-sm text-foreground">Compliance record created.</p> : null}
    {data.complianceVerified ? <p className="rounded-2xl border border-success/30 bg-success/10 p-3 text-sm text-foreground">Compliance record verification is recorded.</p> : null}
    {data.contractorActivatedVerified ? <p className="rounded-2xl border border-success/30 bg-success/10 p-3 text-sm text-foreground">Synthetic contractor activation is recorded.</p> : null}
    {data.lifecycleEventVerified ? <p className="rounded-2xl border border-success/30 bg-success/10 p-3 text-sm text-foreground">Contractor lifecycle transition event recorded.</p> : null}

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      <MetricCard label="Contractors" value={metrics.total} detail="all synthetic lifecycle records" tone="blue" icon={<UsersRound className="h-5 w-5" />} />
      <MetricCard label="Active" value={metrics.active} detail="activated contractor businesses" tone="green" icon={<UserRoundCheck className="h-5 w-5" />} />
      <MetricCard label="Onboarding" value={metrics.onboarding} detail="in onboarding workflow" tone="amber" icon={<ClipboardCheck className="h-5 w-5" />} />
      <MetricCard label="Executed agreements" value={metrics.executed} detail="synthetic executed contract instances" tone="violet" icon={<FileCheck2 className="h-5 w-5" />} />
      <MetricCard label="Attention indicators" value={metrics.attention} detail={canReadDisputes ? 'open disputes plus compliance expiring within 45 days' : 'compliance expiring within 45 days; dispute counts restricted'} tone="red" icon={<AlertTriangle className="h-5 w-5" />} />
    </div>

    <ContractorDirectory rows={directoryRows} />

    <Card title="Submit synthetic contractor application">
      <form action={submitContractorApplicationAction} className="grid gap-4 md:grid-cols-4 xl:grid-cols-5"><input type="hidden" name="organizationId" value={context.organizationId} /><input type="hidden" name="submissionKey" value={randomUUID()} />
        <Field label="Legal name"><input className={inputClass} name="legalName" required /></Field>
        <Field label="Email"><input className={inputClass} name="email" type="email" /></Field>
        <Field label="Phone"><input className={inputClass} name="phone" /></Field>
        <Field label="Entity type"><input className={inputClass} name="businessEntityType" placeholder="LLC / corporation" /></Field>
        <Field label="DOT number"><input className={inputClass} name="dotNumber" /></Field>
        <Field label="MC number"><input className={inputClass} name="mcNumber" /></Field>
        <Field label="Years experience"><input className={inputClass} name="yearsExperience" type="number" min="0" step="0.5" /></Field>
        <Field label="Program interest"><select className={inputClass} name="programInterest"><option value="">Undecided</option><option value="A_OWNER">Contractor-owned trailer</option><option value="B_STANDARD">Standard rental</option><option value="C_NEWER">Newer-model rental</option><option value="D_INCLUSIVE">Trailer-inclusive</option></select></Field>
        <Field label="Financial disclosure notes"><input className={inputClass} name="disclosureNotes" placeholder="Synthetic notes only" /></Field>
        <div className="flex items-end"><button className={buttonClass} type="submit">Submit application</button></div>
      </form>
    </Card>

    <div className="grid gap-4 xl:grid-cols-2">
      <Card title="Applications and qualification">
        <DataTable totalCount={data.applicationsTotalCount} headers={['Application', 'Contractor', 'Status', 'DOT/MC', 'Program', 'Submitted', 'Review actions']} rows={data.applications.map((row) => [
          row.application_number, row.legal_name, <Pill key="s" tone={row.status === 'rejected' ? 'red' : row.status === 'submitted' ? 'amber' : 'green'}>{row.status}</Pill>, `${row.dot_number ?? '—'} / ${row.mc_number ?? '—'}`, row.program_interest ?? '—', row.submitted_at,
          <form key="review" action={reviewContractorApplicationAction} className="flex flex-wrap gap-1"><input type="hidden" name="applicationId" value={row.id} /><select aria-label="Application review decision" className="input-compact" name="decision" defaultValue="qualified"><option value="qualified">Qualify</option><option value="approved">Approve</option><option value="onboarding">Start onboarding</option><option value="rejected">Reject</option></select><button className="rounded bg-slate-800 px-2 py-1 text-xs text-white" type="submit">Apply</button></form>
        ])} />
      </Card>
      <Card title="Contractor master records">
        <DataTable headers={['Legal name', 'Contact', 'Lifecycle status', 'Onboarding', 'Activated', 'Synthetic activation']} rows={data.contractors.map((row) => [
          row.legal_name, `${row.email ?? '—'} ${row.phone ?? ''}`, <Pill key="status" tone="blue">{row.status}</Pill>, row.onboarding_started_at ?? '—', row.activated_at ?? '—',
          row.status === 'onboarding' ? <form key="activate" action={activateSyntheticContractorAction}><input type="hidden" name="contractorId" value={row.id} /><button className="rounded bg-emerald-700 px-2 py-1 text-xs text-white" type="submit">Activate when tasks complete</button></form> : '—'
        ])} />
      </Card>
    </div>

    <div className="grid gap-4 xl:grid-cols-2">
      <Card title="Onboarding checklist">
        <DataTable totalCount={data.tasksTotalCount} headers={['Contractor', 'Task', 'Type', 'Status', 'Due', 'Complete']} rows={data.tasks.map((row) => [
          row.legal_name, row.title, row.task_type, row.status, row.due_at ?? '—',
          row.status !== 'completed' ? <form key="done" action={completeOnboardingTaskAction}><input type="hidden" name="taskId" value={row.id} /><button className="rounded bg-slate-800 px-2 py-1 text-xs text-white" type="submit">Complete</button></form> : row.completed_at
        ])} />
      </Card>
      <Card title="Insurance, registration, authority, tax, safety, and financial disclosure records">
        <div className="mb-4 rounded-lg bg-slate-50 p-3">
          <form action={upsertComplianceRecordAction} className="grid gap-3 md:grid-cols-3">
            <select className={inputClass} name="contractorId" aria-label="Compliance contractor">{data.contractors.map((row) => <option key={row.id} value={row.id}>{row.legal_name}</option>)}</select>
            <select className={inputClass} name="recordType" aria-label="Record type"><option value="insurance">Insurance</option><option value="registration">Registration</option><option value="operating_authority">Operating authority</option><option value="financial_disclosure">Financial disclosure</option><option value="tax_form">Tax form</option><option value="safety_qualification">Safety qualification</option></select>
            <input className={inputClass} name="identifier" aria-label="Policy or registration identifier" placeholder="Policy/registration identifier" />
            <input className={inputClass} name="effectiveDate" type="date" aria-label="Effective date" />
            <input className={inputClass} name="expirationDate" type="date" aria-label="Expiration date" />
            <button className={buttonClass} type="submit">Add record</button>
          </form>
        </div>
        <DataTable totalCount={data.complianceTotalCount} headers={['Contractor', 'Type', 'Status', 'Identifier', 'Effective', 'Expires', 'Verify']} rows={data.compliance.map((row) => [
          row.legal_name, row.record_type, effectiveComplianceStatus(row.status, row.expiration_date), row.identifier ?? '—', row.effective_date ?? '—', row.expiration_date ?? '—',
          row.status !== 'verified' ? <form key="verify" action={verifyComplianceRecordAction}><input type="hidden" name="recordId" value={row.id} /><button className="rounded bg-slate-800 px-2 py-1 text-xs text-white" type="submit">Verify</button></form> : verificationAgeText(row.verified_at)
        ])} />
      </Card>
    </div>

    <Card title="Manual lifecycle transitions — termination, default review, completion, and post-title retention">
      <p className="mb-3 text-sm text-muted">These are explicit reviewed management decisions, not automated punitive workflows. Voluntary termination also ends active equipment assignments. Post-title retention requires an existing completed synthetic title-transfer record.</p>
      <form action={recordContractorLifecycleTransitionAction} className="grid gap-3 md:grid-cols-4">
        <select className={inputClass} name="contractorId" aria-label="Lifecycle contractor">{data.contractors.map((row) => <option key={row.id} value={row.id}>{row.legal_name}</option>)}</select>
        <select className={inputClass} name="transition" aria-label="Lifecycle transition"><option value="voluntary_termination">Voluntary termination</option><option value="default_review">Default review / suspension</option><option value="default_cured">Default cured / reactivation</option><option value="successful_completion">Successful completion</option><option value="post_title_retention">Post-title retention</option></select>
        <input aria-label="Required manual review notes" className={inputClass} name="notes" placeholder="Required manual review notes" required minLength={5} />
        <button className={buttonClass} type="submit">Record transition</button>
      </form>
    </Card>

    <Card title="Lifecycle event history">
      <DataTable totalCount={data.eventsTotalCount} headers={['Contractor', 'Event', 'Occurred', 'Payload']} rows={data.events.map((row) => [row.legal_name, row.event_type, row.occurred_at, JSON.stringify(row.payload)])} />
    </Card>
  </div>;
}
