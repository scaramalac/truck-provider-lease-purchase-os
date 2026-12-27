import AxeBuilder from '@axe-core/playwright';
import { randomUUID } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';
import '../load-env-helper';
import { systemDb } from '../../lib/db';
import { migrationFixtureDb } from '../../scripts/fixture-db';
import { encryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';

const ownerEmail = 'synthetic.owner@example.invalid';
const contractorEmail = 'synthetic.contractor1@example.invalid';

test.setTimeout(180_000);

function password() {
  const value = process.env.E2E_OWNER_PASSWORD;
  if (!value) throw new Error('E2E_OWNER_PASSWORD is required');
  return value;
}

const knownTestTotpSecret = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

async function signInOwner(page: Page) {
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into mfa_enrollments(user_id,secret_ciphertext,confirmed_at,disabled_at,last_otp_step)
       select id,$2,now(),null,null from users where email=$1
       on conflict(user_id) do update set secret_ciphertext=excluded.secret_ciphertext,confirmed_at=excluded.confirmed_at,disabled_at=null,last_otp_step=null`,
      [ownerEmail, encryptSecret(knownTestTotpSecret)]
    );
    await db.query(`update users set mfa_enabled=true where email=$1`, [ownerEmail]);
  });
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(ownerEmail);
  await page.locator('input[name="password"]').fill(password());
  await page.locator('input[name="otp"]').fill(generateTotpCode(knownTestTotpSecret));
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/dashboard/);
}

async function signInCounsel(page: Page) {
  const counselEmail = `counsel-phase12-${Date.now()}@example.invalid`;
  await migrationFixtureDb(async (db) => {
    const organizationId = (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id;
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,password_hash,status,mfa_required)
       select $1,'Synthetic Phase12 Counsel',password_hash,'active',true from users where email=$2 returning id`,
      [counselEmail, ownerEmail]
    );
    await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing', [organizationId, user.rows[0]!.id]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'legal_counsel','organization',$1) on conflict do nothing`, [organizationId, user.rows[0]!.id]);
    await db.query(
      `insert into mfa_enrollments(user_id,secret_ciphertext,confirmed_at,disabled_at,last_otp_step)
       select id,$2,now(),null,null from users where email=$1
       on conflict(user_id) do update set secret_ciphertext=excluded.secret_ciphertext,confirmed_at=excluded.confirmed_at,disabled_at=null,last_otp_step=null`,
      [counselEmail, encryptSecret(knownTestTotpSecret)]
    );
    await db.query(`update users set mfa_enabled=true where email=$1`, [counselEmail]);
  });
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(counselEmail);
  await page.locator('input[name="password"]').fill(password());
  await page.locator('input[name="otp"]').fill(generateTotpCode(knownTestTotpSecret));
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/lease-agreements/);
}

async function signInContractor(page: Page) {
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(contractorEmail);
  await page.locator('input[name="password"]').fill(password());
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/\/portal/);
}

async function expectNotFoundPage(page: Page, path: string) {
  const response = await page.goto(path);
  expect(response?.status(), `${path} should not produce a server error`).toBeLessThan(500);
  await expect(page.getByRole('heading', { name: '404', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'This page could not be found.' })).toBeVisible();
}

async function expectNoHorizontalOverflow(page: Page, path: string) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, `${path} horizontal overflow`).toBeLessThanOrEqual(1);
}

async function expectNoSeriousAccessibilityViolations(page: Page, path: string) {
  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations.filter((violation) => ['serious', 'critical'].includes(violation.impact ?? '')), `${path} serious accessibility violations`).toEqual([]);
}

test('legal workflow detail rejects malformed or unknown identifiers and remains accessible at mobile width', async ({ page }) => {
  await signInOwner(page);

  await expectNotFoundPage(page, '/legal-workflows/not-a-valid-workflow-id');
  await expectNotFoundPage(page, `/legal-workflows/${randomUUID()}`);

  const workflow = await systemDb(async (db) => db.query<{ id: string; legal_name: string }>(
    `select wi.id,c.legal_name from legal_workflow_instances wi join contractors c on c.id=wi.contractor_id and c.organization_id=wi.organization_id order by c.legal_name limit 1`
  ));
  expect(workflow.rows[0]).toBeTruthy();
  await page.setViewportSize({ width: 390, height: 844 });
  const response = await page.goto(`/legal-workflows/${workflow.rows[0]!.id}`);
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { name: workflow.rows[0]!.legal_name })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Required document checklist' })).toBeVisible();
  await expect(page.getByText('Operational activation remains blocked', { exact: false }).first()).toBeVisible();
  await page.waitForLoadState('networkidle');
  await expectNoHorizontalOverflow(page, '/legal-workflows/[workflowId]');
  await expectNoSeriousAccessibilityViolations(page, '/legal-workflows/[workflowId]');
});

