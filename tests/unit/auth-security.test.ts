import { readFileSync } from 'node:fs';
import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { generateTotpCode, generateTotpSecret, verifyTotp, verifyTotpStep, base32Decode } from '@/lib/mfa';
import { encryptSecret, decryptSecret, hashToken, randomToken } from '@/lib/crypto';
import { firstOrganization, suffix } from './helpers';


async function insertContextSession(userId: string, organizationId?: string | null) {
  const sessionHash = hashToken(randomToken());
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id) values($1,$2,true,now()+interval '1 hour',$3)`,
      [userId, sessionHash, organizationId ?? null]
    );
  });
  return sessionHash;
}

async function arrangeRolePermissionProbeUser(roleCode: string, label: string) {
  const organizationId = await firstOrganization();
  const userId = await migrationFixtureDb(async (db) => {
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
      [`synthetic-rbac-probe-${label}-${suffix()}@example.invalid`, `Synthetic RBAC Probe ${label}`]
    );
    await db.query(
      `insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active')`,
      [organizationId, user.rows[0]!.id]
    );
    await db.query(
      `insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`,
      [organizationId, user.rows[0]!.id, roleCode]
    );
    return user.rows[0]!.id;
  });
  return { organizationId, userId };
}

async function probeUserPermissions(organizationId: string, userId: string, permissionCodes: string[]) {
  return withDbContext({ actorType: 'management', organizationId, userId }, async (db) => db.query<{ permission_code: string; permitted: boolean }>(
    `select probe.permission_code,public.user_has_permission($1,$2,probe.permission_code) permitted
       from unnest($3::text[]) probe(permission_code)`,
    [organizationId, userId, permissionCodes]
  ));
}

