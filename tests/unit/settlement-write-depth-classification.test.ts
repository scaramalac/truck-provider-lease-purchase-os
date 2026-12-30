import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import type { PoolClient } from 'pg';
import { systemDb, withDbContext } from '@/lib/db';
import { firstOrganization, firstUser, suffix } from './helpers';

// SR-DP-1 settlement write-depth classification tranche (CTO adjudication 2026-12-29).
// Security-reviewer atoms SR-DP2-1..8 discharged at repair ref. Probe-confirmed finding:
// contractor-class sessions carried full CRUD on settlement_statements/settlement_lines —
// money-defining protected-party-adjacent artifacts — through legacy_mutable transitional
// breadth with zero legitimate contractor-write flows. Repair: registry reclassification to
// read_only through the 0221-lineage machinery, realignment atomic in the same transaction.
//
// Verification composition honestly registered: the lane verify database carries the composed
// state of both in-flight repairs (0289 dispute-initiation, PR206 + 0290 this tranche) — the
// fleet's merge-target composition. SR-DP2-6 requires the dispute channel contractor-insertable,
// which is exactly the 0289 composed state; the tranche itself touches disjoint tables and is
// verified byte-independent of 0289 (no shared bytes, no shared policies).

async function createStatementFixture(tag: string) {
  const organizationId = await firstOrganization();
  return systemDb(async (db) => {
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
      [organizationId, `Synthetic Write Depth ${tag}`]
    );
    const contractorId = contractor.rows[0]!.id;
    const statementIds: string[] = [];
    for (let week = 0; week < 3; week += 1) {
      const startDate = new Date(Date.UTC(2026, 4, 4 + week * 7)).toISOString().slice(0, 10);
      const endDate = new Date(Date.UTC(2026, 4, 10 + week * 7)).toISOString().slice(0, 10);
      const statement = await db.query<{ id: string }>(
        `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,source_type,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_recoupment_cap_cents,protected_floor_waterfall_proof,synthetic)
         values($1,$2,$3::date,$4::date,'posted',100000,0,77000,5000,72000,'synthetic_test',$5,true,10000,72000,0,'[]'::jsonb,true) returning id`,
        [organizationId, contractorId, startDate, endDate, `${tag}-statement-${week}`]
      );
      const statementId = statement.rows[0]!.id;
      statementIds.push(statementId);
      for (let line = 0; line < 4; line += 1) {
        await db.query(
          `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,waterfall_tier)
           values($1,$2,'trailer_rental',$3,-1250,'synthetic trailer rental authorization',$4,'trailer_program_rent')`,
          [organizationId, statementId, `fixture line ${line}`, `${tag}-line-${week}-${line}`]
        );
      }
    }
    return { organizationId, contractorId, statementIds };
  });
}

function contractorDb<T>(fixture: { organizationId: string; contractorId: string }, userId: string, fn: (db: PoolClient) => Promise<T>) {
  return withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, contractorId: fixture.contractorId, userId }, fn);
}

async function expectWriteRefused(label: string, attempt: () => Promise<unknown>) {
  let error: unknown = null;
  try {
    await attempt();
  } catch (caught) {
    error = caught;
  }
  expect(error, `${label}: contractor-class write must error — pre-repair it succeeded`).not.toBeNull();
  expect(String((error as Error)?.message ?? error), `${label}: refusal must be a permission or policy refusal, not a syntax artifact`).toMatch(/permission denied|row-level security|violates row-level/i);
}

