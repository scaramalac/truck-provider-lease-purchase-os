import '../load-env-helper';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { PoolClient, QueryResultRow } from 'pg';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { suffix } from './helpers';

type Fixture = {
  organizationId: string;
  otherOrganizationId: string;
  callerUserId: string;
  targetUserId: string;
  inactiveUserId: string;
  inactiveMembershipUserId: string;
  revokedRoleUserId: string;
  crossOrgRoleUserId: string;
  complianceUserId: string;
  contractorOnlyUserId: string;
  sessionHash: string;
  contractorOnlySessionHash: string;
  unverifiedMfaSessionHash: string;
};

function management<T extends QueryResultRow>(organizationId: string, sql: string, params: unknown[] = []) {
  return withDbContext({ actorType: 'management', organizationId }, async (db) => db.query<T>(sql, params));
}

function controlledSystem<T extends QueryResultRow>(organizationId: string, sql: string, params: unknown[] = []) {
  return withDbContext({ actorType: 'system', organizationId }, async (db) => db.query<T>(sql, params));
}

function anonymous<T extends QueryResultRow>(sql: string, params: unknown[] = []) {
  return withDbContext({ actorType: 'anonymous' }, async (db) => db.query<T>(sql, params));
}

function contractor<T extends QueryResultRow>(sql: string, params: unknown[] = []) {
  return withDbContext({ actorType: 'contractor' }, async (db) => db.query<T>(sql, params));
}

