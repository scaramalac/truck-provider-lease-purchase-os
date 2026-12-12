import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import '../load-env-helper';
import { systemDb } from '../../lib/db';
import { decryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';

test.setTimeout(480000);

const widths = [360, 390, 430, 768, 1024, 1280, 1440, 1920];
const managementRoutes = [
  '/dashboard',
  '/profitability',
  '/equipment-financing',
  '/contractors',
  '/equipment',
  '/ownership-progress',
  '/ancillary-revenue',
  '/lease-agreements',
  '/legal-documents',
  '/settlements',
  '/escrow-reserves',
  '/disputes',
  '/administration/decisions',
  '/administration',
  '/operating-kpis',
  '/operations',
  '/reports',
  '/compliance',
  '/integrations',
  '/help',
  '/uat'
];

async function signInOwner(page: Page) {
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

async function measurePage(page: Page, path: string, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(path);
  await page.waitForLoadState('networkidle');
  const measurement = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    viewport: document.documentElement.clientWidth,
    mainVisible: Boolean(document.querySelector('main')),
    signOutRight: document.querySelector('header button[type="submit"]')?.getBoundingClientRect().right ?? 0,
    offenders: Array.from(document.querySelectorAll('body *')).map((element) => {
      const rect = element.getBoundingClientRect();
      let clipped = false;
      let node: Element | null = element.parentElement;
      while (node) {
        const overflow = getComputedStyle(node).overflowX;
        if (['auto', 'scroll', 'hidden', 'clip'].includes(overflow)) { clipped = true; break; }
        node = node.parentElement;
      }
      return {
        tag: element.tagName.toLowerCase(),
        className: typeof element.className === 'string' ? element.className : '',
        text: (element.textContent ?? '').trim().slice(0, 80),
        right: Math.round(rect.right),
        width: Math.round(rect.width),
        clipped
      };
    }).filter((entry) => entry.width > 0 && entry.right > document.documentElement.clientWidth + 1 && !entry.clipped).slice(0, 12)
  }));
  if (measurement.overflow > 1) console.log(`${width}px ${path} overflow offenders`, JSON.stringify(measurement.offenders, null, 2));
  expect(measurement.overflow, `${width}px ${path} horizontal overflow`).toBeLessThanOrEqual(1);
  expect(measurement.mainVisible, `${width}px ${path} main landmark`).toBe(true);
  if (path !== '/login') expect(measurement.signOutRight, `${width}px ${path} sign-out control`).toBeLessThanOrEqual(width + 1);
  return measurement;
}

test('login and MFA entry surfaces remain responsive across the required viewport matrix', async ({ page }) => {
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/login');
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
    const measurement = await measurePage(page, '/login', width);
    expect(measurement.overflow).toBeLessThanOrEqual(1);
    if (width === 390 || width === 1440) {
      const accessibility = await new AxeBuilder({ page }).analyze();
      expect(accessibility.violations.filter((violation) => ['serious', 'critical'].includes(violation.impact ?? ''))).toEqual([]);
    }
  }
});

test('management application responsive matrix preserves document containment and shell controls', async ({ page }) => {
  await signInOwner(page);
  for (const width of widths) {
    for (const path of managementRoutes) {
      await measurePage(page, path, width);
    }
  }
});

test('contractor portal responsive matrix preserves mobile-first financial workflows', async ({ page }) => {
  const password = process.env.E2E_OWNER_PASSWORD;
  if (!password) throw new Error('E2E_OWNER_PASSWORD is required for the seeded synthetic contractor in the test environment');
  await page.goto('/login');
  await page.locator('input[name="email"]').fill('synthetic.contractor1@example.invalid');
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/\/portal/);
  for (const width of widths) {
    await measurePage(page, '/portal', width);
    await expect(page.getByRole('heading', { name: 'Contractor Portal' })).toBeVisible();
  }
});


test('mobile table column controls and keyboard skip link remain usable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signInOwner(page);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
  const mobileHeaderTitle = page.locator('header').getByText('Executive Dashboard', { exact: true });
  const mobileHeaderTitleBox = await mobileHeaderTitle.boundingBox();
  expect(mobileHeaderTitleBox, 'mobile header title bounding box').not.toBeNull();
  expect(mobileHeaderTitleBox!.width, 'mobile header title must not collapse into a clipped sliver').toBeGreaterThan(100);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/dashboard');
  const desktopAccessibility = await new AxeBuilder({ page }).analyze();
  expect(desktopAccessibility.violations.filter((violation) => ['serious', 'critical'].includes(violation.impact ?? ''))).toEqual([]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/disputes');
  await page.getByText('Columns', { exact: true }).first().click();
  const panel = page.getByRole('group', { name: 'Visible column controls' }).first();
  await expect(panel).toBeVisible();
  const box = await panel.boundingBox();
  expect(box, 'column control panel bounding box').not.toBeNull();
  expect(box!.x, 'column control panel left edge').toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width, 'column control panel right edge').toBeLessThanOrEqual(390);
  await expect(panel.getByRole('checkbox').first()).toBeVisible();
});
