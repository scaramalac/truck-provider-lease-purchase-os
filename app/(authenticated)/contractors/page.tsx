import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import {
  activateSyntheticContractorAction, completeOnboardingTaskAction, reviewContractorApplicationAction,
  recordContractorLifecycleTransitionAction, submitContractorApplicationAction, upsertComplianceRecordAction, verifyComplianceRecordAction
} from '@/lib/actions/lifecycle';
import { buttonClass, Card, DataTable, Field, inputClass, Pill } from '@/components/ui/primitives';

export default async function ContractorsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const context = await requireManagementContext('contractor.read');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const contractors = await db.query(`select id,legal_name,email,phone,status,synthetic,onboarding_started_at::text,activated_at::text,terminated_at::text,created_at::text from contractors order by created_at desc`);
    const applications = await db.query(`select ca.id,ca.contractor_id,c.legal_name,ca.application_number,ca.status,ca.business_entity_type,ca.dot_number,ca.mc_number,ca.years_experience,ca.program_interest,ca.submitted_at::text,ca.reviewed_at::text from contractor_applications ca join contractors c on c.id=ca.contractor_id and c.organization_id=ca.organization_id order by ca.submitted_at desc limit 50`);
    const tasks = await db.query(`select t.id,c.legal_name,t.task_type,t.title,t.status,t.required_document_type,t.due_at::text,t.completed_at::text from contractor_onboarding_tasks t join contractors c on c.id=t.contractor_id and c.organization_id=t.organization_id order by t.created_at desc limit 100`);
    const compliance = await db.query(`select r.id,c.legal_name,r.record_type,r.status,r.identifier,r.effective_date::text,r.expiration_date::text,r.verified_at::text from contractor_compliance_records r join contractors c on c.id=r.contractor_id and c.organization_id=r.organization_id order by r.created_at desc limit 100`);
    const events = await db.query(`select c.legal_name,e.event_type,e.occurred_at::text,e.payload from contractor_lifecycle_events e join contractors c on c.id=e.contractor_id and c.organization_id=e.organization_id order by e.occurred_at desc limit 50`);
    return { contractors: contractors.rows, applications: applications.rows, tasks: tasks.rows, compliance: compliance.rows, events: events.rows };
  });
  return <div className="space-y-6">
    <div><Pill tone="amber">Synthetic lifecycle records only — real enrollment disabled</Pill><h1 className="mt-3 text-3xl font-bold">Contractor lifecycle management</h1><p className="mt-2 max-w-3xl text-sm text-muted">Application, qualification, onboarding, compliance records, program selection, activation status, disputes, termination and post-title lifecycle are tracked without authorizing real contractor enrollment.</p>{params.error ? <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{params.error === 'invalid-application' ? 'Application rejected. Check required fields, email format, experience, and program selection.' : 'Action failed. Verify required onboarding/compliance state and references.'}</p> : null}</div>

    <Card title="Submit synthetic contractor application">
      <form action={submitContractorApplicationAction} className="grid gap-4 md:grid-cols-4 xl:grid-cols-5"><input type="hidden" name="organizationId" value={context.organizationId} />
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
        <DataTable headers={['Application', 'Contractor', 'Status', 'DOT/MC', 'Program', 'Submitted', 'Review actions']} rows={data.applications.map((row) => [
          row.application_number, row.legal_name, <Pill key="s" tone={row.status === 'rejected' ? 'red' : row.status === 'submitted' ? 'amber' : 'green'}>{row.status}</Pill>, `${row.dot_number ?? '—'} / ${row.mc_number ?? '—'}`, row.program_interest ?? '—', row.submitted_at,
          <form key="review" action={reviewContractorApplicationAction} className="flex flex-wrap gap-1"><input type="hidden" name="applicationId" value={row.id} /><select className="rounded border border-border px-2 py-1 text-xs" name="decision" defaultValue="qualified"><option value="qualified">Qualify</option><option value="approved">Approve</option><option value="onboarding">Start onboarding</option><option value="rejected">Reject</option></select><button className="rounded bg-slate-800 px-2 py-1 text-xs text-white" type="submit">Apply</button></form>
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
        <DataTable headers={['Contractor', 'Task', 'Type', 'Status', 'Due', 'Complete']} rows={data.tasks.map((row) => [
          row.legal_name, row.title, row.task_type, row.status, row.due_at ?? '—',
          row.status !== 'completed' ? <form key="done" action={completeOnboardingTaskAction}><input type="hidden" name="taskId" value={row.id} /><button className="rounded bg-slate-800 px-2 py-1 text-xs text-white" type="submit">Complete</button></form> : row.completed_at
        ])} />
      </Card>
      <Card title="Insurance, registration, authority, tax, safety, and financial disclosure records">
        <div className="mb-4 rounded-lg bg-slate-50 p-3">
          <form action={upsertComplianceRecordAction} className="grid gap-3 md:grid-cols-3">
            <select className={inputClass} name="contractorId" aria-label="Compliance contractor">{data.contractors.map((row) => <option key={row.id} value={row.id}>{row.legal_name}</option>)}</select>
            <select className={inputClass} name="recordType" aria-label="Record type"><option value="insurance">Insurance</option><option value="registration">Registration</option><option value="operating_authority">Operating authority</option><option value="financial_disclosure">Financial disclosure</option><option value="tax_form">Tax form</option><option value="safety_qualification">Safety qualification</option></select>
            <input className={inputClass} name="identifier" placeholder="Policy/registration identifier" />
            <input className={inputClass} name="effectiveDate" type="date" aria-label="Effective date" />
            <input className={inputClass} name="expirationDate" type="date" aria-label="Expiration date" />
            <button className={buttonClass} type="submit">Add record</button>
          </form>
        </div>
        <DataTable headers={['Contractor', 'Type', 'Status', 'Identifier', 'Effective', 'Expires', 'Verify']} rows={data.compliance.map((row) => [
          row.legal_name, row.record_type, row.status, row.identifier ?? '—', row.effective_date ?? '—', row.expiration_date ?? '—',
          row.status !== 'verified' ? <form key="verify" action={verifyComplianceRecordAction}><input type="hidden" name="recordId" value={row.id} /><button className="rounded bg-slate-800 px-2 py-1 text-xs text-white" type="submit">Verify</button></form> : row.verified_at
        ])} />
      </Card>
    </div>

    <Card title="Manual lifecycle transitions — termination, default review, completion, and post-title retention">
      <p className="mb-3 text-sm text-muted">These are explicit reviewed management decisions, not automated punitive workflows. Voluntary termination also ends active equipment assignments. Post-title retention requires an existing completed synthetic title-transfer record.</p>
      <form action={recordContractorLifecycleTransitionAction} className="grid gap-3 md:grid-cols-4">
        <select className={inputClass} name="contractorId" aria-label="Lifecycle contractor">{data.contractors.map((row) => <option key={row.id} value={row.id}>{row.legal_name}</option>)}</select>
        <select className={inputClass} name="transition" aria-label="Lifecycle transition"><option value="voluntary_termination">Voluntary termination</option><option value="default_review">Default review / suspension</option><option value="default_cured">Default cured / reactivation</option><option value="successful_completion">Successful completion</option><option value="post_title_retention">Post-title retention</option></select>
        <input className={inputClass} name="notes" placeholder="Required manual review notes" required minLength={5} />
        <button className={buttonClass} type="submit">Record transition</button>
      </form>
    </Card>

    <Card title="Lifecycle event history">
      <DataTable headers={['Contractor', 'Event', 'Occurred', 'Payload']} rows={data.events.map((row) => [row.legal_name, row.event_type, row.occurred_at, JSON.stringify(row.payload)])} />
    </Card>
  </div>;
}
