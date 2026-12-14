import '../load-env-helper';
import { describe, expect, it, vi } from 'vitest';
import type { PoolClient } from 'pg';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { hashToken, randomToken } from '@/lib/crypto';
import { firstOrganization } from './helpers';
import {
  recordTaxComplianceFilingAction,
  upsertMaintenanceServiceOrderAction
} from '@/lib/actions/ancillary';
import {
  calculateEscrowInterestAction,
  payEscrowInterestAction,
  processEscrowRefundAction,
  recordTreasuryRateAction
} from '@/lib/actions/escrow';
import {
  acknowledgeKpiAlertAction,
  createCorrectiveActionAction,
  createWorkflowInstanceAction,
  markNotificationReadAction,
  updateGovernanceControlAction
} from '@/lib/actions/governance';
import { submitLaunchGateApprovalAction } from '@/lib/actions/launch-gates';
import { advanceAncillaryClassificationConfirmationAction } from '@/lib/actions/settlements';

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
const fakeUuid = '11111111-1111-4111-8111-111111111111';
let organizationId = '';
let legalEntityId = '';
let contractorId = '';
let documentObjectId = '';
let governanceControlId = '';
let escrowAccountId = '';

const PERMISSIONS = [
  'ancillary.manage',
  'escrow.approve_disbursement',
  'escrow.post_draft',
  'escrow.verify_interest',
  'financial.approval.prepare',
  'governance.manage',
  'launch_gate.approve_legal',
  'operations.kpi.manage'
];

