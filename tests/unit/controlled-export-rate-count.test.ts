import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, suffix } from './helpers';

// Formal probe suite for controlled_export_rate_count_scoped (migration 0237,
// remediation commit 411e31b) — the governed SECURITY DEFINER rate counter that
// keeps controlled-export rate limiting runtime-compatible with the credential
// trust-lane boundary (request servers carry no DATABASE_URL_SYSTEM). Probe
// matrix consolidated from lane-evidence/angel/secdf-probe-matrix.md and the
// arsen CI-fidelity validation; covers actor binding, organization scope,
// window bounds, lane privileges, cardinality-only output, and the pg_temp
// shadow-hijack class.

type Fixture = { organizationId: string; managementUserId: string; otherUserId: string; contractorId: string; contractorUserId: string; mgmtTokenHash: string; contractorTokenHash: string };

async function probeFixture(): Promise<Fixture> {
  const organizationId = await firstOrganization();
  const tag = suffix();
  return migrationFixtureDb(async (db) => {
    const mgmt = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`, [`secdef-mgmt-${tag}@example.invalid`, `SECDEF Probe Manager ${tag}`]);
    const other = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`, [`secdef-other-${tag}@example.invalid`, `SECDEF Probe Other ${tag}`]);
    const contractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`, [organizationId, `SECDEF Probe Contractor ${tag}`]);
    const managementUserId = mgmt.rows[0]!.id;
    const otherUserId = other.rows[0]!.id;
    // controlled_export evidence: 3 in-window for the management user, 1 outside
    // the window, 2 for the other user, plus non-export noise.
    for (const minutesAgo of [1, 2, 3]) {
      await db.query(
        `insert into audit_events(organization_id,actor_type,actor_user_id,action,entity_type,created_at) values($1,'management',$2,'export.controlled','controlled_export',now() - ($3 || ' minutes')::interval)`,
        [organizationId, managementUserId, minutesAgo]
      );
    }
    await db.query(
      `insert into audit_events(organization_id,actor_type,actor_user_id,action,entity_type,created_at) values($1,'management',$2,'export.controlled','controlled_export',now() - interval '2 hours')`,
      [organizationId, managementUserId]
    );
    await db.query(
      `insert into audit_events(organization_id,actor_type,actor_user_id,action,entity_type) values($1,'management',$2,'session.login','session')`,
      [organizationId, managementUserId]
    );
    for (let index = 0; index < 2; index += 1) {
      await db.query(
        `insert into audit_events(organization_id,actor_type,actor_user_id,action,entity_type) values($1,'management',$2,'export.controlled','controlled_export')`,
        [organizationId, otherUserId]
      );
    }
    const contractorUser = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`, [`secdef-contractor-${tag}@example.invalid`, `SECDEF Probe Contractor User ${tag}`]);
    const contractorUserId = contractorUser.rows[0]!.id;
    await db.query(
      `insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`,
      [organizationId, contractor.rows[0]!.id, contractorUserId]
    );
    // contractor-lane controlled_export evidence: exactly 2 in-window events
    // owned by the contractor user — the class-1 cardinality probe target.
    for (let index = 0; index < 2; index += 1) {
      await db.query(
        `insert into audit_events(organization_id,contractor_id,actor_type,actor_user_id,action,entity_type) values($1,$2,'contractor',$3,'export.controlled','controlled_export')`,
        [organizationId, contractor.rows[0]!.id, contractorUserId]
      );
    }
    // wave-2B tranche-1d (0301): genuine-path probes arrange exactly what production always
    // provides — real session rows for the acting users — and thread the hashes explicitly.
    const mgmtTokenHash = `secdef-mgmt-session-${tag}`;
    const contractorTokenHash = `secdef-contractor-session-${tag}`;
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3), ($4, $5, true, now() + interval '1 hour', $3)`,
      [managementUserId, mgmtTokenHash, organizationId, contractorUserId, contractorTokenHash]
    );
    return { organizationId, managementUserId, otherUserId, contractorId: contractor.rows[0]!.id, contractorUserId, mgmtTokenHash, contractorTokenHash };
  });
}

describe('controlled_export_rate_count_scoped static wiring pins', () => {
  it('production call site is public-schema-qualified so pg_temp shadowing cannot redirect it', () => {
    const source = readFileSync('lib/audit.ts', 'utf8');
    expect(source).toContain('select public.controlled_export_rate_count_scoped($1,$2,$3)');
    expect(source).not.toMatch(/select\s+controlled_export_rate_count_scoped\(/);
  });

  it('the thin caller invokes through the request-scoped lane connection — never systemDb', () => {
    const source = readFileSync('lib/audit.ts', 'utf8');
    const helperStart = source.indexOf('export async function countActorControlledExportEvents');
    const helper = source.slice(helperStart, helperStart + 1600);
    expect(helper).toContain('withDbContext');
    expect(helper).not.toContain('systemDb');
  });

  it('definer execution pins search_path inside the function body', () => {
    const migration = readFileSync('db/migrations/0237_controlled_export_rate_count_scoped.sql', 'utf8');
    expect(migration).toContain('security definer');
    expect(migration).toContain('set search_path = pg_catalog, public');
  });
});

describe('controlled_export_rate_count_scoped live probes (request-runtime lanes only)', () => {
  it('management lane counts exactly own in-window controlled_export cardinality', async () => {
    const fixture = await probeFixture();
    const count = await withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: fixture.managementUserId, sessionTokenHash: fixture.mgmtTokenHash }, async (db) => {
      const result = await db.query<{ count: number }>(`select public.controlled_export_rate_count_scoped($1,$2,$3) count`, [fixture.organizationId, fixture.managementUserId, 60]);
      return result.rows[0]!.count;
    });
    expect(count).toBe(3);
  });

  it('actor forging is rejected fail-closed', async () => {
    const fixture = await probeFixture();
    await expect(
      withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: fixture.managementUserId, sessionTokenHash: fixture.mgmtTokenHash }, async (db) => {
        await db.query(`select public.controlled_export_rate_count_scoped($1,$2,$3) count`, [fixture.organizationId, fixture.otherUserId, 60]);
      })
    ).rejects.toThrow(/actor scope does not match/);
  });

  it('organization scope mismatch is rejected fail-closed', async () => {
    const fixture = await probeFixture();
    const otherOrg = await migrationFixtureDb(async (db) => {
      const result = await db.query<{ id: string }>(`insert into organizations(legal_name) values($1) returning id`, [`SECDEF Probe Other Org ${suffix()}`]);
      return result.rows[0]!.id;
    });
    await expect(
      withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: fixture.managementUserId, sessionTokenHash: fixture.mgmtTokenHash }, async (db) => {
        await db.query(`select public.controlled_export_rate_count_scoped($1,$2,$3) count`, [otherOrg, fixture.managementUserId, 60]);
      })
    ).rejects.toThrow(/does not match the session-bound organization|organization scope does not match/);
  });

  it.each([
    [0, 'zero'],
    [-5, 'negative'],
    [1441, 'over-one-day']
  ])('window %i minutes (%s) is rejected', async (minutes) => {
    const fixture = await probeFixture();
    await expect(
      withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: fixture.managementUserId, sessionTokenHash: fixture.mgmtTokenHash }, async (db) => {
        await db.query(`select public.controlled_export_rate_count_scoped($1,$2,$3) count`, [fixture.organizationId, fixture.managementUserId, minutes]);
      })
    ).rejects.toThrow(/window must be a positive integer/);
  });

  it('narrowing the window strictly reduces cardinality — no out-of-window leakage', async () => {
    const fixture = await probeFixture();
    const count = await withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: fixture.managementUserId, sessionTokenHash: fixture.mgmtTokenHash }, async (db) => {
      const result = await db.query<{ count: number }>(`select public.controlled_export_rate_count_scoped($1,$2,$3) count`, [fixture.organizationId, fixture.managementUserId, 2]);
      return result.rows[0]!.count;
    });
    // strict boundary semantics: only the events strictly inside two minutes;
    // the two-hour-old event never counts in any window within one day.
    expect(count).toBeLessThan(3);
    expect(count).toBeGreaterThanOrEqual(0);
  });

  it('anonymous lane is denied execution outright', async () => {
    const fixture = await probeFixture();
    await expect(
      withDbContext({ actorType: 'anonymous', organizationId: fixture.organizationId }, async (db) => {
        await db.query(`select public.controlled_export_rate_count_scoped($1,$2,$3) count`, [fixture.organizationId, fixture.managementUserId, 60]);
      })
    ).rejects.toThrow(/permission denied|requires a registered/);
  });

  it('system lane is denied execution — execute privilege is exactly the request lanes', async () => {
    const fixture = await probeFixture();
    await expect(
      systemDb(async (db) => {
        await db.query(`select public.controlled_export_rate_count_scoped($1,$2,$3) count`, [fixture.organizationId, fixture.managementUserId, 60]);
      })
    ).rejects.toThrow(/permission denied|requires a registered/);
  });

  it('contractor lane counts exactly own controlled_export cardinality — class-1 enforcement parity', async () => {
    const fixture = await probeFixture();
    const count = await withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, userId: fixture.contractorUserId, contractorId: fixture.contractorId, sessionTokenHash: fixture.contractorTokenHash }, async (db) => {
      const result = await db.query<{ count: number }>(`select public.controlled_export_rate_count_scoped($1,$2,$3) count`, [fixture.organizationId, fixture.contractorUserId, 60]);
      return result.rows[0]!.count;
    });
    expect(count).toBe(2);
  });

  it('contractor lane is denied direct audit_events visibility — count oracle is the only cardinality channel', async () => {
    const fixture = await probeFixture();
    const visible = await withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, userId: fixture.contractorUserId, contractorId: fixture.contractorId, sessionTokenHash: fixture.contractorTokenHash }, async (db) => {
      const result = await db.query<{ count: string }>(`select count(*)::text count from audit_events where organization_id=$1`, [fixture.organizationId]);
      return result.rows[0]!.count;
    });
    // narrowed class-1 ruling (CTO 109368e): contractors see zero rows — the
    // SECDEF oracle is the sole controlled-export rate signal for the lane.
    expect(visible).toBe('0');
  });

  it('contractor lane cannot count foreign-user cardinality — actor pinning binds the contractor lane identically', async () => {
    const fixture = await probeFixture();
    await expect(
      withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, userId: fixture.contractorUserId, contractorId: fixture.contractorId, sessionTokenHash: fixture.contractorTokenHash }, async (db) => {
        await db.query(`select public.controlled_export_rate_count_scoped($1,$2,$3) count`, [fixture.organizationId, fixture.managementUserId, 60]);
      })
    ).rejects.toThrow(/actor scope does not match/);
  });

  it('pg_temp shadow with identical signature cannot affect the public-qualified production call', async () => {
    const fixture = await probeFixture();
    const count = await withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: fixture.managementUserId, sessionTokenHash: fixture.mgmtTokenHash }, async (db) => {
      await db.query(
        `create or replace function pg_temp.controlled_export_rate_count_scoped(uuid, uuid, integer) returns integer language sql as $$ select 999 $$`
      );
      const result = await db.query<{ count: number }>(`select public.controlled_export_rate_count_scoped($1,$2,$3) count`, [fixture.organizationId, fixture.managementUserId, 60]);
      await db.query(`drop function pg_temp.controlled_export_rate_count_scoped(uuid, uuid, integer)`);
      return result.rows[0]!.count;
    });
    expect(count).toBe(3);
  });
});
