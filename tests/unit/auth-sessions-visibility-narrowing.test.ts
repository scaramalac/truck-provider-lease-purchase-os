import '../load-env-helper';
import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';

type Db = Pick<PoolClient, 'query'>;

async function firstOrganization() {
  const rows = await migrationFixtureDb(async (db) => db.query<{ id: string }>(`select id from organizations order by created_at limit 1`));
  return rows.rows[0]!.id;
}

// wave-2B tranche-2c (0303): auth_sessions direct lane access is revoked — session token
// hashes are no longer lane-readable, closing the stolen-hash assertion residual carried
// by the five conversion tranches. These atoms verify the narrowing holds at injection
// depth while the definer-mediated session lifecycle and the MFA enforcement chain
// continue exactly as before.
describe('auth_sessions visibility narrowing (tranche-2c)', () => {
  it('refuses direct lane reads of auth_sessions at injection depth in every runtime lane', async () => {
    const organizationId = await firstOrganization();
    for (const actorType of ['management', 'contractor'] as const) {
      await expect(withDbContext({ actorType, organizationId }, async (db: Db) => db.query(
        `select session_token_hash from auth_sessions limit 1`
      ))).rejects.toThrow(/permission denied/i);
      await expect(withDbContext({ actorType, organizationId }, async (db: Db) => db.query(
        `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at)
         select id, 'forged-' || id, true, now() + interval '1 hour' from users limit 1`
      ))).rejects.toThrow(/permission denied/i);
    }
  });

  it('catalog-pins the narrowed grant posture: no runtime lane holds any auth_sessions privilege', async () => {
    const posture = await systemDb(async (db) => db.query<{ role_name: string }>(
      `select grantee role_name from information_schema.table_privileges
        where table_name='auth_sessions' and grantee in ('lpos_runtime_anonymous','lpos_runtime_management','lpos_runtime_contractor','lpos_runtime_system')`
    ));
    expect(posture.rows).toEqual([]);
  });

  it('definer-mediated session resolution continues: auth_session_bound_user_id resolves inside a genuine session', async () => {
    const organizationId = await firstOrganization();
    const user = await migrationFixtureDb(async (db) => {
      const inserted = await db.query<{ id: string }>(
        `insert into users(email,full_name,status) values($1,'Narrowing Probe','active') returning id`,
        [`narrowing-${randomUUID()}@example.invalid`]
      );
      const id = inserted.rows[0]!.id;
      await db.query(`insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active') on conflict do nothing`, [organizationId, id]);
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'accounting','organization',$1) on conflict do nothing`, [organizationId, id]);
      await db.query(
        `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
         values ($1, $2, true, now() + interval '1 hour', $3)`,
        [id, `narrowing-session-${id}`, organizationId]
      );
      return id;
    });
    const bound = await withDbContext({ actorType: 'management', organizationId, userId: user, sessionTokenHash: `narrowing-session-${user}` }, async (db) => db.query<{ bound: string }>(
      `select public.app_session_bound_user_id() bound`
    ));
    expect(bound.rows[0]!.bound).toBe(user);
  });

  it('MFA enforcement chain survives: non-contractor role assignment still forces re-verification', async () => {
    const organizationId = await firstOrganization();
    const probe = await migrationFixtureDb(async (db) => {
      const inserted = await db.query<{ id: string }>(
        `insert into users(email,full_name,status,mfa_required) values($1,'MFA Chain Probe','active',false) returning id`,
        [`mfa-chain-${randomUUID()}@example.invalid`]
      );
      return inserted.rows[0]!.id;
    });
    // Lane-mediated role assignment fires enforce_noncontractor_role_mfa (now security
    // definer post-0303) — the fixed-shape protective mutation must still land.
    await systemDb(async (db) => db.query(
      `insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active') on conflict do nothing`, [organizationId, probe]
    ));
    await systemDb(async (db) => db.query(
      `insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'compliance','organization',$1)`, [organizationId, probe]
    ));
    // Verification read through the arrangement lane: users carries runtime RLS scoping,
    // and the atom measures the trigger's mutation, not lane read posture.
    const state = await migrationFixtureDb(async (db) => db.query<{ mfa_required: boolean }>(
      `select mfa_required from users where id=$1`, [probe]
    ));
    expect(state.rows[0]!.mfa_required).toBe(true);
  });
});
