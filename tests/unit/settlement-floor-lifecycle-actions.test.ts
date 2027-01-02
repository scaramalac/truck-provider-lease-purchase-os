import '../load-env-helper';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { activateSessionHarnessToken, arrangeRequestSessionToken, firstOrganization, firstUser, suffix, mirrorSeedContractTransactionInputs, expectEnforcementFlashRedirect } from './helpers';
import { approveReconciliationExceptionAction, approveSettlementAction, createSettlementDraftAction, initiateFloorDeferralDisputeAction, postSettlementAction, reverseSettlementAction, transitionFloorDeferralDisputeAction, triageReconciliationOpenAction, voidSettlementAction } from '@/lib/actions/settlements';

const mocks = vi.hoisted(() => ({
  requirePermission: vi.fn(),
  requireContractorContext: vi.fn()
}));

vi.mock('@/lib/auth/guard', () => ({
  requirePermission: mocks.requirePermission,
  requireContractorContext: mocks.requireContractorContext
}));

vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  }
}));

// 0307-genus harness completion: the actions under test write audit_events through
// production-correct paths whose post-0307 insert policy derives actor identity from the
// server-side session binding. The guard mock fabricates the in-process session object,
// but the DB derivation infrastructure is real — so the suite arranges exactly what
// production login provides: a real auth_sessions row plus the served cookie token.
vi.mock('next/headers', async () => (await import('./helpers')).sessionHarnessNextHeadersMock());

let actorUserId = '';
const sessionTokenByUser = new Map<string, string>();
const sessionOrganizationByUser = new Map<string, string>();

function registerActorSessionOrganization(organizationId: string, userId: string) {
  sessionOrganizationByUser.set(userId, organizationId);
}

async function activateActorSession(userId: string) {
  let token = sessionTokenByUser.get(userId);
  if (!token) {
    const organizationId = sessionOrganizationByUser.get(userId);
    if (!organizationId) throw new Error(`session-binding arrangement missing organization for actor ${userId}`);
    token = await arrangeRequestSessionToken(organizationId, userId);
    sessionTokenByUser.set(userId, token);
  }
  activateSessionHarnessToken(token);
}

// Event-identity echo conversion (fixture-plane repair 2026-12-28): success echoes carry the
// created/affected object uuid, not a literal suffix — the expectation matches the keyed shape
// with a uuid-valued parameter. Keyed error literals still match exactly.
async function expectActionRedirect(action: (formData: FormData) => Promise<void>, formData: FormData, userId: string, path: string) {
  actorUserId = userId;
  // Multi-principal ceremonies switch the mocked cookie to the exact arranged
  // server-side session for the principal under test — the same browser-cookie texture
  // a real multi-actor workflow carries. Activation happens before the action invocation
  // so canon echo-capture still measures the genuinely session-bound execution.
  await activateActorSession(userId);
  let caught: unknown;
  try {
    await action(formData);
  } catch (error) {
    caught = error;
  }
  const message = caught instanceof Error ? caught.message : String(caught);
  const echoMatch = path.match(/^(\/[a-z-]+\?(?:draft|approved|posted|reversed|reconciliationOpen|voided|freight|correctionApproval|classificationConfirmation|reconciliationException|disputeTransition)=)/);
  if (echoMatch) {
    const prefix = (echoMatch[1] ?? '').replace(/[?/]/g, (c) => '\\' + c);
    const match = message.match(new RegExp(`redirect:${prefix}([0-9a-f-]{36})`));
    expect(match, message).toBeTruthy();
    return match?.[1];
  }
  expect(message).toBe(`redirect:${path}`);
  return undefined;
}

function settlementForm(input: Record<string, string>) {
  const form = new FormData();
  for (const [key, value] of Object.entries(input)) form.set(key, value);
  return form;
}

