import { expect, test } from '@playwright/test';
import '../load-env-helper';
import { systemDb } from '../../lib/db';
import { decryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';

async function signInUser(page: import('@playwright/test').Page, ownerEmail: string) {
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
  if (!enrollment.rows[0]) {
    await page.waitForURL(/mfa-setup/);
    const uri = await page.locator('textarea').inputValue();
    const secret = new URL(uri).searchParams.get('secret');
    await page.locator('input[name="code"]').fill(generateTotpCode(secret!));
    await page.getByRole('button', { name: 'Confirm MFA' }).click();
  }
  await page.waitForURL(/dashboard/);
}

async function signInOwner(page: import('@playwright/test').Page) {
  await signInUser(page, 'info@truckprovider.com');
}

test('interactive management UAT walkthrough covers twenty controlled lifecycle and performance-intelligence steps without exposing credentials', async ({ page }) => {
  await signInUser(page, 'info@truckprovider.com');
  await page.goto('/uat');
  await expect(page.getByRole('heading', { name: 'Interactive final acceptance walkthrough' })).toBeVisible();
  await expect(page.getByText('Role-specific access instructions')).toBeVisible();
  await expect(page.getByText('credentials must come from the approved local secret store', { exact: false })).toBeVisible();
  await expect(page.getByRole('heading', { name: /1\. Create synthetic contractor/ })).toBeVisible();
  await expect(page.getByText('synthetic contractor records')).toBeVisible();
  await page.getByRole('button', { name: /8\. Import synthetic freight/ }).click();
  await expect(page.getByRole('link', { name: 'Download synthetic freight CSV fixture' })).toHaveAttribute('href', '/uat/synthetic-datatruck-freight-uat.csv');
  await page.getByRole('button', { name: /1\. Create synthetic contractor/ }).click();
  const fixture = await page.request.get('/uat/synthetic-datatruck-freight-uat.csv');
  expect(fixture.status()).toBe(200);
  const fixtureText = await fixture.text();
  expect(fixtureText).toContain('uat-freight-2026-01-05-a');

  await page.getByRole('button', { name: 'Mark reviewed and continue' }).click();
  await expect(page.getByRole('heading', { name: /2\. Register tractor and trailer/ })).toBeVisible();
  await page.getByRole('button', { name: /16\. Export financial\/compliance reports/ }).click();
  await expect(page.getByRole('heading', { name: /16\. Export financial\/compliance reports/ })).toBeVisible();
  await expect(page.getByText('download audit and ancillary CSVs')).toBeVisible();
  await expect(page.getByText('audit-chain events available for filtered export evidence')).toBeVisible();
  await page.getByRole('button', { name: /17\. Review Equipment Group acquisition/ }).click();
  await expect(page.getByRole('heading', { name: /17\. Review Equipment Group acquisition/ })).toBeVisible();
  await expect(page.getByText('unsold trucks remain inventory')).toBeVisible();
  await page.getByRole('button', { name: /18\. Review contractor performance intelligence/ }).click();
  await expect(page.getByRole('heading', { name: /18\. Review contractor performance intelligence/ })).toBeVisible();
  await expect(page.getByText('revenue cannot offset safety ceilings')).toBeVisible();
  await page.getByRole('button', { name: /19\. Exercise operational evidence/ }).click();
  await expect(page.getByRole('heading', { name: /19\. Exercise operational evidence/ })).toBeVisible();
  await expect(page.getByText('no raw PSP/MVR report is stored')).toBeVisible();
  await page.getByRole('button', { name: /20\. Validate performance profitability analytics/ }).click();
  await expect(page.getByRole('heading', { name: /20\. Validate performance profitability analytics/ })).toBeVisible();
  await expect(page.getByText('never causal proof')).toBeVisible();
  const bodyText = await page.locator('body').innerText();
  expect(bodyText).not.toContain('/tmp/lpos-test-owner-password');
  expect(bodyText).not.toContain('SEED_OWNER_PASSWORD');

  const unique = Date.now().toString(36);
  const uploadText = fixtureText.replaceAll('uat-', `uat-${unique}-`).replaceAll('UAT-TR-101', `UAT-TR-${unique}`).replaceAll('SYNTHETICUATTRACTOR1', `SYN${unique}UATTRAC`);
  const reviewerEmail = `uat-integration-reviewer-${unique}@example.invalid`;
  const approverEmail = `uat-integration-approver-${unique}@example.invalid`;
  await systemDb(async (db) => {
    const organizationId = (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id;
    for (const [email, fullName] of [[reviewerEmail, 'UAT Integration Reviewer'], [approverEmail, 'UAT Integration Approver']] as const) {
      const user = await db.query<{ id: string }>(
        `insert into users(email,full_name,password_hash,status,mfa_required)
         select $1,$2,password_hash,'active',false from users where email='info@truckprovider.com' returning id`,
        [email, fullName]
      );
      await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2)', [organizationId, user.rows[0]!.id]);
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'company_owner','organization',$1)`, [organizationId, user.rows[0]!.id]);
    }
  });
  await page.goto('/integrations');
  await page.locator('input[name="file"]').setInputFiles({ name: `uat-freight-${unique}.csv`, mimeType: 'text/csv', buffer: Buffer.from(uploadText) });
  await page.getByRole('button', { name: 'Preview CSV import' }).click();
  await page.waitForURL(/integrations\?batch=/);
  await expect(page.getByText('imported_needs_review').first()).toBeVisible();
  await page.getByRole('button', { name: 'Process validated import' }).first().click();
  await page.waitForURL(/processed=1/);
  await page.context().clearCookies();
  await signInUser(page, reviewerEmail);
  await page.goto('/integrations');
  await page.getByRole('button', { name: 'Record independent review' }).first().click();
  await page.waitForURL(/reviewed=1/);
  await page.context().clearCookies();
  await signInUser(page, approverEmail);
  await page.goto('/integrations');
  await page.getByRole('button', { name: 'Record final approval' }).first().click();
  await page.waitForURL(/approved=1/);
  const evidence = await systemDb(async (db) => db.query<{ freight: string; contractor: string }>(
    `select count(distinct ft.id)::text freight,count(distinct c.id)::text contractor from freight_transactions ft join contractors c on c.id=ft.contractor_id and c.organization_id=ft.organization_id where ft.external_record_id like $1 and c.legal_name='UAT Synthetic Carrier 101 LLC'`,
    [`uat-${unique}-freight-%`]
  ));
  expect(evidence.rows[0]).toEqual({ freight: '3', contractor: '1' });
});