async function insertUser(db: PoolClient, input: { email: string; fullName: string; status?: string; organizationId: string; membershipStatus?: string; createdAt?: string }) {
  const user = await db.query<{ id: string }>(
    `insert into users(email,full_name,status,password_hash,created_at,updated_at)
     values($1,$2,$3,'fixture-hash-not-returned',coalesce($4::timestamptz,now()),coalesce($4::timestamptz,now())) returning id`,
    [input.email, input.fullName, input.status ?? 'active', input.createdAt ?? null]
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

async function createFixture(): Promise<Fixture> {
  const unique = suffix();
  return migrationFixtureDb(async (db) => {
    const organization = await db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`,
      [`Synthetic Projection Org ${unique}`]
    );
    const otherOrganization = await db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`,
      [`Synthetic Projection Other Org ${unique}`]
    );
    const organizationId = organization.rows[0]!.id;
    const otherOrganizationId = otherOrganization.rows[0]!.id;
    const callerUserId = await insertUser(db, { organizationId, email: `synthetic.projection.caller.${unique}@example.invalid`, fullName: 'Synthetic Projection Caller' });
    await insertRole(db, organizationId, callerUserId, 'company_owner');
    const targetUserId = await insertUser(db, { organizationId, email: `synthetic.projection.target.${unique}@example.invalid`, fullName: 'Synthetic Projection Target', createdAt: '2024-01-01T00:00:00Z' });
    await insertRole(db, organizationId, targetUserId, 'accounting');
    const inactiveUserId = await insertUser(db, { organizationId, email: `synthetic.projection.inactive.${unique}@example.invalid`, fullName: 'Synthetic Projection Inactive', status: 'suspended', createdAt: '2024-01-02T00:00:00Z' });
    await insertRole(db, organizationId, inactiveUserId, 'accounting');
    const inactiveMembershipUserId = await insertUser(db, { organizationId, email: `synthetic.projection.inactive-member.${unique}@example.invalid`, fullName: 'Synthetic Projection Inactive Member', membershipStatus: 'removed', createdAt: '2024-01-03T00:00:00Z' });
    await insertRole(db, organizationId, inactiveMembershipUserId, 'accounting');
    const revokedRoleUserId = await insertUser(db, { organizationId, email: `synthetic.projection.revoked.${unique}@example.invalid`, fullName: 'Synthetic Projection Revoked', createdAt: '2024-01-04T00:00:00Z' });
    await insertRole(db, organizationId, revokedRoleUserId, 'accounting', true);
    const crossOrgRoleUserId = await insertUser(db, { organizationId, email: `synthetic.projection.cross-role.${unique}@example.invalid`, fullName: 'Synthetic Projection Cross Role', createdAt: '2024-01-05T00:00:00Z' });
    await insertRole(db, otherOrganizationId, crossOrgRoleUserId, 'accounting');
    const complianceUserId = await insertUser(db, { organizationId, email: `synthetic.projection.compliance.${unique}@example.invalid`, fullName: 'Synthetic Projection Compliance', createdAt: '2024-01-06T00:00:00Z' });
    await insertRole(db, organizationId, complianceUserId, 'compliance');
    const contractorOnlyUserId = await insertUser(db, { organizationId, email: `synthetic.projection.contractor.${unique}@example.invalid`, fullName: 'Synthetic Projection Contractor' });
    await insertRole(db, organizationId, contractorOnlyUserId, 'contractor');
    await db.query(`update users set mfa_required=true where id=$1`, [callerUserId]);

    const sessionHash = randomBytes(32).toString('hex');
    await db.query(
      `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at)
       values($1,$2,true,now()+interval '1 hour')`,
      [callerUserId, sessionHash]
    );
    const contractorOnlySessionHash = randomBytes(32).toString('hex');
    await db.query(
      `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at)
       values($1,$2,true,now()+interval '1 hour')`,
      [contractorOnlyUserId, contractorOnlySessionHash]
    );
    const unverifiedMfaSessionHash = randomBytes(32).toString('hex');
    await db.query(
      `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at)
       values($1,$2,false,now()+interval '1 hour')`,
      [callerUserId, unverifiedMfaSessionHash]
    );
    return {
      organizationId,
      otherOrganizationId,
      callerUserId,
      targetUserId,
      inactiveUserId,
      inactiveMembershipUserId,
      revokedRoleUserId,
      crossOrgRoleUserId,
      complianceUserId,
      contractorOnlyUserId,
      sessionHash,
      contractorOnlySessionHash,
      unverifiedMfaSessionHash
    };
  });
}

describe('migration 0228 auth identity projections', () => {
  it('registers exactly two consolidated governed projection functions with management/system execution only', async () => {
    const migration = readFileSync('db/migrations/0228_auth_identity_projections.sql', 'utf8');
    expect(migration.match(/create or replace function auth_identity_/g)).toHaveLength(2);
    const rows = await systemDb(async (db) => db.query<{
      function_identity: string;
      allow_anonymous_execute: boolean;
      allow_management_execute: boolean;
      allow_contractor_execute: boolean;
      allow_system_execute: boolean;
    }>(
      `select function_identity,allow_anonymous_execute,allow_management_execute,allow_contractor_execute,allow_system_execute
         from runtime_security_definer_function_policy
        where function_identity like 'public.auth_identity_%'
        order by function_identity`
    ));
    expect(rows.rows).toEqual([
      {
        function_identity: 'public.auth_identity_authority_projection(text, uuid, uuid[], text, text[], uuid[])',
        allow_anonymous_execute: false,
        allow_management_execute: true,
        allow_contractor_execute: false,
        allow_system_execute: true
      },
      {
        function_identity: 'public.auth_identity_user_projection(text, uuid, uuid[], boolean, boolean)',
        allow_anonymous_execute: false,
        allow_management_execute: true,
        allow_contractor_execute: false,
        allow_system_execute: true
      }
    ]);
    for (const actor of [anonymous, contractor]) {
      await expect(actor(`select * from auth_identity_user_projection(null,null)`)).rejects.toThrow(/permission denied for function/);
      await expect(actor(`select * from auth_identity_authority_projection(null,null)`)).rejects.toThrow(/permission denied for function/);
    }
  });

  it('returns only exact redacted display columns and enforces active display predicates', async () => {
    const fixture = await createFixture();
    const activeRows = await management<{ user_id: string; email: string; full_name: string; status: string }>(
      fixture.organizationId,
      `select * from auth_identity_user_projection($1,$2)`,
      [fixture.sessionHash, fixture.organizationId]
    );
    const ids = activeRows.rows.map((row) => row.user_id);
    expect(ids).toEqual(expect.arrayContaining([fixture.callerUserId, fixture.targetUserId, fixture.revokedRoleUserId, fixture.crossOrgRoleUserId, fixture.complianceUserId]));
    expect(ids).not.toContain(fixture.inactiveUserId);
    expect(ids).not.toContain(fixture.inactiveMembershipUserId);
    for (const row of activeRows.rows) expect(Object.keys(row)).toEqual(['user_id', 'email', 'full_name', 'status']);
    expect(JSON.stringify(activeRows.rows)).not.toMatch(/password_hash|secret_ciphertext|token_hash|fixture-hash-not-returned|\$2a\$/);

    const inclusiveRows = await management<{ user_id: string; status: string }>(
      fixture.organizationId,
      `select * from auth_identity_user_projection($1,$2,null,false,false)`,
      [fixture.sessionHash, fixture.organizationId]
    );
    expect(inclusiveRows.rows.map((row) => row.user_id)).toEqual(expect.arrayContaining([fixture.inactiveUserId, fixture.inactiveMembershipUserId]));
  });

  it('fails organization scoping closed for management and controlled-system callers', async () => {
    const fixture = await createFixture();
    const crossTenant = await management(
      fixture.organizationId,
      `select * from auth_identity_user_projection($1,$2)`,
      [fixture.sessionHash, fixture.otherOrganizationId]
    );
    expect(crossTenant.rows).toEqual([]);
    const invalidToken = await management(
      fixture.organizationId,
      `select * from auth_identity_user_projection($1,$2)`,
      [randomBytes(32).toString('hex'), fixture.organizationId]
    );
    expect(invalidToken.rows).toEqual([]);
    for (const [label, tokenHash] of [
      ['contractor-only session through management lane', fixture.contractorOnlySessionHash],
      ['MFA-unverified management session', fixture.unverifiedMfaSessionHash]
    ] as const) {
      const denied = await management(
        fixture.organizationId,
        `select * from auth_identity_user_projection($1,$2)`,
        [tokenHash, fixture.organizationId]
      );
      expect(denied.rows, label).toEqual([]);
    }

    const systemRows = await controlledSystem<{ user_id: string }>(
      fixture.organizationId,
      `select * from auth_identity_user_projection(null,$1)`,
      [fixture.organizationId]
    );
    expect(systemRows.rows.map((row) => row.user_id)).toContain(fixture.targetUserId);
    const systemCrossTenant = await controlledSystem(
      fixture.organizationId,
      `select * from auth_identity_user_projection(null,$1)`,
      [fixture.otherOrganizationId]
    );
    expect(systemCrossTenant.rows).toEqual([]);
  });

  it('computes authority membership, role, permission, exclusion, and active-state predicates inside the database', async () => {
    const fixture = await createFixture();
    const preparer = await management<{ user_id: string }>(
      fixture.organizationId,
      `select * from auth_identity_authority_projection($1,$2,array[$3::uuid],'ledger.prepare',null,null)`,
      [fixture.sessionHash, fixture.organizationId, fixture.targetUserId]
    );
    expect(preparer.rows.map((row) => row.user_id)).toEqual([fixture.targetUserId]);

    for (const [label, userId] of [
      ['inactive user', fixture.inactiveUserId],
      ['inactive membership', fixture.inactiveMembershipUserId],
      ['revoked role', fixture.revokedRoleUserId],
      ['cross-organization role only', fixture.crossOrgRoleUserId],
      ['role without ledger permission', fixture.complianceUserId]
    ] as const) {
      const result = await management(
        fixture.organizationId,
        `select * from auth_identity_authority_projection($1,$2,array[$3::uuid],'ledger.prepare',null,null)`,
        [fixture.sessionHash, fixture.organizationId, userId]
      );
      expect(result.rows, label).toEqual([]);
    }

    const roleOnly = await management<{ user_id: string }>(
      fixture.organizationId,
      `select * from auth_identity_authority_projection($1,$2,null,null,array['compliance'],null)`,
      [fixture.sessionHash, fixture.organizationId]
    );
    expect(roleOnly.rows.map((row) => row.user_id)).toEqual([fixture.complianceUserId]);

    const excluded = await management<{ user_id: string }>(
      fixture.organizationId,
      `select * from auth_identity_authority_projection($1,$2,null,'ledger.prepare',null,array[$3::uuid])`,
      [fixture.sessionHash, fixture.organizationId, fixture.targetUserId]
    );
    expect(excluded.rows.map((row) => row.user_id)).not.toContain(fixture.targetUserId);

    const conjunction = await management<{ user_id: string }>(
      fixture.organizationId,
      `select * from auth_identity_authority_projection($1,$2,null,'ledger.prepare',array['compliance'],null)`,
      [fixture.sessionHash, fixture.organizationId]
    );
    expect(conjunction.rows).toEqual([]);
  });

  it('returns only exact nonsecret authority columns with deterministic created-at ordering metadata', async () => {
    const fixture = await createFixture();
    const rows = await management<{
      user_id: string;
      email: string;
      full_name: string;
      status: string;
      created_at: Date;
    }>(
      fixture.organizationId,
      `select * from auth_identity_authority_projection($1,$2,null,'ledger.prepare',null,null)`,
      [fixture.sessionHash, fixture.organizationId]
    );
    expect(rows.rows.length).toBeGreaterThan(0);
    for (const row of rows.rows) expect(Object.keys(row)).toEqual(['user_id', 'email', 'full_name', 'status', 'created_at']);
    expect(rows.rows.map((row) => row.user_id)).toContain(fixture.targetUserId);
    expect(rows.rows[0]?.user_id).toBe(fixture.targetUserId);
    expect(JSON.stringify(rows.rows)).not.toMatch(/password_hash|secret_ciphertext|token_hash|fixture-hash-not-returned|\$2a\$/);
  });
});