function addDays(dateIso: string, days: number) {
  const date = new Date(`${dateIso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

async function createContractFreightFixture(tag: string, periodStart: string, freightAmountCents: number, options: { portalDispute?: boolean } = {}) {
  const organizationId = await firstOrganization();
  const ownerId = await firstUser();
  return migrationFixtureDb(async (db) => {
    // Strict temporal ordering and open-deferral recoupment sweeping make shared
    // seed contractors nondeterministic across tests: every fixture is an isolated
    // contractor with its own contract instance (org-level config version reused,
    // no purchase schedule, so tractor installment coverage does not apply).
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
      [organizationId, `Synthetic Lifecycle Action ${tag}`]
    );
    const contractorId = contractor.rows[0]!.id;
    const configVersion = await db.query<{ config_version_id: string }>(
      `select config_version_id from contract_instances where organization_id=$1 limit 1`,
      [organizationId]
    );
    if (!configVersion.rows[0]) throw new Error('seed config version required');
    const contract = await db.query<{ id: string }>(
      `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,executable,synthetic,program_option_code)
       values($1,$2,$3,'verified-35-document-blank-package','counsel_unresolved','draft',false,true,'B_STANDARD') returning id`,
      [organizationId, contractorId, configVersion.rows[0]!.config_version_id]
    );
    const contractInstanceId = contract.rows[0]!.id;
    await mirrorSeedContractTransactionInputs(db, organizationId, contractInstanceId, contractorId);
    await db.query(
      `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
       values($1,$2,$3,'synthetic',$4,$5::date,$6,0,2200,100,$5::date,'approved_for_settlement',true)`,
      [organizationId, contractorId, contractInstanceId, `LIFECYCLE-FREIGHT-${tag}`, periodStart, freightAmountCents]
    );
    const actorIds: string[] = [];
    // Ratified enumeration mapping (permission plane is mocked in this suite but the database
    // enforcement plane is genuine): draft/post=accounting, approve/correct=financial_controller.
    for (const role of ['prepare', 'approve', 'correct']) {
      const roleCode = role === 'prepare' ? 'accounting' : 'financial_controller';
      const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`, [`${tag}-${role}@example.invalid`, `Synthetic ${role}`, ]);
      await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [organizationId, user.rows[0]!.id]);
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`, [organizationId, user.rows[0]!.id, roleCode]);
      for (const actionClass of ['financial_approval','legal_execution','administrative_configuration']) {
        await db.query('insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method) values($1,$2,$3,$4)', [organizationId, user.rows[0]!.id, actionClass, 'totp']);
      }
      actorIds.push(user.rows[0]!.id);
      registerActorSessionOrganization(organizationId, user.rows[0]!.id);
    }
    // Posting texture: several flows drive postSettlementAction with the corrector as session —
    // settlement.post=accounting ratified while correct=financial_controller, and the journal
    // poster must hold ledger.post. Dual-role (grantable production texture) arranged; the batch
    // preparer remains the distinct prepare actor, satisfying SoD. Registered for redesign absorption.
    await db.query(`insert into user_roles(organization_id,user_id,role_code) values($1,$2,'accounting') on conflict do nothing`, [organizationId, actorIds[2]!]);
    let portalStatementId: string | null = null;
    let portalDeferralId: string | null = null;
    let foreignContractorId: string | null = null;
    let foreignDeferralId: string | null = null;
    if (options.portalDispute) {
      // Protected-population arrangement: the already session-bound actor is also the
      // active portal user for this fixture contractor. The auth user/session inserts above
      // are the exact pre-registered arrangement shapes; this block adds only non-auth-plane
      // mapping and settlement facts inside the same fixture arrangement callback.
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'contractor','organization',$1)`, [organizationId, actorIds[0]!]);
      await db.query(`insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`, [organizationId, contractorId, actorIds[0]!]);
      const statement = await db.query<{ id: string }>(
        `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,source_type,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_recoupment_cap_cents,protected_floor_waterfall_proof,synthetic)
         values($1,$2,date '2026-03-08',date '2026-03-14','draft',100000,0,77000,0,77000,'synthetic_test',$3,true,10000,77000,16750,'[]'::jsonb,true) returning id`,
        [organizationId, contractorId, `${tag}-portal-statement`]
      );
      portalStatementId = statement.rows[0]!.id;
      const line = await db.query<{ id: string }>(
        `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,waterfall_tier)
         values($1,$2,'trailer_rental','trailer partial',-2000,'trailer authorization',$3,'trailer_program_rent') returning id`,
        [organizationId, portalStatementId, `${tag}-portal-trailer-partial`]
      );
      const deferral = await db.query<{ id: string }>(
        `insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,origin_settlement_line_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic)
         values($1,$2,$3,$4,'trailer_rental','trailer_program_rent','trailer rental protected-floor deferral','trailer authorization',5000,$5,true) returning id`,
        [organizationId, contractorId, portalStatementId, line.rows[0]!.id, `${tag}-portal-deferral`]
      );
      portalDeferralId = deferral.rows[0]!.id;
      await db.query(`update settlement_statements set status='posted' where organization_id=$1 and id=$2`, [organizationId, portalStatementId]);

      const foreignContractor = await db.query<{ id: string }>(
        `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
        [organizationId, `Synthetic Foreign Dispute Contractor ${tag}`]
      );
      foreignContractorId = foreignContractor.rows[0]!.id;
      const foreignStatement = await db.query<{ id: string }>(
        `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,source_type,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_recoupment_cap_cents,protected_floor_waterfall_proof,synthetic)
         values($1,$2,date '2026-03-08',date '2026-03-14','draft',100000,0,77000,0,77000,'synthetic_test',$3,true,10000,77000,16750,'[]'::jsonb,true) returning id`,
        [organizationId, foreignContractorId, `${tag}-foreign-statement`]
      );
      const foreignLine = await db.query<{ id: string }>(
        `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,waterfall_tier)
         values($1,$2,'trailer_rental','foreign trailer partial',-2000,'trailer authorization',$3,'trailer_program_rent') returning id`,
        [organizationId, foreignStatement.rows[0]!.id, `${tag}-foreign-trailer-partial`]
      );
      const foreignDeferral = await db.query<{ id: string }>(
        `insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,origin_settlement_line_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic)
         values($1,$2,$3,$4,'trailer_rental','trailer_program_rent','foreign protected-floor deferral','trailer authorization',5000,$5,true) returning id`,
        [organizationId, foreignContractorId, foreignStatement.rows[0]!.id, foreignLine.rows[0]!.id, `${tag}-foreign-deferral`]
      );
      foreignDeferralId = foreignDeferral.rows[0]!.id;
      await db.query(`update settlement_statements set status='posted' where organization_id=$1 and id=$2`, [organizationId, foreignStatement.rows[0]!.id]);
    }
    void ownerId;
    return { organizationId, contractInstanceId, contractorId, actorIds, portalStatementId, portalDeferralId, foreignContractorId, foreignDeferralId };
  });
}

describe('PF-RES-1 lifecycle-aware ledger effects (posting activation)', () => {
  beforeEach(() => {
    actorUserId = '';
    mocks.requirePermission.mockImplementation(async () => ({
      organizationId: currentOrganizationId,
      session: { userId: actorUserId },
      roles: ['company_owner'],
      permissions: [],
      contractorIds: []
    }));
  });

  let currentOrganizationId = '';

  // Posting requires an open accounting period covering period_end; seed periods
  // span 2025-12..2026-12, so lifecycle windows live inside that range. Isolated
  // per-test contractors make overlap/temporal collision with seed occupancy impossible.
  function lifecycleWeeks(tag: string) {
    const weekOffset = (parseInt(tag, 16) % 36) * 7;
    const week1Start = addDays('2026-01-05', weekOffset);
    return {
      week1Start,
      week1End: addDays(week1Start, 6),
      week2Start: addDays(week1Start, 7),
      week2End: addDays(week1Start, 13)
    };
  }

  async function draftWeek(fixture: Awaited<ReturnType<typeof createContractFreightFixture>>, start: string, end: string, preparer: string, extra: Record<string, string> = {}) {
    await expectActionRedirect(createSettlementDraftAction, settlementForm({
      contractorId: fixture.contractorId,
      contractInstanceId: fixture.contractInstanceId,
      periodStart: start,
      periodEnd: end,
      ...extra
    }), preparer, '/settlements?draft=created');
    const statement = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from settlement_statements where organization_id=$1 and contractor_id=$2 and period_start=$3::date and status='draft'`,
      [fixture.organizationId, fixture.contractorId, start]
    ));
    return statement.rows[0]!.id;
  }

  async function approveAndPost(statementId: string, approver: string, poster: string) {
    await expectActionRedirect(approveSettlementAction, settlementForm({ settlementId: statementId }), approver, '/settlements?approved=1');
    await expectActionRedirect(postSettlementAction, settlementForm({ settlementId: statementId }), poster, '/settlements?posted=1');
  }

  async function viewTotal(organizationId: string, contractorId: string) {
    const rows = await systemDb(async (db) => db.query<{ total: string; count: string }>(
      `select coalesce(sum(amount_outstanding_cents),0)::text total,count(*)::text count from settlement_floor_deferral_open_balances where organization_id=$1 and contractor_id=$2`,
      [organizationId, contractorId]
    ));
    return { total: Number(rows.rows[0]?.total), count: Number(rows.rows[0]?.count) };
  }

  it('approval refuses a legacy draft whose source-to-statement control artifact is absent', async () => {
    const tag = suffix();
    const { week1Start, week1End } = lifecycleWeeks(tag);
    const fixture = await createContractFreightFixture(tag, week1Start, 60_000);
    currentOrganizationId = fixture.organizationId;
    const [preparer, approver] = fixture.actorIds;

    // Legacy-estate arrangement: the severe census genus is a draft born before the
    // creation-side repair. Reconciliation rows are append-only control evidence, so the
    // fixture cannot delete the genuine draft's artifact; instead the fixture-plane owner
    // persists the exact legacy shape directly — a draft with no control artifact — in a
    // non-overlapping period for this isolated contractor.
    const legacyDraft = await migrationFixtureDb(async (db) => db.query<{ id: string }>(
      `insert into settlement_statements(organization_id,contractor_id,contract_instance_id,period_start,period_end,status,gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,source_type,source_reference,synthetic,prepared_by)
       values($1,$2,$3,$4::date,$5::date,'draft',60000,0,54000,0,54000,'legacy_fixture',$6,true,$7) returning id`,
      [fixture.organizationId, fixture.contractorId, fixture.contractInstanceId, addDays(week1Start, 7), addDays(week1End, 7), `LEGACY-MISSING-CONTROL-${tag}`, preparer]
    ));
    const legacyStatementId = legacyDraft.rows[0]!.id;

    await expectActionRedirect(approveSettlementAction, settlementForm({ settlementId: legacyStatementId }), approver!, '/settlements?error=settlement-reconciliation-control-missing');
    const persisted = await systemDb(async (db) => db.query<{ status: string; approved_by: string | null }>(
      `select status,approved_by::text from settlement_statements where id=$1`,
      [legacyStatementId]
    ));
    expect(persisted.rows[0]).toEqual({ status: 'draft', approved_by: null });
  });

  it('deferral facts persist at draft with full lineage but stay economically inert until the origin posts', async () => {
    const tag = suffix();
    const { week1Start, week1End } = lifecycleWeeks(tag);
    const fixture = await createContractFreightFixture(tag, week1Start, 60_000);
    currentOrganizationId = fixture.organizationId;
    const [preparer, approver, corrector] = fixture.actorIds;

    const statementId = await draftWeek(fixture, week1Start, week1End, preparer!, {
      authorizedDeductionCents: '500000',
      authorizedDeductionBasis: 'synthetic lifecycle deduction authorization',
      authorizedDeductionProtectionClass: 'carrier_controlled_market_driven'
    });

    // intent records persist in the fact table with lineage...
    const facts = await systemDb(async (db) => db.query<{ count: string; total: string }>(
      `select count(*)::text count,coalesce(sum(amount_cents),0)::text total from settlement_floor_deferrals where organization_id=$1 and origin_settlement_statement_id=$2`,
      [fixture.organizationId, statementId]
    ));
    expect(Number(facts.rows[0]?.count)).toBeGreaterThan(0);
    const originalTotal = Number(facts.rows[0]?.total);
    expect(originalTotal).toBeGreaterThan(0);

    // ...but the economic view admits nothing draft-originated: inert by construction.
    const inert = await viewTotal(fixture.organizationId, fixture.contractorId);
    expect(inert.count).toBe(0);
    expect(inert.total).toBe(0);
    const draftEvents = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_floor_deferral_events where organization_id=$1 and contractor_id=$2`,
      [fixture.organizationId, fixture.contractorId]
    ));
    expect(draftEvents.rows[0]?.count).toBe('0');

    // approval alone must not activate anything either.
    await expectActionRedirect(approveSettlementAction, settlementForm({ settlementId: statementId }), approver!, '/settlements?approved=1');
    expect((await viewTotal(fixture.organizationId, fixture.contractorId)).total).toBe(0);

    // posting is the activation boundary.
    await expectActionRedirect(postSettlementAction, settlementForm({ settlementId: statementId }), corrector!, '/settlements?posted=1');
    const activated = await viewTotal(fixture.organizationId, fixture.contractorId);
    expect(activated.total).toBe(originalTotal);
  });

  it('recoupment economic effects activate exactly at posting with :posting-activation lineage', async () => {
    const tag = suffix();
    const { week1Start, week1End, week2Start, week2End } = lifecycleWeeks(tag);
    const fixture = await createContractFreightFixture(tag, week1Start, 60_000);
    currentOrganizationId = fixture.organizationId;
    const [preparer, approver, corrector] = fixture.actorIds;

    const week1Id = await draftWeek(fixture, week1Start, week1End, preparer!, {
      authorizedDeductionCents: '500000',
      authorizedDeductionBasis: 'synthetic lifecycle deduction authorization',
      authorizedDeductionProtectionClass: 'carrier_controlled_market_driven'
    });
    await approveAndPost(week1Id, approver!, corrector!);
    const activatedTotal = (await viewTotal(fixture.organizationId, fixture.contractorId)).total;
    expect(activatedTotal).toBeGreaterThan(0);

    // week 2 draft: recoupment LINES persist as reconstruction records, but no
    // events exist and balances do not move before posting.
    await systemDb(async (db) => db.query(
      `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
       values($1,$2,$3,'synthetic',$4,$5::date,$6,0,2200,100,$5::date,'approved_for_settlement',true)`,
      [fixture.organizationId, fixture.contractorId, fixture.contractInstanceId, `LIFECYCLE-FREIGHT-W2-${tag}`, week2Start, 600_000]
    ));
    const week2Id = await draftWeek(fixture, week2Start, week2End, preparer!);
    const recoupmentLines = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_lines where organization_id=$1 and settlement_statement_id=$2 and line_type='protected_floor_recoupment'`,
      [fixture.organizationId, week2Id]
    ));
    expect(Number(recoupmentLines.rows[0]?.count)).toBeGreaterThan(0);
    const prePostEvents = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_floor_deferral_events where organization_id=$1 and settlement_statement_id=$2`,
      [fixture.organizationId, week2Id]
    ));
    expect(prePostEvents.rows[0]?.count).toBe('0');
    expect((await viewTotal(fixture.organizationId, fixture.contractorId)).total).toBe(activatedTotal);

    // posting reconstructs the events exactly, marked as activated economic facts.
    await approveAndPost(week2Id, approver!, corrector!);
    const events = await systemDb(async (db) => db.query<{ count: string; total: string; marked: string }>(
      `select count(*)::text count,coalesce(sum(amount_cents),0)::text total,
              count(*) filter (where source_reference like '%:posting-activation')::text marked
         from settlement_floor_deferral_events where organization_id=$1 and settlement_statement_id=$2 and event_type='recoupment'`,
      [fixture.organizationId, week2Id]
    ));
    expect(Number(events.rows[0]?.count)).toBe(Number(recoupmentLines.rows[0]?.count));
    expect(events.rows[0]?.marked).toBe(events.rows[0]?.count);
    const reduced = (await viewTotal(fixture.organizationId, fixture.contractorId)).total;
    expect(reduced).toBe(activatedTotal - Number(events.rows[0]?.total));
    expect(reduced).toBeLessThan(activatedTotal);
  });

  it('unposted void cancels originated intent exactly, releases freight rows, and frees the period', async () => {
    const tag = suffix();
    const { week1Start, week1End } = lifecycleWeeks(tag);
    const fixture = await createContractFreightFixture(tag, week1Start, 60_000);
    currentOrganizationId = fixture.organizationId;
    const [preparer, , corrector] = fixture.actorIds;

    const statementId = await draftWeek(fixture, week1Start, week1End, preparer!, {
      authorizedDeductionCents: '500000',
      authorizedDeductionBasis: 'synthetic lifecycle deduction authorization',
      authorizedDeductionProtectionClass: 'carrier_controlled_market_driven'
    });

    await expectActionRedirect(voidSettlementAction, settlementForm({
      settlementId: statementId,
      voidReason: 'synthetic lifecycle void of an unposted draft'
    }), corrector!, '/settlements?voided=1');

    // originated deferral intent is cancelled exactly — and because nothing ever
    // activated, no recoupment or reversal events exist anywhere.
    const events = await systemDb(async (db) => db.query<{ cancellations: string; cancellation_total: string; recoupments: string; reversals: string }>(
      `select count(*) filter (where event_type='deferral_cancellation')::text cancellations,
              coalesce(sum(amount_cents) filter (where event_type='deferral_cancellation'),0)::text cancellation_total,
              count(*) filter (where event_type='recoupment')::text recoupments,
              count(*) filter (where event_type='recoupment_reversal')::text reversals
         from settlement_floor_deferral_events where organization_id=$1 and contractor_id=$2`,
      [fixture.organizationId, fixture.contractorId]
    ));
    expect(Number(events.rows[0]?.cancellations)).toBeGreaterThan(0);
    expect(Number(events.rows[0]?.cancellation_total)).toBeGreaterThan(0);
    expect(events.rows[0]?.recoupments).toBe('0');
    expect(events.rows[0]?.reversals).toBe('0');
    expect((await viewTotal(fixture.organizationId, fixture.contractorId)).total).toBe(0);

    // freight rows return to the pre-settlement selectable state with linkage nulled.
    const freight = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from freight_transactions where organization_id=$1 and contractor_id=$2 and status='approved_for_settlement' and settlement_statement_id is null`,
      [fixture.organizationId, fixture.contractorId]
    ));
    expect(Number(freight.rows[0]?.count)).toBeGreaterThan(0);
    const stillLinked = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from freight_transactions where organization_id=$1 and settlement_statement_id=$2`,
      [fixture.organizationId, statementId]
    ));
    expect(stillLinked.rows[0]?.count).toBe('0');

    // negative control: double void rejected; period freed for reissue.
    await expectActionRedirect(voidSettlementAction, settlementForm({ settlementId: statementId, voidReason: 'double void probe' }), corrector!, '/settlements?error=not-voidable');
    await systemDb(async (db) => db.query(
      `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
       values($1,$2,$3,'synthetic',$4,$5::date,$6,0,2200,100,$5::date,'approved_for_settlement',true)`,
      [fixture.organizationId, fixture.contractorId, fixture.contractInstanceId, `LIFECYCLE-FREIGHT-REISSUE-${tag}`, week1Start, 60_000]
    ));
    await expectActionRedirect(createSettlementDraftAction, settlementForm({
      contractorId: fixture.contractorId,
      contractInstanceId: fixture.contractInstanceId,
      periodStart: week1Start,
      periodEnd: week1End
    }), preparer!, '/settlements?draft=created');
  });

  it('void refuses posted/journal-linked statements', async () => {
    const tag = suffix();
    const { week1Start, week1End } = lifecycleWeeks(tag);
    const fixture = await createContractFreightFixture(tag, week1Start, 60_000);
    currentOrganizationId = fixture.organizationId;
    const [preparer, approver, corrector] = fixture.actorIds;
    const statementId = await draftWeek(fixture, week1Start, week1End, preparer!);
    // posted statements are outside void scope entirely.
    await approveAndPost(statementId, approver!, corrector!);
    await expectActionRedirect(voidSettlementAction, settlementForm({ settlementId: statementId, voidReason: 'posted void probe' }), corrector!, '/settlements?error=not-voidable');
  });

  it('overlap rejection blocks any overlapping active settlement period at draft creation', async () => {
    const tag = suffix();
    const { week1Start, week1End } = lifecycleWeeks(tag);
    const fixture = await createContractFreightFixture(tag, week1Start, 60_000);
    currentOrganizationId = fixture.organizationId;
    const [preparer] = fixture.actorIds;
    await draftWeek(fixture, week1Start, week1End, preparer!);
    // partial overlap: shifted by three days — rejected at the database boundary.
    await systemDb(async (db) => db.query(
      `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
       values($1,$2,$3,'synthetic',$4,$5::date,$6,0,2200,100,$5::date,'approved_for_settlement',true)`,
      [fixture.organizationId, fixture.contractorId, fixture.contractInstanceId, `LIFECYCLE-FREIGHT-OVL-${tag}`, addDays(week1Start, 3), 60_000]
    ));
    await expectActionRedirect(createSettlementDraftAction, settlementForm({
      contractorId: fixture.contractorId,
      contractInstanceId: fixture.contractInstanceId,
      periodStart: addDays(week1Start, 3),
      periodEnd: addDays(week1End, 3)
    }), preparer!, '/settlements?error=overlapping-settlement-period');
  });

describe('PF-RES erratum correction pairing (C-2 net-based, exact-one reversal lineage)', () => {
  it('correction writes exactly paired reversals and reverse-order unwinding keeps the origin corrigible', async () => {
    const tag = suffix();
    const { week1Start, week1End, week2Start, week2End } = lifecycleWeeks(tag);
    const fixture = await createContractFreightFixture(tag, week1Start, 60_000);
    currentOrganizationId = fixture.organizationId;
    const [preparer, approver, corrector] = fixture.actorIds;

    const week1Id = await draftWeek(fixture, week1Start, week1End, preparer!, {
      authorizedDeductionCents: '500000',
      authorizedDeductionBasis: 'synthetic lifecycle deduction authorization',
      authorizedDeductionProtectionClass: 'carrier_controlled_market_driven'
    });
    await approveAndPost(week1Id, approver!, corrector!);

    await systemDb(async (db) => db.query(
      `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
       values($1,$2,$3,'synthetic',$4,$5::date,$6,0,2200,100,$5::date,'approved_for_settlement',true)`,
      [fixture.organizationId, fixture.contractorId, fixture.contractInstanceId, `LIFECYCLE-FREIGHT-C2W2-${tag}`, week2Start, 600_000]
    ));
    const week2Id = await draftWeek(fixture, week2Start, week2End, preparer!);
    await approveAndPost(week2Id, approver!, corrector!);

    const activeBefore = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_floor_deferral_events
        where organization_id=$1 and settlement_statement_id=$2 and event_type='recoupment'`,
      [fixture.organizationId, week2Id]
    ));
    expect(Number(activeBefore.rows[0]?.count)).toBeGreaterThan(0);

    // correct the week-2 recouping statement: compensating reversals must carry exact
    // structured pairing lineage back to their original recoupment events.
    await expectActionRedirect(reverseSettlementAction, settlementForm({
      settlementId: week2Id,
      reversalReason: 'synthetic correction pairing probe'
    }), corrector!, '/settlements?reversed=1');

    // every reversal written for this correction pairs exactly back to a week-2 recoupment
    const correctionReversals = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count
         from settlement_floor_deferral_events e
        where e.organization_id=$1 and e.event_type='recoupment_reversal'
          and e.reverses_event_id in (
            select original.id from settlement_floor_deferral_events original
             where original.organization_id=$1 and original.settlement_statement_id=$2
               and original.event_type='recoupment')`,
      [fixture.organizationId, week2Id]
    ));
    expect(Number(correctionReversals.rows[0]?.count)).toBe(Number(activeBefore.rows[0]?.count));

    // after the full reverse-order unwind the origin must remain corrigible (C-2):
    // reversal rows alone never cause permanent incorrigibility.
    await expectActionRedirect(reverseSettlementAction, settlementForm({
      settlementId: week1Id,
      reversalReason: 'synthetic origin correction after unwind'
    }), corrector!, '/settlements?reversed=1');

    const netRecouped = await systemDb(async (db) => db.query<{ total: string }>(
      `select coalesce(sum(case when e.event_type='recoupment' then e.amount_cents when e.event_type='recoupment_reversal' then -e.amount_cents else 0 end),0)::text total
         from settlement_floor_deferral_events e
        where e.organization_id=$1 and e.contractor_id=$2`,
      [fixture.organizationId, fixture.contractorId]
    ));
    expect(Number(netRecouped.rows[0]?.total)).toBe(0);
  });
  it('CAPORDER regression: same-transaction multi-line recoupment insertion enforces the weekly cap atomically at posting', async () => {
    const tag = suffix();
    const { week1Start, week1End, week2Start, week2End } = lifecycleWeeks(tag);
    const fixture = await createContractFreightFixture(tag, week1Start, 60_000);
    currentOrganizationId = fixture.organizationId;
    const [preparer, approver, corrector] = fixture.actorIds;

    const week1Id = await draftWeek(fixture, week1Start, week1End, preparer!, {
      authorizedDeductionCents: '500000',
      authorizedDeductionBasis: 'synthetic lifecycle deduction authorization',
      authorizedDeductionProtectionClass: 'carrier_controlled_market_driven'
    });
    await approveAndPost(week1Id, approver!, corrector!);

    await systemDb(async (db) => db.query(
      `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
       values($1,$2,$3,'synthetic',$4,$5::date,$6,0,2200,100,$5::date,'approved_for_settlement',true)`,
      [fixture.organizationId, fixture.contractorId, fixture.contractInstanceId, `CAPORDER-FREIGHT-W2-${tag}`, week2Start, 600_000]
    ));
    const week2Id = await draftWeek(fixture, week2Start, week2End, preparer!);
    await expectActionRedirect(approveSettlementAction, settlementForm({ settlementId: week2Id }), approver!, '/settlements?approved=1');

    // inflate the draft's recoupment lines beyond the weekly cap through the
    // bypass lane the trigger exists to close: duplicate the generated lines.
    const capRow = await systemDb(async (db) => db.query<{ cap: string }>(
      `select protected_floor_recoupment_cap_cents::text cap from settlement_statements where organization_id=$1 and id=$2`,
      [fixture.organizationId, week2Id]
    ));
    const cap = Number(capRow.rows[0]?.cap ?? 0);
    expect(cap).toBeGreaterThan(0);
    const lines = await systemDb(async (db) => db.query<{ id: string; amount: string; deferral: string }>(
      `select id, amount_cents::text amount, floor_deferral_id::text deferral from settlement_lines
        where organization_id=$1 and settlement_statement_id=$2 and line_type='protected_floor_recoupment' order by amount_cents`,
      [fixture.organizationId, week2Id]
    ));
    expect(lines.rows.length).toBeGreaterThan(0);
    const smallest = Math.min(...lines.rows.map((row) => Math.abs(Number(row.amount))));
    const existing = lines.rows.reduce((sum, row) => sum + Math.abs(Number(row.amount)), 0);
    const copies = Math.max(1, Math.ceil((cap + smallest - existing) / smallest));
    for (let index = 0; index < copies; index += 1) {
      const src2 = lines.rows[0]!;
      await systemDb(async (db) => db.query(
        `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,floor_deferral_id,waterfall_tier)
         values($1,$2,'protected_floor_recoupment','caporder inflation copy',$3,'protected-floor deferral ledger',$4,$5,'protected_floor_recoupment')`,
        [fixture.organizationId, week2Id, Number(src2.amount), `${tag}-caporder-copy-${index}`, src2.deferral]
      ));
    }

    // posting must reject: row two of the reconstruction sees row one's
    // capacity consumption inside the same transaction and the whole posting
    // rolls back — the statement stays unposted and no events persist.
    // R12-PE-4 conversion texture: user-facing actions now convert database-raised
    // enforcement errors into the graceful redirect idiom carrying the control's verbatim
    // message — the enforcement itself is unchanged (the redirect URL is the proof the
    // control fired), only the error rendering is converted. The atomicity assertions
    // below are the load-bearing regression content and are untouched.
    actorUserId = corrector!;
    await activateActorSession(corrector!);
    await expectEnforcementFlashRedirect(
      () => postSettlementAction(settlementForm({ settlementId: week2Id })),
      '/settlements',
      'protected-floor recoupment exceeds 25 percent'
    );

    const after = await systemDb(async (db) => db.query<{ status: string; events: string }>(
      `select ss.status,
              (select count(*)::text from settlement_floor_deferral_events e
                where e.organization_id=ss.organization_id and e.settlement_statement_id=ss.id and e.event_type='recoupment') events
         from settlement_statements ss where ss.organization_id=$1 and ss.id=$2`,
      [fixture.organizationId, week2Id]
    ));
    expect(after.rows[0]?.events).toBe('0');
    expect(after.rows[0]?.status).not.toBe('posted');
  });
});
});

describe('PF-RES-4 posting-time line/event correspondence', () => {
  beforeEach(() => {
    actorUserId = '';
    mocks.requirePermission.mockImplementation(async () => ({
      organizationId: currentOrganizationId,
      session: { userId: actorUserId },
      roles: ['company_owner'],
      permissions: [],
      contractorIds: []
    }));
  });

  let currentOrganizationId = '';



  it('orphan recoupment lines are rejected at the database insert boundary', async () => {
    const tag = suffix();
    const weekOffset = (parseInt(tag, 16) % 36) * 7;
    const week1Start = addDays('2026-01-05', weekOffset);
    const fixture = await createContractFreightFixture(tag, week1Start, 60_000);
    currentOrganizationId = fixture.organizationId;
    const statement = await systemDb(async (db) => db.query<{ id: string }>(
      `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,source_type,source_reference,synthetic)
       values($1,$2,date '2026-06-01',date '2026-06-07','draft',100000,0,77000,0,77000,'synthetic_test',$3,true) returning id`,
      [fixture.organizationId, fixture.contractorId, `${tag}-orphan-host`]
    ));
    // PF-RES-4 negative control: fixture/direct-sql poisoning with an unlineaged
    // recoupment line never even persists — the 0242 enforcement rejects it at insert.
    await expect(systemDb(async (db) => db.query(
      `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,waterfall_tier)
       values($1,$2,'protected_floor_recoupment','orphan recoupment probe',-100,'protected-floor deferral ledger',$3,'protected_floor_recoupment')`,
      [fixture.organizationId, statement.rows[0]!.id, `${tag}-orphan-line`]
    ))).rejects.toThrow(/exact deferral lineage/);
  });

  it('posting fails closed when a recouped deferral becomes dispute-frozen after the draft', async () => {
    const tag = suffix();
    const weekOffset = (parseInt(tag, 16) % 36) * 7;
    const week1Start = addDays('2026-01-05', weekOffset);
    const week1End = addDays(week1Start, 6);
    const week2Start = addDays(week1Start, 7);
    const week2End = addDays(week1Start, 13);
    const fixture = await createContractFreightFixture(tag, week1Start, 60_000);
    currentOrganizationId = fixture.organizationId;
    const [preparer, approver, corrector] = fixture.actorIds;

    // week 1 posted: deferral facts activate.
    await expectActionRedirect(createSettlementDraftAction, settlementForm({
      contractorId: fixture.contractorId,
      contractInstanceId: fixture.contractInstanceId,
      periodStart: week1Start,
      periodEnd: week1End,
      authorizedDeductionCents: '500000',
      authorizedDeductionBasis: 'synthetic freeze-at-activation deduction authorization',
      authorizedDeductionProtectionClass: 'carrier_controlled_market_driven'
    }), preparer!, '/settlements?draft=created');
    const week1 = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from settlement_statements where organization_id=$1 and contractor_id=$2 and period_start=$3::date and status='draft'`,
      [fixture.organizationId, fixture.contractorId, week1Start]
    ));
    await expectActionRedirect(approveSettlementAction, settlementForm({ settlementId: week1.rows[0]!.id }), approver!, '/settlements?approved=1');
    await expectActionRedirect(postSettlementAction, settlementForm({ settlementId: week1.rows[0]!.id }), corrector!, '/settlements?posted=1');

    // week 2 draft sweeps the activated deferral into a recoupment line.
    await systemDb(async (db) => db.query(
      `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
       values($1,$2,$3,'synthetic',$4,$5::date,$6,0,2200,100,$5::date,'approved_for_settlement',true)`,
      [fixture.organizationId, fixture.contractorId, fixture.contractInstanceId, `LIFECYCLE-FREIGHT-FRZ-${tag}`, week2Start, 600_000]
    ));
    await expectActionRedirect(createSettlementDraftAction, settlementForm({
      contractorId: fixture.contractorId,
      contractInstanceId: fixture.contractInstanceId,
      periodStart: week2Start,
      periodEnd: week2End
    }), preparer!, '/settlements?draft=created');
    const week2 = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from settlement_statements where organization_id=$1 and contractor_id=$2 and period_start=$3::date and status='draft'`,
      [fixture.organizationId, fixture.contractorId, week2Start]
    ));
    const week2Id = week2.rows[0]!.id;
    const recoupmentLines = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_lines where organization_id=$1 and settlement_statement_id=$2 and line_type='protected_floor_recoupment'`,
      [fixture.organizationId, week2Id]
    ));
    expect(Number(recoupmentLines.rows[0]?.count)).toBeGreaterThan(0);

    // the deferral dispute-freezes AFTER the draft is created but BEFORE posting.
    const deferral = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from settlement_floor_deferrals where organization_id=$1 and contractor_id=$2 order by created_at limit 1`,
      [fixture.organizationId, fixture.contractorId]
    ));
    await expectActionRedirect(transitionFloorDeferralDisputeAction, settlementForm({
      deferralId: deferral.rows[0]!.id,
      disputeStatus: 'disputed_frozen',
      disputeReason: 'synthetic dispute freeze between draft and posting'
    }), corrector!, '/settlements?disputeTransition=');

    // posting must fail closed: a frozen amount must never be collected, and the
    // activation-time trigger is the enforcement boundary. Nothing activates.
    await expectActionRedirect(approveSettlementAction, settlementForm({ settlementId: week2Id }), approver!, '/settlements?approved=1');
    actorUserId = corrector!;
    await activateActorSession(corrector!);
    await expectEnforcementFlashRedirect(
      () => postSettlementAction(settlementForm({ settlementId: week2Id })),
      '/settlements',
      'remain frozen'
    );

    const state = await systemDb(async (db) => db.query<{ status: string; events: string }>(
      `select ss.status,(select count(*)::text from settlement_floor_deferral_events where organization_id=$1 and settlement_statement_id=$2) events
         from settlement_statements ss where ss.organization_id=$1 and ss.id=$2`,
      [fixture.organizationId, week2Id]
    ));
    expect(state.rows[0]?.status).toBe('approved');
    expect(state.rows[0]?.events).toBe('0');
  });
});

describe('PF-RES-3 dispute transition action', () => {
  beforeEach(() => {
    actorUserId = '';
    mocks.requirePermission.mockImplementation(async () => ({
      organizationId: currentOrganizationId,
      session: { userId: actorUserId },
      roles: ['company_owner'],
      permissions: [],
      contractorIds: []
    }));
  });

  let currentOrganizationId = '';

  async function createDisputeFixture(tag: string) {
    const organizationId = await firstOrganization();
    currentOrganizationId = organizationId;
    return migrationFixtureDb(async (db) => {
      const contractor = await db.query<{ id: string }>(
        `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
        [organizationId, `Synthetic Dispute Action ${tag}`]
      );
      const statement = await db.query<{ id: string }>(
        `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,source_type,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_recoupment_cap_cents,protected_floor_waterfall_proof,synthetic)
         values($1,$2,date '2026-05-04',date '2026-05-10','draft',100000,0,77000,0,77000,'synthetic_test',$3,true,10000,77000,16750,'[]'::jsonb,true) returning id`,
        [organizationId, contractor.rows[0]!.id, `${tag}-statement`]
      );
      const line = await db.query<{ id: string }>(
        `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,waterfall_tier)
         values($1,$2,'trailer_rental','trailer partial',-2000,'trailer authorization',$3,'trailer_program_rent') returning id`,
        [organizationId, statement.rows[0]!.id, `${tag}-trailer-partial`]
      );
      const deferral = await db.query<{ id: string }>(
        `insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,origin_settlement_line_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic)
         values($1,$2,$3,$4,'trailer_rental','trailer_program_rent','trailer deferral','trailer authorization',5000,$5,true) returning id`,
        [organizationId, contractor.rows[0]!.id, statement.rows[0]!.id, line.rows[0]!.id, `${tag}-deferral`]
      );
      await db.query(`update settlement_statements set status='posted' where organization_id=$1 and id=$2`, [organizationId, statement.rows[0]!.id]);
      const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`, [`dispute-${tag}@example.invalid`, `Dispute ${tag}`]);
      await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [organizationId, user.rows[0]!.id]);
      registerActorSessionOrganization(organizationId, user.rows[0]!.id);
      return { organizationId, contractorId: contractor.rows[0]!.id, deferralId: deferral.rows[0]!.id, correctorId: user.rows[0]!.id };
    });
  }

  async function freeze(fixture: { deferralId: string; correctorId: string }) {
    await expectActionRedirect(transitionFloorDeferralDisputeAction, settlementForm({
      deferralId: fixture.deferralId,
      disputeStatus: 'disputed_frozen',
      disputeReason: 'contractor good-faith dispute evidence received'
    }), fixture.correctorId, '/settlements?disputeTransition=');
  }

  it('records freeze transitions idempotently through the governed action', async () => {
    const tag = suffix();
    const fixture = await createDisputeFixture(tag);
    await freeze(fixture);
    const frozen = await systemDb(async (db) => db.query<{ dispute_status: string }>(
      `select dispute_status from settlement_floor_deferral_open_balances where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(frozen.rows[0]?.dispute_status).toBe('disputed_frozen');

    // idempotent retry of the same transition: no duplicate event, no error
    await freeze(fixture);
    const eventCount = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_floor_deferral_dispute_events where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(eventCount.rows[0]?.count).toBe('1');
  });

  it('rejects final determination without a documented outcome and freeze carrying one', async () => {
    const tag = suffix();
    const fixture = await createDisputeFixture(tag);
    await freeze(fixture);
    // negative: final determination without an outcome is not a lawful determination
    await expectActionRedirect(transitionFloorDeferralDisputeAction, settlementForm({
      deferralId: fixture.deferralId,
      disputeStatus: 'finally_determined',
      disputeReason: 'missing outcome probe'
    }), fixture.correctorId, '/settlements?error=dispute-outcome-required');
    const statusAfter = await systemDb(async (db) => db.query<{ dispute_status: string }>(
      `select dispute_status from settlement_floor_deferral_open_balances where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(statusAfter.rows[0]?.dispute_status).toBe('disputed_frozen');
    // negative: a freeze transition carrying an outcome is malformed
    const second = await createDisputeFixture(suffix());
    await expectActionRedirect(transitionFloorDeferralDisputeAction, settlementForm({
      deferralId: second.deferralId,
      disputeStatus: 'disputed_frozen',
      disputeReason: 'outcome-in-freeze probe',
      disputeOutcome: 'contractor_caused'
    }), second.correctorId, '/settlements?error=invalid-dispute-transition');
  });

  it('contractor_caused determination restores recoupment eligibility with no write-off', async () => {
    const tag = suffix();
    const fixture = await createDisputeFixture(tag);
    await freeze(fixture);
    await expectActionRedirect(transitionFloorDeferralDisputeAction, settlementForm({
      deferralId: fixture.deferralId,
      disputeStatus: 'finally_determined',
      disputeReason: 'dispute finally determined contractor-caused under the contractual dispute process',
      disputeOutcome: 'contractor_caused'
    }), fixture.correctorId, '/settlements?disputeTransition=');
    const determined = await systemDb(async (db) => db.query<{ dispute_status: string; amount_outstanding_cents: string }>(
      `select dispute_status,amount_outstanding_cents::text from settlement_floor_deferral_open_balances where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(determined.rows[0]?.dispute_status).toBe('finally_determined');
    // collectible: the full balance survives — no cancellation may write any of it off
    expect(determined.rows[0]?.amount_outstanding_cents).toBe('5000');
    const cancellations = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_floor_deferral_events where organization_id=$1 and settlement_floor_deferral_id=$2 and event_type='deferral_cancellation'`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(cancellations.rows[0]?.count).toBe('0');
    const outcomes = await systemDb(async (db) => db.query<{ determination_outcome: string }>(
      `select determination_outcome from settlement_floor_deferral_dispute_events where organization_id=$1 and settlement_floor_deferral_id=$2 and dispute_status='finally_determined'`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(outcomes.rows[0]?.determination_outcome).toBe('contractor_caused');
  });

  it('conflicting final-determination payloads reach terminality enforcement instead of laundering success', async () => {
    const tag = suffix();
    const fixture = await createDisputeFixture(tag);
    await freeze(fixture);
    const finalForm = {
      deferralId: fixture.deferralId,
      disputeStatus: 'finally_determined',
      disputeReason: 'dispute finally determined contractor-caused under the contractual dispute process',
      disputeOutcome: 'contractor_caused'
    };
    const firstEventId = await expectActionRedirect(transitionFloorDeferralDisputeAction, settlementForm(finalForm), fixture.correctorId, '/settlements?disputeTransition=');
    expect(firstEventId).toBeTruthy();
    expect(firstEventId).not.toBe(fixture.deferralId);

    actorUserId = fixture.correctorId;
    await activateActorSession(fixture.correctorId);
    await expectEnforcementFlashRedirect(
      () => transitionFloorDeferralDisputeAction(settlementForm({
        deferralId: fixture.deferralId,
        disputeStatus: 'finally_determined',
        disputeReason: 'conflicting attempt now asserting the dispute was not contractor-caused',
        disputeOutcome: 'not_contractor_caused'
      })),
      '/settlements',
      'finally determined protected-floor dispute is terminal'
    );

    const state = await systemDb(async (db) => db.query<{ events: string; cancellations: string; outcome: string | null }>(
      `select count(*)::text events,
              (select count(*)::text from settlement_floor_deferral_events e
                where e.organization_id=$1 and e.settlement_floor_deferral_id=$2 and e.event_type='deferral_cancellation') cancellations,
              (select determination_outcome from settlement_floor_deferral_dispute_events
                where organization_id=$1 and settlement_floor_deferral_id=$2 and dispute_status='finally_determined'
                order by created_at desc limit 1) outcome
         from settlement_floor_deferral_dispute_events
        where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(state.rows[0]?.events).toBe('2');
    expect(state.rows[0]?.cancellations).toBe('0');
    expect(state.rows[0]?.outcome).toBe('contractor_caused');

    // Payload-exact replay remains idempotent and verified-successful: no duplicate event,
    // and the echo is the same exact event identity rather than the input deferral id.
    const replayEventId = await expectActionRedirect(transitionFloorDeferralDisputeAction, settlementForm(finalForm), fixture.correctorId, '/settlements?disputeTransition=');
    expect(replayEventId).toBe(firstEventId);
    const afterReplay = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_floor_deferral_dispute_events where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(afterReplay.rows[0]?.count).toBe('2');
  });

  it('not_contractor_caused determination writes off exactly the remaining balance, never recouped', async () => {
    const tag = suffix();
    const fixture = await createDisputeFixture(tag);
    await freeze(fixture);
    await expectActionRedirect(transitionFloorDeferralDisputeAction, settlementForm({
      deferralId: fixture.deferralId,
      disputeStatus: 'finally_determined',
      disputeReason: 'dispute finally determined not contractor-caused under the contractual dispute process',
      disputeOutcome: 'not_contractor_caused'
    }), fixture.correctorId, '/settlements?disputeTransition=');
    const determined = await systemDb(async (db) => db.query<{ dispute_status: string; amount_outstanding_cents: string }>(
      `select dispute_status,amount_outstanding_cents::text from settlement_floor_deferral_open_balances where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(determined.rows[0]?.dispute_status).toBe('finally_determined');
    expect(determined.rows[0]?.amount_outstanding_cents).toBe('0');
    const cancellation = await systemDb(async (db) => db.query<{ count: string; total: string }>(
      `select count(*)::text count,coalesce(sum(amount_cents),0)::text total from settlement_floor_deferral_events where organization_id=$1 and settlement_floor_deferral_id=$2 and event_type='deferral_cancellation'`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(cancellation.rows[0]?.count).toBe('1');
    expect(cancellation.rows[0]?.total).toBe('5000');
  });
});

describe('OBS-V-51 reconciliation open-state lifecycle repair', () => {
  beforeEach(() => {
    actorUserId = '';
    mocks.requirePermission.mockImplementation(async () => ({
      organizationId: currentOrganizationId,
      session: { userId: actorUserId },
      roles: ['company_owner'],
      permissions: [],
      contractorIds: []
    }));
  });

  let currentOrganizationId = '';

  async function insertOpenReconciliation(tag: string) {
    const organizationId = await firstOrganization();
    currentOrganizationId = organizationId;
    return systemDb(async (db) => {
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 limit 1`, [organizationId]);
      const row = await db.query<{ id: string }>(
        `insert into reconciliation_records(organization_id,legal_entity_id,reconciliation_type,period_start,period_end,source_control_total_cents,ledger_control_total_cents,status)
         values($1,$2,'settlement_source_to_statement',date '2026-06-01',date '2026-06-07',1000,990,'open') returning id`,
        [organizationId, entity.rows[0]!.id]
      );
      return { organizationId, reconciliationId: row.rows[0]!.id };
    });
  }

  it('open rows transition to exception through the governed triage path with no attribution', async () => {
    const tag = suffix();
    const { organizationId, reconciliationId } = await insertOpenReconciliation(tag);
    const userId = await migrationFixtureDb(async (db) => db.query<{ id: string }>(
      `insert into users(email,full_name,status,mfa_required) values($1,'Synthetic triage actor','active',false) returning id`,
      [`${tag}-triage@example.invalid`]
    )).then((rows) => rows.rows[0]!.id);
    // triage is financial-approval privileged post-P1-SEC-3: arrange fresh step-up evidence
    registerActorSessionOrganization(organizationId, userId);
    await migrationFixtureDb(async (db) => {
      await db.query(
        `insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method) values($1,$2,'financial_approval','totp')`,
        [organizationId, userId]
      );
    });
    await expectActionRedirect(triageReconciliationOpenAction, settlementForm({ reconciliationId }), userId, '/settlements?reconciliationOpen=triaged');
    const state = await systemDb(async (db) => db.query<{ status: string; approved_by: string | null; approved_exception_reason: string | null; approved_exception_at: string | null }>(
      `select status,approved_by,approved_exception_reason,approved_exception_at::text from reconciliation_records where organization_id=$1 and id=$2`,
      [organizationId, reconciliationId]
    ));
    expect(state.rows[0]?.status).toBe('exception');
    // triage is not a disposition: every attribution field stays null.
    expect(state.rows[0]?.approved_by).toBeNull();
    expect(state.rows[0]?.approved_exception_reason).toBeNull();
    expect(state.rows[0]?.approved_exception_at).toBeNull();

    // the full lifecycle is now reachable: triaged rows take the attributed disposition.
    await expectActionRedirect(approveReconciliationExceptionAction, settlementForm({
      reconciliationId,
      dispositionReason: 'synthetic disposition of a triaged reconciliation exception'
    }), userId, '/settlements?reconciliationException=approved');
    const disposed = await systemDb(async (db) => db.query<{ status: string; approved_by: string | null }>(
      `select status,approved_by from reconciliation_records where organization_id=$1 and id=$2`,
      [organizationId, reconciliationId]
    ));
    expect(disposed.rows[0]?.status).toBe('approved_exception');
    expect(disposed.rows[0]?.approved_by).toBe(userId);
  });

  it('triage refuses rows that are not open', async () => {
    const tag = suffix();
    const { organizationId, reconciliationId } = await insertOpenReconciliation(tag);
    const userId = await migrationFixtureDb(async (db) => db.query<{ id: string }>(
      `insert into users(email,full_name,status,mfa_required) values($1,'Synthetic triage actor','active',false) returning id`,
      [`${tag}-triage@example.invalid`]
    )).then((rows) => rows.rows[0]!.id);
    // triage is financial-approval privileged post-P1-SEC-3: arrange fresh step-up evidence
    registerActorSessionOrganization(organizationId, userId);
    await migrationFixtureDb(async (db) => {
      await db.query(
        `insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method) values($1,$2,'financial_approval','totp')`,
        [organizationId, userId]
      );
    });
    await expectActionRedirect(triageReconciliationOpenAction, settlementForm({ reconciliationId }), userId, '/settlements?reconciliationOpen=triaged');
    // second triage attempt: the row is now exception, not open — refused.
    await expectActionRedirect(triageReconciliationOpenAction, settlementForm({ reconciliationId }), userId, '/settlements?error=reconciliation-not-triagable');
  });

  it('OBS-V-51-4: attribution columns are rejected on non-approved rows at the database boundary', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const actor = await migrationFixtureDb(async (db) => db.query<{ id: string }>(
      `insert into users(email,full_name,status,mfa_required) values($1,'Synthetic attribution probe actor','active',false) returning id`,
      [`${tag}-attribution-probe@example.invalid`]
    ));
    await expect(systemDb(async (db) => db.query(
      `insert into reconciliation_records(organization_id,legal_entity_id,reconciliation_type,period_start,period_end,source_control_total_cents,ledger_control_total_cents,status,approved_by)
       select $1,id,'settlement_source_to_statement',date '2026-06-01',date '2026-06-07',1000,1000,'matched',$2 from legal_entities where organization_id=$1 limit 1`,
      [organizationId, actor.rows[0]!.id]
    ))).rejects.toThrow(/reconciliation_records_approved_exception_disposition_ck/);
  });
});

