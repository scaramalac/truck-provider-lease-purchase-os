import { expect, test, type Page } from '@playwright/test';
import '../load-env-helper';
import { migrationFixtureDb } from '../../scripts/fixture-db';
import { encryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';

const ownerEmail = 'synthetic.owner@example.invalid';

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
  await page.locator('input[name="password"]').fill(process.env.E2E_OWNER_PASSWORD!);
  await page.locator('input[name="otp"]').fill(generateTotpCode(ownerTotpSecret));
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
