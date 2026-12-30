import '../load-env-helper';
import { describe, expect, it, vi } from 'vitest';
import type { PoolClient } from 'pg';
import { systemDb } from '@/lib/db';
import { firstOrganization, firstUser, suffix } from './helpers';
import { initiateFloorDeferralDisputeAction } from '@/lib/actions/settlements';

// End-to-end operability atom (CTO directive 2026-12-29): "a contractor principal can
// initiate a floor-deferral dispute end-to-end through the portal surface — positive proof
// at the protected population's own surface, not any-surface reachability." The governed
// action is invoked exactly as the surface form invokes it, with the contractor context
// the portal session produces; the proof then checks the machinery landing, the audit
// plane, and the refusal texture branch by branch.

const mocks = vi.hoisted(() => ({
  requireContractorContext: vi.fn()
}));

vi.mock('@/lib/auth/guard', () => ({
  requireContractorContext: mocks.requireContractorContext
}));

vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  }
}));

async function insertContractor(db: PoolClient, organizationId: string, tag: string) {
  const contractor = await db.query<{ id: string }>(
    `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
    [organizationId, `Synthetic Portal Initiation ${tag}`]
  );
  return contractor.rows[0]!.id;
}

async function createDeferralFixture(tag: string) {
  const organizationId = await firstOrganization();
  return systemDb(async (db) => {
    const contractorId = await insertContractor(db, organizationId, tag);
    const statement = await db.query<{ id: string }>(
      `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,source_type,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_recoupment_cap_cents,protected_floor_waterfall_proof,synthetic)
       values($1,$2,'2026-03-08'::date,'2026-03-14'::date,'draft',100000,0,77000,0,77000,'synthetic_test',$3,true,10000,10000,0,'[]'::jsonb,true) returning id`,
      [organizationId, contractorId, `${tag}-statement`]
    );
    const originStatementId = statement.rows[0]!.id;
    const originLine = await db.query<{ id: string }>(
      `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,waterfall_tier)
       values($1,$2,'trailer_rental','Trailer rental partial collection before protected-floor deferral',-2000,'synthetic trailer rental authorization',$3,'trailer_program_rent') returning id`,
      [organizationId, originStatementId, `${tag}-trailer-partial`]
    );
    const deferral = await db.query<{ id: string }>(
      `insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,origin_settlement_line_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic)
       values($1,$2,$3,$4,'trailer_rental','trailer_program_rent','Trailer rental protected-floor deferral','synthetic trailer rental authorization',5000,$5,true) returning id`,
      [organizationId, contractorId, originStatementId, originLine.rows[0]!.id, `${tag}-deferral`]
    );
    await db.query(`update settlement_statements set status='posted' where organization_id=$1 and id=$2`, [organizationId, originStatementId]);
    return { organizationId, contractorId, originStatementId, deferralId: deferral.rows[0]!.id };
  });
}

function portalForm(input: Record<string, string>) {
  const form = new FormData();
  for (const [key, value] of Object.entries(input)) form.set(key, value);
  return form;
}

function arrangeContractor(fixture: { organizationId: string; contractorId: string }, userId: string) {
  mocks.requireContractorContext.mockResolvedValue({
    organizationId: fixture.organizationId,
    contractorId: fixture.contractorId,
    session: { userId }
  });
}

describe('portal-plane floor-deferral dispute initiation — end-to-end operability atom', () => {
  it('POSITIVE: a contractor principal initiates end-to-end — event lands in the machinery, audit plane records, redirect is server-verifiable', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    const userId = await firstUser();
    arrangeContractor(fixture, userId);

    await expect(initiateFloorDeferralDisputeAction(portalForm({
      deferralId: fixture.deferralId,
      statementId: fixture.originStatementId,
      disputeReason: 'good-faith dispute: the documented deduction basis does not apply to this charge'
    }))).rejects.toThrow(`redirect:/portal/settlements/${fixture.originStatementId}?dispute=${fixture.deferralId}`);

    // machinery landing: the initiation event genuinely exists, initiation-shape exactly
    const events = await systemDb(async (db) => db.query<{ dispute_status: string; determination_outcome: string | null; reason: string }>(
      `select dispute_status,determination_outcome,reason from settlement_floor_deferral_dispute_events where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(events.rows.length).toBe(1);
    expect(events.rows[0]!.dispute_status).toBe('disputed_frozen');
    expect(events.rows[0]!.determination_outcome).toBeNull();
    expect(events.rows[0]!.reason).toContain('good-faith dispute');

    // the derived lifecycle genuinely moved — freeze wall now active for this deferral
    const status = await systemDb(async (db) => db.query<{ status: string }>(
      `select public.settlement_floor_deferral_current_dispute_status($1,$2) as status`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(status.rows[0]!.status).toBe('disputed_frozen');

    // audit plane: the empty-table ambiguity rule is discharged — a genuine initiation
    // event exists with contractor actor attribution
    const audit = await systemDb(async (db) => db.query<{ action: string; actor_type: string }>(
      `select action,actor_type from audit_events where organization_id=$1 and entity_id=$2 and action='settlement.floor_deferral_dispute_initiated' order by created_at desc limit 1`,
      [fixture.organizationId, fixture.deferralId]
    ).catch(() => ({ rows: [] as { action: string; actor_type: string }[] })));
    expect(audit.rows.length).toBe(1);
    expect(audit.rows[0]!.actor_type).toBe('contractor');
  });

  it('idempotent re-initiation: repeat submission produces no duplicate event and the same verifiable redirect', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    const userId = await firstUser();
    arrangeContractor(fixture, userId);
    const input = {
      deferralId: fixture.deferralId,
      statementId: fixture.originStatementId,
      disputeReason: 'good-faith dispute basis documented'
    };
    await expect(initiateFloorDeferralDisputeAction(portalForm(input))).rejects.toThrow('redirect:');
    await expect(initiateFloorDeferralDisputeAction(portalForm(input))).rejects.toThrow(`redirect:/portal/settlements/${fixture.originStatementId}?dispute=${fixture.deferralId}`);
    const count = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_floor_deferral_dispute_events where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(count.rows[0]!.count).toBe('1');
  });

  it('REFUSAL NARRATION: cross-identity or missing deferral renders uniform keyed refusal — nothing written', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    const userId = await firstUser();
    arrangeContractor(fixture, userId);
    const foreign = await createDeferralFixture(`${tag}-foreign`);
    // the foreign deferral belongs to a DIFFERENT contractor — the reference must refuse
    // exactly as a nonexistent one does (no existence oracle), and nothing may be written
    await expect(initiateFloorDeferralDisputeAction(portalForm({
      deferralId: foreign.deferralId,
      statementId: fixture.originStatementId,
      disputeReason: 'cross-identity probe attempt'
    }))).rejects.toThrow(`redirect:/portal/settlements/${fixture.originStatementId}?error=deferral-not-found`);
    const count = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_floor_deferral_dispute_events where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, foreign.deferralId]
    ));
    expect(count.rows[0]!.count).toBe('0');
  });

  it('REFUSAL NARRATION: blank reason refuses with keyed copy — no event written', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    const userId = await firstUser();
    arrangeContractor(fixture, userId);
    await expect(initiateFloorDeferralDisputeAction(portalForm({
      deferralId: fixture.deferralId,
      statementId: fixture.originStatementId,
      disputeReason: '   '
    }))).rejects.toThrow(`redirect:/portal/settlements/${fixture.originStatementId}?error=dispute-reason-required`);
    const count = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_floor_deferral_dispute_events where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(count.rows[0]!.count).toBe('0');
  });

  it('HONEST STATE: initiation attempt against a finally-determined deferral narrates the terminal state, never success-shaped silence', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    const userId = await firstUser();
    arrangeContractor(fixture, userId);
    // drive the lifecycle to terminal through the machinery directly
    await systemDb(async (db) => {
      await db.query(
        `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,determination_outcome,reason,source_reference,synthetic)
         values($1,$2,$3,'disputed_frozen',null,'initial dispute',$4,true)`,
        [fixture.organizationId, fixture.contractorId, fixture.deferralId, `dispute-transition-${fixture.deferralId}-disputed_frozen`]
      );
      await db.query(
        `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,determination_outcome,reason,source_reference,synthetic)
         values($1,$2,$3,'finally_determined','contractor_caused','documented determination',$4,true)`,
        [fixture.organizationId, fixture.contractorId, fixture.deferralId, `dispute-transition-${fixture.deferralId}-finally_determined`]
      );
    });
    await expect(initiateFloorDeferralDisputeAction(portalForm({
      deferralId: fixture.deferralId,
      statementId: fixture.originStatementId,
      disputeReason: 'attempted re-dispute of a terminal determination'
    }))).rejects.toThrow(`redirect:/portal/settlements/${fixture.originStatementId}?error=dispute-already-determined`);
    // still exactly the two lifecycle events — nothing further written
    const count = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from settlement_floor_deferral_dispute_events where organization_id=$1 and settlement_floor_deferral_id=$2`,
      [fixture.organizationId, fixture.deferralId]
    ));
    expect(count.rows[0]!.count).toBe('2');
  });
});
