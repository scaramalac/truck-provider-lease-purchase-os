import { expect, test, type Page } from '@playwright/test';
import '../load-env-helper';
import { systemDb } from '../../lib/db';
import { decryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';

async function signInOwner(page: Page) {
  const ownerEmail = 'info@truckprovider.com';
  const password = process.env.E2E_OWNER_PASSWORD;
  if (!password) throw new Error('E2E_OWNER_PASSWORD is required');
  const enrollment = await systemDb(async (db) => db.query<{ secret_ciphertext: string }>(`select me.secret_ciphertext from mfa_enrollments me join users u on u.id=me.user_id where u.email=$1 and me.confirmed_at is not null and me.disabled_at is null limit 1`, [ownerEmail]));
  await systemDb(async (db) => db.query(`update mfa_enrollments set last_otp_step=null where user_id=(select id from users where email=$1)`, [ownerEmail]));
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(ownerEmail);
  await page.locator('input[name="password"]').fill(password);
  if (enrollment.rows[0]) await page.locator('input[name="otp"]').fill(generateTotpCode(decryptSecret(enrollment.rows[0].secret_ciphertext)));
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