describe('dispute-freeze invocation-path wiring (enforcement-quarantine repair pin)', () => {
  // Delta-734/738 census genus: correct machinery hermetically sealed — lattice-tested action
  // with zero invocation path is decorative sequencing. This atom pins the wiring itself:
  // the settlements page must reference the governed action in a live form so the ceremony
  // is reachable by operators. If the form is removed, this atom fails and the quarantine
  // regression is caught rather than silently re-sealed.
  it('settlements page wires the dispute-transition ceremony into a reachable form', async () => {
    const { readFileSync } = await import('node:fs');
    const { join } = await import('node:path');
    const pageSource = readFileSync(join(process.cwd(), 'app/(authenticated)/settlements/page.tsx'), 'utf8');
    expect(pageSource).toContain('transitionFloorDeferralDisputeAction');
    expect(pageSource).toContain("from '@/lib/actions/settlements'");
    expect(pageSource).toMatch(/action=\{transitionFloorDeferralDisputeAction\}/);
    expect(pageSource).toContain('name="disputeStatus"');
    expect(pageSource).toContain('name="disputeReason"');
    expect(pageSource).toContain('name="disputeOutcome"');
    expect(pageSource).toContain('name="deferralId"');
  });
});

describe('PR206 reconstruction: contractor protected-floor dispute initiation', () => {
  function contractorContextMock(fixture: { organizationId: string; contractorId: string; actorIds: string[] }) {
    mocks.requireContractorContext.mockImplementation(async () => ({
      organizationId: fixture.organizationId,
      contractorId: fixture.contractorId,
      session: { userId: fixture.actorIds[0]! },
      roles: ['contractor'],
      permissions: ['settlement.read'],
      contractorIds: [fixture.contractorId]
    }));
  }

  it('positive: an active session-bound contractor initiates exactly one frozen dispute with atomic contractor audit', async () => {
    const tag = suffix();
    const fixture = await createContractFreightFixture(tag, '2026-01-05', 100000, { portalDispute: true });
    contractorContextMock(fixture);
    const statementId = fixture.portalStatementId!;
    const deferralId = fixture.portalDeferralId!;
    const form = settlementForm({
      deferralId,
      statementId,
      disputeReason: 'the contractor disputes this trailer charge under the documented good-faith dispute process'
    });
    await activateActorSession(fixture.actorIds[0]!);
    await expect(initiateFloorDeferralDisputeAction(form)).rejects.toThrow(`redirect:/portal/settlements/${statementId}?dispute=${deferralId}`);

    const state = await systemDb(async (db) => db.query<{ count: string; dispute_status: string; determination_outcome: string | null; contractor_id: string; status: string; audit_count: string; audit_actor_type: string | null; audit_actor_user_id: string | null }>(
      `select count(*)::text count,
              min(dispute_status) dispute_status,
              min(determination_outcome) determination_outcome,
              min(contractor_id::text) contractor_id,
              (select dispute_status from settlement_floor_deferral_open_balances where organization_id=$1 and settlement_floor_deferral_id=$2) status,
              (select count(*)::text from audit_events where organization_id=$1 and entity_type='settlement_floor_deferral' and entity_id=$2 and action='settlement.floor_deferral_dispute_initiated') audit_count,
              (select actor_type from audit_events where organization_id=$1 and entity_type='settlement_floor_deferral' and entity_id=$2 and action='settlement.floor_deferral_dispute_initiated' limit 1) audit_actor_type,
              (select actor_user_id::text from audit_events where organization_id=$1 and entity_type='settlement_floor_deferral' and entity_id=$2 and action='settlement.floor_deferral_dispute_initiated' limit 1) audit_actor_user_id
         from settlement_floor_deferral_dispute_events
        where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, deferralId]
    ));
    expect(state.rows[0]).toMatchObject({
      count: '1',
      dispute_status: 'disputed_frozen',
      determination_outcome: null,
      contractor_id: fixture.contractorId,
      status: 'disputed_frozen',
      audit_count: '1',
      audit_actor_type: 'contractor',
      audit_actor_user_id: fixture.actorIds[0]!
    });

    // Retry is idempotent at the governed boundary: no duplicate evidence row and no duplicate audit row.
    await expect(initiateFloorDeferralDisputeAction(form)).rejects.toThrow(`redirect:/portal/settlements/${statementId}?dispute=${deferralId}`);
    const retry = await systemDb(async (db) => db.query<{ count: string; audit_count: string }>(
      `select count(*)::text count,
              (select count(*)::text from audit_events where organization_id=$1 and entity_type='settlement_floor_deferral' and entity_id=$2 and action='settlement.floor_deferral_dispute_initiated') audit_count
         from settlement_floor_deferral_dispute_events
        where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, deferralId]
    ));
    expect(retry.rows[0]).toMatchObject({ count: '1', audit_count: '1' });
  });

  it('negative: cross-identity targeting, direct-table writes, and missing session binding all refuse closed', async () => {
    const tag = suffix();
    const fixture = await createContractFreightFixture(tag, '2026-01-05', 100000, { portalDispute: true });
    contractorContextMock(fixture);
    const statementId = fixture.portalStatementId!;
    const foreignDeferralId = fixture.foreignDeferralId!;
    await activateActorSession(fixture.actorIds[0]!);

    // Surface lane: another contractor's deferral is uniformly not-found — no existence oracle.
    await expect(initiateFloorDeferralDisputeAction(settlementForm({
      deferralId: foreignDeferralId,
      statementId,
      disputeReason: 'cross-identity probe with enough documented reason texture'
    }))).rejects.toThrow(`redirect:/portal/settlements/${statementId}?error=deferral-not-found`);

    // Mediation boundary: even if the caller somehow reaches the governed function with a
    // victim reference, derivation from the server-side session binding refuses the target.
    await expect(withDbContext(
      { actorType: 'contractor', organizationId: fixture.organizationId, contractorId: fixture.contractorId, userId: fixture.actorIds[0]! },
      async (db) => db.query(`select public.settlement_floor_deferral_dispute_initiate_scoped($1,$2)`, [foreignDeferralId, 'cross-identity direct mediation probe'])
    )).rejects.toThrow(/protected-floor dispute initiation target not found/);

    // PR206's original direct INSERT plane is deliberately not reopened: contractor lane
    // remains read_only and cannot write even a malformed final determination directly.
    await expect(withDbContext(
      { actorType: 'contractor', organizationId: fixture.organizationId, contractorId: fixture.contractorId, userId: fixture.actorIds[0]! },
      async (db) => db.query(
        `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,determination_outcome,reason,source_reference,synthetic)
         values($1,$2,$3,'finally_determined','not_contractor_caused','direct-write probe',$4,true)`,
        [fixture.organizationId, fixture.contractorId, fixture.portalDeferralId!, `${tag}-direct-write-probe`]
      )
    )).rejects.toThrow(/permission denied|row-level security/);

    // Session binding is authority, not belt-and-suspenders: removing the server-side token
    // binding makes the governed function refuse even a correctly targeted own deferral.
    activateSessionHarnessToken(null);
    try {
      await expect(withDbContext(
        { actorType: 'contractor', organizationId: fixture.organizationId, contractorId: fixture.contractorId, userId: fixture.actorIds[0]! },
        async (db) => db.query(`select public.settlement_floor_deferral_dispute_initiate_scoped($1,$2)`, [fixture.portalDeferralId!, 'sessionless probe with enough documented reason texture'])
      )).rejects.toThrow(/requires a session-bound contractor context/);
    } finally {
      await activateActorSession(fixture.actorIds[0]!);
    }

    const foreignEvents = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_floor_deferral_dispute_events where organization_id=$1 and settlement_floor_deferral_id in ($2,$3)`,
      [fixture.organizationId, fixture.portalDeferralId!, foreignDeferralId]
    ));
    expect(foreignEvents.rows[0]?.count).toBe('0');
  });

  it('wiring: the contractor portal exposes the governed initiation ceremony', async () => {
    const { readFileSync } = await import('node:fs');
    const { join } = await import('node:path');
    const pageSource = readFileSync(join(process.cwd(), 'app/portal/settlements/[id]/page.tsx'), 'utf8');
    expect(pageSource).toContain('initiateFloorDeferralDisputeAction');
    expect(pageSource).toMatch(/action=\{initiateFloorDeferralDisputeAction\}/);
    expect(pageSource).toContain('name="deferralId"');
    expect(pageSource).toContain('name="disputeReason"');
  });
});