describe('SR-DP-1 settlement write-depth classification tranche — armed atoms discharged', () => {
  it('SR-DP2-1: contractor INSERT into settlement_statements fails — write depth eliminated, insert direction', async () => {
    const fixture = await createStatementFixture(`ins-${suffix()}`);
    const userId = await firstUser();
    await contractorDb(fixture, userId, async (db) => {
      await expectWriteRefused('insert', async () => {
        await db.query(
          `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,source_type,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_recoupment_cap_cents,protected_floor_waterfall_proof,synthetic)
           values($1,$2,'2026-06-01','2026-06-07','draft',1000,0,900,0,900,'synthetic_test','write-depth-insert-probe',true,100,900,0,'[]'::jsonb,true)`,
          [fixture.organizationId, fixture.contractorId]
        );
      });
    });
  });

  it('SR-DP2-2: contractor UPDATE fails on both tables — the exact probe P-W1 mutation now refused', async () => {
    const fixture = await createStatementFixture(`upd-${suffix()}`);
    const userId = await firstUser();
    // One probe per transaction: a permission-denied error aborts the postgres transaction, so each
    // write probe runs in its own withDbContext. The original refusal error propagates out of
    // withDbContext (rollback-then-rethrow), so assertion on the error genus is exact.
    for (const [label, sql, params] of [
      ['update statements (P-W1 exact shape)', `update settlement_statements set status='void' where contractor_id=$1`, [fixture.contractorId]],
      ['update lines', `update settlement_lines set amount_cents=amount_cents where settlement_statement_id=$1`, [fixture.statementIds[0]]]
    ] as const) {
      let error: unknown = null;
      try {
        await contractorDb(fixture, userId, (db) => db.query(sql, params as unknown as string[]));
      } catch (caught) {
        error = caught;
      }
      expect(error, `${label}: contractor-class write must error — pre-repair it succeeded`).not.toBeNull();
      expect(String((error as Error)?.message ?? error), `${label}: refusal must be a permission or policy refusal`).toMatch(/permission denied|row-level security|violates row-level/i);
    }
    // rollback-wrapped shape means nothing persisted regardless — prove the rows are byte-intact
    const intact = await systemDb(async (db) => {
      const r = await db.query<{ n: string }>(`select count(*)::text n from settlement_statements where contractor_id=$1 and status='posted'`, [fixture.contractorId]);
      return r.rows[0]!.n;
    });
    expect(intact).toBe('3');
  });

  it('SR-DP2-3: contractor DELETE fails on both tables', async () => {
    const fixture = await createStatementFixture(`del-${suffix()}`);
    const userId = await firstUser();
    for (const [label, sql, params] of [
      ['delete lines', `delete from settlement_lines where settlement_statement_id=$1`, [fixture.statementIds[0]]],
      ['delete statements', `delete from settlement_statements where contractor_id=$1`, [fixture.contractorId]]
    ] as const) {
      let error: unknown = null;
      try {
        await contractorDb(fixture, userId, (db) => db.query(sql, params as unknown as string[]));
      } catch (caught) {
        error = caught;
      }
      expect(error, `${label}: contractor-class delete must error`).not.toBeNull();
      expect(String((error as Error)?.message ?? error), `${label}: refusal must be a permission or policy refusal`).toMatch(/permission denied|row-level security|violates row-level/i);
    }
    const intact = await systemDb(async (db) => {
      const r = await db.query<{ n: string }>(`select count(*)::text n from settlement_lines sl join settlement_statements ss on ss.id=sl.settlement_statement_id where ss.contractor_id=$1`, [fixture.contractorId]);
      return r.rows[0]!.n;
    });
    expect(intact).toBe('12');
  });

  it('SR-DP2-4: contractor self-read visibility byte-exact — both failure directions guarded', async () => {
    const fixture = await createStatementFixture(`vis-${suffix()}`);
    const userId = await firstUser();
    // system-plane truth: exactly 3 statements / 12 lines exist for this contractor
    const truth = await systemDb(async (db) => {
      const s = await db.query<{ n: string }>(`select count(*)::text n from settlement_statements where contractor_id=$1`, [fixture.contractorId]);
      const l = await db.query<{ n: string }>(
        `select count(*)::text n from settlement_lines sl join settlement_statements ss on ss.id=sl.settlement_statement_id where ss.contractor_id=$1`,
        [fixture.contractorId]
      );
      return { statements: s.rows[0]!.n, lines: l.rows[0]!.n };
    });
    expect(truth).toEqual({ statements: '3', lines: '12' });
    // contractor-plane visibility: exactly the same counts — zero would mean over-narrowing, fewer/more means scoping damage
    const visible = await contractorDb(fixture, userId, async (db) => {
      const s = await db.query<{ n: string }>(`select count(*)::text n from settlement_statements where contractor_id=$1`, [fixture.contractorId]);
      const l = await db.query<{ n: string }>(
        `select count(*)::text n from settlement_lines sl join settlement_statements ss on ss.id=sl.settlement_statement_id where ss.contractor_id=$1`,
        [fixture.contractorId]
      );
      return { statements: s.rows[0]!.n, lines: l.rows[0]!.n };
    });
    expect(visible).toEqual(truth);
  });

  it('SR-DP2-5: management/system registry rows byte-unchanged — read_only reclassification touched exactly the contractor rows', async () => {
    const rows = await systemDb(async (db) => {
      const r = await db.query<{ table_name: string; actor_class: string; privilege_mode: string }>(
        `select table_name, actor_class, privilege_mode from runtime_table_privilege_policy where table_name in ('settlement_statements','settlement_lines') order by table_name, actor_class`
      );
      return r.rows;
    });
    const byKey = Object.fromEntries(rows.map((r) => [`${r.table_name}|${r.actor_class}`, r.privilege_mode]));
    expect(byKey['settlement_statements|contractor']).toBe('read_only');
    expect(byKey['settlement_lines|contractor']).toBe('read_only');
    // management/system modes untouched — the repair never weakened the lanes that legitimately mutate
    expect(byKey['settlement_statements|management']).toBe('legacy_mutable');
    expect(byKey['settlement_statements|system']).toBe('legacy_mutable');
    expect(byKey['settlement_lines|management']).toBe('legacy_mutable');
    expect(byKey['settlement_lines|system']).toBe('legacy_mutable');
  });

  it('SR-DP2-6: dispute channel unbroken — contractor insert into dispute events succeeds (legitimate contractor-write flow preserved)', async () => {
    const tag = `disp-${suffix()}`;
    const organizationId = await firstOrganization();
    const fixture = await systemDb(async (db) => {
      const contractor = await db.query<{ id: string }>(
        `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
        [organizationId, `Synthetic Write Depth ${tag}`]
      );
      const contractorId = contractor.rows[0]!.id;
      const statement = await db.query<{ id: string }>(
        `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,source_type,source_reference,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_recoupment_cap_cents,protected_floor_waterfall_proof,synthetic)
         values($1,$2,'2026-03-08','2026-03-14','draft',100000,0,77000,0,77000,'synthetic_test',$3,true,10000,10000,0,'[]'::jsonb,true) returning id`,
        [organizationId, contractorId, `${tag}-statement`]
      );
      const line = await db.query<{ id: string }>(
        `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,waterfall_tier)
         values($1,$2,'trailer_rental','partial collection',-2000,'synthetic trailer rental authorization',$3,'trailer_program_rent') returning id`,
        [organizationId, statement.rows[0]!.id, `${tag}-trailer`]
      );
      const deferral = await db.query<{ id: string }>(
        `insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,origin_settlement_line_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic)
         values($1,$2,$3,$4,'trailer_rental','trailer_program_rent','deferral','synthetic trailer rental authorization',5000,$5,true) returning id`,
        [organizationId, contractorId, statement.rows[0]!.id, line.rows[0]!.id, `${tag}-deferral`]
      );
      await db.query(`update settlement_statements set status='posted' where id=$1`, [statement.rows[0]!.id]);
      return { organizationId, contractorId, deferralId: deferral.rows[0]!.id };
    });
    const userId = await firstUser();
    const inserted = await withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, contractorId: fixture.contractorId, userId }, async (db) => {
      const r = await db.query<{ id: string }>(
        `insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,determination_outcome,reason,source_reference,synthetic)
         values($1,$2,$3,'disputed_frozen',null,'write-depth tranche dispute-channel preservation probe',$4,true) returning id`,
        [fixture.organizationId, fixture.contractorId, fixture.deferralId, `${tag}-initiation`]
      );
      return r.rows[0]!.id;
    });
    expect(inserted).toBeTruthy();
  });

  it('SR-DP2-7a: grant plane byte-exact — pg_class relacl shows SELECT only for contractor on both tables', async () => {
    // pg_catalog, not information_schema: role_table_grants visibility is restricted by the querying
    // role's membership, while pg_class.relacl is world-readable catalog truth — the same plane the
    // realignment machinery derives.
    const grants = await systemDb(async (db) => {
      const r = await db.query<{ table_name: string; privileges: string }>(
        `select c.relname table_name, string_agg(a.privilege_type, ',' order by a.privilege_type) privileges
           from pg_class c
           join pg_namespace n on n.oid=c.relnamespace
           cross join lateral aclexplode(c.relacl) a
           join pg_roles grantee on grantee.oid=a.grantee
          where n.nspname='public'
            and c.relname in ('settlement_lines','settlement_statements')
            and grantee.rolname='lpos_runtime_contractor'
          group by c.relname order by c.relname`
      );
      return r.rows;
    });
    expect(grants).toEqual([
      { table_name: 'settlement_lines', privileges: 'SELECT' },
      { table_name: 'settlement_statements', privileges: 'SELECT' }
    ]);
  });

  it('SR-DP2-7b: repair is registry-shaped — migration bytes carry no direct GRANT/REVOKE manipulation and no RLS policy bytes', async () => {
    const fs = await import('node:fs');
    const migration = fs.readFileSync('db/migrations/0290_settlement_write_depth_classification.sql', 'utf8');
    // the only privilege-affecting operation is the registry update + governed realignment —
    // no direct grant manipulation outside the registry machinery (the align function's internal
    // grants are the machinery, not the migration's bytes)
    expect(migration).not.toMatch(/^\s*grant\s/gim);
    expect(migration).not.toMatch(/^\s*revoke\s/gim);
    // RLS row scoping untouched: no policy bytes at all
    expect(migration).not.toMatch(/create policy|alter policy|drop policy/i);
    expect(migration).not.toMatch(/settlement_statements_tenant_contractor_isolation/i);
    // the registry update targets exactly the two contractor rows
    expect(migration).toMatch(/table_name in \('settlement_statements','settlement_lines'\)/);
    expect(migration).toMatch(/actor_class='contractor'/);
  });

  it('SR-DP2-8: arrangement census — zero test/seed paths arrange settlement-table writes through contractor-class connections', async () => {
    // Census method, byte-verified at repair ref: a write counts as a contractor-arrangement defect
    // only when the nearest PRECEDING actor-lane marker is contractor — writes in systemDb/management
    // fixtures are legitimate arrangement through the lanes that remain writable. Manual byte-check
    // of every pairing file at repair ref: ancillary-settlement-cycle, database-foundation,
    // settlement-protected-floor-waterfall-db, settlement-tractor-payment-linkage — ALL writes
    // system-lane fixtures or system-lane refusal probes (tractor-payment's in-window write is
    // actorType:'system' byte-exact). This file itself is excluded: its contractor-paired writes
    // are the refusal probes under test, not arrangement.
    const fs = await import('node:fs');
    const path = await import('node:path');
    const offenders: string[] = [];
    for (const file of fs.readdirSync('tests/unit').filter((f) => f.endsWith('.test.ts') && f !== 'settlement-write-depth-classification.test.ts')) {
      const source = fs.readFileSync(path.join('tests/unit', file), 'utf8');
      const writeRe = /(insert into|update|delete from)\s+settlement_(statements|lines)/gi;
      let match: RegExpExecArray | null;
      while ((match = writeRe.exec(source)) !== null) {
        const before = source.slice(0, match.index);
        const laneMarks = [...before.matchAll(/actorType:\s*'(contractor|system|management|anonymous)'/g)];
        const systemDbMarks = [...before.matchAll(/systemDb\(/g)];
        const lastLane = laneMarks.length ? laneMarks[laneMarks.length - 1] : null;
        const lastSystemDb = systemDbMarks.length ? systemDbMarks[systemDbMarks.length - 1] : null;
        const nearestLanePos = lastLane ? lastLane.index ?? 0 : -1;
        const nearestSystemPos = lastSystemDb ? lastSystemDb.index ?? 0 : -1;
        const nearestIsContractor = lastLane?.[1] === 'contractor' && nearestLanePos > nearestSystemPos;
        if (nearestIsContractor) {
          offenders.push(`${file}:${match[0]}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it('management write path behaviorally unbroken — system-lane fixture insertion succeeded throughout this suite', async () => {
    // Every fixture in this suite inserted statements+lines through systemDb — the management/system
    // write lanes. Their success across the suite IS the behavioral non-regression evidence; this
    // atom makes the assertion explicit with a fresh write+read roundtrip.
    const fixture = await createStatementFixture(`mgmt-${suffix()}`);
    const row = await systemDb(async (db) => {
      const r = await db.query<{ status: string; net: number }>(
        `select status, net_settlement_cents net from settlement_statements where id=$1`,
        [fixture.statementIds[0]]
      );
      return r.rows[0]!;
    });
    expect(row.status).toBe('posted');
    expect(Number(row.net)).toBe(72000);
  });
});