test('management signing session route rejects malformed or unknown session identifiers', async ({ page }) => {
  // counsel probe: legal.signature.manage (CP+LC ratified) gates the surface — owner is forbidden
  // before the not-found measurement can execute; counsel is the genuine operator persona
  await signInCounsel(page);
  await expectNotFoundPage(page, '/legal-workflows/sign/not-a-valid-session-id');
  await expectNotFoundPage(page, `/legal-workflows/sign/${randomUUID()}`);
});

test('contractor embedded signing session route rejects malformed or unknown session identifiers', async ({ page }) => {
  await signInContractor(page);
  await expectNotFoundPage(page, '/portal/agreements/sign/not-a-valid-session-id');
  await expectNotFoundPage(page, `/portal/agreements/sign/${randomUUID()}`);
});

test('settlement detail rejects malformed or unknown identifiers and remains accessible at mobile width', async ({ page }) => {
  await signInOwner(page);

  await expectNotFoundPage(page, '/settlements/not-a-valid-settlement-id');
  await expectNotFoundPage(page, `/settlements/${randomUUID()}`);

  const settlement = await systemDb(async (db) => db.query<{ id: string; legal_name: string }>(
    `select ss.id,c.legal_name from settlement_statements ss join contractors c on c.id=ss.contractor_id and c.organization_id=ss.organization_id order by ss.created_at desc limit 1`
  ));
  expect(settlement.rows[0]).toBeTruthy();
  await page.setViewportSize({ width: 390, height: 844 });
  const response = await page.goto(`/settlements/${settlement.rows[0]!.id}`);
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { name: 'Contractor Settlement Statement' })).toBeVisible();
  await expect(page.getByText(settlement.rows[0]!.legal_name).first()).toBeVisible();
  await expect(page.getByText('This statement does not authorize payment', { exact: false })).toBeVisible();
  await page.waitForLoadState('networkidle');
  await expectNoHorizontalOverflow(page, '/settlements/[id]');
  await expectNoSeriousAccessibilityViolations(page, '/settlements/[id]');
});

test('contractor users are kept out of the management ancillary revenue surface', async ({ page }) => {
  await signInContractor(page);
  await page.goto('/ancillary-revenue');
  await page.waitForURL(/\/portal/);
  await expect(page.getByRole('heading', { name: 'Contractor Portal' })).toBeVisible();
  await expect(page.getByText('Service invoices and charges')).toHaveCount(0);

  await expectNotFoundPage(page, '/portal/settlements/not-a-valid-settlement-id');
  await expectNotFoundPage(page, `/portal/settlements/${randomUUID()}`);
});

test('profitability PDF export rejects malformed input without recording export evidence', async ({ page, browser }) => {
  const unauthenticatedContext = await browser.newContext();
  const unauthenticated = await unauthenticatedContext.request.post('/api/finance/profitability-pdf', {
    data: { scenarioName: 'unauthenticated negative path' },
    maxRedirects: 0
  });
  expect(unauthenticated.status()).toBe(307);
  expect(unauthenticated.headers().location).toContain('/login');
  await unauthenticatedContext.close();

  await signInOwner(page);
  const purpose = `phase12-negative-${randomUUID()}`;
  const malformedJson = await page.request.post('/api/finance/profitability-pdf', {
    data: Buffer.from('{not-valid-json'),
    headers: { 'content-type': 'application/json' }
  });
  expect(malformedJson.status()).toBe(400);
  expect(await malformedJson.text()).toContain('Invalid JSON payload');

  const invalidScenario = await page.request.post('/api/finance/profitability-pdf', {
    data: { scenarioName: 'negative assurance scenario', purpose, inputs: { unsupported_financial_input: 1 } }
  });
  expect(invalidScenario.status()).toBe(400);
  expect(await invalidScenario.text()).toContain('Invalid scenario input');

  const evidenceCount = await systemDb(async (db) => db.query<{ count: string }>(
    `select count(*)::text count from audit_events where action='finance_profitability_scenario.pdf_exported' and after_reference->>'purpose'=$1`,
    [purpose]
  ));
  expect(evidenceCount.rows[0]?.count).toBe('0');
});
