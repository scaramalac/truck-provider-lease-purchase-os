import '../load-env-helper';
import type { PoolClient } from 'pg';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, firstUser, suffix } from './helpers';

type Db = Pick<PoolClient, 'query'>;

// REAL-002 regression atoms (wave-2C lane real002-step-up-attempts-binding, migration 0308).
// Pre-repair the auth_step_up_attempts management SELECT policy compared organization_id to
// the caller-assertable app.organization_id GUC (0293:63-65) — cross-tenant attempt
// telemetry at injection depth. Post-repair the comparison reads the server-side session
// binding. These atoms verify every polarity at injection depth.

async function arrangeSession(organizationId: string, userId: string, tokenHash: string) {
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3)`,
      [userId, tokenHash, organizationId]
    );
  });
}

async function arrangeAttempt(organizationId: string, userId: string, tag: string) {
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into auth_step_up_attempts(organization_id, user_id, action_class, success, throttled, failure_species)
       values ($1, $2, 'financial_approval', false, false, 'invalid_code')`,
      [organizationId, userId]
    );
  });
  return tag;
}

async function secondOrganization(tag: string) {
  return migrationFixtureDb(async (db) =>
    (await db.query<{ id: string }>(
      `insert into organizations(legal_name, organization_type) values($1, 'carrier') returning id`,
      [`REAL-002 foreign tenant ${tag}`]
    )).rows[0]!.id
  );
}

describe('REAL-002 auth_step_up_attempts session-bound SELECT rebind (0308)', () => {
  it('zero-context management SELECT returns zero rows even with the organization GUC forged to the victim tenant', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    await arrangeAttempt(organizationId, userId, 'zero-context');

    // Bare management lane with app.organization_id forged to the victim tenant and no
    // session binding: pre-repair this read the victim attempt telemetry; post-repair the
    // session-bound comparison is null and every row is invisible.
    const rows = await withDbContext({ actorType: 'management', organizationId }, async (db: Db) =>
      db.query<{ id: string }>(`select id from auth_step_up_attempts`)
    );
    expect(rows.rows).toHaveLength(0);
  });

  it('foreign-tenant telemetry stays invisible inside a genuine session even with the GUC forged across tenants', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const foreignOrgId = await secondOrganization(tag);
    const userId = await firstUser();
    await arrangeAttempt(organizationId, userId, 'own');
    // Foreign-tenant attempt evidence arranged directly at the owner plane. The victim
    // row references the same user id only for fixture economy — tenancy is the axis.
    await arrangeAttempt(foreignOrgId, userId, 'foreign');

    const tokenHash = `real002-${tag}`;
    await arrangeSession(organizationId, userId, tokenHash);

    // Genuine session in the home tenant, but the caller-controlled GUC forged to the
    // victim tenant: pre-repair the policy followed the GUC and exposed the victim rows.
    const rows = await withDbContext(
      { actorType: 'management', organizationId: foreignOrgId, sessionTokenHash: tokenHash },
      async (db: Db) => db.query<{ organization_id: string }>(`select organization_id::text from auth_step_up_attempts`)
    );
    for (const row of rows.rows) {
      expect(row.organization_id, 'no foreign-tenant attempt telemetry may leak').not.toBe(foreignOrgId);
    }
    expect(rows.rows.every((row) => row.organization_id === organizationId)).toBe(true);
  });

  it('genuine management session-scoped SELECT still reads own-tenant rows', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    await arrangeAttempt(organizationId, userId, 'genuine');
    const tokenHash = `real002-genuine-${tag}`;
    await arrangeSession(organizationId, userId, tokenHash);

    const rows = await withDbContext(
      { actorType: 'management', organizationId, sessionTokenHash: tokenHash },
      async (db: Db) => db.query<{ id: string }>(`select id from auth_step_up_attempts where organization_id = $1`, [organizationId])
    );
    expect(rows.rows.length, 'own-tenant attempt evidence must remain defender-legible').toBeGreaterThanOrEqual(1);
  });

  it('defender write/count definer paths remain green in the genuine management lane', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const tokenHash = `real002-definer-${tag}`;
    await arrangeSession(organizationId, userId, tokenHash);

    const recorded = await withDbContext(
      { actorType: 'management', organizationId, sessionTokenHash: tokenHash, userId },
      async (db: Db) => {
        const insert = await db.query<{ id: string }>(
          `select public.step_up_record_attempt_scoped($1,$2,'financial_approval',false,false,'invalid_code') as id`,
          [organizationId, userId]
        );
        const count = await db.query<{ count: number }>(
          `select public.step_up_recent_failure_count_scoped($1,$2,'financial_approval',15) as count`,
          [organizationId, userId]
        );
        return { id: insert.rows[0]!.id, count: count.rows[0]!.count };
      }
    );
    expect(recorded.id).toBeTruthy();
    expect(recorded.count, 'governed failure cardinality must observe the row the governed recorder just wrote').toBeGreaterThanOrEqual(1);
  });

  it('catalog-pins the rebound policy shape: session-bound comparison, no mutable GUC reader', async () => {
    const policy = await systemDb(async (db) => db.query<{ definition: string }>(
      `select pg_get_expr(polqual, polrelid) as definition
         from pg_policy
        where polname = 'auth_step_up_attempts_management_org_read'
          and polrelid = 'public.auth_step_up_attempts'::regclass`
    ));
    expect(policy.rows).toHaveLength(1);
    const definition = policy.rows[0]!.definition;
    expect(definition).toContain('app_session_bound_organization_id');
    expect(definition).not.toContain('app_current_organization_id');
    expect(definition).toContain('management');
  });
});
