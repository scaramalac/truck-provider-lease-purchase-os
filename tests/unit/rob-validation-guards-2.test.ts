import '../load-env-helper';
import { describe, expect, it, vi } from 'vitest';
import type { PoolClient } from 'pg';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { hashToken, randomToken } from '@/lib/crypto';
import { firstOrganization } from './helpers';
import {
  createAncillaryChargeEventAction,
  recordAncillaryFinancialEventAction,
  upsertInsuranceCoverageDetailAction
} from '@/lib/actions/ancillary';
import { updateGovernanceControlAction, updateWorkflowInstanceAction, createWorkflowInstanceAction } from '@/lib/actions/governance';
import { recordIftaComplianceEventAction, updateRelocationTaskAction } from '@/lib/actions/supplemental';
import { createFreightTransactionAction, createSettlementDraftAction } from '@/lib/actions/settlements';
import { upsertComplianceRecordAction } from '@/lib/actions/lifecycle';
import { submitLaunchGateApprovalAction } from '@/lib/actions/launch-gates';
import { uploadDocumentAction } from '@/lib/actions/documents';
import { createPerformanceCoachingPlanAction } from '@/lib/actions/performance';
import { reconcileEscrowAction, reverseEscrowTransactionAction } from '@/lib/actions/escrow';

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

const tag = Math.random().toString(16).slice(2, 10);
const ZERO_UUID = '00000000-0000-0000-0000-000000000000';
let organizationId = '';
let sessionToken = '';
let controlId = '';

async function createSessionUser(db: PoolClient, permissions: string[]) {
  const roleCode = `stage_val2_${tag}`.slice(0, 60);
  await db.query(`insert into roles(code,name) values($1,$2) on conflict(code) do nothing`, [roleCode, 'Synthetic validation-guard role 2']);
  for (const permission of permissions) {
    await db.query(`insert into role_permissions(role_code,permission_code) values($1,$2) on conflict do nothing`, [roleCode, permission]);
  }
  const user = await db.query<{ id: string }>(
    `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
    [`synthetic.val2.${tag}@example.invalid`, `Synthetic validation ${tag}`]
  );
  const userId = user.rows[0]!.id;
  await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [organizationId, userId]);
  await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`, [organizationId, userId, roleCode]);
  const token = randomToken(32);
  await db.query(
    `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id)
     values($1,$2,true,now()+interval '2 hours',$3)`,
    [userId, hashToken(token), organizationId]
  );
  return token;
}

