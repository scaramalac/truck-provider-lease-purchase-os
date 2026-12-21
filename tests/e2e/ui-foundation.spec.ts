import { expect, test, type Page } from '@playwright/test';
import '../load-env-helper';
import { migrationFixtureDb } from '../../scripts/fixture-db';
import { encryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';

const ownerEmail = 'synthetic.owner@example.invalid';

function ownerPassword() {
  const password = process.env.E2E_OWNER_PASSWORD;
  if (!password) throw new Error('E2E_OWNER_PASSWORD is required');
  return password;
}

const ownerTotpSecret = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

async function signInOwner(page: Page) {
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into mfa_enrollments(user_id,secret_ciphertext,confirmed_at,disabled_at,last_otp_step)
       select id,$2,now(),null,null from users where email=$1
       on conflict(user_id) do update set secret_ciphertext=excluded.secret_ciphertext,confirmed_at=excluded.confirmed_at,disabled_at=null,last_otp_step=null`,
      [ownerEmail, encryptSecret(ownerTotpSecret)]
    );
    await db.query(`update users set mfa_enabled=true where email=$1`, [ownerEmail]);
  });
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(ownerEmail);
  await page.locator('input[name="password"]').fill(ownerPassword());
  await page.locator('input[name="otp"]').fill(generateTotpCode(ownerTotpSecret));
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/dashboard/);
}


test('premium shell provides command palette navigation and persistent accessible themes', async ({ page }) => {
  await signInOwner(page);
  await expect(page.getByRole('button', { name: 'Dark' })).toBeVisible();
  await page.keyboard.press('Control+K');
  const palette = page.getByRole('dialog', { name: 'Command palette' });
  await expect(palette).toBeVisible();
  await palette.getByLabel('Search workspace').fill('profitability');
  await palette.getByRole('link', { name: /Profitability/ }).first().click();
  await expect(page).toHaveURL(/profitability/);

  await page.keyboard.press('Control+K');
  await page.getByRole('dialog', { name: 'Command palette' }).getByLabel('Search workspace').fill('Synthetic Contractor 1 LLC');
  await expect(page.getByText('No navigation results')).toBeVisible();
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Dark' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.getByRole('button', { name: 'System' }).click();
});

test('desktop sidebar collapse and mobile navigation remain operable', async ({ page }) => {
  await signInOwner(page);
  await page.getByRole('button', { name: 'Collapse sidebar' }).click();
  await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible();
  await page.getByRole('button', { name: 'Expand sidebar' }).click();
  await expect(page.getByRole('link', { name: 'Executive Dashboard', exact: true })).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/dashboard');
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await expect(page.getByText('Executive Intelligence')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Legal Documents', exact: true })).toBeVisible();
  await page.locator('aside a').first().click();
  await page.waitForURL(/dashboard/);
  await expect.poll(async () => {
    const drawerBox = await page.locator('aside').boundingBox();
    return drawerBox ? drawerBox.x + drawerBox.width : 0;
  }).toBeLessThanOrEqual(1);
  await page.getByRole('button', { name: 'Open navigation' }).click();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});
