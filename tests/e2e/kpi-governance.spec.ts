import { expect, test, type Page } from '@playwright/test';
import '../load-env-helper';
import { systemDb } from '../../lib/db';
import { decryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';

const ownerEmail = 'info@truckprovider.com';

async function signInOwner(page: Page) {
  const enrollment = await systemDb(async (db) => db.query<{ secret_ciphertext: string }>(
    `select me.secret_ciphertext from mfa_enrollments me join users u on u.id=me.user_id where u.email=$1 and me.confirmed_at is not null and me.disabled_at is null limit 1`, [ownerEmail]
  ));
  await systemDb(async (db) => db.query(`update mfa_enrollments set last_otp_step=null where user_id=(select id from users where email=$1)`, [ownerEmail]));
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(ownerEmail);
  await page.locator('input[name="password"]').fill(process.env.E2E_OWNER_PASSWORD!);
  if (enrollment.rows[0]) await page.locator('input[name="otp"]').fill(generateTotpCode(decryptSecret(enrollment.rows[0].secret_ciphertext)));
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/dashboard/);
}

test('owner can compute KPI snapshots and operate evidence-gated governance workflows', async ({ page }) => {
  await signInOwner(page);
  await expect(page.getByText('Unread notifications')).toBeVisible();
  await expect(page.getByText('Open workflows')).toBeVisible();

  await page.getByRole('link', { name: 'Operating KPIs' }).click();
  await expect(page.getByRole('heading', { name: 'Operating KPIs' })).toBeVisible();
  await expect(page.getByText('insufficient data').first()).toBeVisible();
  await expect(page.getByText('Maintenance reserve sufficiency').first()).toBeVisible();
  await expect(page.getByText('Load decline rate').first()).toBeVisible();
  await page.locator('form:has(input[name="periodStart"])').getByRole('button', { name: 'Recalculate snapshot' }).click();
  await expect(page.getByText(/Synthetic KPI snapshot recalculated/)).toBeVisible();
  await expect(page.getByText('Synthetic measurement').first()).toBeVisible();
  await expect(page.getByText('Management alerts')).toBeVisible();
  await expect(page.getByText('Settlement drill-down')).toBeVisible();

  await page.getByRole('link', { name: 'Compliance', exact: true }).click();
  await expect(page.getByText('Legal compliance matrix and control register')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Risk register' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Corrective actions' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Shared workflow instances' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'In-app notification center' })).toBeVisible();

  const governanceForm = page.locator('form').filter({ has: page.locator('input[name="controlId"]') }).first();
  await governanceForm.locator('select[name="verificationStatus"]').selectOption('verified');
  await governanceForm.getByRole('button', { name: 'Save control' }).click();
  await expect(page.getByText(/verification-evidence-required/)).toBeVisible();

  const createWorkflow = page.locator('form').filter({ has: page.locator('select[name="workflowDefinitionId"]') }).first();
  await createWorkflow.locator('input[name="triggerDescription"]').fill(`playwright synthetic workflow ${Date.now()}`);
  await createWorkflow.getByRole('button', { name: 'Create workflow' }).click();
  await expect(page.getByText('Synthetic governance/workflow update recorded')).toBeVisible();

  const updateWorkflow = page.locator('form').filter({ has: page.locator('input[name="workflowInstanceId"]') }).first();
  await updateWorkflow.locator('select[name="status"]').selectOption('in_progress');
  await updateWorkflow.locator('input[name="eventNotes"]').fill('playwright status transition');
  await updateWorkflow.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Synthetic governance/workflow update recorded')).toBeVisible();

  const notificationForm = page.locator('form').filter({ has: page.locator('input[name="notificationId"]') }).first();
  if (await notificationForm.count()) {
    await notificationForm.getByRole('button', { name: 'Mark read' }).click();
    await expect(page.getByText('Unread notifications')).toBeVisible();
  }
});
