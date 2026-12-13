import '../load-env-helper';
import fs from 'node:fs';
import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { listIdentityUserProjection } from '@/lib/auth/identity-projection';
import { scanRuntimeCutSurface } from '@/lib/cut-call-path-inventory';
import { suffix } from './helpers';

function randomHash() {
  return randomBytes(32).toString('hex');
}

async function createProjectionFixture() {
  const unique = suffix();
  return migrationFixtureDb(async (db) => {
    const organization = await db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`,
      [`Synthetic Identity Projection Org ${unique}`]
    );
    const otherOrganization = await db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`,
      [`Synthetic Identity Projection Other Org ${unique}`]
    );
    const organizationId = organization.rows[0]!.id;
    const otherOrganizationId = otherOrganization.rows[0]!.id;

    async function insertUser(label: string, status: string) {
      const result = await db.query<{ id: string }>(
        `insert into users(email,full_name,status) values($1,$2,$3) returning id`,
        [`synthetic.identity.${label}.${unique}@example.invalid`, `Synthetic ${label} ${unique}`, status]
      );
      return result.rows[0]!.id;
    }

    const callerId = await insertUser('caller', 'active');
    const activeTargetId = await insertUser('active-target', 'active');
    const inactiveUserTargetId = await insertUser('inactive-user-target', 'suspended');
    const inactiveMemberTargetId = await insertUser('inactive-member-target', 'active');
    const crossTenantTargetId = await insertUser('cross-tenant-target', 'active');

    for (const [userId, status] of [
      [callerId, 'active'],
      [activeTargetId, 'active'],
      [inactiveUserTargetId, 'active'],
      [inactiveMemberTargetId, 'removed']
    ] as const) {
      await db.query(
        `insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,$3)`,
        [organizationId, userId, status]
      );
    }
    await db.query(
      `insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active')`,
      [otherOrganizationId, crossTenantTargetId]
    );
    await db.query(
      `insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'company_owner','organization',$1)`,
      [organizationId, callerId]
    );

    const sessionTokenHash = randomHash();
    const expiredSessionTokenHash = randomHash();
    const revokedSessionTokenHash = randomHash();
    await db.query(
      `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id) values($1,$2,true,now()+interval '1 hour',$3)`,
      [callerId, sessionTokenHash, organizationId]
    );
    await db.query(
      `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id) values($1,$2,true,now()-interval '1 minute',$3)`,
      [callerId, expiredSessionTokenHash, organizationId]
    );
    await db.query(
      `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,revoked_at,selected_organization_id) values($1,$2,true,now()+interval '1 hour',now(),$3)`,
      [callerId, revokedSessionTokenHash, organizationId]
    );

    return { organizationId, otherOrganizationId, sessionTokenHash, expiredSessionTokenHash, revokedSessionTokenHash, activeTargetId, inactiveUserTargetId, inactiveMemberTargetId, crossTenantTargetId };
  });
}

