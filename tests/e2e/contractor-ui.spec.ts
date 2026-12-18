import { expect, test, type Page } from '@playwright/test';
import '../load-env-helper';
import { migrationFixtureDb } from '../../scripts/fixture-db';
import { encryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';

const ownerTotpSecret = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

async function signInOwner(page: Page) {
  const ownerEmail = 'synthetic.owner@example.invalid';
  const password = process.env.E2E_OWNER_PASSWORD;
  if (!password) throw new Error('E2E_OWNER_PASSWORD is required');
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
  await page.locator('input[name="password"]').fill(password);
  await page.locator('input[name="otp"]').fill(generateTotpCode(ownerTotpSecret));
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/dashboard/);
}

test('contractor directory, profile tabs, equipment directory, and ancillary catalog render redesigned workflows', async ({ page }) => {
  await signInOwner(page);

  await page.goto('/contractors');
  await expect(page.getByRole('heading', { name: 'Contractor lifecycle management' })).toBeVisible();
  await expect(page.getByText('Contractor directory')).toBeVisible();
  await page.getByLabel('Search contractors').fill('Synthetic Contractor 1');
  await page.getByRole('link', { name: /Synthetic Contractor 1 LLC/ }).click();
  await expect(page).toHaveURL(/\/contractors\//);
  await expect(page.getByRole('heading', { name: 'Synthetic Contractor 1 LLC' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Financial', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ownership', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Ownership', exact: true }).click();
  await expect(page.getByText(/vested ownership equity/i).first()).toBeVisible();
  await page.getByRole('link', { name: 'Financial', exact: true }).click();
  await expect(page.getByText(/Settlement history/i).first()).toBeVisible();

  await page.goto('/equipment');
  await expect(page.getByRole('heading', { name: 'Equipment management' })).toBeVisible();
  await expect(page.getByText('Equipment directory')).toBeVisible();
  await page.getByLabel('Search equipment').fill('SYN');
  await expect(page.locator('article').first()).toBeVisible();

  await page.goto('/ancillary-revenue');
  await expect(page.getByRole('heading', { name: 'Ancillary Revenue & Optional Services' })).toBeVisible();
  await expect(page.getByText('Optional service catalog')).toBeVisible();
  await expect(page.getByText('IFTA administration').first()).toBeVisible();
  await expect(page.getByText('Government taxes, refundable deposits and premium pass-throughs are excluded from profit.')).toBeVisible();
});