describe('authentication and authorization controls', () => {
  it('generates and verifies valid TOTP codes with a compatible secret length', () => {
    const secret = generateTotpSecret();
    expect(base32Decode(secret).length).toBe(20);
    // A random valid code cannot be known without HOTP generation; invalid format must fail closed.
    expect(verifyTotp(secret, generateTotpCode(secret))).toBe(true);
    expect(verifyTotp(secret, 'not-a-code')).toBe(false);
    expect(verifyTotp(secret, '')).toBe(false);
  });


  it('returns the exact matching TOTP time step for replay consumption', () => {
    const secret = generateTotpSecret();
    const at = new Date('2026-12-10T12:00:00Z');
    const code = generateTotpCode(secret, at);
    expect(verifyTotpStep(secret, code, at)).toBe(BigInt(Math.floor(at.getTime() / 1000 / 30)));
    expect(verifyTotpStep(secret, '000000', at, 0)).not.toBe(BigInt(Math.floor(at.getTime() / 1000 / 30)));
  });

  it('encrypts MFA secrets reversibly without storing plaintext shape', () => {
    const encrypted = encryptSecret('TESTSECRET');
    expect(encrypted).not.toContain('TESTSECRET');
    expect(decryptSecret(encrypted)).toBe('TESTSECRET');
  });

  it('hashes session/reset tokens rather than storing bearer tokens', () => {
    const token = randomToken();
    expect(hashToken(token)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken(token)).not.toBe(token);
  });


  it('uses only an explicitly selected active organization membership for session context', async () => {
    const userId = await migrationFixtureDb(async (db) => {
      const user = await db.query<{ id: string }>(`select id from users where email='synthetic.owner@example.invalid'`);
      const secondOrg = await db.query<{ id: string }>(`insert into organizations(legal_name,organization_type) values('Synthetic Second Organization','equipment_lessor') on conflict do nothing returning id`);
      let secondOrgId = secondOrg.rows[0]?.id;
      if (!secondOrgId) {
        secondOrgId = (await db.query<{ id: string }>(`select id from organizations where legal_name='Synthetic Second Organization'`)).rows[0]!.id;
      }
      await db.query(`insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active') on conflict do nothing`, [secondOrgId, user.rows[0]!.id]);
      return user.rows[0]!.id;
    });
    const secondOrgId = await systemDb(async (db) => (await db.query<{ id: string }>(`select id from organizations where legal_name='Synthetic Second Organization'`)).rows[0]!.id);
    const { getUserContext } = await import('@/lib/auth/session');
    const sessionHash = await insertContextSession(userId, secondOrgId);
    const selected = await getUserContext(userId, secondOrgId, sessionHash);
    expect(selected.organizationId).toBe(secondOrgId);
    expect(selected.organizationName).toBe('Synthetic Second Organization');
    const primaryOrganizationId = await systemDb(async (db) => (await db.query<{ organization_id: string }>(
      `select organization_id from organization_memberships where user_id=$1 and membership_status='active' order by created_at asc, organization_id asc limit 1`, [userId]
    )).rows[0]!.organization_id);
    const random = '00000000-0000-0000-0000-000000000001';
    const fallback = await getUserContext(userId, random, sessionHash);
    expect(fallback.organizationId).not.toBe(random);
    expect(fallback.organizationId).toBe(primaryOrganizationId);
    expect(fallback.organizationName).toBe('Truck Provider LLC');
  });



  it('scopes contractor portal identity to the selected organization', async () => {
    const result = await migrationFixtureDb(async (db) => {
      const user = await db.query<{ id: string }>(`select id from users where email='synthetic.owner@example.invalid'`);
      const secondOrgId = (await db.query<{ id: string }>(`select id from organizations where legal_name='Synthetic Second Organization'`)).rows[0]!.id;
      const primaryOrgId = (await db.query<{ organization_id: string }>(
        `select organization_id from organization_memberships where user_id=$1 and membership_status='active' order by created_at asc, organization_id asc limit 1`, [user.rows[0]!.id]
      )).rows[0]!.organization_id;
      const primaryContractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,email,status) values($1,'Synthetic Primary Contractor Context','synthetic.primary.context@example.invalid','active') on conflict(organization_id,legal_name) do update set email=excluded.email returning id`, [primaryOrgId]);
      const secondContractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,email,status) values($1,'Synthetic Second Contractor Context','synthetic.second.context@example.invalid','active') on conflict(organization_id,legal_name) do update set email=excluded.email returning id`, [secondOrgId]);
      await db.query(`insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active') on conflict(organization_id,contractor_id,user_id) do nothing`, [primaryOrgId, primaryContractor.rows[0]!.id, user.rows[0]!.id]);
      await db.query(`insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active') on conflict(organization_id,contractor_id,user_id) do nothing`, [secondOrgId, secondContractor.rows[0]!.id, user.rows[0]!.id]);
      return { userId: user.rows[0]!.id, primaryOrgId, secondOrgId, primaryContractorId: primaryContractor.rows[0]!.id, secondContractorId: secondContractor.rows[0]!.id };
    });
    const { getUserContext } = await import('@/lib/auth/session');
    const sessionHash = await insertContextSession(result.userId, result.primaryOrgId);
    const primary = await getUserContext(result.userId, result.primaryOrgId, sessionHash);
    expect(primary.contractorIds).toContain(result.primaryContractorId);
    expect(primary.contractorIds).not.toContain(result.secondContractorId);
    const secondary = await getUserContext(result.userId, result.secondOrgId, sessionHash);
    expect(secondary.contractorIds).toContain(result.secondContractorId);
    expect(secondary.contractorIds).not.toContain(result.primaryContractorId);
  });



  it('separates contractor permission provenance from management document authority', async () => {
    const email = `synthetic-dual-role-${Date.now()}@example.invalid`;
    const setup = await migrationFixtureDb(async (db) => {
      const organization = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
      const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,'Synthetic Dual Role','active',false) returning id`, [email]);
      await db.query(`insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active')`, [organization.rows[0]!.id, user.rows[0]!.id]);
      for (const role of ['contractor', 'dispatcher']) {
        await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`, [organization.rows[0]!.id, user.rows[0]!.id, role]);
      }
      return { organizationId: organization.rows[0]!.id, userId: user.rows[0]!.id };
    });
    const { getUserContext } = await import('@/lib/auth/session');
    const sessionHash = await insertContextSession(setup.userId, setup.organizationId);
    const context = await getUserContext(setup.userId, setup.organizationId, sessionHash);
    expect(context.roles).toEqual(expect.arrayContaining(['contractor', 'dispatcher']));
    // provenance probe re-vehicled per adjudication-ap-enumeration-ratification-2026-12-27 §2:
    // documents.download was dead authority on contractor (management-plane-gating); performance.read_self
    // is contractor-constitutive post-ratification and enters the union only via the contractor row.
    expect(context.permissions.has('performance.read_self')).toBe(true);
    expect(context.managementPermissions.has('performance.read_self')).toBe(false);
  });



  it('first invitation acceptance activates one credential and active accounts cannot accept password-setting invitations', async () => {
    const { acceptInvitationAction } = await import('@/lib/actions/admin-users');
    const email = `synthetic-invite-${Date.now()}@example.invalid`;
    const setup = await migrationFixtureDb(async (db) => {
      const org = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
      const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,'Synthetic Invite Race','invited',true) returning id`, [email]);
      const firstToken = randomToken(32);
      await db.query(`insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'invited') on conflict do nothing`, [org.rows[0]!.id, user.rows[0]!.id]);
      const invitation = await db.query<{ id: string }>(`insert into auth_invitations(organization_id,email,role_code,token_hash,expires_at) values($1,$2,'dispatcher',$3,now()+interval '1 hour') returning id`, [org.rows[0]!.id, email, hashToken(firstToken)]);
      return { userId: user.rows[0]!.id, firstToken, invitationId: invitation.rows[0]!.id };
    });
    const accepted = new FormData();
    accepted.set('token', setup.firstToken);
    accepted.set('password', 'SyntheticPassphrase123!');
    await acceptInvitationAction(accepted);
    const afterFirst = await migrationFixtureDb(async (db) => db.query<{ active: string; open_invites: string; revoked_invites: string }>(
      `select count(distinct u.id) filter(where u.status='active')::text active,
        count(*) filter(where ai.accepted_at is null and ai.revoked_at is null)::text open_invites,
        count(*) filter(where ai.revoked_at is not null)::text revoked_invites
       from users u left join auth_invitations ai on ai.email=u.email where u.email=$1 group by u.id`,
      [email]
    ));
    expect(afterFirst.rows[0]).toMatchObject({ active: '1', open_invites: '0', revoked_invites: '0' });
    const acceptanceAudit = await systemDb(async (db) => db.query<{ actor_type: string }>(
      `select actor_type from audit_events where action='user.invitation_accepted' and entity_type='auth_invitation' and entity_id=$1`,
      [setup.invitationId]
    ));
    expect(acceptanceAudit.rows[0]?.actor_type).toBe('anonymous');
    const staleToken = randomToken(32);
    await systemDb(async (db) => {
      const org = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
      await db.query(`insert into auth_invitations(organization_id,email,role_code,token_hash,expires_at) values($1,$2,'dispatcher',$3,now()+interval '1 hour')`, [org.rows[0]!.id, email, hashToken(staleToken)]);
    });
    const stale = new FormData();
    stale.set('token', staleToken);
    stale.set('password', 'ReplacementPassphrase123!');
    await expect(acceptInvitationAction(stale)).rejects.toThrow(/invalid or expired/);
    const stillOpen = await systemDb(async (db) => db.query<{ count: string }>(`select count(*)::text count from auth_invitations where email=$1 and token_hash=$2 and accepted_at is null and revoked_at is null`, [email, hashToken(staleToken)]));
    expect(Number(stillOpen.rows[0]!.count)).toBe(1);
  });



  it('scopes sibling invitations by organization without cross-tenant revocation', async () => {
    const { acceptInvitationAction } = await import('@/lib/actions/admin-users');
    const email = `synthetic-invite-race-${Date.now()}@example.invalid`;
    const firstToken = randomToken(32);
    const secondToken = randomToken(32);
    const organizationIds = await migrationFixtureDb(async (db) => {
      const orgs = await db.query<{ id: string }>(`select id from organizations order by created_at limit 2`);
      expect(orgs.rows.length).toBeGreaterThanOrEqual(2);
      const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,'Synthetic Invite Concurrent Race','invited',true) returning id`, [email]);
      for (const org of orgs.rows.slice(0, 2)) {
        await db.query(`insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'invited') on conflict do nothing`, [org.id, user.rows[0]!.id]);
      }
      await db.query(`insert into auth_invitations(organization_id,email,role_code,token_hash,expires_at) values($1,$2,'dispatcher',$3,now()+interval '1 hour')`, [orgs.rows[0]!.id, email, hashToken(firstToken)]);
      return orgs.rows.map((row) => row.id);
    });
    await systemDb(async (db) => {
      await db.query(`insert into auth_invitations(organization_id,email,role_code,token_hash,expires_at) values($1,$2,'dispatcher',$3,now()+interval '1 hour')`, [organizationIds[1]!, email, hashToken(secondToken)]);
    });
    await expect(systemDb(async (db) => {
      await db.query(`insert into auth_invitations(organization_id,email,role_code,token_hash,expires_at) values($1,$2,'dispatcher',$3,now()+interval '1 hour')`, [organizationIds[0]!, email, hashToken(randomToken(32))]);
    })).rejects.toThrow(/duplicate key|already exists/);
    const accepted = new FormData();
    accepted.set('token', firstToken);
    accepted.set('password', 'FirstPassphrase123!');
    await acceptInvitationAction(accepted);
    const credentialLogin = await withDbContext({ actorType: 'anonymous' }, async (db) => db.query<{ email: string }>(
      `select * from auth_begin_password_login($1,$2,null)`,
      [email, 'FirstPassphrase123!']
    ));
    expect(credentialLogin.rows[0]?.email).toBe(email);
    const sibling = await systemDb(async (db) => db.query<{ accepted: string | null; revoked: string | null }>(
      `select accepted_at::text accepted,revoked_at::text revoked from auth_invitations where organization_id=$1 and email=$2`,
      [organizationIds[1]!, email]
    ));
    expect(sibling.rows[0]).toEqual({ accepted: null, revoked: null });
    const secondAccept = new FormData();
    secondAccept.set('token', secondToken);
    secondAccept.set('password', 'ReplacementPassphrase123!');
    await expect(acceptInvitationAction(secondAccept)).rejects.toThrow(/invalid or expired/);
  }, 60_000);


  it('does not let a stale invitation reactivate a suspended account', async () => {
    const { acceptInvitationAction } = await import('@/lib/actions/admin-users');
    const email = `synthetic-invite-suspended-${Date.now()}@example.invalid`;
    const token = randomToken(32);
    await migrationFixtureDb(async (db) => {
      const organization = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
      const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,'Synthetic Suspended Invite','invited',true) returning id`, [email]);
      await db.query(`insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'invited')`, [organization.rows[0]!.id, user.rows[0]!.id]);
      await db.query(`insert into auth_invitations(organization_id,email,role_code,token_hash,expires_at) values($1,$2,'dispatcher',$3,now()+interval '1 hour')`, [organization.rows[0]!.id, email, hashToken(token)]);
      await db.query(`update users set status='suspended' where id=$1`, [user.rows[0]!.id]);
    });
    const form = new FormData();
    form.set('token', token);
    form.set('password', 'SuspendedPassphrase123!');
    await expect(acceptInvitationAction(form)).rejects.toThrow(/invalid or expired/);
    const status = await migrationFixtureDb(async (db) => (await db.query<{ status: string }>(`select status from users where email=$1`, [email])).rows[0]!.status);
    expect(status).toBe('suspended');
    const revoked = await systemDb(async (db) => (await db.query<{ revoked_at: string | null }>(`select revoked_at from auth_invitations where email=$1`, [email])).rows[0]!.revoked_at);
    expect(revoked).toBeNull();
  });

  it('carries client-generated one-time request keys in administrative identity forms', () => {
    expect(readFileSync('components/forms/invite-user-form.tsx', 'utf8')).toContain('name="idempotencyKey"');
    expect(readFileSync('components/forms/reset-request-form.tsx', 'utf8')).toContain('name="idempotencyKey"');
  });


  it('reuses exact password-reset retries and permits only one unresolved reset token per user', async () => {
    const { issuePasswordResetToken } = await import('@/lib/auth/token-issuance');
    const email = `synthetic-reset-${Date.now()}@example.invalid`;
    const setup = await migrationFixtureDb(async (db) => {
      const organization = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
      const organizationId = organization.rows[0]!.id;
      const target = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required,password_hash) values($1,'Synthetic Reset Race','active',true,'not-a-real-hash') returning id`, [email]);
      await db.query(`insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active')`, [organizationId, target.rows[0]!.id]);
      const admin = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,'Synthetic Reset Admin','active',false) returning id`, [`synthetic-reset-admin-${Date.now()}@example.invalid`]);
      await db.query(`insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active')`, [organizationId, admin.rows[0]!.id]);
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'executive_management','organization',$1)`, [organizationId, admin.rows[0]!.id]);
      const token = randomToken(32);
      await db.query(`insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id) values($1,$2,true,now()+interval '2 hours',$3)`, [admin.rows[0]!.id, hashToken(token), organizationId]);
      return { organizationId, sessionTokenHash: hashToken(token) };
    });
    const issue = (idempotencyKey: string) => withDbContext({ actorType: 'management', organizationId: setup.organizationId }, async (db) => issuePasswordResetToken(db, {
      sessionTokenHash: setup.sessionTokenHash,
      organizationId: setup.organizationId,
      email,
      idempotencyKey
    }));
    const exactKey = `reset-${Date.now()}-exact`;
    const exactRetries = await Promise.all([issue(exactKey), issue(exactKey)]);
    expect(exactRetries.map((result) => result.status).sort()).toEqual(['created', 'duplicate']);
    const afterDuplicate = await migrationFixtureDb(async (db) => db.query<{ count: string }>(`select count(*)::text count from password_reset_tokens prt join users u on u.id=prt.user_id where u.email=$1 and prt.used_at is null and prt.revoked_at is null`, [email]));
    expect(Number(afterDuplicate.rows[0]!.count)).toBe(1);
    const concurrentKey = Date.now();
    const concurrent = await Promise.all([
      issue(`reset-${concurrentKey}-left`),
      issue(`reset-${concurrentKey}-right`)
    ]);
    expect(concurrent.some((result) => result.status === 'created')).toBe(true);
    const afterConcurrent = await migrationFixtureDb(async (db) => db.query<{ count: string }>(`select count(*)::text count from password_reset_tokens prt join users u on u.id=prt.user_id where u.email=$1 and prt.used_at is null and prt.revoked_at is null`, [email]));
    expect(Number(afterConcurrent.rows[0]!.count)).toBe(1);
  });


  it('dispatcher role lacks sensitive financial, complaint, escrow, litigation, and profitability permissions', async () => {
    const grantedWitnesses = ['contractor.read','equipment.read','performance.read'];
    const deniedPermissions = ['finance.profitability.read','operations.kpi.read','contractor.financial_sensitive.read','escrow.read','litigation_hold.manage','settlement.correct','escrow.approve_disbursement'];
    const fixture = await arrangeRolePermissionProbeUser('dispatcher', 'dispatcher');
    const probes = [...grantedWitnesses, ...deniedPermissions];
    const result = await probeUserPermissions(fixture.organizationId, fixture.userId, probes);
    expect(result.rows).toHaveLength(probes.length);
    const permissions = new Map(result.rows.map((row) => [row.permission_code, row.permitted]));
    for (const grantedWitness of grantedWitnesses) {
      expect(permissions.get(grantedWitness)).toBe(true);
    }
    for (const denied of deniedPermissions) {
      expect(permissions.get(denied)).toBe(false);
    }
  });

  it('contractor role has no administrative, approval, profitability, or cross-contractor permissions', async () => {
    // documents.download moved to denied per adjudication §2: dead authority affirmatively pinned dead
    const grantedWitnesses = ['performance.read_self','legal.workflow.read_self','ancillary.elect_self'];
    const deniedPermissions = ['users.manage','settlement.approve','escrow.approve_disbursement','finance.profitability.read','config.approve','contracts.execute','documents.download'];
    const fixture = await arrangeRolePermissionProbeUser('contractor', 'contractor');
    const probes = [...grantedWitnesses, ...deniedPermissions];
    const result = await probeUserPermissions(fixture.organizationId, fixture.userId, probes);
    expect(result.rows).toHaveLength(probes.length);
    const permissions = new Map(result.rows.map((row) => [row.permission_code, row.permitted]));
    for (const grantedWitness of grantedWitnesses) {
      expect(permissions.get(grantedWitness)).toBe(true);
    }
    for (const denied of deniedPermissions) {
      expect(permissions.get(denied)).toBe(false);
    }
  });

  it('does not query management-only reconciliation records from contractor settlement pages', () => {
    const source = readFileSync('app/portal/settlements/[id]/page.tsx', 'utf8');
    expect(source).not.toContain('reconciliation_records');
  });

  it('gates sensitive contractor-profile financial, document, service, and dispute queries by permission', () => {
    const source = readFileSync('app/(authenticated)/contractors/[id]/page.tsx', 'utf8');
    expect(source).toContain('canReadFinancialSensitive');
    expect(source).toContain('const settlements = canReadSettlements ?');
    expect(source).toContain('const escrowAccounts = canReadEscrow ?');
    expect(source).toContain('const schedules = canReadPurchase ?');
    expect(source).toContain('const documents = canReadDocuments ?');
    expect(source).toContain('const disputes = canReadDisputes ?');
    expect(source).toContain('const services = canReadServices ?');
  });

  it('financial preparation and approval permissions are distinct', async () => {
    await migrationFixtureDb(async (db) => {
      const permissions = await db.query<{ code: string }>(`select code from permissions where code in ('settlement.draft','settlement.approve','escrow.post_draft','escrow.approve_disbursement')`);
      expect(permissions.rows).toHaveLength(4);
    });
  });
});
