import '../load-env-helper';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { PoolClient, QueryResultRow } from 'pg';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { suffix } from './helpers';

const projectionIdentity = 'public.admin_identity_console_projection(text, uuid)';
const projectionCall = 'select * from admin_identity_console_projection($1,$2)';

type ConsoleRoleRow = {
  role_row_id: string;
  role_code: string;
  is_revoked: boolean;
};

type ConsoleRow = {
  user_id: string;
  email: string;
  full_name: string;
  status: string;
  mfa_required: boolean;
  mfa_enabled: boolean;
  membership_status: string;
  role_codes: string | null;
  role_rows: ConsoleRoleRow[];
};

type Fixture = {
  organizationId: string;
  otherOrganizationId: string;
  callerUserId: string;
  targetUserId: string;
  otherOrganizationUserId: string;
  unprivilegedSessionHash: string;
  revokedRoleSessionHash: string;
  inactiveMembershipSessionHash: string;
  inactiveUserSessionHash: string;
  sessionHash: string;
  unverifiedMfaSessionHash: string;
  revokedSessionHash: string;
};

function management<T extends QueryResultRow>(organizationId: string, sql: string, params: unknown[] = []) {
  return withDbContext({ actorType: 'management', organizationId }, async (db) => db.query<T>(sql, params));
}

function withActor<T extends QueryResultRow>(actorType: 'anonymous' | 'contractor' | 'system', sql: string, params: unknown[] = []) {
  return withDbContext({ actorType }, async (db) => db.query<T>(sql, params));
}

async function insertUser(db: PoolClient, input: { organizationId: string; email: string; fullName: string; status?: string; membershipStatus?: string }) {
  const user = await db.query<{ id: string }>(
    `insert into users(email,full_name,status,password_hash)
     values($1,$2,$3,'fixture-password-hash-never-returned') returning id`,
    [input.email, input.fullName, input.status ?? 'active']
  );
  await db.query(
    `insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,$3)`,
    [input.organizationId, user.rows[0]!.id, input.membershipStatus ?? 'active']
  );
  return user.rows[0]!.id;
}

async function insertRole(db: PoolClient, organizationId: string, userId: string, roleCode: string, revoked = false) {
  await db.query(
    `insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id,revoked_at)
     values($1,$2,$3,'organization',$1,$4)`,
    [organizationId, userId, roleCode, revoked ? new Date().toISOString() : null]
  );
}

async function insertSession(db: PoolClient, userId: string, mfaVerified = true, revoked = false) {
  const sessionHash = randomBytes(32).toString('hex');
  await db.query(
    `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,revoked_at)
     values($1,$2,$3,now()+interval '1 hour',$4)`,
    [userId, sessionHash, mfaVerified, revoked ? new Date().toISOString() : null]
  );
  return sessionHash;
}

async function createFixture(): Promise<Fixture> {
  const unique = suffix();
  return migrationFixtureDb(async (db) => {
    const organization = await db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`,
      [`Synthetic Admin Projection Org ${unique}`]
    );
    const otherOrganization = await db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`,
      [`Synthetic Admin Projection Other Org ${unique}`]
    );
    const organizationId = organization.rows[0]!.id;
    const otherOrganizationId = otherOrganization.rows[0]!.id;

    const callerUserId = await insertUser(db, {
      organizationId,
      email: `synthetic.adminproj.caller.${unique}@example.invalid`,
      fullName: 'Synthetic Admin Projection Caller'
    });
    await insertRole(db, organizationId, callerUserId, 'company_owner');
    await db.query(`update users set mfa_required=true where id=$1`, [callerUserId]);

    const unprivilegedUserId = await insertUser(db, {
      organizationId,
      email: `synthetic.adminproj.unprivileged.${unique}@example.invalid`,
      fullName: 'Synthetic Admin Projection Unprivileged'
    });
    await insertRole(db, organizationId, unprivilegedUserId, 'accounting');

    const revokedRoleUserId = await insertUser(db, {
      organizationId,
      email: `synthetic.adminproj.revokedcaller.${unique}@example.invalid`,
      fullName: 'Synthetic Admin Projection Revoked Caller'
    });
    await insertRole(db, organizationId, revokedRoleUserId, 'company_owner', true);

    const inactiveMembershipUserId = await insertUser(db, {
      organizationId,
      email: `synthetic.adminproj.inactivemember.${unique}@example.invalid`,
      fullName: 'Synthetic Admin Projection Inactive Member',
      membershipStatus: 'removed'
    });
    await insertRole(db, organizationId, inactiveMembershipUserId, 'company_owner');

    const inactiveUserId = await insertUser(db, {
      organizationId,
      email: `synthetic.adminproj.inactiveuser.${unique}@example.invalid`,
      fullName: 'Synthetic Admin Projection Inactive User',
      status: 'suspended'
    });
    await insertRole(db, organizationId, inactiveUserId, 'company_owner');

    const targetUserId = await insertUser(db, {
      organizationId,
      email: `synthetic.adminproj.target.${unique}@example.invalid`,
      fullName: 'Synthetic Admin Projection Target'
    });
    await insertRole(db, organizationId, targetUserId, 'compliance');
    await insertRole(db, organizationId, targetUserId, 'accounting', true);
    await insertRole(db, otherOrganizationId, targetUserId, 'company_owner');

    const otherOrganizationUserId = await insertUser(db, {
      organizationId: otherOrganizationId,
      email: `synthetic.adminproj.other.${unique}@example.invalid`,
      fullName: 'Synthetic Admin Projection Other'
    });
    await insertRole(db, otherOrganizationId, otherOrganizationUserId, 'company_owner');

    const sessionHash = await insertSession(db, callerUserId);
    const unverifiedMfaSessionHash = await insertSession(db, callerUserId, false);
    const revokedSessionHash = await insertSession(db, callerUserId, true, true);
    const unprivilegedSessionHash = await insertSession(db, unprivilegedUserId);
    const revokedRoleSessionHash = await insertSession(db, revokedRoleUserId);
    const inactiveMembershipSessionHash = await insertSession(db, inactiveMembershipUserId);
    const inactiveUserSessionHash = await insertSession(db, inactiveUserId);

    return {
      organizationId,
      otherOrganizationId,
      callerUserId,
      targetUserId,
      otherOrganizationUserId,
      unprivilegedSessionHash,
      revokedRoleSessionHash,
      inactiveMembershipSessionHash,
      inactiveUserSessionHash,
      sessionHash,
      unverifiedMfaSessionHash,
      revokedSessionHash
    };
  });
}

