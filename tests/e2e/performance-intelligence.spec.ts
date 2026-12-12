import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import '../load-env-helper';
import { systemDb } from '../../lib/db';
import { decryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';

test.setTimeout(180000);

function password() {
  const value = process.env.E2E_OWNER_PASSWORD;
  if (!value) throw new Error('E2E_OWNER_PASSWORD is required');
  return value;
}

async function signIn(page: Page, email: string, destination: RegExp) {
  const enrollment = await systemDb(async (db) => db.query<{ secret_ciphertext: string }>(
    `select me.secret_ciphertext from mfa_enrollments me join users u on u.id=me.user_id where u.email=$1 and me.confirmed_at is not null and me.disabled_at is null limit 1`, [email]
  ));
  await systemDb(async (db) => db.query(`update mfa_enrollments set last_otp_step=null where user_id=(select id from users where email=$1)`, [email]));
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password());
  if (enrollment.rows[0]) await page.locator('input[name="otp"]').fill(generateTotpCode(decryptSecret(enrollment.rows[0].secret_ciphertext)));
  await page.getByRole('button', { name: 'Sign in' }).click();
  if (!enrollment.rows[0] && email === 'info@truckprovider.com') {
    await page.waitForURL(/mfa-setup/);
    const uri = await page.locator('textarea').inputValue();
    const secret = new URL(uri).searchParams.get('secret');
    await page.locator('input[name="code"]').fill(generateTotpCode(secret!));
    await page.getByRole('button', { name: 'Confirm MFA' }).click();
  }
  await page.waitForURL(destination);
}

async function expectNoSeriousAxe(page: Page) {
  const result = await new AxeBuilder({ page }).analyze();
  expect(result.violations.filter((violation) => ['serious', 'critical'].includes(violation.impact ?? ''))).toEqual([]);
}

async function expectNoHorizontalOverflow(page: Page) {
  await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => undefined);
  const measurement = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    offenders: Array.from(document.querySelectorAll('body *')).map((element) => {
      const rect = element.getBoundingClientRect();
      let clipped = false;
      let node = element.parentElement;
      while (node) { if (['auto','scroll','hidden','clip'].includes(getComputedStyle(node).overflowX)) { clipped = true; break; } node = node.parentElement; }
      return { tag: element.tagName.toLowerCase(), className: typeof element.className === 'string' ? element.className : '', text: (element.textContent ?? '').trim().slice(0, 90), right: Math.round(rect.right), width: Math.round(rect.width), clipped };
    }).filter((entry) => entry.width > 0 && entry.right > document.documentElement.clientWidth + 1 && !entry.clipped).slice(0, 20)
  }));
  if (measurement.overflow > 1) console.log('performance overflow offenders', JSON.stringify(measurement.offenders, null, 2));
  expect(measurement.overflow).toBeLessThanOrEqual(1);
}

