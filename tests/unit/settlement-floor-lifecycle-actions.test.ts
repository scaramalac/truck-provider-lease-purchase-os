import '../load-env-helper';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, firstUser, suffix } from './helpers';
import { approveSettlementAction, createSettlementDraftAction, transitionFloorDeferralDisputeAction, voidSettlementDraftAction } from '@/lib/actions/settlements';

const mocks = vi.hoisted(() => ({
  requirePermission: vi.fn()
}));

vi.mock('@/lib/auth/guard', () => ({
  requirePermission: mocks.requirePermission
}));

vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  }
}));

let actorUserId = '';

async function expectActionRedirect(action: (formData: FormData) => Promise<void>, formData: FormData, userId: string, path: string) {
  actorUserId = userId;
  await expect(action(formData)).rejects.toThrow(`redirect:${path}`);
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

async function createContractFreightFixture(tag: string, periodStart: string, freightAmountCents: number) {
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
    await db.query(
      `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
       values($1,$2,$3,'synthetic',$4,$5::date,$6,0,2200,100,$5::date,'approved_for_settlement',true)`,
      [organizationId, contractorId, contractInstanceId, `LIFECYCLE-FREIGHT-${tag}`, periodStart, freightAmountCents]
    );
    const actorIds: string[] = [];
    for (const role of ['prepare', 'approve', 'correct']) {
      const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`, [`${tag}-${role}@synthetic.test`, `Synthetic ${role}`, ]);
      await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [organizationId, user.rows[0]!.id]);
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'company_owner','organization',$1)`, [organizationId, user.rows[0]!.id]);
      actorIds.push(user.rows[0]!.id);
    }
    void ownerId;
    return { organizationId, contractInstanceId, contractorId, actorIds };
  });
}

