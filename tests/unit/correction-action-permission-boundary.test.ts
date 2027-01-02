import '../load-env-helper';
import { describe, expect, it, vi } from 'vitest';
import type { PoolClient } from 'pg';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { hashToken, randomToken } from '@/lib/crypto';
import { arrangeRequestSessionToken, createIsolatedContractor, firstOrganization, firstUser, hash64, suffix } from './helpers';
import { createAncillaryConsentFixture } from './ancillary-consent-test-helper';
import { advanceAncillaryClassificationConfirmationAction, advancePassThroughCorrectionApprovalAction } from '@/lib/actions/settlements';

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

function form(input: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(input)) data.set(key, value);
  return data;
}

async function createStageRole(db: PoolClient, tag: string, permission: string) {
  const roleCode = `stage_${permission.split('.').pop()}_${tag}`.slice(0, 60);
  await db.query(`insert into roles(code,name) values($1,$2) on conflict(code) do nothing`, [roleCode, `Synthetic ${permission} boundary role`]);
  await db.query(`insert into role_permissions(role_code,permission_code) values($1,$2) on conflict do nothing`, [roleCode, permission]);
  return roleCode;
}

async function createSessionUser(db: PoolClient, input: { organizationId: string; tag: string; label: string; roleCode: string }) {
  const user = await db.query<{ id: string }>(
    `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
    [`synthetic.correction.${input.label}.${input.tag}@example.invalid`, `Synthetic correction ${input.label} ${input.tag}`]
  );
  const userId = user.rows[0]!.id;
  await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [input.organizationId, userId]);
  await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`, [input.organizationId, userId, input.roleCode]);
  const token = randomToken(32);
  await db.query(
    `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id)
     values($1,$2,true,now()+interval '2 hours',$3)`,
    [userId, hashToken(token), input.organizationId]
  );
  return { userId, token };
}

function serveSession(token: string | null) {
  sessionState.token = token;
}

async function expectForbiddenWithoutMutation(action: (formData: FormData) => Promise<void>, formData: FormData, input: { organizationId: string; approvalSource: string; evidenceReference: string; chargeEventId: string; artifactType: string }) {
  const before = await stateCounts(input);
  await expect(action(formData)).rejects.toThrow('redirect:/forbidden');
  expect(await stateCounts(input)).toEqual(before);
}

async function stateCounts(input: { organizationId: string; approvalSource: string; evidenceReference: string; chargeEventId: string; artifactType: string }) {
  return systemDb(async (db) => db.query<{ approvals: string; evidence: string; artifacts: string }>(
    `select
       (select count(*)::text from approval_events where organization_id=$1 and source_reference=$2) approvals,
       (select count(*)::text from evidence_references where organization_id=$1 and external_reference=$3) evidence,
       (select count(*)::text from ancillary_charge_correction_artifacts where organization_id=$1 and charge_event_id=$4 and artifact_type=$5) artifacts`,
    [input.organizationId, input.approvalSource, input.evidenceReference, input.chargeEventId, input.artifactType]
  )).then((result) => result.rows[0]);
}