test('management performance command center, immutable scorecard, policy workspace and design reference render', async ({ page }) => {
  await signIn(page, 'info@truckprovider.com', /dashboard/);
  await page.goto('/performance');
  await expect(page.getByRole('heading', { name: 'Performance Intelligence' })).toBeVisible();
  await expect(page.getByText(/not an FMCSA, CSA, SMS, insurance or government rating/i)).toBeVisible();
  await expect(page.getByText('no automated adverse action', { exact: true })).toBeVisible();
  await expect(page.getByText('Synthetic Performance Contractor 01 LLC').first()).toBeVisible();
  await expect(page.getByText('Driver-level latest snapshots')).toBeVisible();
  await expect(page.getByText(/rolling 90-day primary/i)).toBeVisible();
  await page.getByLabel('Score window').selectOption('calendar_month');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page).toHaveURL(/periodType=calendar_month/);
  await expect(page.getByText('Calendar month fleet score trend')).toBeVisible();
  await page.getByLabel('Score window').selectOption('rolling_90');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page).toHaveURL(/periodType=rolling_90/);
  await expectNoHorizontalOverflow(page);
  await expectNoSeriousAxe(page);

  await page.getByRole('link', { name: 'Open' }).first().click();
  await expect(page.getByRole('heading', { name: /scorecard/i }).first()).toBeVisible();
  await expect(page.getByText('Metric-level calculation evidence')).toBeVisible();
  await expect(page.getByText('Coaching and improvement workflow')).toBeVisible();
  await expect(page.getByText(/cannot be offset by revenue/i).first()).toBeVisible();

  const snapshotId = new URL(page.url()).pathname.split('/').pop();
  if (!snapshotId) throw new Error('Snapshot detail regression did not resolve a snapshot id');
  const dataQualityLimitation = `Synthetic data-quality regression ${Date.now()}`;
  await systemDb(async (db) => db.query(
    `insert into performance_data_quality_assessments(organization_id,contractor_id,driver_id,snapshot_id,assessment_scope,scope_reference,status,coverage_percent,limitations)
     select organization_id,contractor_id,driver_id,id,'scorecard',$2,'provisional',87.5,$3
     from performance_score_snapshots where id=$1`,
    [snapshotId, `snapshot-${snapshotId}`, dataQualityLimitation]
  ));
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Data quality assessments' })).toBeVisible();
  await expect(page.getByText(dataQualityLimitation)).toBeVisible();

  await expectNoHorizontalOverflow(page);
  await expectNoSeriousAxe(page);

  const suffix = Date.now().toString().slice(-8);
  await page.getByLabel('Identified issue').fill(`Synthetic coaching regression ${suffix}`);
  await page.getByLabel('Evidence summary').fill('Synthetic verified evidence summary for regression testing.');
  await page.getByLabel('Applicable standard').fill('Synthetic company coaching standard');
  await page.getByLabel('Agreed corrective action').fill('Review the synthetic evidence and complete a documented coaching follow-up.');
  await page.getByLabel('Target completion date').fill('2026-12-31');
  await page.getByRole('button', { name: 'Create coaching plan' }).click();
  await expect(page.getByText(`Synthetic coaching regression ${suffix}`)).toBeVisible();

  await page.goto('/performance/policy');
  await expect(page.getByRole('heading', { name: 'Performance policy workspace' })).toBeVisible();
  await expect(page.getByText('Production operational activation remains blocked')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Editable performance metric' }).getByText('Weighted roadside violations')).toBeVisible();
  await expect(page.getByText('Rolling window and recency')).toBeVisible();
  await expect(page.getByText('Exposure and data quality')).toBeVisible();
  await expect(page.getByText('Applicable populations')).toBeVisible();
  await page.getByLabel('Draft effective date').fill('2027-01-01');
  await page.getByLabel('Lookback days').fill('120');
  await page.getByLabel('91+ day weight').fill('0.2');
  await page.getByLabel('Minimum elapsed days').fill('30');
  await page.getByLabel('Standard coverage percent').fill('80');
  await page.getByLabel('Provisional coverage percent').fill('65');
  await page.getByLabel('Company driver').uncheck();
  await page.getByRole('button', { name: 'Create immutable-review draft' }).click();
  await expect(page.getByText('draft', { exact: true }).first()).toBeVisible();
  const draftConfig = await systemDb(async (db) => db.query<{ exposure_requirements: Record<string, unknown>; recency_weights: Record<string, unknown> }>(
    `select exposure_requirements,recency_weights from performance_scorecard_policy_versions order by version_number desc limit 1`
  ));
  expect(Number(draftConfig.rows[0]?.recency_weights.lookbackDays)).toBe(120);
  expect(Number(draftConfig.rows[0]?.recency_weights.days91Plus)).toBe(0.2);
  expect(Number(draftConfig.rows[0]?.exposure_requirements.minimumElapsedDays)).toBe(30);
  expect(Number(draftConfig.rows[0]?.exposure_requirements.standardCoveragePercent)).toBe(80);
  expect(Number(draftConfig.rows[0]?.exposure_requirements.provisionalCoveragePercent)).toBe(65);
  expect(draftConfig.rows[0]?.exposure_requirements.applicableDriverTypes).not.toContain('company_driver');
  await page.getByRole('button', { name: 'Submit' }).first().click();
  await expect(page.getByText('pending management approval', { exact: true }).first()).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/performance');
  await expect(page.getByRole('heading', { name: 'Performance Intelligence' })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoSeriousAxe(page);
  await page.getByRole('button', { name: 'Dark' }).click();
  await expect(page.locator('html.dark')).toHaveCount(1);
  await expectNoHorizontalOverflow(page);
  await page.setViewportSize({ width: 1280, height: 720 });

  await page.goto('/performance/design-system');
  await expect(page.getByRole('heading', { name: 'Performance design-system reference' })).toBeVisible();
  await expect(page.getByText('#2563EB').first()).toBeVisible();
  await expect(page.getByText('95.0').first()).toBeVisible();
});

test('contractor performance portal is mobile-first, transparent and supports protected dispute submission', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signIn(page, 'synthetic.performance.contractor1@example.invalid', /\/portal/);
  await page.goto('/portal/performance');
  await expect(page.getByRole('heading', { name: 'My performance scorecard' })).toBeVisible();
  await expect(page.getByText('Your protections')).toBeVisible();
  await expect(page.getByText(/No automatic deduction, termination, repossession/i)).toBeVisible();
  await expect(page.getByText(/planned home time, legally required rest/i).first()).toBeVisible();
  const report = await page.context().request.get('/api/portal/performance-report.pdf');
  expect(report.status()).toBe(200);
  expect(report.headers()['content-type']).toContain('application/pdf');
  expect((await report.body()).subarray(0, 4).toString()).toBe('%PDF');
  const unauthorizedFleetExport = await page.context().request.get('/api/reports/performance.csv', { maxRedirects: 0 });
  expect(unauthorizedFleetExport.status()).not.toBe(200);
  expect(unauthorizedFleetExport.headers()['content-type'] ?? '').not.toContain('text/csv');
  await expectNoHorizontalOverflow(page);
  await expectNoSeriousAxe(page);

  const text = `Synthetic protected dispute regression ${Date.now()}`;
  await page.getByLabel('What do you disagree with?').fill(text);
  await page.getByLabel('Supporting evidence').fill('Synthetic evidence for dispute workflow validation.');
  await page.getByRole('button', { name: 'Submit protected dispute' }).click();
  await expect(page.getByText('Your performance dispute was submitted for independent review.')).toBeVisible();
  await expect(page.getByText(text)).toBeVisible();
});

test('contractor cannot open management performance command center', async ({ page }) => {
  await signIn(page, 'synthetic.performance.contractor1@example.invalid', /\/portal/);
  await page.goto('/performance');
  await page.waitForURL(/\/portal/);
  await expect(page.getByRole('heading', { name: 'Contractor Portal' })).toBeVisible();
});
