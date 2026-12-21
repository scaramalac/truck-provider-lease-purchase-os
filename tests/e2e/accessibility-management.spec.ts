import bcrypt from 'bcryptjs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import '../load-env-helper';
import { systemDb } from '../../lib/db';
import { migrationFixtureDb } from '../../scripts/fixture-db';
import { encryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';

const ownerEmail = 'synthetic.owner@example.invalid';

test.setTimeout(240_000);
test.use({ viewport: { width: 1440, height: 900 } });

function password() {
  const value = process.env.E2E_OWNER_PASSWORD;
  if (!value) throw new Error('E2E_OWNER_PASSWORD is required');
  return value;
}

const knownTestTotpSecret = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

async function signInOwner(page: Page) {
  const hash = await bcrypt.hash(password(), 10);
  await migrationFixtureDb(async (db) => {
    await db.query(`update users set password_hash=$2 where email=$1`, [ownerEmail, hash]);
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

async function expectNoSeriousAccessibilityViolations(page: Page, path: string) {
  const accessibility = await new AxeBuilder({ page }).options({ iframes: false }).analyze();
  const violations = accessibility.violations.filter((violation) => ['serious', 'critical'].includes(violation.impact ?? ''));
  expect(violations.map((violation) => `${violation.id}:${violation.nodes.length}`), `${path} serious/critical axe violations`).toEqual([]);
}

test('management surfaces axe audit — uncovered static routes at desktop width', async ({ page }) => {
  await signInOwner(page);
  for (const path of ['/compliance', '/integrations', '/operating-kpis', '/reports', '/administration', '/help', '/operations', '/settlements', '/contractors']) {
    const response = await page.goto(path);
    expect(response?.status(), `${path} should render`).toBeLessThan(500);
    await page.waitForLoadState('networkidle');
    await expectNoSeriousAccessibilityViolations(page, path);
  }
});

async function firstSeededRowId(label: 'contractor detail' | 'settlement detail' | 'legal document detail') {
  if (label === 'contractor detail') {
    const row = await systemDb(async (db) => db.query<{ id: string }>(`select id from contractors order by legal_name limit 1`));
    return row.rows[0]?.id;
  }
  if (label === 'settlement detail') {
    const row = await systemDb(async (db) => db.query<{ id: string }>(`select id from settlement_statements order by period_end desc limit 1`));
    return row.rows[0]?.id;
  }
  const row = await systemDb(async (db) => db.query<{ id: string }>(`select id from legal_document_templates order by slug limit 1`));
  return row.rows[0]?.id;
}

for (const [label, base] of [
  ['contractor detail', '/contractors'],
  ['settlement detail', '/settlements'],
  ['legal document detail', '/legal-documents']
] as const) {
  test(`management surfaces axe audit — ${label} route`, async ({ page }) => {
    if (label === 'legal document detail') {
      await page.route('**/api/legal-documents/version/**/html', (route) => route.abort());
    }
    const id = await firstSeededRowId(label);
    expect(id, `${label} requires a seeded row`).toBeTruthy();
    const path = `${base}/${id}`;
    await signInOwner(page);
    const response = await page.goto(path);
    expect(response?.status(), `${path} should render`).toBeLessThan(500);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(2000);
    const accessibility = await new AxeBuilder({ page }).include('#main-content').options({ iframes: false }).analyze();
    const violations = accessibility.violations.filter((violation) => ['serious', 'critical'].includes(violation.impact ?? ''));
    expect(violations.map((violation) => `${violation.id}:${violation.nodes.length}`), `${path} serious/critical axe violations`).toEqual([]);
  });
}