async function createPassThroughFixture(tag: string, input: { inferredLegacy?: boolean; withPostedSettlement?: boolean } = {}) {
  const organizationId = await firstOrganization();
  const ownerId = await firstUser();
  // 0320 arrangement repair: the consent fixture's genuine contractor-lane insert
  // resolves identity from a committed server-side session. Use one dedicated portal
  // user per contractor so the session-bound contractor mapping is unambiguous (a
  // multi-contractor user is production-fail-closed texture, not a positive path).
  const portalUserId = await migrationFixtureDb(async (db) => {
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
      [`synthetic.correction.portal.${tag}@example.invalid`, `Synthetic correction portal ${tag}`]
    );
    return user.rows[0]!.id;
  });
  const portalToken = await arrangeRequestSessionToken(organizationId, portalUserId);
  const contractorId = await systemDb(async (db) => createIsolatedContractor(db, organizationId, tag, 'correction boundary', portalUserId));
  serveSession(portalToken);
  return systemDb(async (db) => {
    const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
    const provenance = input.inferredLegacy ? 'inferred_legacy' : 'management_asserted';
    const service = await db.query<{ id: string }>(
      `insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,required_legal_approval,legal_approval_status,active,management_approved_by,management_approved_at,contractor_display_price_cents,contractor_display_billing_frequency,revenue_classification,classification_provenance,synthetic)
       values($1,$2,$3,'compliance_permit','Synthetic correction boundary pass-through service',$4,false,'not_required',true,$5,now(),700,'per_transaction','government_pass_through',$6,true) returning id`,
      [organizationId, `boundary-pass-${tag}`, `Boundary pass-through ${tag}`, entity.rows[0]!.id, ownerId, provenance]
    );
    const version = await db.query<{ id: string }>(
      `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,contractor_price_cents,government_fee_cents,billing_frequency,pricing_mode,terms_summary,version_hash,approved_by,approved_at)
       values($1,$2,1,current_date,'approved_for_modeling',0,700,'per_transaction','pass_through_only','synthetic correction boundary terms',$3,$4,now()) returning id`,
      [organizationId, service.rows[0]!.id, hash64(`boundary-pass-${tag}`), ownerId]
    );
    const consent = await createAncillaryConsentFixture(db, { organizationId, contractorId, serviceId: service.rows[0]!.id, priceVersionId: version.rows[0]!.id, submittedBy: ownerId, tag: `boundary-pass-${tag}` });
    const election = await db.query<{ id: string }>(
      `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,eligibility_status,eligibility_verified_at,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
       values($1,$2,$3,$4,'active',true,'verified',now(),$5,$6,$7::jsonb,$8,$9,true) returning id`,
      [organizationId, contractorId, service.rows[0]!.id, version.rows[0]!.id, consent.evidenceReferenceId, consent.termsHash, JSON.stringify(consent.termsPayload), consent.termsCanonical, consent.requestKey]
    );
    const charge = await db.query<{ id: string }>(
      `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,government_fee_cents,commercial_revenue_cents,status,contractual_basis,source_reference,synthetic)
       values($1,$2,$3,$4,$5,$6,current_date,700,700,0,'authorized','Synthetic correction boundary pass-through basis',$7,true) returning id`,
      [organizationId, election.rows[0]!.id, contractorId, service.rows[0]!.id, entity.rows[0]!.id, `BOUNDARY-PASS-INV-${tag}`, `boundary-pass-charge-${tag}`]
    );

    let settlementStatementId: string | null = null;
    let settlementLineId: string | null = null;
    if (input.withPostedSettlement) {
      // Non-overlapping active periods per contractor are database-enforced canon.
      // This fixture uses a per-test contractor, so windows cannot collide across
      // test files or prior-run leftovers for any other contractor.
      const weekOffsetDays = (parseInt(tag, 16) % 200) * 7;
      const windowStart = new Date(Date.UTC(2020, 0, 6) + weekOffsetDays * 86_400_000).toISOString().slice(0, 10);
      const windowEnd = new Date(Date.UTC(2020, 0, 6) + (weekOffsetDays + 6) * 86_400_000).toISOString().slice(0, 10);
      const statement = await db.query<{ id: string }>(
        `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,source_type,source_reference,approved_by,approved_at,synthetic)
         values($1,$2,$5::date,$6::date,'posted',0,0,0,700,-700,'synthetic',$3,$4,now(),true) returning id`,
        [organizationId, contractorId, `boundary-pass-settlement-${tag}`, ownerId, windowStart, windowEnd]
      );
      settlementStatementId = statement.rows[0]!.id;
      const line = await db.query<{ id: string }>(
        `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,ancillary_service_charge_event_id,waterfall_tier)
         values($1,$2,'ancillary_service_charge','Synthetic correction boundary pass-through charge',-700,'Synthetic correction boundary authorization',$3,'ancillary_optional_services') returning id`,
        [organizationId, settlementStatementId, charge.rows[0]!.id]
      );
      settlementLineId = line.rows[0]!.id;
      await db.query(
        `insert into ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,settlement_line_id,synthetic)
         values($1,$2,'settlement_line',1,$3,true)`,
        [organizationId, charge.rows[0]!.id, settlementLineId]
      );
    }

    return { organizationId, ownerId, contractorId, chargeEventId: charge.rows[0]!.id, settlementStatementId, settlementLineId };
  });
}

