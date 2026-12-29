import { expect, test, type Page } from '@playwright/test';
import '../load-env-helper';
import { migrationFixtureDb } from '../../scripts/fixture-db';
import { encryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';
import { arrangeStepUpEvidenceForUser } from './step-up-arrangement';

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

// wave-completion cascade re-personaing: KPI recalculation requires operations.kpi.manage
// and governance workflows governance.manage — both CP+EX post-0279 staff-authority planes.
// executive_management holds dashboard.executive.read (the notification chrome measurements are
// dashboard-plane) plus both manage permissions — the coherent single persona; lands natively
// on /dashboard. assertions byte-unchanged.
async function createExecAndSignIn(page: Page) {
  const email = `kpi-exec-${Date.now()}@example.invalid`;
  await migrationFixtureDb(async (db) => {
    const organizationId = (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id;
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,password_hash,status,mfa_required)
       select $1,'Synthetic KPI Executive',password_hash,'active',true from users where email='synthetic.owner@example.invalid' returning id`,
      [email]
    );
    await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2)', [organizationId, user.rows[0]!.id]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'executive_management','organization',$1)`, [organizationId, user.rows[0]!.id]);
    await db.query(
      `insert into mfa_enrollments(user_id,secret_ciphertext,confirmed_at,disabled_at,last_otp_step)
       select id,$2,now(),null,null from users where email=$1
       on conflict(user_id) do update set secret_ciphertext=excluded.secret_ciphertext,confirmed_at=excluded.confirmed_at,disabled_at=null,last_otp_step=null`,
      [email, encryptSecret(ownerTotpSecret)]
    );
    await db.query('update users set mfa_enabled=true where email=$1', [email]);
  });
  await arrangeStepUpEvidenceForUser(email);
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(process.env.E2E_OWNER_PASSWORD!);
  await page.locator('input[name="otp"]').fill(generateTotpCode(ownerTotpSecret));
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/dashboard/);
}

test('executive management can compute KPI snapshots and operate evidence-gated governance workflows', async ({ page }) => {
  await createExecAndSignIn(page);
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
  await expect(page.getByText('Verified control status requires an evidence document.')).toBeVisible();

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
