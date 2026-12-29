import { expect, test } from '@playwright/test';
import '../load-env-helper';
import { arrangeStepUpEvidenceForUser } from './step-up-arrangement';
import { systemDb } from '../../lib/db';
import { migrationFixtureDb } from '../../scripts/fixture-db';
import { encryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';

const knownTestTotpSecret = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

async function signInUser(page: import('@playwright/test').Page, ownerEmail: string) {
  const password = process.env.E2E_OWNER_PASSWORD;
  if (!password) throw new Error('E2E_OWNER_PASSWORD is required');
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into mfa_enrollments(user_id,secret_ciphertext,confirmed_at,disabled_at,last_otp_step)
       select id,$2,now(),null,null from users where email=$1
       on conflict(user_id) do update set secret_ciphertext=excluded.secret_ciphertext,confirmed_at=excluded.confirmed_at,disabled_at=null,last_otp_step=null`,
      [ownerEmail, encryptSecret(knownTestTotpSecret)]
    );
    await db.query(`update users set mfa_enabled=true where email=$1`, [ownerEmail]);
  });
  await arrangeStepUpEvidenceForUser(ownerEmail);
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(ownerEmail);
  await page.locator('input[name="password"]').fill(password);
  await page.locator('input[name="otp"]').fill(generateTotpCode(knownTestTotpSecret));
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/dashboard/);
}

async function signInOwner(page: import('@playwright/test').Page) {
  await signInUser(page, 'synthetic.owner@example.invalid');
}

test('interactive management UAT walkthrough covers twenty controlled lifecycle and performance-intelligence steps without exposing credentials', async ({ page }) => {
  // Owner staff-hat arrangement BEFORE sign-in: the owner-operator runs the integrations
  // workflow wearing the executive staff hat, exactly as a small-fleet principal does in
  // operation. The company_owner integrations.manage adjudication stays open (phase-40 item)
  // — this grant does not presuppose it; it arranges the dual-hat principal explicitly.
  // Arranged before session establishment because mid-session role expansion correctly
  // resets mfa_verified under the 0024 enforcement, which would force re-verification.
  await migrationFixtureDb(async (db) => {
    const organizationId = (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id;
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) select $1,id,'executive_management','organization',$1 from users where email='synthetic.owner@example.invalid' on conflict do nothing`, [organizationId]);
  });
  await signInUser(page, 'synthetic.owner@example.invalid');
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
  await migrationFixtureDb(async (db) => {
    const organizationId = (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id;
    for (const [email, fullName] of [[reviewerEmail, 'UAT Integration Reviewer'], [approverEmail, 'UAT Integration Approver']] as const) {
      const user = await db.query<{ id: string }>(
        `insert into users(email,full_name,password_hash,status,mfa_required)
         select $1,$2,password_hash,'active',false from users where email='synthetic.owner@example.invalid' returning id`,
        [email, fullName]
      );
      await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2)', [organizationId, user.rows[0]!.id]);
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'executive_management','organization',$1)`, [organizationId, user.rows[0]!.id]);
    }
    // Independent review additionally requires the evidence-lifecycle review permission
    // (ancillary.consent.review = {company_owner, compliance}) while the action surface is
    // gated on integrations.manage = {executive_management} — the reviewer principal is
    // dual-hatted by design, exactly as a small-fleet compliance officer wearing the
    // executive staff hat would be. The approver's executive_management hat already covers
    // ancillary.consent.approve. Arranged before session establishment (0024 mid-session
    // expansion correctly resets mfa_verified).
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) select $1,id,'compliance','organization',$1 from users where email=$2 on conflict do nothing`, [organizationId, reviewerEmail]);
  });
  await page.goto('/integrations');
  await page.locator('input[name="file"]').setInputFiles({ name: `uat-freight-${unique}.csv`, mimeType: 'text/csv', buffer: Buffer.from(uploadText) });
  await page.getByRole('button', { name: 'Preview CSV import' }).click();
  await page.waitForURL(/integrations\?batch=/);
  await expect(page.getByText('imported_needs_review').first()).toBeVisible();
  await page.getByRole('button', { name: 'Process validated import' }).first().click();
  await page.waitForURL(/processed=[0-9a-f-]{36}/);
  await page.context().clearCookies();
  await signInUser(page, reviewerEmail);
  await page.goto('/integrations');
  await page.getByRole('button', { name: 'Record independent review' }).first().click();
  await page.waitForURL(/reviewed=[0-9a-f-]{36}/);
  await page.context().clearCookies();
  await signInUser(page, approverEmail);
  await page.goto('/integrations');
  await page.getByRole('button', { name: 'Record final approval' }).first().click();
  await page.waitForURL(/approved=[0-9a-f-]{36}/);
  const evidence = await systemDb(async (db) => db.query<{ freight: string; contractor: string }>(
    `select count(distinct ft.id)::text freight,count(distinct c.id)::text contractor from freight_transactions ft join contractors c on c.id=ft.contractor_id and c.organization_id=ft.organization_id where ft.external_record_id like $1 and c.legal_name='UAT Synthetic Carrier 101 LLC'`,
    [`uat-${unique}-freight-%`]
  ));
  expect(evidence.rows[0]).toEqual({ freight: '3', contractor: '1' });
});