async function createActors(db: PoolClient, organizationId: string, tag: string) {
  const prepareOnlyRole = await createStageRole(db, tag, 'financial.approval.prepare');
  const noPermission = await createSessionUser(db, { organizationId, tag, label: 'denied', roleCode: 'dispatcher' });
  const prepareOnly = await createSessionUser(db, { organizationId, tag, label: 'prepareonly', roleCode: prepareOnlyRole });
  const accounting = await createSessionUser(db, { organizationId, tag, label: 'accounting', roleCode: 'accounting' });
  // Ratified financial.approval split (0268 corrective-delete): prepare=accounting,
  // review=financial_controller, approve=executive_management — the positive-path actors now
  // match the canon roles exactly, genuine three-role separation rather than owner omnipotence.
  const preparer = await createSessionUser(db, { organizationId, tag, label: 'preparer', roleCode: 'accounting' });
  const reviewer = await createSessionUser(db, { organizationId, tag, label: 'reviewer', roleCode: 'financial_controller' });
  const approver = await createSessionUser(db, { organizationId, tag, label: 'approver', roleCode: 'executive_management' });
  // Defense-in-depth arrangement (same genus as database-foundation): the self-review SoD probe
  // measures the reviewer-distinct-from-preparer control, but prepare=AC/review=FC means no
  // single-role user can reach it — the permission layer fires first. Dual-roleing the preparer
  // (grantable production texture) keeps the inner control genuinely measured. The 0024 MFA
  // trigger correctly resets session verification on the grant; arrangement models post-MFA-login.
  await db.query(`insert into user_roles(organization_id,user_id,role_code) values($1,$2,'financial_controller') on conflict do nothing`, [organizationId, preparer.userId]);
  await db.query(`update auth_sessions set mfa_verified=true where user_id=$1 and revoked_at is null`, [preparer.userId]);
  return { noPermission, prepareOnly, accounting, preparer, reviewer, approver };
}