describe('validation guards — tier 1+2 sweep across files', () => {
  it('fixture setup', async () => {
    organizationId = await firstOrganization();
    await migrationFixtureDb(async (db) => {
      sessionToken = await createSessionUser(db, [
        'ancillary.manage', 'governance.manage', 'settlement.import', 'settlement.draft',
        'contractor.onboarding.manage', 'launch_gate.approve_legal', 'documents.write',
        'performance.coach', 'performance.read_self', 'escrow.reconcile', 'escrow.post_draft', 'escrow.approve_disbursement'
      ]);
      const control = await db.query<{ id: string }>(`select id from governance_controls where organization_id=$1 limit 1`, [organizationId]);
      controlId = control.rows[0]?.id ?? '';
    });
    sessionState.token = sessionToken;
    expect(sessionToken).toBeTruthy();
  });

  it('ancillary: charge event reversed period redirects (23514)', async () => {
    await expect(createAncillaryChargeEventAction(form({
      electionId: ZERO_UUID, serviceDate: '2026-12-10', periodStart: '2026-12-10', periodEnd: '2026-01-01',
      contractorChargeCents: '10000', quantity: '1'
    }))).rejects.toThrow('redirect:/ancillary-revenue?error=invalid-charge-period');
  });

  it('ancillary: financial event invalid type redirects (23514)', async () => {
    await expect(recordAncillaryFinancialEventAction(form({
      chargeEventId: ZERO_UUID, eventType: 'bogus_type', amountCents: '100'
    }))).rejects.toThrow('redirect:/ancillary-revenue?error=invalid-financial-event-type');
  });

  it('ancillary: insurance coverage out-of-enum scenario percent redirects (23514)', async () => {
    await expect(upsertInsuranceCoverageDetailAction(form({
      electionId: ZERO_UUID, coverageType: 'other_supplemental', compensationScenarioPercent: '7',
      compensationClassification: 'unapproved_modeling', insurerApprovalStatus: 'not_required'
    }))).rejects.toThrow('redirect:/ancillary-revenue?error=invalid-compensation-scenario-percent');
  });

  it('governance: non-uuid control id redirects (22P02)', async () => {
    await expect(updateGovernanceControlAction(form({
      controlId: 'not-a-uuid', implementationStatus: 'implemented', verificationStatus: 'unverified', reviewDeadline: '2026-12-31'
    }))).rejects.toThrow('redirect:/compliance?governance_error=control-not-found');
  });

  it('governance: non-uuid workflow instance id redirects (22P02)', async () => {
    await expect(updateWorkflowInstanceAction(form({
      workflowInstanceId: 'not-a-uuid', status: 'completed', eventNotes: 'notes'
    }))).rejects.toThrow('redirect:/compliance?workflow_error=not-found');
  });

  it('governance: bad deadline timestamp redirects (22007)', async () => {
    await expect(createWorkflowInstanceAction(form({
      workflowDefinitionId: ZERO_UUID, triggerDescription: 'x', deadlineAt: 'not-a-timestamp'
    }))).rejects.toThrow('redirect:/compliance?workflow_error=invalid-deadline');
  });

  it('supplemental: invalid ifta event type redirects (23514)', async () => {
    await expect(recordIftaComplianceEventAction(form({
      iftaEnrollmentId: ZERO_UUID, eventType: 'bogus_type'
    }))).rejects.toThrow('redirect:/compliance?supplemental_error=invalid-ifta-event-type');
  });

  it('supplemental: non-uuid relocation task id redirects (22P02)', async () => {
    await expect(updateRelocationTaskAction(form({
      relocationTaskId: 'not-a-uuid', status: 'open', completionNotes: 'x'
    }))).rejects.toThrow('redirect:/compliance?supplemental_error=relocation-task-not-found');
  });

  it('settlements: bad freight date format redirects (22007)', async () => {
    await expect(createFreightTransactionAction(form({
      contractorId: ZERO_UUID, externalRecordId: 'x', freightDate: 'last-friday'
    }))).rejects.toThrow('redirect:/settlements?error=invalid-freight-date');
  });

  it('settlements: reversed draft period redirects (23514)', async () => {
    await expect(createSettlementDraftAction(form({
      contractorId: ZERO_UUID, contractInstanceId: ZERO_UUID, periodStart: '2026-12-10', periodEnd: '2026-01-01'
    }))).rejects.toThrow('redirect:/settlements?error=invalid-settlement-period');
  });

  it('lifecycle: reversed compliance dates redirect (23514)', async () => {
    await expect(upsertComplianceRecordAction(form({
      contractorId: ZERO_UUID, recordType: 'insurance', effectiveDate: '2026-12-10', expirationDate: '2026-01-01'
    }))).rejects.toThrow('redirect:/contractors?error=invalid-compliance-dates');
  });

  it('lifecycle: nonexistent contractor redirects instead of 23503', async () => {
    await expect(upsertComplianceRecordAction(form({
      contractorId: ZERO_UUID, recordType: 'insurance', effectiveDate: '2026-01-01', expirationDate: '2026-12-10'
    }))).rejects.toThrow('redirect:/contractors?error=contractor-not-found');
  });

  it('launch-gates: non-uuid evidence id redirects (22P02)', async () => {
    await expect(submitLaunchGateApprovalAction(form({
      domain: 'legal', launchGateId: ZERO_UUID, evidenceDocumentId: 'not-a-uuid'
    }))).rejects.toThrow('redirect:/compliance?error=evidence-document-not-found');
  });

  it('launch-gates: missing evidence uuid redirects instead of throw', async () => {
    await expect(submitLaunchGateApprovalAction(form({
      domain: 'legal', launchGateId: ZERO_UUID, evidenceDocumentId: ZERO_UUID
    }))).rejects.toThrow('redirect:/compliance?error=evidence-document-not-found');
  });

  it('documents: non-uuid contractor id redirects (22P02)', async () => {
    await expect(uploadDocumentAction(form({
      contractorId: 'not-a-uuid', classification: 'internal', idempotencyKey: 'x'.repeat(20)
    }))).rejects.toThrow('redirect:/legal-documents?error=invalid-contractor-id');
  });

  it('performance: non-real target date redirects (22007)', async () => {
    await expect(createPerformanceCoachingPlanAction(form({
      contractorId: ZERO_UUID, coachingType: 'safety', planClassification: 'voluntary_business_development',
      identifiedIssue: 'x'.repeat(12), evidenceSummary: 'y'.repeat(12), applicableStandard: 'std',
      agreedCorrectiveAction: 'z'.repeat(12), targetCompletionDate: '2026-13-40'
    }))).rejects.toThrow('redirect:/performance?error=invalid-target-date');
  });

  it('escrow: reversed reconciliation period redirects (23514)', async () => {
    await expect(reconcileEscrowAction(form({
      periodStart: '2026-12-10', periodEnd: '2026-01-01'
    }))).rejects.toThrow('redirect:/escrow-reserves?error=invalid-reconciliation-period');
  });

  it('escrow: non-uuid transaction id redirects (22P02)', async () => {
    await expect(reverseEscrowTransactionAction(form({
      transactionId: 'not-a-uuid'
    }))).rejects.toThrow('redirect:/escrow-reserves?error=transaction-not-found');
  });
});

it('supplemental: relocation status reactivation is fail-closed because Indiana is not used', async () => {
  await expect(updateRelocationTaskAction(form({
    relocationTaskId: ZERO_UUID, status: 'in_progress', completionNotes: 'x'
  }))).rejects.toThrow('redirect:/compliance?supplemental_error=relocation-not-used-illinois-permanent');
});

it('supplemental: relocation evidence population is fail-closed because Indiana is not used', async () => {
  await expect(updateRelocationTaskAction(form({
    relocationTaskId: ZERO_UUID, status: 'not_applicable', completionNotes: 'x', evidenceDocumentId: ZERO_UUID
  }))).rejects.toThrow('redirect:/compliance?supplemental_error=relocation-not-used-illinois-permanent');
});
