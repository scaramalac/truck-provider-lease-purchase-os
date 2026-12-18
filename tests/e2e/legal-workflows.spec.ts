import { expect, test, type Page } from '@playwright/test';
import '../load-env-helper';
import { systemDb } from '../../lib/db';
import { migrationFixtureDb } from '../../scripts/fixture-db';
import { encryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';

function password() {
  const value = process.env.E2E_OWNER_PASSWORD;
  if (!value) throw new Error('E2E_OWNER_PASSWORD is required');
  return value;
}

const knownTestTotpSecret = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

async function signIn(page: Page, email: string, destination: RegExp) {
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into mfa_enrollments(user_id,secret_ciphertext,confirmed_at,disabled_at,last_otp_step)
       select id,$2,now(),null,null from users where email=$1
       on conflict(user_id) do update set secret_ciphertext=excluded.secret_ciphertext,confirmed_at=excluded.confirmed_at,disabled_at=null,last_otp_step=null`,
      [email, encryptSecret(knownTestTotpSecret)]
    );
    await db.query(`update users set mfa_enabled=true where email=$1`, [email]);
  });
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password());
  await page.locator('input[name="otp"]').fill(generateTotpCode(knownTestTotpSecret));
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(destination);
}

test('management legal command center and workflow detail render deterministic blocked checklists', async ({ page }) => {
  test.setTimeout(120000);
  await signIn(page, 'synthetic.owner@example.invalid', /dashboard/);
  await page.goto('/legal-workflows');
  await expect(page.getByRole('heading', { name: 'Legal Command Center' })).toBeVisible();
  await expect(page.getByText('Mandatory missing workflow documents')).toBeVisible();
  await expect(page.getByText('contractor application and business entity intake').first()).toBeVisible();
  await expect(page.getByText('Contractor legal workflows')).toBeVisible();
  await expect(page.getByText('Controlled legal exports')).toBeVisible();
  await expect(page.getByText('Contractor-by-document completion matrix')).toBeVisible();
  await expect(page.getByText('Synthetic Performance Contractor 01 LLC').first()).toBeVisible();

  await page.getByRole('link', { name: 'Synthetic Performance Contractor 01 LLC' }).first().click();
  await expect(page).toHaveURL(/\/legal-workflows\//);
  await expect(page.getByRole('heading', { name: 'Synthetic Performance Contractor 01 LLC' })).toBeVisible();
  await expect(page.getByText('Workflow gate position')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Required document checklist' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Dependency matrix evidence' })).toBeVisible();
  await expect(page.locator('tbody').getByText('TP-LP-001').first()).toBeVisible();
  await expect(page.getByText('not yet applicable').first()).toBeVisible();
  await expect(page.getByText(/licensed counsel review required/i).first()).toBeVisible();
  const inventoryCsv = await page.context().request.get('/api/legal-workflows/inventory/csv?purpose=browser%20validation');
  expect(inventoryCsv.status()).toBe(200);
  expect(inventoryCsv.headers()['x-frame-options']).toBe('DENY');
  expect(inventoryCsv.headers()['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(await inventoryCsv.text()).toContain('TP-LP-001');
  const exportEvidence = await systemDb(async (db) => db.query<{ after_reference: { artifact?: string; purpose?: string; format?: string } }>(
    `select after_reference from audit_events where action='legal_inventory.csv_exported' order by created_at desc limit 1`
  ));
  expect(exportEvidence.rows[0]?.after_reference).toMatchObject({ artifact: 'legal_inventory', format: 'csv', purpose: 'browser validation' });
  const readinessXlsx = await page.context().request.get('/api/legal-workflows/readiness/xlsx');
  expect(readinessXlsx.status()).toBe(200);
  expect(readinessXlsx.headers()['content-type']).toContain('spreadsheetml');

  await page.getByRole('button', { name: 'Recalculate checklist' }).click();
  await expect(page.getByText('manual checklist recalculation requested').first()).toBeVisible();
});

test('contractor agreement portal hides internal-only records and blocks signing without approval', async ({ page }) => {
  test.setTimeout(120000);
  await signIn(page, 'synthetic.performance.contractor1@example.invalid', /portal/);
  await page.goto('/portal/agreements');
  await expect(page.getByRole('heading', { name: 'Agreements and signing readiness' })).toBeVisible();
  await expect(page.getByText('Production signing remains blocked')).toBeVisible();
  await expect(page.getByText('Your document checklist')).toBeVisible();
  await expect(page.getByText('Agreement lifecycle progress')).toBeVisible();
  await expect(page.getByText('TP-LP-001').first()).toBeVisible();
  await expect(page.getByText('TP-LP-025')).toHaveCount(0);
  await expect(page.getByText('TP-LP-029')).toHaveCount(0);
  await expect(page.getByText('TP-LP-035')).toHaveCount(0);
  await expect(page.getByText('Same-Day Launch Readiness Checklist')).toHaveCount(0);
  await expect(page.getByText('Downtime, Repair, and Market-Hardship Policy')).toHaveCount(0);
  await expect(page.getByText('Indiana Relocation Governance and Compliance Checklist')).toHaveCount(0);
  await expect(page.getByText('not required yet — becomes applicable only after the documented lifecycle event occurs').first()).toBeVisible();
  await page.goto('/portal');
  await expect(page.getByRole('link', { name: /Agreements/ })).toBeVisible();
});

test('contractor profile exposes restricted legal lifecycle link for authorized management', async ({ page }) => {
  test.setTimeout(120000);
  await signIn(page, 'synthetic.owner@example.invalid', /dashboard/);
  await page.goto('/contractors');
  await page.getByRole('link', { name: 'Synthetic Performance Contractor 01 LLC' }).first().click();
  await page.getByRole('link', { name: 'Legal lifecycle' }).click();
  await expect(page).toHaveURL(/tab=legal/);
  await expect(page.getByText('Legal signing lifecycle')).toBeVisible();
  await expect(page.getByRole('link', { name: 'open legal workflow' }).first()).toBeVisible();
});
