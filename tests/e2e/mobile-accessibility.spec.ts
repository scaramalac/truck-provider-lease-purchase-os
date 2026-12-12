import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import '../load-env-helper';
import { systemDb } from '../../lib/db';
import { decryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';

test.use({ viewport: { width: 390, height: 844 } });
test.setTimeout(240000);

async function signInOwnerForMobile(page: import('@playwright/test').Page) {
  const ownerEmail = 'info@truckprovider.com';
  const password = process.env.E2E_OWNER_PASSWORD;
  if (!password) throw new Error('E2E_OWNER_PASSWORD is required');
  const enrollment = await systemDb(async (db) => db.query<{ secret_ciphertext: string }>(
    `select me.secret_ciphertext from mfa_enrollments me join users u on u.id=me.user_id where u.email=$1 and me.confirmed_at is not null and me.disabled_at is null limit 1`, [ownerEmail]
  ));
  await systemDb(async (db) => db.query(`update mfa_enrollments set last_otp_step=null where user_id=(select id from users where email=$1)`, [ownerEmail]));
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(ownerEmail);
  await page.locator('input[name="password"]').fill(password);
  if (enrollment.rows[0]) await page.locator('input[name="otp"]').fill(generateTotpCode(decryptSecret(enrollment.rows[0].secret_ciphertext)));
  await page.getByRole('button', { name: 'Sign in' }).click();
  if (!enrollment.rows[0]) {
    await page.waitForURL(/mfa-setup/);
    const uri = await page.locator('textarea').inputValue();
    const secret = new URL(uri).searchParams.get('secret');
    await page.locator('input[name="code"]').fill(generateTotpCode(secret!));
    await page.getByRole('button', { name: 'Confirm MFA' }).click();
  }
  await page.waitForURL(/dashboard/);
}


test('mobile contractor portal renders without horizontal overflow or serious accessibility violations', async ({ page }) => {
  const password = process.env.E2E_OWNER_PASSWORD;
  if (!password) throw new Error('E2E_OWNER_PASSWORD is required for the seeded synthetic contractor in the test environment');
  await page.goto('/login');
  const loginAccessibility = await new AxeBuilder({ page }).analyze();
  expect(loginAccessibility.violations.filter((violation) => ['serious', 'critical'].includes(violation.impact ?? ''))).toEqual([]);

  await page.locator('input[name="email"]').fill('synthetic.contractor1@example.invalid');
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/\/portal/);
  await expect(page.getByRole('heading', { name: 'Contractor Portal' })).toBeVisible();
  await expect(page.getByText('Synthetic Contractor 1 LLC', { exact: true })).toBeVisible();
  await page.waitForLoadState('networkidle');
  const disputeDescription = page.getByLabel('Description');
  await disputeDescription.fill('short');
  await expect(page.getByRole('alert').filter({ hasText: /lengthen|short|characters/i })).toBeVisible();
  await disputeDescription.fill('Synthetic autosaved dispute description for validation');
  await page.reload();
  await expect(page.getByLabel('Description')).toHaveValue('Synthetic autosaved dispute description for validation');
  await page.getByLabel('Description').fill('');

  const horizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  expect(horizontalOverflow).toBe(false);
  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations.filter((violation) => ['serious', 'critical'].includes(violation.impact ?? ''))).toEqual([]);
});


test('mobile management shell keeps header actions within viewport', async ({ page }) => {
  await signInOwnerForMobile(page);
  for (const path of ['/dashboard', '/profitability', '/equipment-financing', '/contractors', '/equipment', '/ownership-progress', '/ancillary-revenue', '/lease-agreements', '/legal-documents', '/settlements', '/escrow-reserves', '/disputes', '/administration/decisions', '/uat']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const measurement = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      signOutRight: document.querySelector('header button[type="submit"]')?.getBoundingClientRect().right ?? 0,
      viewport: document.documentElement.clientWidth,
      offenders: Array.from(document.querySelectorAll('body *')).map((element) => {
        const rect = element.getBoundingClientRect();
        return {
          tag: element.tagName.toLowerCase(),
          className: typeof element.className === 'string' ? element.className : '',
          text: (element.textContent ?? '').trim().slice(0, 80),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          width: Math.round(rect.width),
          clipped: (() => { let node: Element | null = element.parentElement; while (node) { const overflow = getComputedStyle(node).overflowX; if (['auto','scroll','hidden','clip'].includes(overflow)) return true; node = node.parentElement; } return false; })()
        };
      }).filter((entry) => entry.width > 0 && entry.right > document.documentElement.clientWidth + 1 && !entry.clipped).slice(0, 20)
    }));
    if (measurement.overflow > 1) console.log('mobile overflow offenders', JSON.stringify(measurement.offenders, null, 2));
    expect(measurement.overflow, `${path} horizontal overflow`).toBeLessThanOrEqual(1);
    expect(measurement.signOutRight, `${path} sign-out action must remain visible`).toBeLessThanOrEqual(measurement.viewport + 1);
    if (['/dashboard', '/profitability', '/equipment-financing', '/contractors', '/equipment', '/ownership-progress', '/ancillary-revenue', '/lease-agreements', '/legal-documents', '/settlements', '/escrow-reserves', '/disputes', '/administration/decisions'].includes(path)) {
      const dashboardAccessibility = await new AxeBuilder({ page }).analyze();
      expect(dashboardAccessibility.violations.filter((violation) => ['serious', 'critical'].includes(violation.impact ?? ''))).toEqual([]);
    }
  }
});