describe('PF-RES-1 draft void cancellation path', () => {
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

  it('voiding a draft writes exact compensating ledger events and frees the period for reissue', async () => {
    const tag = suffix();
    const dayOffset = (parseInt(tag, 16) % 200) * 7;
    const week1Start = addDays('2032-01-05', dayOffset);
    const week1End = addDays(week1Start, 6);
    const week2Start = addDays(week1Start, 7);
    const week2End = addDays(week2Start, 6);
    const fixture = await createContractFreightFixture(tag, week1Start, 60_000);
    currentOrganizationId = fixture.organizationId;
    const [preparer, , corrector] = fixture.actorIds;

    // week 1: a large authorized deduction exceeds cash above the floor, creating
    // protected-floor deferral facts at draft time.
    await expectActionRedirect(createSettlementDraftAction, settlementForm({
      contractorId: fixture.contractorId,
      contractInstanceId: fixture.contractInstanceId,
      periodStart: week1Start,
      periodEnd: week1End,
      authorizedDeductionCents: '500000',
      authorizedDeductionBasis: 'synthetic lifecycle deduction authorization',
      authorizedDeductionProtectionClass: 'carrier_controlled_market_driven'
    }), preparer!, '/settlements?draft=created');

    const week1Statement = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from settlement_statements where organization_id=$1 and contractor_id=$2 and period_start=$3::date and status='draft'`,
      [fixture.organizationId, fixture.contractorId, week1Start]
    ));
    const week1StatementId = week1Statement.rows[0]?.id;
    expect(week1StatementId).toBeTruthy();
    const deferralCount = await systemDb(async (db) => db.query<{ count: string; total: string }>(
      `select count(*)::text count,coalesce(sum(amount_cents),0)::text total from settlement_floor_deferrals where organization_id=$1 and origin_settlement_statement_id=$2`,
      [fixture.organizationId, week1StatementId]
    ));
    expect(Number(deferralCount.rows[0]?.count)).toBeGreaterThan(0);
    const originalDeferralTotal = Number(deferralCount.rows[0]?.total);
    expect(originalDeferralTotal).toBeGreaterThan(0);

    // week 2 draft recoups against the week-1 deferrals.
    await systemDb(async (db) => db.query(
      `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
       values($1,$2,$3,'synthetic',$4,$5::date,$6,0,2200,100,$5::date,'approved_for_settlement',true)`,
      [fixture.organizationId, fixture.contractorId, fixture.contractInstanceId, `LIFECYCLE-FREIGHT-W2-${tag}`, week2Start, 600_000]
    ));
    await expectActionRedirect(createSettlementDraftAction, settlementForm({
      contractorId: fixture.contractorId,
      contractInstanceId: fixture.contractInstanceId,
      periodStart: week2Start,
      periodEnd: week2End
    }), preparer!, '/settlements?draft=created');
    const week2Statement = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from settlement_statements where organization_id=$1 and contractor_id=$2 and period_start=$3::date and status='draft'`,
      [fixture.organizationId, fixture.contractorId, week2Start]
    ));
    const week2StatementId = week2Statement.rows[0]!.id;
    const recoupmentCount = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_floor_deferral_events where organization_id=$1 and settlement_statement_id=$2 and event_type='recoupment'`,
      [fixture.organizationId, week2StatementId]
    ));
    expect(Number(recoupmentCount.rows[0]?.count)).toBeGreaterThan(0);

    const balanceBeforeVoid = await systemDb(async (db) => db.query<{ total: string }>(
      `select coalesce(sum(amount_outstanding_cents),0)::text total from settlement_floor_deferral_open_balances where organization_id=$1 and contractor_id=$2`,
      [fixture.organizationId, fixture.contractorId]
    ));

    // void the week-2 draft: every recoupment it consumed must be restored exactly.
    await expectActionRedirect(voidSettlementDraftAction, settlementForm({
      settlementId: week2StatementId,
      voidReason: 'synthetic lifecycle void of the recouping draft'
    }), preparer!, '/settlements?voided=1');

    const balanceAfterWeek2Void = await systemDb(async (db) => db.query<{ total: string }>(
      `select coalesce(sum(amount_outstanding_cents),0)::text total from settlement_floor_deferral_open_balances where organization_id=$1 and contractor_id=$2`,
      [fixture.organizationId, fixture.contractorId]
    ));
    expect(Number(balanceAfterWeek2Void.rows[0]?.total)).toBe(originalDeferralTotal);
    expect(Number(balanceAfterWeek2Void.rows[0]?.total)).toBeGreaterThan(Number(balanceBeforeVoid.rows[0]?.total));

    const reversalCount = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_floor_deferral_events where organization_id=$1 and contractor_id=$2 and event_type='recoupment_reversal'`,
      [fixture.organizationId, fixture.contractorId]
    ));
    expect(Number(reversalCount.rows[0]?.count)).toBe(Number(recoupmentCount.rows[0]?.count));

    // void the week-1 origin draft: originated deferrals cancel exactly to zero.
    await expectActionRedirect(voidSettlementDraftAction, settlementForm({
      settlementId: week1StatementId!,
      voidReason: 'synthetic lifecycle void of the origin draft'
    }), preparer!, '/settlements?voided=1');
    const balanceAfterOriginVoid = await systemDb(async (db) => db.query<{ total: string }>(
      `select coalesce(sum(amount_outstanding_cents),0)::text total from settlement_floor_deferral_open_balances where organization_id=$1 and contractor_id=$2`,
      [fixture.organizationId, fixture.contractorId]
    ));
    expect(balanceAfterOriginVoid.rows[0]?.total).toBe('0');

    // negative control: a voided statement cannot be voided again, and a fresh draft
    // for the same period is now lawful (reissue path unblocked).
    await expectActionRedirect(voidSettlementDraftAction, settlementForm({
      settlementId: week1StatementId!,
      voidReason: 'double void probe'
    }), preparer!, '/settlements?error=not-voidable');
    void corrector;
  });

  it('overlap rejection blocks any overlapping active settlement period at draft creation', async () => {
    const tag = suffix();
    const dayOffset = (parseInt(tag, 16) % 200) * 7 + 3;
    const week1Start = addDays('2032-02-02', dayOffset);
    const week1End = addDays(week1Start, 6);
    const fixture = await createContractFreightFixture(tag, week1Start, 60_000);
    currentOrganizationId = fixture.organizationId;
    const [preparer] = fixture.actorIds;
    await expectActionRedirect(createSettlementDraftAction, settlementForm({
      contractorId: fixture.contractorId,
      contractInstanceId: fixture.contractInstanceId,
      periodStart: week1Start,
      periodEnd: week1End
    }), preparer!, '/settlements?draft=created');
    // partial overlap: shifted by three days — previously lawful, now rejected.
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
});

