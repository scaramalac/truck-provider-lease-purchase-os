import AxeBuilder from '@axe-core/playwright';
import bcrypt from 'bcryptjs';
import { expect, test, type Page } from '@playwright/test';
import '../load-env-helper';
import { systemDb } from '../../lib/db';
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

async function enrollmentCount(email: string) {
  const result = await systemDb(async (db) => db.query<{ count: string }>(
    `select count(*)::text count from mfa_enrollments me join users u on u.id=me.user_id where u.email=$1`,
    [email]
  ));
  return Number(result.rows[0]!.count);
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

  const state = await systemDb(async (db) => db.query<{ mfa_enabled: boolean; confirmed: boolean }>(
    `select u.mfa_enabled,(me.confirmed_at is not null) confirmed
     from users u join mfa_enrollments me on me.user_id=u.id
     where u.email=$1 and me.disabled_at is null`,
    [email]
  ));
  expect(state.rows[0]).toEqual({ mfa_enabled: true, confirmed: true });

  await page.goto('/mfa-setup');
  await expect(page.getByText('The confirmed authenticator secret is not redisplayed.')).toBeVisible();
  await expect(page.getByLabel('Authenticator setup URI')).toHaveCount(0);
  const body = await page.locator('body').textContent();
  expect(body).not.toContain(secret!);
  expect(body).not.toContain('otpauth://');
});
