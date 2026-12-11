import { expect, test, type Page } from '@playwright/test';
import '../load-env-helper';
import { systemDb } from '../../lib/db';
import { decryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';

const ownerEmail = 'info@truckprovider.com';

function password() {
  const value = process.env.E2E_OWNER_PASSWORD;
  if (!value) throw new Error('E2E_OWNER_PASSWORD is required');
  return value;
}

async function signInOwner(page: Page) {
  const enrollment = await systemDb(async (db) => db.query<{ secret_ciphertext: string }>(`select me.secret_ciphertext from mfa_enrollments me join users u on u.id=me.user_id where u.email=$1 and me.confirmed_at is not null and me.disabled_at is null limit 1`, [ownerEmail]));
  await systemDb(async (db) => db.query(`update mfa_enrollments set last_otp_step=null where user_id=(select id from users where email=$1)`, [ownerEmail]));
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(ownerEmail);
  await page.locator('input[name="password"]').fill(password());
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

test('owner can review ancillary catalog, economics, compliance and profitability dashboard', async ({ page }) => {
  await signInOwner(page);
  await page.goto('/ancillary-revenue');
  await expect(page.getByRole('heading', { name: 'Ancillary Revenue & Optional Services' })).toBeVisible();
  await expect(page.getByText('Configurable service catalog')).toBeVisible();
  await expect(page.getByText('Oversize and overweight permits').first()).toBeVisible();
  const catalogForm = page.locator('input[name="serviceKey"][value="oversize_overweight_permits"]').locator('xpath=ancestor::form[1]');
  await catalogForm.getByRole('button', { name: 'Save service' }).click();
  await page.waitForURL(/service=saved/);
  await expect(page.getByText('Ancillary profitability calculator')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Export ancillary CSV' })).toBeVisible();
  await expect(page.getByText('Tax, registration and permit compliance')).toBeVisible();
  await expect(page.getByText('Rental equipment inventory and assignments')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Insurance compensation controls' })).toBeVisible();
  await expect(page.getByText('Maintenance and repair profitability')).toBeVisible();
  await expect(page.getByText('government funds or refundable deposits as profit')).toBeVisible();
  await expect(page.getByText('New versions preserve historical pricing')).toBeVisible();
  await expect(page.getByText('15% is an illustrative modeling scenario only.')).toBeVisible();
  const exportResponse = await page.request.get('/api/reports/ancillary');
  expect(exportResponse.status()).toBe(200);
  expect(await exportResponse.text()).toContain('ancillary_service_key');
});

test('contractor portal exposes safe optional-service disclosures without internal economics', async ({ page }) => {
  await systemDb(async (db) => db.query(`delete from contractor_service_elections where contractor_id in (select id from contractors where legal_name='Synthetic Contractor 1 LLC') and service_catalog_id in (select id from ancillary_service_catalog where service_key='additional_equipment_rental')`));
  await page.goto('/login');
  await page.locator('input[name="email"]').fill('synthetic.contractor1@example.invalid');
  await page.locator('input[name="password"]').fill(password());
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/dashboard|portal/);
  await page.goto('/portal');
  await expect(page.getByText('Optional services and equipment rentals')).toBeVisible();
  await expect(page.getByText('internal margins, compensation arrangements and entity economics are excluded')).toBeVisible();
  await expect(page.getByText('Additional equipment rental').first()).toBeVisible();
  const row = page.locator('tr', { hasText: 'Additional equipment rental' }).first();
  await row.locator('input[name="affirmativeElection"]').check();
  await row.getByRole('button', { name: 'Elect' }).click();
  await expect(page.getByText('Optional service election recorded as pending legal/activation review.')).toBeVisible();
  await expect(page.getByText('Additional equipment rental').first()).toBeVisible();
  await expect(page.getByText('elected_pending_activation').first()).toBeVisible();
  await expect(row.getByRole('button', { name: 'Elect' })).toHaveCount(0);
  await expect(row.getByText('election recorded: elected_pending_activation')).toBeVisible();
});
