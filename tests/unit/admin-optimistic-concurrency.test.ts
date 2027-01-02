import '../load-env-helper';
import type { PoolClient } from 'pg';
import { describe, expect, it, vi } from 'vitest';
import { hashToken, randomToken } from '@/lib/crypto';
import { systemDb } from '@/lib/db';
import { acknowledgeKpiAlertAction, updateCorrectiveActionAction, updateWorkflowInstanceAction } from '@/lib/actions/governance';
import { cancelSupplementalInsuranceAction, updateRelocationTaskAction } from '@/lib/actions/supplemental';
import { approveFinancialScenarioAction, archiveFinancialScenarioAction } from '@/lib/actions/financial-scenarios';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, hash64, suffix } from './helpers';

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

function redirectPath(settled: PromiseSettledResult<unknown>) {
  if (settled.status !== 'rejected') return 'fulfilled';
  return settled.reason instanceof Error ? settled.reason.message : String(settled.reason);
}

async function createSessionUser(db: PoolClient, input: { organizationId: string; tag: string; label: string; permissions: string[] }) {
  const roleCode = `i8_${input.tag}_${input.label}`.replace(/[^a-z0-9_]/gi, '_').slice(0, 60);
  await db.query(`insert into roles(code,name) values($1,$2) on conflict(code) do nothing`, [roleCode, `Optimistic concurrency synthetic ${input.label}`]);
  for (const permission of input.permissions) {
    await db.query(`insert into role_permissions(role_code,permission_code) values($1,$2) on conflict do nothing`, [roleCode, permission]);
  }
  const user = await db.query<{ id: string }>(
    `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
    [`synthetic.i8.${input.label}.${input.tag}@example.invalid`, `Synthetic optimistic concurrency ${input.label} ${input.tag}`]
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

async function createGovernanceSession(organizationId: string, tag: string, label = 'manager') {
  return migrationFixtureDb(async (db) => createSessionUser(db, { organizationId, tag, label, permissions: ['governance.manage'] }));
}

describe('I-8 admin optimistic concurrency', () => {
  it('rejects a stale corrective-action write and permits a fresh retry', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const session = await createGovernanceSession(organizationId, tag, 'corrective');
    const fixture = await migrationFixtureDb(async (db) => {
      const inserted = await db.query<{ id: string; row_version: number }>(
        `insert into corrective_actions(organization_id,title,deficiency_description,corrective_plan,status,synthetic)
         values($1,$2,$3,$4,'open',true) returning id,row_version`,
        [organizationId, `Synthetic I-8 corrective ${tag}`, 'synthetic deficiency', 'synthetic plan']
      );
      return inserted.rows[0]!;
    });
    sessionState.token = session.token;

    const attempts = [
      { effectivenessNotes: `first concurrent write ${tag}` },
      { effectivenessNotes: `second concurrent write ${tag}` }
    ];
    const runAttempt = (attempt: { effectivenessNotes: string }, expectedRowVersion: number) => updateCorrectiveActionAction(form({
      correctiveActionId: fixture.id,
      status: 'in_progress',
      effectivenessNotes: attempt.effectivenessNotes,
      evidenceDocumentId: '',
      expectedRowVersion: String(expectedRowVersion)
    }));
    const settled = await Promise.allSettled([
      runAttempt(attempts[0]!, fixture.row_version),
      runAttempt(attempts[1]!, fixture.row_version)
    ]);
    const outcomes = settled.map(redirectPath);
    const successPath = 'redirect:/compliance?governance=corrective-updated#governance-controls';
    const stalePath = 'redirect:/compliance?governance_error=stale-or-missing-corrective-action';
    expect(outcomes.filter((path) => path.includes(((successPath.split('?')[1] ?? '').split('#')[0] ?? '')))).toHaveLength(1);
    expect(outcomes.filter((path) => path === stalePath)).toHaveLength(1);
    const winnerIndex = outcomes.findIndex((path) => path.includes(((successPath.split('?')[1] ?? '').split('#')[0] ?? '')));
    const loserIndex = winnerIndex === 0 ? 1 : 0;

    const afterRace = await systemDb(async (db) => db.query<{ status: string; effectiveness_notes: string; row_version: number; audit_count: string }>(
      `select ca.status,ca.effectiveness_notes,ca.row_version,
              (select count(*)::text from audit_events where organization_id=$1 and entity_type='corrective_action' and entity_id=$2 and action='corrective_action.status_updated') audit_count
         from corrective_actions ca where ca.organization_id=$1 and ca.id=$2`,
      [organizationId, fixture.id]
    ));
    expect(afterRace.rows[0]).toMatchObject({
      status: 'in_progress',
      effectiveness_notes: attempts[winnerIndex]!.effectivenessNotes,
      row_version: fixture.row_version + 1,
      audit_count: '1'
    });

    await expect(runAttempt(attempts[loserIndex]!, fixture.row_version)).rejects.toThrow(stalePath);
    const currentVersion = afterRace.rows[0]!.row_version;
    await expect(runAttempt(attempts[loserIndex]!, currentVersion)).rejects.toThrow(/redirect:\/compliance\?governance=corrective-updated&correctiveActionId=[0-9a-f-]{36}#governance-controls/);

    const afterFreshRetry = await systemDb(async (db) => db.query<{ status: string; effectiveness_notes: string; row_version: number; audit_count: string }>(
      `select ca.status,ca.effectiveness_notes,ca.row_version,
              (select count(*)::text from audit_events where organization_id=$1 and entity_type='corrective_action' and entity_id=$2 and action='corrective_action.status_updated') audit_count
         from corrective_actions ca where ca.organization_id=$1 and ca.id=$2`,
      [organizationId, fixture.id]
    ));
    expect(afterFreshRetry.rows[0]).toMatchObject({
      status: 'in_progress',
      effectiveness_notes: attempts[loserIndex]!.effectivenessNotes,
      row_version: fixture.row_version + 2,
      audit_count: '2'
    });
  });

  it('serializes workflow status updates so only one concurrent admin write emits side effects', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const session = await createGovernanceSession(organizationId, tag, 'workflow');
    const fixture = await migrationFixtureDb(async (db) => {
      const definition = await db.query<{ id: string }>(
        `insert into workflow_definitions(organization_id,code,name,module,active,requires_evidence)
         values($1,$2,$3,'governance',true,false) returning id`,
        [organizationId, `synthetic_i8_workflow_${tag}`, `Synthetic I-8 workflow ${tag}`]
      );
      const inserted = await db.query<{ id: string; row_version: number }>(
        `insert into workflow_instances(organization_id,workflow_definition_id,status,trigger_description)
         values($1,$2,'open',$3) returning id,row_version`,
        [organizationId, definition.rows[0]!.id, `Synthetic I-8 trigger ${tag}`]
      );
      return inserted.rows[0]!;
    });
    sessionState.token = session.token;

    const attempts = [
      { status: 'in_progress', resolutionNotes: `first workflow write ${tag}` },
      { status: 'blocked', resolutionNotes: `second workflow write ${tag}` }
    ];
    const runAttempt = (attempt: { status: string; resolutionNotes: string }) => updateWorkflowInstanceAction(form({
      workflowInstanceId: fixture.id,
      status: attempt.status,
      escalationLevel: '0',
      eventNotes: attempt.resolutionNotes,
      evidenceDocumentId: '',
      expectedRowVersion: String(fixture.row_version)
    }));
    const settled = await Promise.allSettled([runAttempt(attempts[0]!), runAttempt(attempts[1]!)]);
    const outcomes = settled.map(redirectPath);
    const successPath = 'redirect:/compliance?workflow=updated#workflows';
    const stalePath = 'redirect:/compliance?workflow_error=stale-or-missing-workflow';
    expect(outcomes.filter((path) => path.includes(((successPath.split('?')[1] ?? '').split('#')[0] ?? '')))).toHaveLength(1);
    expect(outcomes.filter((path) => path === stalePath)).toHaveLength(1);
    const winnerIndex = outcomes.findIndex((path) => path.includes(((successPath.split('?')[1] ?? '').split('#')[0] ?? '')));

    const afterRace = await systemDb(async (db) => db.query<{ status: string; row_version: number; event_count: string; audit_count: string }>(
      `select wi.status,wi.row_version,
              (select count(*)::text from workflow_events where organization_id=$1 and workflow_instance_id=$2 and event_type='workflow_status_updated') event_count,
              (select count(*)::text from audit_events where organization_id=$1 and entity_type='workflow_instance' and entity_id=$2 and action='workflow.status_updated') audit_count
         from workflow_instances wi where wi.organization_id=$1 and wi.id=$2`,
      [organizationId, fixture.id]
    ));
    expect(afterRace.rows[0]).toMatchObject({
      status: attempts[winnerIndex]!.status,
      row_version: fixture.row_version + 1,
      event_count: '1',
      audit_count: '1'
    });
  });

  it('makes supplemental-insurance cancellation terminal so concurrent refunds cannot overwrite each other', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const session = await createGovernanceSession(organizationId, tag, 'insurance');
    const fixture = await migrationFixtureDb(async (db) => {
      const contractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`, [organizationId, `Synthetic I-8 insurance contractor ${tag}`]);
      const contractorId = contractor.rows[0]!.id;
      const coverageTypes = ['tractor_physical_damage', 'trailer_physical_damage', 'occupational_accident', 'cargo_supplement', 'other_lawful_supplemental'];
      const active = await db.query<{ coverage_type: string }>(
        `select coverage_type from supplemental_insurance_enrollments where organization_id=$1 and contractor_id=$2 and status in ('approved_for_modeling','active_synthetic')`,
        [organizationId, contractorId]
      );
      const coverageType = coverageTypes.find((candidate) => !active.rows.some((row) => row.coverage_type === candidate));
      if (!coverageType) throw new Error('no supplemental coverage type available for synthetic fixture');
      const inserted = await db.query<{ id: string; row_version: number }>(
        `insert into supplemental_insurance_enrollments(organization_id,contractor_id,coverage_type,status,participation_voluntary,actual_monthly_premium_cents,contractor_monthly_charge_cents,compensation_model,synthetic)
         values($1,$2,$3,'active_synthetic',true,1000,1000,'no_compensation',true) returning id,row_version`,
        [organizationId, contractorId, coverageType]
      );
      return inserted.rows[0]!;
    });
    sessionState.token = session.token;

    const attempts = [
      { cancellationRefundCents: '125', proratedRefundMethod: `synthetic first refund ${tag}` },
      { cancellationRefundCents: '375', proratedRefundMethod: `synthetic second refund ${tag}` }
    ];
    const runAttempt = (attempt: { cancellationRefundCents: string; proratedRefundMethod: string }) => cancelSupplementalInsuranceAction(form({
      insuranceEnrollmentId: fixture.id,
      cancellationDate: '2026-01-15',
      cancellationRefundCents: attempt.cancellationRefundCents,
      proratedRefundMethod: attempt.proratedRefundMethod
    }));
    const settled = await Promise.allSettled([runAttempt(attempts[0]!), runAttempt(attempts[1]!)]);
    const outcomes = settled.map(redirectPath);
    const successPath = 'redirect:/compliance?supplemental=insurance-cancelled';
    const terminalPath = 'redirect:/compliance?supplemental_error=insurance-already-final-or-missing';
    expect(outcomes.filter((path) => path.includes(((successPath.split('?')[1] ?? '').split('#')[0] ?? '')))).toHaveLength(1);
    expect(outcomes.filter((path) => path === terminalPath)).toHaveLength(1);
    const winnerIndex = outcomes.findIndex((path) => path.includes(((successPath.split('?')[1] ?? '').split('#')[0] ?? '')));

    const afterRace = await systemDb(async (db) => db.query<{ status: string; cancellation_refund_cents: string; prorated_refund_method: string; row_version: number; audit_count: string }>(
      `select sie.status,sie.cancellation_refund_cents::text,sie.prorated_refund_method,sie.row_version,
              (select count(*)::text from audit_events where organization_id=$1 and entity_type='supplemental_insurance_enrollment' and entity_id=$2 and action='supplemental_insurance.cancelled_modeling_only') audit_count
         from supplemental_insurance_enrollments sie where sie.organization_id=$1 and sie.id=$2`,
      [organizationId, fixture.id]
    ));
    expect(afterRace.rows[0]).toMatchObject({
      status: 'cancelled',
      cancellation_refund_cents: attempts[winnerIndex]!.cancellationRefundCents,
      prorated_refund_method: attempts[winnerIndex]!.proratedRefundMethod,
      row_version: fixture.row_version + 1,
      audit_count: '1'
    });
  });



  it('makes relocation not-applicable marking terminal so concurrent checklist writes cannot overwrite each other', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const session = await createGovernanceSession(organizationId, tag, 'relocation');
    const fixture = await migrationFixtureDb(async (db) => {
      const inserted = await db.query<{ id: string; row_version: number }>(
        `insert into business_relocation_tasks(organization_id,category,jurisdiction,title,status,blocks_activation,synthetic)
         values($1,'counsel_review','Illinois',$2,'in_progress',false,true) returning id,row_version`,
        [organizationId, `Synthetic I-8 relocation ${tag}`]
      );
      return inserted.rows[0]!;
    });
    sessionState.token = session.token;

    const attempts = [
      { completionNotes: `synthetic first relocation note ${tag}` },
      { completionNotes: `synthetic second relocation note ${tag}` }
    ];
    const runAttempt = (attempt: { completionNotes: string }) => updateRelocationTaskAction(form({
      relocationTaskId: fixture.id,
      status: 'not_applicable',
      completionNotes: attempt.completionNotes,
      evidenceDocumentId: '',
      effectiveDate: ''
    }));
    const settled = await Promise.allSettled([runAttempt(attempts[0]!), runAttempt(attempts[1]!)]);
    const outcomes = settled.map(redirectPath);
    const successPath = 'redirect:/compliance?supplemental=relocation-updated';
    const terminalPath = 'redirect:/compliance?supplemental_error=relocation-task-already-final-or-missing';
    expect(outcomes.filter((path) => path.includes(((successPath.split('?')[1] ?? '').split('#')[0] ?? '')))).toHaveLength(1);
    expect(outcomes.filter((path) => path === terminalPath)).toHaveLength(1);
    const winnerIndex = outcomes.findIndex((path) => path.includes(((successPath.split('?')[1] ?? '').split('#')[0] ?? '')));

    const afterRace = await systemDb(async (db) => db.query<{ status: string; completion_notes: string; row_version: number; audit_count: string }>(
      `select brt.status,brt.completion_notes,brt.row_version,
              (select count(*)::text from audit_events where organization_id=$1 and entity_type='business_relocation_task' and entity_id=$2 and action='relocation.task_updated') audit_count
         from business_relocation_tasks brt where brt.organization_id=$1 and brt.id=$2`,
      [organizationId, fixture.id]
    ));
    expect(afterRace.rows[0]).toMatchObject({
      status: 'not_applicable',
      completion_notes: attempts[winnerIndex]!.completionNotes,
      row_version: fixture.row_version + 1,
      audit_count: '1'
    });
  });

  it('serializes financial-scenario approval and enforces legal prior states on retry', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const arranged = await migrationFixtureDb(async (db) => {
      const session = await createSessionUser(db, { organizationId, tag, label: 'finance', permissions: ['finance.scenario.approve', 'finance.scenario.archive', 'finance.scenario.delete'] });
      const scenario = await db.query<{ id: string; row_version: number }>(
        `insert into financial_scenarios(organization_id,name,version,scenario_type,inputs,fleet_counts,scenario_hash,created_by)
         values($1,$2,1,'base','{}'::jsonb,'{}'::jsonb,$3,$4) returning id,row_version`,
        [organizationId, `Synthetic I-8 scenario ${tag}`, hash64(tag), session.userId]
      );
      return { session, scenario: scenario.rows[0]! };
    });
    sessionState.token = arranged.session.token;

    const settled = await Promise.allSettled([
      approveFinancialScenarioAction(arranged.scenario.id, arranged.scenario.row_version),
      approveFinancialScenarioAction(arranged.scenario.id, arranged.scenario.row_version)
    ]);
    expect(settled.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    const rejected = settled.find((result) => result.status === 'rejected');
    expect(rejected?.status).toBe('rejected');
    if (rejected?.status !== 'rejected') throw new Error('expected one concurrent scenario approval to reject');
    expect(String(rejected.reason instanceof Error ? rejected.reason.message : rejected.reason)).toBe('redirect:/profitability?error=scenario-transition-conflict');

    const afterApproval = await systemDb(async (db) => db.query<{ status: string; row_version: number; approved_events: string; archived_events: string }>(
      `select fs.status,fs.row_version,
              (select count(*)::text from financial_scenario_events where organization_id=$1 and financial_scenario_id=$2 and event_type='approved') approved_events,
              (select count(*)::text from financial_scenario_events where organization_id=$1 and financial_scenario_id=$2 and event_type='archived') archived_events
         from financial_scenarios fs where organization_id=$1 and id=$2`,
      [organizationId, arranged.scenario.id]
    ));
    expect(afterApproval.rows[0]).toMatchObject({ status: 'approved', row_version: arranged.scenario.row_version + 1, approved_events: '1', archived_events: '0' });

    await expect(approveFinancialScenarioAction(arranged.scenario.id, afterApproval.rows[0]!.row_version)).rejects.toThrow('redirect:/profitability?error=scenario-transition-conflict');
    await archiveFinancialScenarioAction(arranged.scenario.id, afterApproval.rows[0]!.row_version);

    const afterArchive = await systemDb(async (db) => db.query<{ status: string; row_version: number; approved_events: string; archived_events: string }>(
      `select fs.status,fs.row_version,
              (select count(*)::text from financial_scenario_events where organization_id=$1 and financial_scenario_id=$2 and event_type='approved') approved_events,
              (select count(*)::text from financial_scenario_events where organization_id=$1 and financial_scenario_id=$2 and event_type='archived') archived_events
         from financial_scenarios fs where organization_id=$1 and id=$2`,
      [organizationId, arranged.scenario.id]
    ));
    expect(afterArchive.rows[0]).toMatchObject({ status: 'archived', row_version: arranged.scenario.row_version + 2, approved_events: '1', archived_events: '1' });
  });

  it('keeps KPI alert acknowledgement open-only even when the row version is fresh', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const arranged = await migrationFixtureDb(async (db) => {
      const session = await createSessionUser(db, { organizationId, tag, label: 'kpi', permissions: ['operations.kpi.manage'] });
      const metric = await db.query<{ id: string }>(
        `insert into kpi_metric_definitions(organization_id,metric_key,name,category,target_text,methodology)
         values($1,$2,$3,'operations','synthetic target','synthetic methodology') returning id`,
        [organizationId, `synthetic_i8_kpi_${tag}`, `Synthetic I-8 KPI ${tag}`]
      );
      const snapshot = await db.query<{ id: string }>(
        `insert into kpi_snapshots(organization_id,metric_definition_id,period_start,period_end,cohort_key,value_numeric,data_quality_status)
         values($1,$2,'2026-01-01','2026-01-31',$3,1,'complete_synthetic') returning id`,
        [organizationId, metric.rows[0]!.id, `synthetic-${tag}`]
      );
      const alert = await db.query<{ id: string; row_version: number }>(
        `insert into kpi_alert_events(organization_id,kpi_snapshot_id,severity,title,message,status)
         values($1,$2,'warning',$3,'synthetic message','open') returning id,row_version`,
        [organizationId, snapshot.rows[0]!.id, `Synthetic I-8 alert ${tag}`]
      );
      return { session, alert: alert.rows[0]! };
    });
    sessionState.token = arranged.session.token;

    const runAttempt = (expectedRowVersion: number) => acknowledgeKpiAlertAction(form({ alertId: arranged.alert.id, expectedRowVersion: String(expectedRowVersion) }));
    const settled = await Promise.allSettled([runAttempt(arranged.alert.row_version), runAttempt(arranged.alert.row_version)]);
    const outcomes = settled.map(redirectPath);
    const successPath = `redirect:/operating-kpis?acknowledged=${encodeURIComponent(arranged.alert.id)}`;
    const stalePath = 'redirect:/operating-kpis?error=stale-or-missing-alert';
    expect(outcomes.filter((path) => path.includes(((successPath.split('?')[1] ?? '').split('#')[0] ?? '')))).toHaveLength(1);
    expect(outcomes.filter((path) => path === stalePath)).toHaveLength(1);

    const afterRace = await systemDb(async (db) => db.query<{ status: string; row_version: number; audit_count: string }>(
      `select status,row_version,
              (select count(*)::text from audit_events where organization_id=$1 and entity_type='kpi_alert_event' and entity_id=$2 and action='kpi.alert_acknowledged') audit_count
         from kpi_alert_events where organization_id=$1 and id=$2`,
      [organizationId, arranged.alert.id]
    ));
    expect(afterRace.rows[0]).toMatchObject({ status: 'acknowledged', row_version: arranged.alert.row_version + 1, audit_count: '1' });

    await expect(runAttempt(afterRace.rows[0]!.row_version)).rejects.toThrow(stalePath);
    const afterFreshRetry = await systemDb(async (db) => db.query<{ status: string; row_version: number; audit_count: string }>(
      `select status,row_version,
              (select count(*)::text from audit_events where organization_id=$1 and entity_type='kpi_alert_event' and entity_id=$2 and action='kpi.alert_acknowledged') audit_count
         from kpi_alert_events where organization_id=$1 and id=$2`,
      [organizationId, arranged.alert.id]
    ));
    expect(afterFreshRetry.rows[0]).toMatchObject({ status: 'acknowledged', row_version: arranged.alert.row_version + 1, audit_count: '1' });
  });
});
