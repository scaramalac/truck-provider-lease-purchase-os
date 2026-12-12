import { readFileSync } from 'node:fs';
import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { generateTotpCode, generateTotpSecret, verifyTotp, verifyTotpStep, base32Decode } from '@/lib/mfa';
import { encryptSecret, decryptSecret, hashToken, randomToken } from '@/lib/crypto';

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
    const userId = await systemDb(async (db) => {
      const user = await db.query<{ id: string }>(`select id from users where email='info@truckprovider.com'`);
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
    const selected = await getUserContext(userId, secondOrgId);
    expect(selected.organizationId).toBe(secondOrgId);
    expect(selected.organizationName).toBe('Synthetic Second Organization');
    const primaryOrganizationId = await systemDb(async (db) => (await db.query<{ organization_id: string }>(
      `select organization_id from organization_memberships where user_id=$1 and membership_status='active' order by created_at asc, organization_id asc limit 1`, [userId]
    )).rows[0]!.organization_id);
    const random = '00000000-0000-0000-0000-000000000001';
    const fallback = await getUserContext(userId, random);
    expect(fallback.organizationId).not.toBe(random);
    expect(fallback.organizationId).toBe(primaryOrganizationId);
    expect(fallback.organizationName).toBe('Truck Provider LLC');
  });



  it('scopes contractor portal identity to the selected organization', async () => {
    const result = await systemDb(async (db) => {
      const user = await db.query<{ id: string }>(`select id from users where email='info@truckprovider.com'`);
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
    const primary = await getUserContext(result.userId, result.primaryOrgId);
    expect(primary.contractorIds).toContain(result.primaryContractorId);
    expect(primary.contractorIds).not.toContain(result.secondContractorId);
    const secondary = await getUserContext(result.userId, result.secondOrgId);
    expect(secondary.contractorIds).toContain(result.secondContractorId);
    expect(secondary.contractorIds).not.toContain(result.primaryContractorId);
  });



  it('first invitation acceptance activates one credential and active accounts cannot accept password-setting invitations', async () => {
    const { acceptInvitationAction } = await import('@/lib/actions/admin-users');
    const email = `synthetic-invite-${Date.now()}@example.invalid`;
    const setup = await systemDb(async (db) => {
      const org = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
      const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,'Synthetic Invite Race','invited',true) returning id`, [email]);
      const firstToken = randomToken(32);
      await db.query(`insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'invited') on conflict do nothing`, [org.rows[0]!.id, user.rows[0]!.id]);
      await db.query(`insert into auth_invitations(organization_id,email,role_code,token_hash,expires_at) values($1,$2,'dispatcher',$3,now()+interval '1 hour')`, [org.rows[0]!.id, email, hashToken(firstToken)]);
      return { userId: user.rows[0]!.id, firstToken };
    });
    const accepted = new FormData();
    accepted.set('token', setup.firstToken);
    accepted.set('password', 'SyntheticPassphrase123!');
    await acceptInvitationAction(accepted);
    const afterFirst = await systemDb(async (db) => db.query<{ active: string; open_invites: string; revoked_invites: string }>(
      `select count(distinct u.id) filter(where u.status='active')::text active,
        count(*) filter(where ai.accepted_at is null and ai.revoked_at is null)::text open_invites,
        count(*) filter(where ai.revoked_at is not null)::text revoked_invites
       from users u left join auth_invitations ai on ai.email=u.email where u.email=$1 group by u.id`,
      [email]
    ));
    expect(afterFirst.rows[0]).toMatchObject({ active: '1', open_invites: '0', revoked_invites: '0' });
    const staleToken = randomToken(32);
    await systemDb(async (db) => {
      const org = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
      await db.query(`insert into auth_invitations(organization_id,email,role_code,token_hash,expires_at) values($1,$2,'dispatcher',$3,now()+interval '1 hour')`, [org.rows[0]!.id, email, hashToken(staleToken)]);
    });
    const stale = new FormData();
    stale.set('token', staleToken);
    stale.set('password', 'ReplacementPassphrase123!');
    await expect(acceptInvitationAction(stale)).rejects.toThrow('Active accounts cannot accept');
    const stillOpen = await systemDb(async (db) => db.query<{ count: string }>(`select count(*)::text count from auth_invitations where email=$1 and token_hash=$2 and accepted_at is null and revoked_at is null`, [email, hashToken(staleToken)]));
    expect(Number(stillOpen.rows[0]!.count)).toBe(1);
  });



  it('scopes sibling invitations by organization without cross-tenant revocation', async () => {
    const { acceptInvitationAction } = await import('@/lib/actions/admin-users');
    const email = `synthetic-invite-race-${Date.now()}@example.invalid`;
    const firstToken = randomToken(32);
    const secondToken = randomToken(32);
    const organizationIds = await systemDb(async (db) => {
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
    const passwordHash = await systemDb(async (db) => (await db.query<{ password_hash: string }>(`select password_hash from users where email=$1`, [email])).rows[0]!.password_hash);
    const bcrypt = (await import('bcryptjs')).default;
    expect(await bcrypt.compare('FirstPassphrase123!', passwordHash)).toBe(true);
    const sibling = await systemDb(async (db) => db.query<{ accepted: string | null; revoked: string | null }>(
      `select accepted_at::text accepted,revoked_at::text revoked from auth_invitations where organization_id=$1 and email=$2`,
      [organizationIds[1]!,email]
    ));
    expect(sibling.rows[0]).toEqual({ accepted: null, revoked: null });
    const secondAccept = new FormData();
    secondAccept.set('token', secondToken);
    secondAccept.set('password', 'ReplacementPassphrase123!');
    await expect(acceptInvitationAction(secondAccept)).rejects.toThrow(/Active accounts cannot accept/);
  });


  it('does not let a stale invitation reactivate a suspended account', async () => {
    const { acceptInvitationAction } = await import('@/lib/actions/admin-users');
    const email = `synthetic-invite-suspended-${Date.now()}@example.invalid`;
    const token = randomToken(32);
    await systemDb(async (db) => {
      const organization = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
      const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,'Synthetic Suspended Invite','invited',true) returning id`, [email]);
      await db.query(`insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'invited')`, [organization.rows[0]!.id, user.rows[0]!.id]);
      await db.query(`insert into auth_invitations(organization_id,email,role_code,token_hash,expires_at) values($1,$2,'dispatcher',$3,now()+interval '1 hour')`, [organization.rows[0]!.id, email, hashToken(token)]);
      await db.query(`update users set status='suspended' where id=$1`, [user.rows[0]!.id]);
    });
    const form = new FormData();
    form.set('token', token);
    form.set('password', 'SuspendedPassphrase123!');
    await expect(acceptInvitationAction(form)).rejects.toThrow(/Only invited accounts/);
    const status = await systemDb(async (db) => (await db.query<{ status: string }>(`select status from users where email=$1`, [email])).rows[0]!.status);
    expect(status).toBe('suspended');
    const revoked = await systemDb(async (db) => (await db.query<{ revoked_at: string | null }>(`select revoked_at from auth_invitations where email=$1`, [email])).rows[0]!.revoked_at);
    expect(revoked).toBeNull();
  });

  it('carries client-generated one-time request keys in administrative identity forms', () => {
    expect(readFileSync('components/forms/invite-user-form.tsx', 'utf8')).toContain('name="idempotencyKey"');
    expect(readFileSync('components/forms/reset-request-form.tsx', 'utf8')).toContain('name="idempotencyKey"');
  });

  it('does not rotate an unconfirmed MFA secret during page rendering', () => {
    const source = readFileSync('app/mfa-setup/page.tsx', 'utf8');
    expect(source).toContain('on conflict(user_id) do nothing');
    expect(source).not.toContain('on conflict(user_id) do update');
  });


  it('reuses exact password-reset retries, distinguishes terminal duplicates, and validates tenant authorization atomically', async () => {
    const { issuePasswordResetToken } = await import('@/lib/auth/token-issuance');
    const email = `synthetic-reset-${Date.now()}@example.invalid`;
    const actorEmail = `synthetic-reset-actor-${Date.now()}@example.invalid`;
    const fixture = await systemDb(async (db) => {
      const organization = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
      const organizationId = organization.rows[0]!.id;
      const target = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required,password_hash) values($1,'Synthetic Reset Race','active',true,'not-a-real-hash') returning id`, [email]);
      const actor = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required,password_hash) values($1,'Synthetic Reset Actor','active',true,'not-a-real-hash') returning id`, [actorEmail]);
      await db.query(`insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active'),($1,$3,'active')`, [organizationId,target.rows[0]!.id,actor.rows[0]!.id]);
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'company_owner','organization',$1)`, [organizationId,actor.rows[0]!.id]);
      return { organizationId, actorUserId: actor.rows[0]!.id, targetUserId: target.rows[0]!.id };
    });
    const issue = (idempotencyKey: string) => systemDb(async (db) => issuePasswordResetToken(db, { organizationId: fixture.organizationId, actorUserId: fixture.actorUserId, email, idempotencyKey }));
    const exactKey = `reset-${Date.now()}-exact`;
    const exactRetries = await Promise.all([issue(exactKey), issue(exactKey)]);
    expect(exactRetries.map((result) => result.status).sort()).toEqual(['created', 'duplicate']);
    const created = exactRetries.find((result) => result.status === 'created');
    expect(created?.status).toBe('created');
    if (created?.status !== 'created') throw new Error('expected one created reset token');
    const afterDuplicate = await systemDb(async (db) => db.query<{ count: string }>(`select count(*)::text count from password_reset_tokens prt join users u on u.id=prt.user_id where u.email=$1 and prt.used_at is null and prt.revoked_at is null`, [email]));
    expect(Number(afterDuplicate.rows[0]!.count)).toBe(1);

    await systemDb(async (db) => db.query(`update password_reset_tokens set expires_at=now()-interval '1 minute' where id=$1`, [created.passwordResetTokenId]));
    const terminalRetry = await issue(exactKey);
    expect(terminalRetry.status).toBe('terminal_duplicate');

    const concurrent = await Promise.all([
      issue(`reset-${Date.now()}-left`),
      issue(`reset-${Date.now()}-right`)
    ]);
    expect(concurrent.some((result) => result.status === 'created')).toBe(true);
    const afterConcurrent = await systemDb(async (db) => db.query<{ count: string }>(`select count(*)::text count from password_reset_tokens prt join users u on u.id=prt.user_id where u.email=$1 and prt.used_at is null and prt.revoked_at is null`, [email]));
    expect(Number(afterConcurrent.rows[0]!.count)).toBe(1);

    await systemDb(async (db) => db.query(`update organization_memberships set membership_status='removed' where organization_id=$1 and user_id=$2`, [fixture.organizationId,fixture.targetUserId]));
    expect((await issue(`reset-${Date.now()}-removed`)).status).toBe('unavailable');
    await systemDb(async (db) => {
      await db.query(`update organization_memberships set membership_status='active' where organization_id=$1 and user_id=$2`, [fixture.organizationId,fixture.targetUserId]);
      await db.query(`update user_roles set revoked_at=now() where organization_id=$1 and user_id=$2`, [fixture.organizationId,fixture.actorUserId]);
    });
    expect((await issue(`reset-${Date.now()}-unauthorized`)).status).toBe('unauthorized');
  });


  it('dispatcher role lacks sensitive financial, complaint, escrow, litigation, and profitability permissions', async () => {
    await systemDb(async (db) => {
      const result = await db.query<{ permission_code: string }>(
        `select permission_code from role_permissions where role_code='dispatcher'`
      );
      const permissions = new Set(result.rows.map((row) => row.permission_code));
      for (const denied of ['finance.profitability.read','operations.kpi.read','contractor.financial_sensitive.read','escrow.read','litigation_hold.manage','settlement.correct','escrow.approve_disbursement']) {
        expect(permissions.has(denied)).toBe(false);
      }
    });
  });

  it('contractor role has no administrative, approval, profitability, or cross-contractor permissions', async () => {
    await systemDb(async (db) => {
      const result = await db.query<{ permission_code: string }>(
        `select permission_code from role_permissions where role_code='contractor'`
      );
      const permissions = new Set(result.rows.map((row) => row.permission_code));
      for (const denied of ['users.manage','settlement.approve','escrow.approve_disbursement','finance.profitability.read','config.approve','contracts.execute']) {
        expect(permissions.has(denied)).toBe(false);
      }
    });
  });

  it('does not query management-only reconciliation records from contractor settlement pages', () => {
    const source = readFileSync('app/portal/settlements/[id]/page.tsx', 'utf8');
    expect(source).not.toContain('reconciliation_records');
  });

  it('gates sensitive contractor-profile financial, document, service, and dispute queries by permission', () => {
    const source = readFileSync('app/(authenticated)/contractors/[id]/page.tsx', 'utf8');
    expect(source).toContain('canReadFinancialSensitive');
    expect(source).toContain('const settlements = canReadFinancialSensitive ?');
    expect(source).toContain('const escrowAccounts = canReadFinancialSensitive ?');
    expect(source).toContain('const schedules = canReadFinancialSensitive ?');
    expect(source).toContain('const documents = canReadDocuments ?');
    expect(source).toContain('const disputes = canReadDisputes ?');
    expect(source).toContain('const services = canReadServices ?');
  });

  it('financial preparation and approval permissions are distinct', async () => {
    await systemDb(async (db) => {
      const permissions = await db.query<{ code: string }>(`select code from permissions where code in ('settlement.draft','settlement.approve','escrow.post_draft','escrow.approve_disbursement')`);
      expect(permissions.rows).toHaveLength(4);
    });
  });
});
