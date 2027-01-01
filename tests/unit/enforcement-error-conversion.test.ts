import { describe, expect, it } from 'vitest';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { enforcementUserMessage, isDbEnforcementError } from '@/lib/actions/enforcement-errors';

// R12-PE-4 pins — the conversion layer must discriminate enforcement errors exactly,
// because over-conversion laundered genuine defects into control-looking messages and
// under-conversion leaves the crash-boundary genus alive.

describe('isDbEnforcementError discrimination', () => {
  it('accepts pg raise_exception (P0001) with message', () => {
    expect(isDbEnforcementError({ code: 'P0001', message: 'separation of duties violation: preparer cannot post the same batch' })).toBe(true);
  });
  it('rejects unique-violation constraint errors (23505) — those are not enforcement controls', () => {
    expect(isDbEnforcementError({ code: '23505', message: 'duplicate key value violates unique constraint' })).toBe(false);
  });
  it('rejects foreign-key violations (23503)', () => {
    expect(isDbEnforcementError({ code: '23503', message: 'insert or update violates foreign key constraint' })).toBe(false);
  });
  it('rejects application-thrown plain Errors — laundering boundary', () => {
    expect(isDbEnforcementError(new Error('protected-floor recoupment staging lines lack deferral lineage'))).toBe(false);
  });
  it('rejects P0001 with empty message (malformed) and non-objects', () => {
    expect(isDbEnforcementError({ code: 'P0001', message: '' })).toBe(false);
    expect(isDbEnforcementError(null)).toBe(false);
    expect(isDbEnforcementError('separation of duties violation')).toBe(false);
  });
});

describe('enforcementUserMessage composition', () => {
  it('separation-of-duties species carries control message plus recovery path', () => {
    const msg = enforcementUserMessage('separation of duties violation: preparer cannot post the same batch');
    expect(msg).toContain('preparer cannot post the same batch');
    expect(msg).toContain('different authorized principal');
  });
  it('non-SoD enforcement renders the control message verbatim — no paraphrase dilution', () => {
    const raw = 'evidence verification requires an actor distinct from the preparer';
    expect(enforcementUserMessage(raw)).toBe(raw);
  });
});

describe('genuine mutation probe — exact observed repro at the error-interface plane', () => {
  it('preparer posting own batch raises a genuine P0001 the conversion discriminates', async () => {
    // Three separate fixture invocations: the intentional enforcement error aborts the
    // transaction it fires in, so probe execution must not share a transaction with setup
    // or cleanup. Setup/cleanup are arrangement honestly declared; the enforcement error
    // itself is raised by the real control in the real function — the exact observed repro.
    const fixture = await migrationFixtureDb(async (c) => {
      // reuse a fully-seeded org — the probe needs real chart-of-accounts texture the seed
      // already provisions; constructing it would be arrangement deeper than the probe target
      const org = (await c.query(`select organization_id id from ledger_accounts limit 1`)).rows[0];
      if (!org) throw new Error('seeded org with ledger accounts required');
      const probeUser = (await c.query(`insert into users(email,full_name,status) values('pe4probe@probe.test','PE4 Probe','active') on conflict(email) do update set email=excluded.email returning id`)).rows[0];
      const approverUser = (await c.query(`insert into users(email,full_name,status) values('pe4approver@probe.test','PE4 Approver','active') on conflict(email) do update set email=excluded.email returning id`)).rows[0];
      // Ratified enumeration (AP-W2 D2): ledger.prepare/post = accounting, ledger.approve =
      // financial_controller. The probe measures the preparer-cannot-post control inside
      // post_journal_entry, so the poster must pass the permission layer first: probeUser is
      // accounting (holds prepare+post coherently), approverUser financial_controller.
      await c.query(`insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing`, [org.id, probeUser.id]);
      await c.query(`insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing`, [org.id, approverUser.id]);
      await c.query(`insert into user_roles(organization_id,user_id,role_code) values($1,$2,'accounting') on conflict do nothing`, [org.id, probeUser.id]);
      await c.query(`insert into user_roles(organization_id,user_id,role_code) values($1,$2,'financial_controller') on conflict do nothing`, [org.id, approverUser.id]);
      const le = (await c.query(`select id from legal_entities where organization_id=$1 limit 1`, [org.id])).rows[0];
      // Coexist-tolerant arrangement: the dynamic seed provisions this window for every entity,
      // so the probe reuses the pre-existing period when present and only then owns no cleanup for it.
      const insertedPeriod = (await c.query(`insert into accounting_periods(organization_id,legal_entity_id,period_start,period_end,status) values($1,$2,'2027-02-01','2027-02-28','open') on conflict (organization_id,legal_entity_id,period_start,period_end) do nothing returning id`, [org.id, le.id])).rows[0];
      const period = insertedPeriod ?? (await c.query(`select id from accounting_periods where organization_id=$1 and legal_entity_id=$2 and period_start='2027-02-01' and period_end='2027-02-28' and status='open' limit 1`, [org.id, le.id])).rows[0];
      if (!period) throw new Error('probe accounting period arrangement failed');
      const accounts = (await c.query(`select id from ledger_accounts where organization_id=$1 limit 2`, [org.id])).rows;
      if (accounts.length < 2) throw new Error('seeded ledger accounts required');
      const lines = JSON.stringify([
        { ledger_account_id: accounts[0].id, debit_cents: 100, credit_cents: 0, memo: 'pe4' },
        { ledger_account_id: accounts[1].id, debit_cents: 0, credit_cents: 100, memo: 'pe4' }
      ]);
      const batch = (await c.query(
        `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic)
         values($1,$2,'probe',concat('pe4-repro-',gen_random_uuid()::text),'approved',$3,$4,true) returning id`,
        [org.id, le.id, probeUser.id, approverUser.id]
      )).rows[0];
      return { orgId: org.id, leId: le.id, batchId: batch.id, periodId: period.id, ownsPeriod: Boolean(insertedPeriod), lines, posterId: probeUser.id };
    });
    let caught: unknown = null;
    await migrationFixtureDb(async (c) => {
      try {
        await c.query(`select post_journal_entry($1,$2,$3,$4,$5,$6,$7::jsonb,$8,null)`, [
          fixture.orgId, fixture.leId, fixture.batchId, fixture.periodId, '2027-02-15', 'pe4 repro', fixture.lines, fixture.posterId
        ]);
      } catch (error) {
        caught = error;
      }
    });
    {
      // The control fired — enforcement intact, not weakened
      expect(caught).toBeTruthy();
      expect((caught as { message?: string }).message).toContain('separation of duties violation');
      // And the conversion layer discriminates the genuine error object — this exact object
      // is what previously crashed to the boundary raw
      expect(isDbEnforcementError(caught)).toBe(true);
      expect((caught as { code?: string }).code).toBe('P0001');
    }
    // cleanup probe fixture (best-effort; fixtures are collision-free by construction)
    await migrationFixtureDb(async (c) => {
      await c.query(`delete from posting_batches where id=$1`, [fixture.batchId]);
      if (fixture.ownsPeriod) await c.query(`delete from accounting_periods where id=$1`, [fixture.periodId]);
    });
  }, 30000);
});