describe('auth identity display projection cutover', () => {
  it('uses caller transactions with explicit session token hashes and no nested connection helper', () => {
    const helperSource = fs.readFileSync('lib/auth/identity-projection.ts', 'utf8');
    expect(helperSource).toContain('PoolClient');
    expect(helperSource).toContain('sessionTokenHash');
    expect(helperSource).not.toContain('getSessionTokenHash');
    expect(helperSource).not.toContain('getPool');
    expect(helperSource).not.toContain('systemDb');
    expect(helperSource).not.toContain('DATABASE_URL');
    expect(helperSource).not.toContain('console.');

    for (const file of ['app/(authenticated)/legal-documents/[templateId]/page.tsx', 'app/(authenticated)/compliance/page.tsx']) {
      const source = fs.readFileSync(file, 'utf8');
      expect(source, file).toContain('getSessionTokenHash');
      expect(source, file).toContain('activeMembersOnly: false');
      expect(source, file).toContain('activeUsersOnly: false');
    }
  });

  it('projects inactive-inclusive historical display identity only inside the session organization', async () => {
    const fixture = await createProjectionFixture();
    const rows = await withDbContext({ actorType: 'management', organizationId: fixture.organizationId }, async (db) => listIdentityUserProjection(db, {
      sessionTokenHash: fixture.sessionTokenHash,
      organizationId: fixture.organizationId,
      activeMembersOnly: false,
      activeUsersOnly: false
    }));
    const ids = rows.map((row) => row.user_id);
    expect(ids).toEqual(expect.arrayContaining([fixture.activeTargetId, fixture.inactiveUserTargetId, fixture.inactiveMemberTargetId]));
    expect(ids).not.toContain(fixture.crossTenantTargetId);
    for (const row of rows) {
      expect(Object.keys(row)).toEqual(['user_id', 'email', 'full_name', 'status']);
      expect(row).not.toHaveProperty('password_hash');
      expect(row).not.toHaveProperty('secret_ciphertext');
      expect(row).not.toHaveProperty('session_token_hash');
    }
  });

  it('documents the projection interface active-user and active-member hardening flags', async () => {
    const fixture = await createProjectionFixture();
    const rows = await withDbContext({ actorType: 'management', organizationId: fixture.organizationId }, async (db) => listIdentityUserProjection(db, {
      sessionTokenHash: fixture.sessionTokenHash,
      organizationId: fixture.organizationId,
      activeMembersOnly: true,
      activeUsersOnly: true
    }));
    const ids = rows.map((row) => row.user_id);
    expect(ids).toContain(fixture.activeTargetId);
    expect(ids).not.toContain(fixture.inactiveUserTargetId);
    expect(ids).not.toContain(fixture.inactiveMemberTargetId);
  });

  it('passes null through only for exact organization-scoped controlled-system execution', async () => {
    const fixture = await createProjectionFixture();
    const rows = await withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => listIdentityUserProjection(db, {
      sessionTokenHash: null,
      organizationId: fixture.organizationId,
      userIds: [fixture.activeTargetId],
      activeMembersOnly: false,
      activeUsersOnly: false
    }));
    expect(rows.map((row) => row.user_id)).toEqual([fixture.activeTargetId]);

    const crossTenant = await withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => listIdentityUserProjection(db, {
      sessionTokenHash: null,
      organizationId: fixture.otherOrganizationId,
      activeMembersOnly: false,
      activeUsersOnly: false
    }));
    expect(crossTenant).toEqual([]);
  });

  it('fails closed for invalid, expired, or revoked tokens and cross-tenant caller context', async () => {
    const fixture = await createProjectionFixture();
    for (const sessionTokenHash of [randomHash(), fixture.expiredSessionTokenHash, fixture.revokedSessionTokenHash]) {
      const rows = await withDbContext({ actorType: 'management', organizationId: fixture.organizationId }, async (db) => listIdentityUserProjection(db, {
        sessionTokenHash,
        organizationId: fixture.organizationId,
        activeMembersOnly: false,
        activeUsersOnly: false
      }));
      expect(rows).toEqual([]);
    }

    const crossTenant = await withDbContext({ actorType: 'management', organizationId: fixture.otherOrganizationId }, async (db) => listIdentityUserProjection(db, {
      sessionTokenHash: fixture.sessionTokenHash,
      organizationId: fixture.otherOrganizationId,
      activeMembersOnly: false,
      activeUsersOnly: false
    }));
    expect(crossTenant).toEqual([]);
  });

  it('leaves no scanner-detected direct identity access in the two cut-over pages', () => {
    const findings = scanRuntimeCutSurface().filter((finding) => [
      'app/(authenticated)/legal-documents/[templateId]/page.tsx',
      'app/(authenticated)/compliance/page.tsx',
      'lib/auth/identity-projection.ts'
    ].includes(finding.file));
    expect(findings).toEqual([]);
  });
});
