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
