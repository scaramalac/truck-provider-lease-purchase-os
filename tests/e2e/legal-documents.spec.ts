import { expect, test, type Page } from '@playwright/test';
import '../load-env-helper';
import { migrationFixtureDb } from '../../scripts/fixture-db';
import { encryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';

const ownerEmail = 'info@truckprovider.com';

const ownerTotpSecret = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

async function signInOwner(page: Page) {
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

test('owner can search, preview, download, assemble, and inspect legal decision register', async ({ page }) => {
  await signInOwner(page);
  await page.goto('/legal-documents');
  await expect(page.getByRole('heading', { name: 'Legal document workspace' })).toBeVisible();
  await expect(page.getByText(/document authoritative legal package/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Independent Contractor Operating Agreement' })).toBeVisible();

  await expect(page.getByText('Share with selected contractor')).toBeVisible();
  await expect(page.getByLabel(/Shared purpose required/)).toBeVisible();

  await page.getByLabel('Search legal documents').fill('security escrow');
  await expect(page.getByRole('link', { name: 'Security Escrow Agreement' })).toBeVisible();
  expect(page.url()).toContain('q=security');
  await page.reload();
  await expect(page.getByLabel('Search legal documents')).toHaveValue('security escrow');
  await page.getByRole('link', { name: 'Security Escrow Agreement' }).click();
  await expect(page.getByRole('heading', { name: 'Security Escrow Agreement' })).toBeVisible();
  await expect(page.locator('iframe[title="Security Escrow Agreement preview"]')).toBeVisible();
  const htmlArtifactResponse = await page.evaluate(async () => {
    const src = document.querySelector<HTMLIFrameElement>('iframe[title="Security Escrow Agreement preview"]')?.src;
    const response = await fetch(src!);
    return { status: response.status, csp: response.headers.get('content-security-policy'), frame: response.headers.get('x-frame-options'), cacheControl: response.headers.get('cache-control') };
  });
  expect(htmlArtifactResponse.status).toBe(200);
  expect(htmlArtifactResponse.csp).toContain("default-src 'none'");
  expect(htmlArtifactResponse.frame).toBe('SAMEORIGIN');
  expect(htmlArtifactResponse.cacheControl).toBe('private,no-store');
  const missingArtifactResponse = await page.evaluate(async () => {
    const response = await fetch('/api/legal-documents/version/00000000-0000-0000-0000-000000000000/html');
    return { status: response.status, csp: response.headers.get('content-security-policy'), cacheControl: response.headers.get('cache-control') };
  });
  expect(missingArtifactResponse.status).toBe(404);
  expect(missingArtifactResponse.csp).toContain("default-src 'none'");
  expect(missingArtifactResponse.cacheControl).toBe('private,no-store');
  await expect(page.frameLocator('iframe[title="Security Escrow Agreement preview"]').getByText('Optional security escrow terms')).toBeVisible();
  await expect(page.getByText('Required inputs', { exact: true })).toBeVisible();
  await expect(page.getByText('Execution readiness status')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Full-screen preview' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'HTML redline diff' })).toBeVisible();
  await expect(page.getByText('HTML SHA-256')).toBeVisible();
  await expect(page.locator('dd code').filter({ hasText: /^[0-9a-f]{64}$/ }).first()).toBeVisible();

  const docxResponse = await page.evaluate(async (href) => {
    const response = await fetch(href!);
    return { status: response.status, cacheControl: response.headers.get('cache-control') };
  }, await page.locator('a', { hasText: 'DOCX' }).first().getAttribute('href'));
  expect(docxResponse.status).toBe(200);
  expect(docxResponse.cacheControl).toBe('private,no-store');
  const redlineResponse = await page.evaluate(async (href) => {
    const response = await fetch(href!);
    return { status: response.status, cacheControl: response.headers.get('cache-control') };
  }, await page.getByRole('link', { name: 'HTML redline diff' }).getAttribute('href'));
  expect(redlineResponse.status).toBe(200);
  expect(redlineResponse.cacheControl).toBe('private,no-store');
  const zipResponse = await page.evaluate(async () => {
    const response = await fetch('/api/legal-documents/package-zip');
    return { status: response.status, type: response.headers.get('content-type'), cacheControl: response.headers.get('cache-control'), hash: response.headers.get('x-package-sha256'), size: (await response.arrayBuffer()).byteLength };
  });
  expect(zipResponse.status).toBe(200);
  expect(zipResponse.type).toContain('application/zip');
  expect(zipResponse.cacheControl).toBe('private,no-store');
  expect(zipResponse.hash).toMatch(/^[0-9a-f]{64}$/);
  expect(zipResponse.size).toBeGreaterThan(100_000);

  await page.goto('/legal-documents');
  await page.getByLabel('Search legal documents').fill('Equipment Purchase Agreement');
  await expect(page.getByRole('link', { name: 'Equipment Purchase Agreement' })).toBeVisible();
  await expect(page.getByText('No comparison')).toBeVisible();

  await page.goto('/administration/decisions?q=dispute');
  await expect(page.getByRole('heading', { name: 'Management Decisions' })).toBeVisible();
  await expect(page.getByText(/DISPUTE FORUM|dispute/i).first()).toBeVisible();
});

test('owner can prepare transaction inputs and generate a populated applicable package archive', async ({ page }) => {
  await signInOwner(page);
  await page.goto('/lease-agreements');
  await expect(page.getByRole('heading', { name: 'Contract generation workspace' })).toBeVisible();
  await expect(page.getByText('Guided generation workflow')).toBeVisible();
  await page.locator('select[name="contractorId"]').selectOption({ index: 1 });
  await page.locator('select[name="programCode"]').selectOption('B_STANDARD');
  await page.getByRole('button', { name: 'Create draft' }).click();
  await page.waitForURL(/\/lease-agreements\/[0-9a-f-]+\/prepare/);
  await expect(page.getByRole('heading', { name: 'Guided transaction-specific contract preparation' })).toBeVisible();
  await expect(page.getByText('Structured field dictionary')).toBeVisible();
  await expect(page.getByLabel('Contract generation progress')).toBeVisible();
  await expect(page.getByText('Financing provider type').first()).toBeVisible();
  await expect(page.getByText('Related-party ownership/control summary')).toBeVisible();
  await expect(page.getByText('Total financing charge dollars')).toBeVisible();
  await expect(page.getByText(/continue equipment payments directly/)).toBeVisible();
  await page.locator('select[name="financingProviderType"]').selectOption('equipment_group_in_house');
  await page.locator('input[name="lessorLegalName"]').fill('Equipment Group LLC');
  await page.locator('textarea[name="relatedPartyRelationshipSummary"]').fill('Synthetic Equipment Group common ownership/control matrix incomplete; execution blocked pending counsel.');
  await page.locator('select[name="tractorEquipmentUnitId"]').selectOption({ index: 1 });
  await page.locator('select[name="trailerEquipmentUnitId"]').selectOption({ index: 1 });
  const contractorEmailFallback = page.locator('input[name="contractorEmail"]');
  if ((await contractorEmailFallback.inputValue()) === '') await contractorEmailFallback.fill('synthetic.contractor@example.invalid');
  await page.getByRole('button', { name: 'Validate and save transaction input' }).click();
  await expect(page.getByText('Transaction input validated and saved.')).toBeVisible();
  await page.getByRole('button', { name: 'Generate populated applicable package' }).click();
  await page.waitForURL(/\/lease-agreements\?assembled=1/);
  await expect(page.getByText(/Synthetic transaction-specific contract package assembled/)).toBeVisible();
  await expect(page.getByText(/applicable populated documents/)).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.locator('a', { hasText: 'transaction-contract-package-' }).first().click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^transaction-contract-package-.*\.zip$/);
});