describe('migration 0229 administration identity console projection', () => {
  it('adds exactly one governed function with management-only execution policy', async () => {
    const migration = readFileSync('db/migrations/0229_auth_admin_identity_console_projection.sql', 'utf8');
    expect(migration.match(/create or replace function\s+admin_identity_console_projection/g)).toHaveLength(1);
    expect(migration.match(/create or replace function/g)).toHaveLength(1);

    const registry = await systemDb(async (db) => db.query<{
      function_identity: string;
      allow_runtime_execute: boolean;
      allow_management_execute: boolean;
      allow_contractor_execute: boolean;
      allow_system_execute: boolean;
      allow_anonymous_execute: boolean;
    }>(
      `select function_identity,allow_runtime_execute,allow_management_execute,allow_contractor_execute,allow_system_execute,allow_anonymous_execute
         from runtime_security_definer_function_policy where function_identity=$1`,
      [projectionIdentity]
    ));
    expect(registry.rows).toEqual([{
      function_identity: projectionIdentity,
      allow_runtime_execute: false,
      allow_management_execute: true,
      allow_contractor_execute: false,
      allow_system_execute: false,
      allow_anonymous_execute: false
    }]);

    for (const actorType of ['anonymous', 'contractor', 'system'] as const) {
      await expect(
        withActor(actorType, projectionCall, [null, null]),
        `${actorType} execute`
      ).rejects.toThrow(/permission denied for function/);
    }
    const managementExecute = await management(randomBytes(16).toString('hex'), projectionCall, [null, null]);
    expect(managementExecute.rows).toEqual([]);
  });

  it('returns exact least-privilege columns, scoped roles, and no secret material', async () => {
    const fixture = await createFixture();
    const result = await management<ConsoleRow>(fixture.organizationId, projectionCall, [fixture.sessionHash, fixture.organizationId]);
    expect(result.rows.length).toBeGreaterThan(0);
    for (const row of result.rows) {
      expect(Object.keys(row)).toEqual(['user_id', 'email', 'full_name', 'status', 'mfa_required', 'mfa_enabled', 'membership_status', 'role_codes', 'role_rows']);
    }
    expect(result.rows.map((row) => row.user_id)).toContain(fixture.callerUserId);
    expect(result.rows.map((row) => row.user_id)).not.toContain(fixture.otherOrganizationUserId);

    const target = result.rows.find((row) => row.user_id === fixture.targetUserId);
    expect(target).toBeDefined();
    expect(target).toMatchObject({
      email: expect.stringContaining('@example.invalid'),
      full_name: 'Synthetic Admin Projection Target',
      status: 'active',
      membership_status: 'active',
      role_codes: 'compliance'
    });
    expect(target!.role_rows).toHaveLength(2);
    for (const roleRow of target!.role_rows) expect(Object.keys(roleRow).sort()).toEqual(['is_revoked', 'role_code', 'role_row_id']);
    expect(target!.role_rows.find((row) => row.role_code === 'compliance')?.is_revoked).toBe(false);
    expect(target!.role_rows.find((row) => row.role_code === 'accounting')?.is_revoked).toBe(true);
    expect(target!.role_rows.some((row) => row.role_code === 'company_owner')).toBe(false);
    expect(JSON.stringify(result.rows)).not.toMatch(/password_hash|session_token_hash|secret_ciphertext|token_hash|fixture-password-hash-never-returned|\$2a\$/);
  });

  it('fails closed with empty rows for missing permission, invalid session, cross-tenant scope, MFA, or revocation', async () => {
    const fixture = await createFixture();
    const cases = [
      ['permission absent', fixture.unprivilegedSessionHash, fixture.organizationId],
      ['caller role revoked', fixture.revokedRoleSessionHash, fixture.organizationId],
      ['caller membership inactive', fixture.inactiveMembershipSessionHash, fixture.organizationId],
      ['caller user inactive', fixture.inactiveUserSessionHash, fixture.organizationId],
      ['invalid token', randomBytes(32).toString('hex'), fixture.organizationId],
      ['cross-tenant organization', fixture.sessionHash, fixture.otherOrganizationId],
      ['MFA required but unverified', fixture.unverifiedMfaSessionHash, fixture.organizationId],
      ['revoked session', fixture.revokedSessionHash, fixture.organizationId]
    ] as const;
    for (const [label, tokenHash, organizationId] of cases) {
      const result = await management(fixture.organizationId, projectionCall, [tokenHash, organizationId]);
      expect(result.rows, label).toEqual([]);
    }
  });
});
