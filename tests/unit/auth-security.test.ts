import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { generateTotpCode, generateTotpSecret, verifyTotp, base32Decode } from '@/lib/mfa';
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

  it('financial preparation and approval permissions are distinct', async () => {
    await systemDb(async (db) => {
      const permissions = await db.query<{ code: string }>(`select code from permissions where code in ('settlement.draft','settlement.approve','escrow.post_draft','escrow.approve_disbursement')`);
      expect(permissions.rows).toHaveLength(4);
    });
  });
});
