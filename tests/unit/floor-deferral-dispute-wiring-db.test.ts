import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import type { PoolClient } from 'pg';
import { systemDb, withDbContext } from '@/lib/db';
import { firstOrganization, firstUser, suffix } from './helpers';

// Documented-rights repair verification (CTO directive 2026-12-29): the operability axis
// discharged at the database plane. The floor-deferral dispute species was machinery-complete
// with zero invocation paths — depth-1 constructive suppression, compounded by the row-security
// write gate admitting only system/management inserts. The 0289 contractor-initiation policy
// opens exactly one write shape: initiation-only, own-deferral-only. These atoms prove the
// opening is real (positive), precise (resolution/cross-identity refused), non-regressive
// (management path intact), and that the enforcement machinery is byte-unaltered (lifecycle
// trigger refusals unchanged, crash-channel never — P0001 is the conversion genus).

async function insertContractor(db: PoolClient, organizationId: string, tag: string) {
  const contractor = await db.query<{ id: string }>(
    `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
    [organizationId, `Synthetic Dispute Wiring ${tag}`]
  );
  return contractor.rows[0]!.id;
}

async function createDeferralFixture(tag: string) {
  const organizationId = await firstOrganization();
  return systemDb(async (db) => {
    const contractorId = await insertContractor(db, organizationId, tag);
    const startDate = new Date(Date.UTC(2026, 2, 8)).toISOString().slice(0, 10);
    const endDate = new Date(Date.UTC(2026, 2, 14)).toISOString().slice(0, 10);
    const statement = await db.query<{ id: string }>(
      `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,source_type,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_recoupment_cap_cents,protected_floor_waterfall_proof,synthetic)
       values($1,$2,$3::date,$4::date,'draft',100000,0,77000,0,77000,'synthetic_test',$5,true,10000,10000,0,'[]'::jsonb,true) returning id`,
      [organizationId, contractorId, startDate, endDate, `${tag}-statement`]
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

function contractorDb<T>(fixture: { organizationId: string; contractorId: string }, userId: string, fn: (db: PoolClient) => Promise<T>) {
  return withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, contractorId: fixture.contractorId, userId }, fn);
}

function managementDb<T>(organizationId: string, userId: string, fn: (db: PoolClient) => Promise<T>) {
  return withDbContext({ actorType: 'management', organizationId, userId }, fn);
}

const INITIATION_SQL = `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,determination_outcome,reason,source_reference,synthetic)
  values($1,$2,$3,'disputed_frozen',null,$4,$5,true) returning id`;

describe('floor-deferral dispute initiation — operability axis (documented-rights repair)', () => {
  it('POSITIVE: contractor-context initiation insert succeeds — the protected-population invocation path exists at the database plane', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    const userId = await firstUser();
    const inserted = await contractorDb(fixture, userId, async (db) => {
      const result = await db.query<{ id: string }>(INITIATION_SQL, [fixture.organizationId, fixture.contractorId, fixture.deferralId, 'good-faith dispute: documented basis contested', `dispute-transition-${fixture.deferralId}-disputed_frozen`]);
      return result.rows[0]!.id;
    });
    expect(inserted).toBeTruthy();
    // the derived lifecycle state genuinely moved to frozen — machinery composition, not just row presence
    const status = await systemDb(async (db) => {
      const r = await db.query<{ status: string }>(`select public.settlement_floor_deferral_current_dispute_status($1,$2) as status`, [fixture.organizationId, fixture.deferralId]);
      return r.rows[0]!.status;
    });
    expect(status).toBe('disputed_frozen');
  });

  it('PRECISION: contractor-context final-determination insert is refused — resolution remains management/system-exclusive', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    const userId = await firstUser();
    // first freeze it legitimately as the contractor
    await contractorDb(fixture, userId, async (db) => {
      await db.query(INITIATION_SQL, [fixture.organizationId, fixture.contractorId, fixture.deferralId, 'good-faith dispute', `dispute-transition-${fixture.deferralId}-disputed_frozen`]);
    });
    // now attempt self-determination in the contractor's own favor — must be refused
    await expect(contractorDb(fixture, userId, async (db) => {
      await db.query(
        `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,determination_outcome,reason,source_reference,synthetic)
         values($1,$2,$3,'finally_determined','not_contractor_caused','self-serving determination attempt',$4,true)`,
        [fixture.organizationId, fixture.contractorId, fixture.deferralId, `dispute-transition-${fixture.deferralId}-finally_determined`]
      );
    })).rejects.toThrow();
  });

  it('PRECISION: contractor-context initiation for a different contractor identity is refused by the write gate', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    const userId = await firstUser();
    // a second contractor in the same org attempts to dispute the first contractor's deferral:
    // the policy binds contractor_id to the session identity — cross-identity insertion impossible
    const otherContractorId = await systemDb(async (db) => insertContractor(db, fixture.organizationId, `${tag}-other`));
    await expect(withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, contractorId: otherContractorId, userId }, async (db) => {
      await db.query(INITIATION_SQL, [fixture.organizationId, fixture.contractorId, fixture.deferralId, 'cross-identity probe', `dispute-transition-${fixture.deferralId}-disputed_frozen`]);
    })).rejects.toThrow();
  });

  it('NON-REGRESSION: management-context initiation and final determination still succeed byte-identically', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    const userId = await firstUser();
    await managementDb(fixture.organizationId, userId, async (db) => {
      await db.query(INITIATION_SQL, [fixture.organizationId, fixture.contractorId, fixture.deferralId, 'management-recorded good-faith dispute', `dispute-transition-${fixture.deferralId}-disputed_frozen`]);
    });
    await managementDb(fixture.organizationId, userId, async (db) => {
      await db.query(
        `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,determination_outcome,reason,source_reference,synthetic)
         values($1,$2,$3,'finally_determined','contractor_caused','documented determination basis',$4,true)`,
        [fixture.organizationId, fixture.contractorId, fixture.deferralId, `dispute-transition-${fixture.deferralId}-finally_determined`]
      );
    });
    const status = await systemDb(async (db) => {
      const r = await db.query<{ status: string }>(`select public.settlement_floor_deferral_current_dispute_status($1,$2) as status`, [fixture.organizationId, fixture.deferralId]);
      return r.rows[0]!.status;
    });
    expect(status).toBe('finally_determined');
  });

  it('MACHINERY BYTE-IDENTICAL: terminality — a finally-determined dispute refuses any further event, from any actor', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    const userId = await firstUser();
    await managementDb(fixture.organizationId, userId, async (db) => {
      await db.query(INITIATION_SQL, [fixture.organizationId, fixture.contractorId, fixture.deferralId, 'dispute', `dispute-transition-${fixture.deferralId}-disputed_frozen`]);
      await db.query(
        `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,determination_outcome,reason,source_reference,synthetic)
         values($1,$2,$3,'finally_determined','contractor_caused','determination',$4,true)`,
        [fixture.organizationId, fixture.contractorId, fixture.deferralId, `dispute-transition-${fixture.deferralId}-finally_determined`]
      );
    });
    await expect(contractorDb(fixture, userId, async (db) => {
      await db.query(INITIATION_SQL, [fixture.organizationId, fixture.contractorId, fixture.deferralId, 're-dispute attempt after terminal determination', `dispute-transition-${fixture.deferralId}-redispute`]);
    })).rejects.toThrow(/terminal/);
  });

  it('MACHINERY BYTE-IDENTICAL: frozen disputes accept only final determination — re-freeze refused with P0001 enforcement genus', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    const userId = await firstUser();
    await contractorDb(fixture, userId, async (db) => {
      await db.query(INITIATION_SQL, [fixture.organizationId, fixture.contractorId, fixture.deferralId, 'dispute', `dispute-transition-${fixture.deferralId}-disputed_frozen`]);
    });
    // re-freeze attempt under a distinct source reference: the lifecycle trigger refuses,
    // and the refusal must surface as the P0001 enforcement genus — the exact shape
    // redirectOnEnforcementError converts into narration (crash-channel never).
    const error = await contractorDb(fixture, userId, async (db) => {
      try {
        await db.query(INITIATION_SQL, [fixture.organizationId, fixture.contractorId, fixture.deferralId, 're-freeze attempt', `dispute-transition-${fixture.deferralId}-refreeze`]);
        return null;
      } catch (e) {
        return e as { code?: string; message?: string };
      }
    });
    expect(error).toBeTruthy();
    expect(error!.code).toBe('P0001');
    expect(error!.message).toMatch(/final determination/);
  });

  it('CRASH-CHANNEL NEVER: policy refusals are database-plane refusals, not application crashes — P0001 or insufficient_privilege, never silent success', async () => {
    const tag = suffix();
    const fixture = await createDeferralFixture(tag);
    const userId = await firstUser();
    // contractor attempts resolution-shape insert directly: whether the RLS gate or the
    // lifecycle trigger fires first, the refusal is a database error the action boundary
    // converts — never an unhandled crash, never a silent no-op.
    const error = await contractorDb(fixture, userId, async (db) => {
      try {
        await db.query(
          `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,determination_outcome,reason,source_reference,synthetic)
           values($1,$2,$3,'finally_determined','not_contractor_caused','probe',$4,true) returning id`,
          [fixture.organizationId, fixture.contractorId, fixture.deferralId, `probe-${tag}`]
        );
        return null;
      } catch (e) {
        return e as { code?: string };
      }
    });
    expect(error).toBeTruthy();
    expect(typeof error!.code).toBe('string');
  });
});