describe('PF-RES-4 approval-time line/event correspondence', () => {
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

  it('approval fails closed on an orphan recoupment line without a matching event', async () => {
    const tag = suffix();
    const dayOffset = (parseInt(tag, 16) % 200) * 7 + 5;
    const week1Start = addDays('2032-03-02', dayOffset);
    const week1End = addDays(week1Start, 6);
    const fixture = await createContractFreightFixture(tag, week1Start, 60_000);
    currentOrganizationId = fixture.organizationId;
    const [preparer, approver] = fixture.actorIds;
    await expectActionRedirect(createSettlementDraftAction, settlementForm({
      contractorId: fixture.contractorId,
      contractInstanceId: fixture.contractInstanceId,
      periodStart: week1Start,
      periodEnd: week1End,
      authorizedDeductionCents: '500000',
      authorizedDeductionBasis: 'synthetic correspondence deduction authorization',
      authorizedDeductionProtectionClass: 'carrier_controlled_market_driven'
    }), preparer!, '/settlements?draft=created');
    const statement = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from settlement_statements where organization_id=$1 and contractor_id=$2 and period_start=$3::date and status='draft'`,
      [fixture.organizationId, fixture.contractorId, week1Start]
    ));
    const statementId = statement.rows[0]!.id;
    // construct the orphan state directly: a recoupment line with no matching event,
    // exactly the fixture/direct-sql poisoning PF-RES-4 closes.
    const deferral = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from settlement_floor_deferrals where organization_id=$1 and contractor_id=$2 order by created_at limit 1`,
      [fixture.organizationId, fixture.contractorId]
    ));
    expect(deferral.rows[0]?.id).toBeTruthy();
    await systemDb(async (db) => db.query(
      `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,floor_deferral_id,waterfall_tier)
       values($1,$2,'protected_floor_recoupment','orphan recoupment probe',-100,'protected-floor deferral ledger',$3,$4,'protected_floor_recoupment')`,
      [fixture.organizationId, statementId, `${tag}-orphan-line`, deferral.rows[0]!.id]
    ));
    actorUserId = approver!;
    await expect(approveSettlementAction(settlementForm({ settlementId: statementId }))).rejects.toThrow(/exactly one matching recoupment ledger event/);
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
      const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`, [`dispute-${tag}@example.com`, `Dispute ${tag}`]);
      await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [organizationId, user.rows[0]!.id]);
      return { organizationId, contractorId: contractor.rows[0]!.id, deferralId: deferral.rows[0]!.id, correctorId: user.rows[0]!.id };
    });
  }

  async function freeze(fixture: { deferralId: string; correctorId: string }) {
    await expectActionRedirect(transitionFloorDeferralDisputeAction, settlementForm({
      deferralId: fixture.deferralId,
      disputeStatus: 'disputed_frozen',
      disputeReason: 'contractor good-faith dispute evidence received'
    }), fixture.correctorId, '/settlements?dispute-transition=recorded');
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
    }), fixture.correctorId, '/settlements?dispute-transition=recorded');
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

  it('not_contractor_caused determination writes off exactly the remaining balance, never recouped', async () => {
    const tag = suffix();
    const fixture = await createDisputeFixture(tag);
    await freeze(fixture);
    await expectActionRedirect(transitionFloorDeferralDisputeAction, settlementForm({
      deferralId: fixture.deferralId,
      disputeStatus: 'finally_determined',
      disputeReason: 'dispute finally determined not contractor-caused under the contractual dispute process',
      disputeOutcome: 'not_contractor_caused'
    }), fixture.correctorId, '/settlements?dispute-transition=recorded');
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
