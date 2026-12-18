import '../load-env-helper';
import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { describe, expect, it, vi } from 'vitest';
import { hashToken, randomToken } from '@/lib/crypto';
import { systemDb } from '@/lib/db';
import { recordDocumentUpload } from '@/lib/documents/upload';
import { submitLaunchGateApprovalAction } from '@/lib/actions/launch-gates';
import { recordTitleTransferEventAction, reviewContractorApplicationAction, submitContractorApplicationAction } from '@/lib/actions/lifecycle';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, firstUser, hash64, suffix } from './helpers';

const sessionState = vi.hoisted(() => ({ token: null as string | null }));

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => name === 'lpos_session' && sessionState.token ? { name, value: sessionState.token } : undefined
  })
}));

vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  }
}));

vi.mock('next/cache', () => ({
  revalidatePath: () => undefined
}));

function form(input: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(input)) data.set(key, value);
  return data;
}

async function createSessionUser(db: PoolClient, input: { organizationId: string; tag: string; label: string; permissions: string[] }) {
  const roleCode = `lg_${input.tag}_${input.label}`.replace(/[^a-z0-9_]/gi, '_').slice(0, 60);
  await db.query(`insert into roles(code,name) values($1,$2) on conflict(code) do nothing`, [roleCode, `Launch gate synthetic ${input.label}`]);
  for (const permission of input.permissions) {
    await db.query(`insert into role_permissions(role_code,permission_code) values($1,$2) on conflict do nothing`, [roleCode, permission]);
  }
  const user = await db.query<{ id: string }>(
    `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
    [`synthetic.launchgate.${input.label}.${input.tag}@example.invalid`, `Synthetic launch gate ${input.label} ${input.tag}`]
  );
  const userId = user.rows[0]!.id;
  await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [input.organizationId, userId]);
  await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`, [input.organizationId, userId, roleCode]);
  const token = randomToken(32);
  await db.query(
    `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id)
     values($1,$2,true,now()+interval '2 hours',$3)`,
    [userId, hashToken(token), input.organizationId]
  );
  return { userId, token };
}

function redirectPath(settled: PromiseSettledResult<unknown>) {
  if (settled.status !== 'rejected') return 'fulfilled';
  return settled.reason instanceof Error ? settled.reason.message : String(settled.reason);
}

