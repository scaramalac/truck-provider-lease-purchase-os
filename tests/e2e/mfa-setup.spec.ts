import AxeBuilder from '@axe-core/playwright';
import bcrypt from 'bcryptjs';
import { expect, test, type Page } from '@playwright/test';
import '../load-env-helper';
import { withDbContext } from '../../lib/db';
import { hashToken } from '../../lib/crypto';
import { migrationFixtureDb } from '../../scripts/fixture-db';
import { generateTotpCode } from '../../lib/mfa';

test.setTimeout(90_000);

function password() {
  const value = process.env.E2E_OWNER_PASSWORD;
  if (!value) throw new Error('E2E_OWNER_PASSWORD is required');
  return value;
}

async function createMfaRequiredManagementUser(email: string, plaintextPassword: string) {
  const passwordHash = await bcrypt.hash(plaintextPassword, 12);
  await migrationFixtureDb(async (db) => {
    const organization = await db.query<{ id: string }>('select id from organizations order by created_at limit 1');
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,password_hash,status,mfa_required)
       values($1,'Synthetic MFA Page User',$2,'active',true) returning id`,
      [email, passwordHash]
    );
    await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2)', [organization.rows[0]!.id, user.rows[0]!.id]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'company_owner','organization',$1)`, [organization.rows[0]!.id, user.rows[0]!.id]);
  });
}

async function governedSessionEnrollmentEvidence(page: Page) {
  const token = (await page.context().cookies()).find((cookie) => cookie.name === 'lpos_session')?.value;
  if (!token) throw new Error('governed MFA evidence requires the browser session cookie');
  const tokenHash = hashToken(token);
  return withDbContext({ actorType: 'anonymous' }, async (db) => {
    const session = await db.query<{ email: string; mfa_enabled: boolean }>(
      'select email,mfa_enabled from public.auth_resolve_session($1,false)',
      [tokenHash]
    );
    const enrollment = await db.query<{ confirmed_at: Date | string | null }>(
      'select confirmed_at from public.auth_mfa_enrollment_read($1)',
      [tokenHash]
    );
    return { session, enrollment };
  });
}

async function governedEnrollmentCount(page: Page, email: string) {
  const evidence = await governedSessionEnrollmentEvidence(page);
  if (evidence.session.rows[0]?.email !== email) throw new Error('governed session evidence does not match the arranged user email');
  return evidence.enrollment.rows.length;
}

async function expectNoSeriousAxeViolations(page: Page) {
  await expect(page).toHaveTitle(/Truck Provider Lease-Purchase OS/);
  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations.filter((violation) => ['serious', 'critical'].includes(violation.impact ?? ''))).toEqual([]);
}

test('password-verified MFA bootstrap renders accessibly on mobile and never redisplays confirmed secrets', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const plaintextPassword = password();
  const email = `mfa-page-${Date.now()}@example.invalid`;
  await createMfaRequiredManagementUser(email, plaintextPassword);
  const enrollmentCount = (expectedEmail: string) => governedEnrollmentCount(page, expectedEmail);

  await page.goto('/login');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(plaintextPassword);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/mfa-setup/);

  await expect(page.getByText('No authenticator secret has been created yet.')).toBeVisible();
  await expect(page.getByText('Viewing this page does not create one')).toBeVisible();
  await expect(page.getByLabel('Authenticator setup URI')).toHaveCount(0);
  expect(await enrollmentCount(email)).toBe(0);
  await expectNoSeriousAxeViolations(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)).toBe(false);

  await page.getByLabel('Current password').fill('wrong-password');
  await page.getByRole('button', { name: 'Generate setup secret' }).click();
  await page.waitForURL(/mfa-setup\?error=invalid/);
  await expect(page.getByText('Invalid or missing setup information.')).toBeVisible();
  await expect(page.getByLabel('Authenticator setup URI')).toHaveCount(0);
  expect(await enrollmentCount(email)).toBe(0);

  await page.getByLabel('Current password').fill(plaintextPassword);
  await page.getByRole('button', { name: 'Generate setup secret' }).click();
  const setupUri = page.getByLabel('Authenticator setup URI');
  await expect(setupUri).toBeVisible();
  const uri = await setupUri.inputValue();
  expect(uri).toContain('otpauth://totp/');
  const secret = new URL(uri).searchParams.get('secret');
  expect(secret).toBeTruthy();
  expect(await enrollmentCount(email)).toBe(1);
  await expectNoSeriousAxeViolations(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)).toBe(false);

  await page.getByLabel('6-digit authenticator code').fill(generateTotpCode(secret!));
  await page.getByRole('button', { name: 'Confirm MFA' }).click();
  await page.waitForURL(/dashboard/);

  const evidence = await governedSessionEnrollmentEvidence(page);
  if (evidence.session.rows[0]?.email !== email) throw new Error('governed session evidence does not match the arranged user email');
  const state = { rows: [{ mfa_enabled: evidence.session.rows[0]?.mfa_enabled, confirmed: evidence.enrollment.rows.length > 0 && evidence.enrollment.rows[0]!.confirmed_at !== null }] };
  expect(state.rows[0]).toEqual({ mfa_enabled: true, confirmed: true });

  await page.goto('/mfa-setup');
  await expect(page.getByText('The confirmed authenticator secret is not redisplayed.')).toBeVisible();
  await expect(page.getByLabel('Authenticator setup URI')).toHaveCount(0);
  const body = await page.locator('body').textContent();
  expect(body).not.toContain(secret!);
  expect(body).not.toContain('otpauth://');
});
