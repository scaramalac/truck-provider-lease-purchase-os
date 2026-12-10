import { expect, test, type Page } from '@playwright/test';
import '../load-env-helper';
import { systemDb } from '../../lib/db';
import { decryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';

const ownerEmail = 'info@truckprovider.com';

async function signInOwner(page: Page) {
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
  await page.waitForURL(/dashboard/);
}

test('owner can search, preview, download, assemble, and inspect legal decision register', async ({ page }) => {
  await signInOwner(page);
  await page.goto('/legal-documents');
  await expect(page.getByRole('heading', { name: 'Legal Documents' })).toBeVisible();
  await expect(page.getByText('32-document authoritative legal package')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Independent Contractor Operating Agreement' })).toBeVisible();

  await page.locator('input[name="q"]').fill('security escrow');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.getByRole('link', { name: 'Security Escrow Agreement' })).toBeVisible();
  await page.getByRole('link', { name: 'Security Escrow Agreement' }).click();
  await expect(page.getByRole('heading', { name: 'Security Escrow Agreement' })).toBeVisible();
  await expect(page.locator('iframe[title="Security Escrow Agreement preview"]')).toBeVisible();
  await expect(page.frameLocator('iframe[title="Security Escrow Agreement preview"]').getByText('Optional security escrow terms')).toBeVisible();
  await expect(page.getByText('Required input validation')).toBeVisible();

  const docxStatus = await page.evaluate(async (href) => (await fetch(href!)).status, await page.locator('a', { hasText: 'DOCX' }).first().getAttribute('href'));
  expect(docxStatus).toBe(200);
  const zipResponse = await page.evaluate(async () => {
    const response = await fetch('/api/legal-documents/package-zip');
    return { status: response.status, type: response.headers.get('content-type'), hash: response.headers.get('x-package-sha256'), size: (await response.arrayBuffer()).byteLength };
  });
  expect(zipResponse.status).toBe(200);
  expect(zipResponse.type).toContain('application/zip');
  expect(zipResponse.hash).toMatch(/^[0-9a-f]{64}$/);
  expect(zipResponse.size).toBeGreaterThan(100_000);

  await page.goto('/administration/decisions?q=dispute');
  await expect(page.getByRole('heading', { name: 'Management Decisions' })).toBeVisible();
  await expect(page.getByText(/DISPUTE FORUM|dispute/i).first()).toBeVisible();
});

test('owner can create a synthetic draft contract and assemble an immutable package archive', async ({ page }) => {
  await signInOwner(page);
  await page.goto('/lease-agreements');
  await expect(page.getByRole('heading', { name: 'Lease Agreements' })).toBeVisible();
  await page.locator('select[name="contractorId"]').selectOption({ index: 1 });
  await page.locator('select[name="programCode"]').selectOption('B_STANDARD');
  await page.getByRole('button', { name: 'Create draft' }).click();
  await expect(page.getByText('Synthetic draft contract instance created.')).toBeVisible();
  await page.getByRole('button', { name: 'Assemble package' }).first().click();
  await expect(page.getByText('Synthetic contract package assembled into immutable private storage.')).toBeVisible();
  await expect(page.getByText('32-document synthetic contract package').first()).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.locator('a', { hasText: 'contract-package-' }).first().click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^contract-package-.*\.zip$/);
});