// All role grants must precede the session insert: the privileged-role trigger
// sets users.mfa_required and revokes mfa_verified on existing sessions.
async function createSessionUser(db: PoolClient, permissions: string[]) {
  const roleCode = `stage_hardening_${tag}`.slice(0, 60);
  await db.query(`insert into roles(code,name) values($1,$2) on conflict(code) do nothing`, [roleCode, 'Synthetic guard-hardening role']);
  for (const permission of permissions) {
    await db.query(`insert into role_permissions(role_code,permission_code) values($1,$2) on conflict do nothing`, [roleCode, permission]);
  }
  const user = await db.query<{ id: string }>(
    `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
    [`synthetic.hardening.${tag}@example.invalid`, `Synthetic hardening ${tag}`]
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

describe('validation guards — hardening (adversarial crafted inputs)', () => {
  it('fixture setup', async () => {
    organizationId = await firstOrganization();
    const token = await migrationFixtureDb(async (db) => {
      const sessionToken = await createSessionUser(db, PERMISSIONS);
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 order by created_at limit 1`, [organizationId]);
      legalEntityId = entity.rows[0]!.id;
      const contractor = await db.query<{ id: string }>(`select id from contractors where organization_id=$1 order by created_at limit 1`, [organizationId]);
      contractorId = contractor.rows[0]!.id;
      const doc = await db.query<{ id: string }>(`select id from document_objects where organization_id=$1 order by created_at limit 1`, [organizationId]);
      documentObjectId = doc.rows[0]!.id;
      const control = await db.query<{ id: string }>(`select id from governance_controls where organization_id=$1 order by created_at limit 1`, [organizationId]);
      governanceControlId = control.rows[0]!.id;
      const account = await db.query<{ id: string }>(`select id from escrow_accounts where organization_id=$1 limit 1`, [organizationId]);
      escrowAccountId = account.rows[0]!.id;
      return sessionToken;
    });
    sessionState.token = token;
    expect(legalEntityId && documentObjectId && governanceControlId && escrowAccountId && contractorId).toBeTruthy();
  });

  it.each([['0x10'], ['0b11'], ['0o17'], ['1e+9'], ['Infinity'], ['9999999999'], ['10000']])(
    'recordTreasuryRate: PG-inconsistent numeric %s redirects instead of raw 22023/22003',
    async (yieldPercent) => {
      await expect(recordTreasuryRateAction(form({
        auctionDate: '2026-12-08', securityTerm: '13-week', yieldPercent,
        sourceRecordIdentifier: `SRC-${tag}`, sourceUrl: 'https://home.treasury.gov/x', retrievalDate: '2026-12-14'
      }))).rejects.toThrow('redirect:/escrow-reserves?error=invalid-yield-percent');
    }
  );

  it.each([['2026-01-01T10:00+24:00'], ['2026-01-01T10:00-15:30'], ['2026-01-01T10:00+10:60']])(
    'createWorkflowInstance: out-of-range UTC offset %s redirects instead of raw 22023',
    async (deadlineAt) => {
      await expect(createWorkflowInstanceAction(form({
        workflowDefinitionId: fakeUuid, triggerDescription: 'synthetic trigger',
        deadlineAt
      }))).rejects.toThrow('redirect:/compliance?workflow_error=invalid-deadline');
    }
  );

  it('createWorkflowInstance: in-range UTC offset passes the deadline guard', async () => {
    await expect(createWorkflowInstanceAction(form({
      workflowDefinitionId: fakeUuid, triggerDescription: 'synthetic trigger',
      deadlineAt: '2026-01-01T10:00+05:30'
    }))).rejects.toThrow('redirect:/compliance?workflow_error=definition-not-found');
  });

  it('createWorkflowInstance: rolled-over Feb-30 deadline redirects instead of raw 22008', async () => {
    await expect(createWorkflowInstanceAction(form({
      workflowDefinitionId: fakeUuid, triggerDescription: 'synthetic trigger',
      deadlineAt: '2026-02-30T10:00:00Z'
    }))).rejects.toThrow('redirect:/compliance?workflow_error=invalid-deadline');
  });

  it('updateGovernanceControl: rolled-over Feb-30 review deadline redirects instead of raw 22008', async () => {
    await expect(updateGovernanceControlAction(form({
      controlId: governanceControlId, implementationStatus: 'implemented', verificationStatus: 'unverified',
      reviewDeadline: '2026-02-30'
    }))).rejects.toThrow('redirect:/compliance?governance_error=invalid-review-deadline');
  });

  it('acknowledgeKpiAlert: non-uuid alert id redirects instead of raw 22P02', async () => {
    await expect(acknowledgeKpiAlertAction(form({ alertId: 'not-a-uuid' })))
      .rejects.toThrow('redirect:/operating-kpis?error=alert-not-found');
  });

  it('markNotificationRead: non-uuid notification id redirects instead of raw 22P02', async () => {
    await expect(markNotificationReadAction(form({ notificationId: 'not-a-uuid' })))
      .rejects.toThrow('redirect:/dashboard?notification=invalid');
  });

  it('createCorrectiveAction: non-uuid governance control id redirects instead of raw 22P02', async () => {
    await expect(createCorrectiveActionAction(form({
      title: 't', deficiencyDescription: 'd', correctivePlan: 'p', dueDate: '2026-12-31',
      governanceControlId: 'not-a-uuid'
    }))).rejects.toThrow('redirect:/compliance?governance_error=control-not-found');
  });

  it('createCorrectiveAction: non-uuid risk id redirects instead of raw 22P02', async () => {
    await expect(createCorrectiveActionAction(form({
      title: 't', deficiencyDescription: 'd', correctivePlan: 'p', dueDate: '2026-12-31',
      riskId: 'not-a-uuid'
    }))).rejects.toThrow('redirect:/compliance?governance_error=risk-not-found');
  });

  it('createWorkflowInstance: non-uuid owner user id redirects instead of raw 22P02', async () => {
    await expect(createWorkflowInstanceAction(form({
      workflowDefinitionId: fakeUuid, triggerDescription: 'synthetic trigger',
      ownerUserId: 'not-a-uuid'
    }))).rejects.toThrow('redirect:/compliance?workflow_error=owner-not-found');
  });

  it('calculateEscrowInterest: non-uuid preparedBy redirects instead of raw 22P02', async () => {
    await expect(calculateEscrowInterestAction(form({
      escrowAccountId: escrowAccountId, treasuryRateRecordId: fakeUuid,
      periodStart: '2026-01-01', periodEnd: '2026-02-01',
      preparedByUserId: 'not-a-uuid', postingUserId: fakeUuid
    }))).rejects.toThrow('redirect:/escrow-reserves?error=invalid-ledger-user');
  });

  it('payEscrowInterest: non-uuid posting user redirects instead of raw 22P02', async () => {
    await expect(payEscrowInterestAction(form({
      escrowAccountId: escrowAccountId, escrowInterestPeriodId: fakeUuid,
      amountCents: '100', paymentDate: '2026-02-01',
      preparedByUserId: fakeUuid, postingUserId: 'not-a-uuid'
    }))).rejects.toThrow('redirect:/escrow-reserves?error=invalid-ledger-user');
  });

  it('processEscrowRefund: non-uuid preparedBy redirects instead of raw 22P02', async () => {
    await expect(processEscrowRefundAction(form({
      escrowAccountId: escrowAccountId, amountCents: '100', refundDate: '2026-02-01',
      preparedByUserId: 'not-a-uuid', postingUserId: fakeUuid
    }))).rejects.toThrow('redirect:/escrow-reserves?error=invalid-ledger-user');
  });

  it('advanceAncillaryClassificationConfirmation: non-uuid charge event redirects instead of raw 22P02', async () => {
    await expect(advanceAncillaryClassificationConfirmationAction(form({
      correctionEventType: 'prepared', correctionApprovalRequestKey: `ck-${tag}-00000000`,
      chargeEventId: 'not-a-uuid'
    }))).rejects.toThrow('redirect:/settlements?error=invalid-correction-input');
  });

  it.each([
    ['contractorId', 'contractor-not-found'],
    ['electionId', 'election-not-found'],
    ['serviceCatalogId', 'service-not-found']
  ])('recordTaxComplianceFiling: non-uuid %s redirects instead of raw 22P02', async (key, slug) => {
    await expect(recordTaxComplianceFilingAction(form({
      responsibleLegalEntityId: legalEntityId, jurisdictionCode: 'CA', programType: 'ifta',
      periodStart: '2026-01-01', periodEnd: '2026-03-31', allocationLegalReviewStatus: 'not_required', status: 'in_progress',
      [key]: 'not-a-uuid'
    }))).rejects.toThrow(`redirect:/ancillary-revenue?error=${slug}`);
  });

  it('recordTaxComplianceFiling: non-uuid responsible entity redirects instead of raw 22P02', async () => {
    await expect(recordTaxComplianceFilingAction(form({
      responsibleLegalEntityId: 'not-a-uuid', jurisdictionCode: 'CA', programType: 'ifta',
      periodStart: '2026-01-01', periodEnd: '2026-03-31', allocationLegalReviewStatus: 'not_required', status: 'in_progress'
    }))).rejects.toThrow('redirect:/ancillary-revenue?error=legal-entity-not-found');
  });

  it.each([
    ['contractorId', 'contractor-not-found'],
    ['equipmentUnitId', 'equipment-unit-not-found'],
    ['electionId', 'election-not-found'],
    ['serviceProviderEntityId', 'service-provider-not-found']
  ])('upsertMaintenanceServiceOrder: non-uuid %s redirects instead of raw 22P02', async (key, slug) => {
    const base: Record<string, string> = {
      contractorId: contractorId, serviceCategory: 'inspection', serviceProviderEntityId: legalEntityId,
      description: 'd', invoiceNumber: `inv-${tag}`, status: 'scheduled'
    };
    base[key] = 'not-a-uuid';
    await expect(upsertMaintenanceServiceOrderAction(form(base)))
      .rejects.toThrow(`redirect:/ancillary-revenue?error=${slug}`);
  });

  it('submitLaunchGateApproval: nonexistent launch gate redirects instead of uncaught throw', async () => {
    await expect(submitLaunchGateApprovalAction(form({
      domain: 'legal', launchGateId: fakeUuid, evidenceDocumentId: documentObjectId
    }))).rejects.toThrow('redirect:/compliance?error=launch-gate-not-found');
  });
});