describe('lifecycle state idempotency — launch-gate approvals', () => {
  it('deduplicates exact double-submit approval identity and keeps gate status monotonic', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const uploaderId = await firstUser();
    const fixture = await migrationFixtureDb(async (db) => {
      const approverOne = await createSessionUser(db, { organizationId, tag, label: 'one', permissions: ['launch_gate.approve_business'] });
      const approverTwo = await createSessionUser(db, { organizationId, tag, label: 'two', permissions: ['launch_gate.approve_business'] });
      const gate = await db.query<{ id: string }>(
        `insert into launch_gates(organization_id,code,name,status,evidence_requirements)
         values($1,$2,$3,'blocked_not_started','synthetic lifecycle race evidence') returning id`,
        [organizationId, `synthetic_race_${tag}`, `Synthetic lifecycle race gate ${tag}`]
      );
      return { approverOne, approverTwo, launchGateId: gate.rows[0]!.id };
    });
    const sha256 = hash64(`launch-gate-race-${tag}`);
    const evidence = await migrationFixtureDb(async (db) => recordDocumentUpload(db, {
      organizationId,
      contractorId: null,
      ownerType: 'organization',
      ownerId: organizationId,
      storageKey: `${organizationId}/launch-gate-race-${tag}-${randomUUID()}.txt`,
      originalFilename: `launch-gate-race-${tag}.txt`,
      contentType: 'text/plain',
      sizeBytes: 128,
      sha256,
      classification: 'confidential',
      uploadedBy: uploaderId,
      malwareScanStatus: 'clean',
      scanEvidenceReference: 'synthetic launch-gate race scan evidence',
      contractorVisible: false,
      contractorSharedPurpose: null,
      idempotencyKey: randomUUID()
    }));
    if (evidence.status !== 'created') throw new Error('launch-gate evidence fixture was not created');
    const evidenceDocumentId = evidence.documentObjectId;
    const baseInput = {
      domain: 'business',
      launchGateId: fixture.launchGateId,
      evidenceDocumentId,
      artifactHash: sha256,
      conditions: ''
    };

    sessionState.token = fixture.approverOne.token;
    const retries = await Promise.allSettled([
      submitLaunchGateApprovalAction(form(baseInput)),
      submitLaunchGateApprovalAction(form(baseInput))
    ]);
    expect(retries.map(redirectPath).sort()).toEqual(['redirect:/compliance?approval=duplicate', 'redirect:/compliance?approval=submitted'].sort());

    const afterRetry = await systemDb(async (db) => db.query<{ approvals: string; workflows: string; workflow_events: string; audits: string; gate_status: string; approval_id: string }>(
      `select
         (select count(*)::text from launch_gate_approvals where organization_id=$1 and launch_gate_id=$2 and approver_user_id=$3 and approver_role='business') approvals,
         (select count(*)::text from workflow_instances where organization_id=$1 and launch_gate_id=$2 and evidence_document_id=$4) workflows,
         (select count(*)::text from workflow_events we join workflow_instances wi on wi.organization_id=we.organization_id and wi.id=we.workflow_instance_id where we.organization_id=$1 and wi.launch_gate_id=$2 and we.event_type='launch_gate_approval_submitted') workflow_events,
         (select count(*)::text from audit_events where organization_id=$1 and entity_type='launch_gate' and entity_id=$2 and action='launch_gate.approval_submitted') audits,
         (select status from launch_gates where organization_id=$1 and id=$2) gate_status,
         (select id::text from launch_gate_approvals where organization_id=$1 and launch_gate_id=$2 and approver_user_id=$3 and approver_role='business' limit 1) approval_id`,
      [organizationId, fixture.launchGateId, fixture.approverOne.userId, evidenceDocumentId]
    ));
    expect(afterRetry.rows[0]).toMatchObject({ approvals: '1', workflows: '1', workflow_events: '1', audits: '1', gate_status: 'approved' });

    sessionState.token = fixture.approverTwo.token;
    await expect(submitLaunchGateApprovalAction(form({ ...baseInput, conditions: 'Counsel confirmation must remain attached' }))).rejects.toThrow('redirect:/compliance?approval=submitted');
    const afterConditional = await systemDb(async (db) => db.query<{ gate_status: string; conditional_count: string; latest_payload_status: string | null }>(
      `select
         (select status from launch_gates where organization_id=$1 and id=$2) gate_status,
         (select count(*)::text from launch_gate_approvals where organization_id=$1 and launch_gate_id=$2 and approver_user_id=$3 and status='approved_with_conditions') conditional_count,
         (select we.payload->>'resultingGateStatus' from workflow_events we join workflow_instances wi on wi.organization_id=we.organization_id and wi.id=we.workflow_instance_id where we.organization_id=$1 and wi.launch_gate_id=$2 and we.actor_user_id=$3 order by we.created_at desc limit 1) latest_payload_status`,
      [organizationId, fixture.launchGateId, fixture.approverTwo.userId]
    ));
    expect(afterConditional.rows[0]).toMatchObject({ gate_status: 'approved', conditional_count: '1', latest_payload_status: 'approved' });

    await expect(submitLaunchGateApprovalAction(form({ ...baseInput, conditions: 'Counsel confirmation must remain attached' }))).rejects.toThrow('redirect:/compliance?approval=duplicate');
    await expect(submitLaunchGateApprovalAction(form({ ...baseInput, conditions: 'Different condition text' }))).rejects.toThrow('redirect:/compliance?error=duplicate-launch-gate-approval');
    const finalCounts = await systemDb(async (db) => db.query<{ approvals: string; gate_status: string }>(
      `select count(*)::text approvals,(select status from launch_gates where organization_id=$1 and id=$2) gate_status
         from launch_gate_approvals
        where organization_id=$1 and launch_gate_id=$2`,
      [organizationId, fixture.launchGateId]
    ));
    expect(finalCounts.rows[0]).toMatchObject({ approvals: '2', gate_status: 'approved' });
    const firstApproval = await systemDb(async (db) => db.query<{ approver_user_id: string }>(
      `select approver_user_id from launch_gate_approvals where organization_id=$1 and launch_gate_id=$2 and approver_role='business' order by approved_at limit 1`,
      [organizationId, fixture.launchGateId]
    ));
    await expect(systemDb(async (db) => db.query(
      `insert into launch_gate_approvals(organization_id,launch_gate_id,approver_user_id,approver_role,status,evidence_document_id,artifact_hash,conditions)
       values($1,$2,$3,'business','approved',$4,$5,null)`,
      [organizationId, fixture.launchGateId, firstApproval.rows[0]!.approver_user_id, evidenceDocumentId, sha256]
    ))).rejects.toThrow(/duplicate active launch gate approval identity/);
  });

  it('deduplicates contractor application submission and prevents review status regression', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const actor = await migrationFixtureDb(async (db) => createSessionUser(db, { organizationId, tag, label: 'onboarding', permissions: ['contractor.onboarding.manage'] }));
    sessionState.token = actor.token;
    const legalName = `Synthetic Application Race ${tag} LLC`;
    const baseInput = {
      organizationId,
      legalName,
      email: `application.race.${tag}@example.invalid`,
      phone: '555-0100',
      businessEntityType: 'LLC',
      dotNumber: `DOT${tag}`.slice(0, 30),
      mcNumber: `MC${tag}`.slice(0, 30),
      yearsExperience: '4',
      programInterest: 'B_STANDARD',
      disclosureNotes: 'synthetic double-submit regression',
      submissionKey: randomUUID()
    };
    const retries = await Promise.allSettled([
      submitContractorApplicationAction(form(baseInput)),
      submitContractorApplicationAction(form(baseInput))
    ]);
    expect(retries.map(redirectPath).sort()).toEqual(['redirect:/contractors', 'redirect:/contractors?duplicate=application'].sort());

    const afterRetry = await systemDb(async (db) => db.query<{ application_id: string; contractor_count: string; application_count: string; lifecycle_count: string; audit_count: string }>(
      `select
         (select ca.id::text from contractor_applications ca where ca.organization_id=$1 and ca.submission_key=$3) application_id,
         (select count(*)::text from contractors where organization_id=$1 and legal_name=$2) contractor_count,
         (select count(*)::text from contractor_applications where organization_id=$1 and submission_key=$3) application_count,
         (select count(*)::text from contractor_lifecycle_events e join contractor_applications ca on ca.organization_id=e.organization_id and ca.contractor_id=e.contractor_id where e.organization_id=$1 and ca.submission_key=$3 and e.event_type='application_submitted') lifecycle_count,
         (select count(*)::text from audit_events a join contractor_applications ca on ca.organization_id=a.organization_id and ca.id=a.entity_id where a.organization_id=$1 and ca.submission_key=$3 and a.action='contractor.application_submitted' and a.entity_type='contractor_application') audit_count`,
      [organizationId, legalName, baseInput.submissionKey]
    ));
    expect(afterRetry.rows[0]).toMatchObject({ contractor_count: '1', application_count: '1', lifecycle_count: '1', audit_count: '1' });
    const applicationId = afterRetry.rows[0]!.application_id;
    expect(applicationId).toBeTruthy();

    await expect(submitContractorApplicationAction(form({ ...baseInput, legalName: `Conflicting Application ${tag} LLC` }))).rejects.toThrow('redirect:/contractors?error=application-idempotency-conflict');
    const afterConflict = await systemDb(async (db) => db.query<{ application_count: string; contractor_count: string }>(
      `select
         (select count(*)::text from contractor_applications where organization_id=$1 and submission_key=$2) application_count,
         (select count(*)::text from contractors where organization_id=$1 and legal_name=$3) contractor_count`,
      [organizationId, baseInput.submissionKey, `Conflicting Application ${tag} LLC`]
    ));
    expect(afterConflict.rows[0]).toMatchObject({ application_count: '1', contractor_count: '0' });

    const distinctKeyA = randomUUID();
    const distinctKeyB = randomUUID();
    await Promise.all([
      expect(submitContractorApplicationAction(form({ ...baseInput, legalName: `Synthetic Distinct A ${tag} LLC`, email: `distinct.a.${tag}@example.invalid`, submissionKey: distinctKeyA }))).rejects.toThrow('redirect:/contractors'),
      expect(submitContractorApplicationAction(form({ ...baseInput, legalName: `Synthetic Distinct B ${tag} LLC`, email: `distinct.b.${tag}@example.invalid`, submissionKey: distinctKeyB }))).rejects.toThrow('redirect:/contractors')
    ]);
    const distinctNumbers = await systemDb(async (db) => db.query<{ row_count: string; distinct_numbers: string }>(
      `select count(*)::text row_count,count(distinct application_number)::text distinct_numbers from contractor_applications where organization_id=$1 and submission_key in ($2,$3)`,
      [organizationId, distinctKeyA, distinctKeyB]
    ));
    expect(distinctNumbers.rows[0]).toMatchObject({ row_count: '2', distinct_numbers: '2' });

    const reviewInput = { applicationId, decision: 'approved' };
    const reviewRetries = await Promise.allSettled([
      reviewContractorApplicationAction(form(reviewInput)),
      reviewContractorApplicationAction(form(reviewInput))
    ]);
    expect(reviewRetries.map(redirectPath)).toEqual(['redirect:/contractors', 'redirect:/contractors']);
    const afterReview = await systemDb(async (db) => db.query<{ status: string; task_count: string; approval_events: string; approval_audits: string }>(
      `select
         (select status from contractor_applications where organization_id=$1 and id=$2) status,
         (select count(*)::text from contractor_onboarding_tasks where organization_id=$1 and contractor_application_id=$2) task_count,
         (select count(*)::text from contractor_lifecycle_events where organization_id=$1 and event_type='application_approved' and payload->>'applicationId'=$2::text) approval_events,
         (select count(*)::text from audit_events where organization_id=$1 and entity_type='contractor_application' and entity_id=$2 and action='contractor.application_approved') approval_audits`,
      [organizationId, applicationId]
    ));
    expect(afterReview.rows[0]).toMatchObject({ status: 'approved', task_count: '6', approval_events: '1', approval_audits: '1' });

    await expect(reviewContractorApplicationAction(form({ applicationId, decision: 'qualified' }))).rejects.toThrow('redirect:/contractors?error=invalid-application-transition');
    await expect(reviewContractorApplicationAction(form({ applicationId, decision: 'onboarding' }))).rejects.toThrow('redirect:/contractors');
    await expect(reviewContractorApplicationAction(form({ applicationId, decision: 'onboarding' }))).rejects.toThrow('redirect:/contractors');
    const finalState = await systemDb(async (db) => db.query<{ status: string; task_count: string; onboarding_events: string }>(
      `select
         (select status from contractor_applications where organization_id=$1 and id=$2) status,
         (select count(*)::text from contractor_onboarding_tasks where organization_id=$1 and contractor_application_id=$2) task_count,
         (select count(*)::text from contractor_lifecycle_events where organization_id=$1 and event_type='application_onboarding' and payload->>'applicationId'=$2::text) onboarding_events`,
      [organizationId, applicationId]
    ));
    expect(finalState.rows[0]).toMatchObject({ status: 'onboarding', task_count: '6', onboarding_events: '1' });
  });

  it('deduplicates title-transfer milestones and prevents stale events from regressing transfer state', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const fixture = await migrationFixtureDb(async (db) => {
      const actor = await createSessionUser(db, { organizationId, tag, label: 'title', permissions: ['title.manage'] });
      const sourceContract = await db.query<{ id: string }>(`select id from contract_instances where organization_id=$1 order by created_at limit 1`, [organizationId]);
      if (!sourceContract.rows[0]) throw new Error('seed contract fixture required');
      const contractor = await db.query<{ id: string }>(
        `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
        [organizationId, `Synthetic Title Lifecycle Contractor ${tag}`]
      );
      const contract = await db.query<{ id: string }>(
        `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,input_hash,rendered_hash,executable,synthetic,counsel_approval_reference,executed_at,program_option_code,program_option_id)
         select organization_id,$3,config_version_id,contract_package_version,transaction_type,status,input_hash,rendered_hash,executable,synthetic,counsel_approval_reference,executed_at,program_option_code,program_option_id
           from contract_instances
          where organization_id=$1 and id=$2
         returning id`,
        [organizationId, sourceContract.rows[0]!.id, contractor.rows[0]!.id]
      );
      const equipment = await db.query<{ id: string }>(`select id from equipment_units where organization_id=$1 order by created_at limit 1`, [organizationId]);
      if (!equipment.rows[0]) throw new Error('seed equipment fixture required');
      const schedule = await db.query<{ id: string; title_transfer_status: string }>(
        `insert into purchase_schedules(organization_id,contract_instance_id,equipment_unit_id,agreed_equipment_value_cents,weekly_payment_cents,term_weeks,status)
         values($1,$2,$3,1000000,10000,52,'active') returning id,title_transfer_status`,
        [organizationId, contract.rows[0]!.id, equipment.rows[0]!.id]
      );
      const contractRow = await db.query<{ contractor_id: string }>(`select contractor_id from contract_instances where organization_id=$1 and id=$2`, [organizationId, contract.rows[0]!.id]);
      return { actor, purchaseScheduleId: schedule.rows[0]!.id, contractorId: contractRow.rows[0]!.contractor_id };
    });
    sessionState.token = fixture.actor.token;

    const lienInput = {
      purchaseScheduleId: fixture.purchaseScheduleId,
      eventType: 'lien_release',
      status: 'completed',
      notes: `synthetic lien release ${tag}`,
      titleEventKey: randomUUID()
    };
    const retries = await Promise.allSettled([
      recordTitleTransferEventAction(form(lienInput)),
      recordTitleTransferEventAction(form(lienInput))
    ]);
    expect(retries.map(redirectPath).sort()).toEqual(['redirect:/ownership-progress', 'redirect:/ownership-progress?duplicate=title-event'].sort());
    const afterLien = await systemDb(async (db) => db.query<{ event_count: string; keyed_count: string; status: string; lien_released: boolean }>(
      `select
         (select count(*)::text from title_transfer_events where organization_id=$1 and purchase_schedule_id=$2) event_count,
         (select count(*)::text from title_transfer_events where organization_id=$1 and purchase_schedule_id=$2 and request_key=$3) keyed_count,
         (select title_transfer_status from purchase_schedules where organization_id=$1 and id=$2) status,
         (select lien_released_at is not null from purchase_schedules where organization_id=$1 and id=$2) lien_released`,
      [organizationId, fixture.purchaseScheduleId, lienInput.titleEventKey]
    ));
    expect(afterLien.rows[0]).toMatchObject({ event_count: '1', keyed_count: '1', status: 'transfer_ready', lien_released: true });

    await expect(recordTitleTransferEventAction(form({ ...lienInput, status: 'open' }))).rejects.toThrow('redirect:/ownership-progress?error=title-event-idempotency-conflict');
    const afterConflict = await systemDb(async (db) => db.query<{ event_count: string }>(
      `select count(*)::text event_count from title_transfer_events where organization_id=$1 and purchase_schedule_id=$2`,
      [organizationId, fixture.purchaseScheduleId]
    ));
    expect(afterConflict.rows[0]!.event_count).toBe('1');

    await expect(recordTitleTransferEventAction(form({
      purchaseScheduleId: fixture.purchaseScheduleId,
      eventType: 'documentation_started',
      status: 'open',
      notes: `stale documentation regression probe ${tag}`,
      titleEventKey: randomUUID()
    }))).rejects.toThrow('redirect:/ownership-progress');
    const afterStaleDocumentation = await systemDb(async (db) => db.query<{ event_count: string; status: string }>(
      `select
         (select count(*)::text from title_transfer_events where organization_id=$1 and purchase_schedule_id=$2) event_count,
         (select title_transfer_status from purchase_schedules where organization_id=$1 and id=$2) status`,
      [organizationId, fixture.purchaseScheduleId]
    ));
    expect(afterStaleDocumentation.rows[0]).toMatchObject({ event_count: '2', status: 'transfer_ready' });

    await expect(recordTitleTransferEventAction(form({
      purchaseScheduleId: fixture.purchaseScheduleId,
      eventType: 'final_payment_confirmed',
      status: 'completed',
      notes: `synthetic payoff confirmation ${tag}`,
      titleEventKey: randomUUID()
    }))).rejects.toThrow('redirect:/ownership-progress');
    await expect(recordTitleTransferEventAction(form({
      purchaseScheduleId: fixture.purchaseScheduleId,
      eventType: 'title_transfer_completed',
      status: 'completed',
      notes: `synthetic title completion ${tag}`,
      titleEventKey: randomUUID()
    }))).rejects.toThrow('redirect:/ownership-progress');
    await expect(recordTitleTransferEventAction(form({
      purchaseScheduleId: fixture.purchaseScheduleId,
      eventType: 'documentation_started',
      status: 'open',
      notes: `post-transfer stale documentation probe ${tag}`,
      titleEventKey: randomUUID()
    }))).rejects.toThrow('redirect:/ownership-progress');
    const finalState = await systemDb(async (db) => db.query<{ event_count: string; status: string; lifecycle_count: string; lifecycle_schedule_linked: boolean | null }>(
      `select
         (select count(*)::text from title_transfer_events where organization_id=$1 and purchase_schedule_id=$2) event_count,
         (select title_transfer_status from purchase_schedules where organization_id=$1 and id=$2) status,
         (select count(*)::text from contractor_lifecycle_events where organization_id=$1 and contractor_id=$3 and event_type='payoff_or_title_transfer') lifecycle_count,
         (select bool_or(payload->>'purchaseScheduleId'=$2::text) from contractor_lifecycle_events where organization_id=$1 and contractor_id=$3 and event_type='payoff_or_title_transfer') lifecycle_schedule_linked`,
      [organizationId, fixture.purchaseScheduleId, fixture.contractorId]
    ));
    expect(finalState.rows[0]).toMatchObject({ event_count: '5', status: 'transferred', lifecycle_count: '2', lifecycle_schedule_linked: true });
  });
});