describe('correction approval action permission boundaries', () => {
  it('rejects missing stage permissions before pass-through evidence, approval, or artifact mutation', async () => {
    const tag = suffix();
    const fixture = await createPassThroughFixture(tag, { withPostedSettlement: true });
    const actors = await migrationFixtureDb(async (db) => createActors(db, fixture.organizationId, tag));
    const correctionInput = {
      chargeEventId: fixture.chargeEventId,
      cycleNumber: '1',
      settlementStatementId: fixture.settlementStatementId!
    };
    const stateInput = {
      organizationId: fixture.organizationId,
      approvalSource: `pass-through-correction:${fixture.chargeEventId}:1:${fixture.settlementStatementId}`,
      evidenceReference: `pass-through-correction-evidence:${fixture.chargeEventId}:1:${fixture.settlementStatementId}`,
      chargeEventId: fixture.chargeEventId,
      artifactType: 'pass_through_reopening'
    };

    serveSession(actors.noPermission.token);
    await expectForbiddenWithoutMutation(advancePassThroughCorrectionApprovalAction, form({ ...correctionInput, correctionEventType: 'prepared', correctionApprovalRequestKey: `ptc-deny-prepare-${tag}` }), stateInput);

    serveSession(actors.preparer.token);
    await expect(advancePassThroughCorrectionApprovalAction(form({ ...correctionInput, correctionEventType: 'prepared', correctionApprovalRequestKey: `ptc-prepare-${tag}` }))).rejects.toThrow(/redirect:\/settlements\?correctionApproval=[0-9a-f-]{36}/);

    serveSession(actors.prepareOnly.token);
    await expectForbiddenWithoutMutation(advancePassThroughCorrectionApprovalAction, form({ ...correctionInput, correctionEventType: 'reviewed', correctionApprovalRequestKey: `ptc-deny-review-${tag}`, correctionDecisionReason: 'review without permission' }), stateInput);

    serveSession(actors.reviewer.token);
    await expect(advancePassThroughCorrectionApprovalAction(form({ ...correctionInput, correctionEventType: 'reviewed', correctionApprovalRequestKey: `ptc-review-${tag}`, correctionDecisionReason: 'boundary correction reviewed' }))).rejects.toThrow(/redirect:\/settlements\?correctionApproval=[0-9a-f-]{36}/);

    serveSession(actors.accounting.token);
    await expectForbiddenWithoutMutation(advancePassThroughCorrectionApprovalAction, form({ ...correctionInput, correctionEventType: 'approved', correctionApprovalRequestKey: `ptc-deny-approve-${tag}`, correctionDecisionReason: 'approve without permission' }), stateInput);
    expect((await stateCounts(stateInput))!.artifacts).toBe('0');

    serveSession(actors.approver.token);
    await expect(advancePassThroughCorrectionApprovalAction(form({ ...correctionInput, correctionEventType: 'approved', correctionApprovalRequestKey: `ptc-approve-${tag}`, correctionDecisionReason: 'boundary correction approved' }))).rejects.toThrow(/redirect:\/settlements\?correctionApproval=[0-9a-f-]{36}/);
    expect((await stateCounts(stateInput))!.artifacts).toBe('1');
    serveSession(null);
  });

  it('rejects missing stage permissions before classification confirmation evidence, approval, or artifact mutation', async () => {
    const tag = suffix();
    const fixture = await createPassThroughFixture(tag, { inferredLegacy: true });
    const actors = await migrationFixtureDb(async (db) => createActors(db, fixture.organizationId, tag));
    const confirmationInput = { chargeEventId: fixture.chargeEventId };
    const stateInput = {
      organizationId: fixture.organizationId,
      approvalSource: `classification-confirmation:${fixture.chargeEventId}`,
      evidenceReference: `classification-confirmation-evidence:${fixture.chargeEventId}`,
      chargeEventId: fixture.chargeEventId,
      artifactType: 'classification_confirmation'
    };

    serveSession(actors.noPermission.token);
    await expectForbiddenWithoutMutation(advanceAncillaryClassificationConfirmationAction, form({ ...confirmationInput, correctionEventType: 'prepared', correctionApprovalRequestKey: `ptcc-deny-prepare-${tag}` }), stateInput);

    serveSession(actors.preparer.token);
    await expect(advanceAncillaryClassificationConfirmationAction(form({ ...confirmationInput, correctionEventType: 'prepared', correctionApprovalRequestKey: `ptcc-prepare-${tag}` }))).rejects.toThrow(/redirect:\/settlements\?classificationConfirmation=[0-9a-f-]{36}/);

    serveSession(actors.prepareOnly.token);
    await expectForbiddenWithoutMutation(advanceAncillaryClassificationConfirmationAction, form({ ...confirmationInput, correctionEventType: 'reviewed', correctionApprovalRequestKey: `ptcc-deny-review-${tag}`, correctionDecisionReason: 'review without permission' }), stateInput);

    serveSession(actors.reviewer.token);
    await expect(advanceAncillaryClassificationConfirmationAction(form({ ...confirmationInput, correctionEventType: 'reviewed', correctionApprovalRequestKey: `ptcc-review-${tag}`, correctionDecisionReason: 'boundary classification reviewed' }))).rejects.toThrow(/redirect:\/settlements\?classificationConfirmation=[0-9a-f-]{36}/);

    serveSession(actors.accounting.token);
    await expectForbiddenWithoutMutation(advanceAncillaryClassificationConfirmationAction, form({ ...confirmationInput, correctionEventType: 'approved', correctionApprovalRequestKey: `ptcc-deny-approve-${tag}`, correctionDecisionReason: 'approve without permission' }), stateInput);
    expect((await stateCounts(stateInput))!.artifacts).toBe('0');

    serveSession(actors.approver.token);
    await expect(advanceAncillaryClassificationConfirmationAction(form({ ...confirmationInput, correctionEventType: 'approved', correctionApprovalRequestKey: `ptcc-approve-${tag}`, correctionDecisionReason: 'boundary classification approved' }))).rejects.toThrow(/redirect:\/settlements\?classificationConfirmation=[0-9a-f-]{36}/);
    expect((await stateCounts(stateInput))!.artifacts).toBe('1');
    serveSession(null);
  });

  it('preserves separation-of-duties after real permission resolution succeeds', async () => {
    const tag = suffix();
    const fixture = await createPassThroughFixture(tag, { withPostedSettlement: true });
    const actors = await migrationFixtureDb(async (db) => createActors(db, fixture.organizationId, tag));
    const correctionInput = {
      chargeEventId: fixture.chargeEventId,
      cycleNumber: '1',
      settlementStatementId: fixture.settlementStatementId!
    };
    const stateInput = {
      organizationId: fixture.organizationId,
      approvalSource: `pass-through-correction:${fixture.chargeEventId}:1:${fixture.settlementStatementId}`,
      evidenceReference: `pass-through-correction-evidence:${fixture.chargeEventId}:1:${fixture.settlementStatementId}`,
      chargeEventId: fixture.chargeEventId,
      artifactType: 'pass_through_reopening'
    };

    serveSession(actors.preparer.token);
    await expect(advancePassThroughCorrectionApprovalAction(form({ ...correctionInput, correctionEventType: 'prepared', correctionApprovalRequestKey: `ptc-sod-prepare-${tag}` }))).rejects.toThrow(/redirect:\/settlements\?correctionApproval=[0-9a-f-]{36}/);
    await expect(advancePassThroughCorrectionApprovalAction(form({ ...correctionInput, correctionEventType: 'reviewed', correctionApprovalRequestKey: `ptc-sod-review-${tag}`, correctionDecisionReason: 'self review attempt' }))).rejects.toThrow(/distinct from the preparer/);
    expect(await stateCounts(stateInput)).toMatchObject({ approvals: '1', evidence: '1', artifacts: '0' });
    serveSession(null);
  });
});
