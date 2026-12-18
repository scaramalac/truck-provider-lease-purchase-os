import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import '../load-env-helper';
import { migrationFixtureDb } from '../../scripts/fixture-db';
import { encryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';

const ownerEmail = 'synthetic.owner@example.invalid';
function ownerPassword() {
  const password = process.env.E2E_OWNER_PASSWORD;
  if (!password) throw new Error('E2E_OWNER_PASSWORD is required');
  return password;
}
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
  await page.locator('input[name="password"]').fill(ownerPassword());
  await page.locator('input[name="otp"]').fill(generateTotpCode(ownerTotpSecret));
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/dashboard/);
}

async function expandChartGroup(page: Page, name: RegExp) {
  const button = page.getByRole('button', { name });
  await expect.poll(async () => {
    if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
    return button.getAttribute('aria-expanded');
  }).toBe('true');
}

test.setTimeout(75_000);

test('profitability dashboard recalculates, saves scenarios, compares, and exports synthetic data', async ({ page }) => {
  const chartWarnings: string[] = [];
  page.on('console', (message) => {
    if (message.text().includes('width(-1) and height(-1)')) chartWarnings.push(message.text());
  });
  await signInOwner(page);
  await page.goto('/profitability');
  await expect(page.getByRole('heading', { name: 'Profitability and financial analytics' })).toBeVisible();
  await expandChartGroup(page, /Sensitivity and operating forecasts/);
  await expandChartGroup(page, /Equipment Group acquisition and financing/);
  for (const title of [
    '1. Profitability per truck by program','2. Monthly and annual profitability','3. Carrier-only versus combined economics','4. Freight and consolidated margins','5. Revenue-to-profit waterfall','6. Operating expense breakdown','7. Ancillary contribution breakdown','8. Fleet growth projections','9. Fleet mix profitability','10. Freight revenue sensitivity','11. Trailer ownership cost sensitivity','12. Tire expense sensitivity','13. Rental utilization sensitivity','14. Retained compensation sensitivity','15. Required cost savings to achieve 15%','16. Break-even analysis','17. Contractor earnings','18. Escrow interest projections','19. Working capital forecasts','20. Financial sensitivity heatmap','21. Auction acquisition, fixed markup, and cash price','22. Equipment Group profit composition','23. Monthly installment collections and outstanding balances','24. Capital recovery and liquidity','25. Default-rate sensitivity','26. Reconditioning-cost sensitivity','27. Five-year financing portfolio growth','28. Combined business profitability'
  ]) await expect(page.getByRole('heading', { name: title })).toBeVisible();
  await expect(page.locator('svg.recharts-surface').first()).toBeVisible();
  expect(chartWarnings).toEqual([]);
  await expect(page.getByText('IFTA and optional supplemental insurance modeling')).toBeVisible();
  await expect(page.getByText('Indiana versus Illinois relocation sensitivity')).toBeVisible();
  await expect(page.getByText('Government taxes and fees are pass-through amounts and are never classified as carrier profit.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Equipment Group financing portfolio metrics' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Equipment Group stress scenarios and five-year rolling-cohort outcomes' })).toBeVisible();
  await expect(page.getByText('Financing liquidity shortage')).toBeVisible();
  await expect(page.getByText('Capital recovery period')).toBeVisible();
  await expect(page.getByLabel('IFTA admin charge / month numeric input')).toHaveValue('40');
  await page.locator('summary', { hasText: 'Indiana relocation' }).click();
  await page.getByLabel('IN liability savings % numeric input').fill('20');
  await expect(page.getByText('IN liability savings (not used)', { exact: true })).toBeVisible();
  const before = await page.getByText('Recurring carrier/equipment contribution').locator('xpath=following-sibling::*[1]').textContent();
  await page.getByLabel('Annual freight / truck numeric input').fill('600000');
  const after = await page.getByText('Recurring carrier/equipment contribution').locator('xpath=following-sibling::*[1]').textContent();
  expect(after).not.toBe(before);

  await page.getByLabel('77% standard trailer at $350 fleet count').fill('4');
  const scenarioName = `Playwright synthetic scenario ${Date.now()}`;
  await page.getByLabel('Scenario name').fill(scenarioName);
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText(/Saved version \d+/)).toBeVisible();
  await expect(page.getByLabel('Load scenario').locator('option', { hasText: scenarioName })).toHaveCount(1);
  await expect(page.getByLabel('Comparison scenario').locator('option', { hasText: scenarioName })).toHaveCount(1);

  const csvDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'CSV' }).click();
  const csvFile = await csvDownload;
  expect(csvFile.suggestedFilename()).toBe('synthetic-profitability.csv');
  const csvText = readFileSync(await csvFile.path()!, 'utf8');
  expect(csvText).toContain('Equipment Group gross sale contribution before losses/overhead');
  expect(csvText).toContain('Equipment Group 60-month portfolio projection');
  expect(csvText).toContain('Installment collections');
  expect(csvText).toContain('Equipment Group selling value,806250');
  expect(csvText).toContain('Equipment Group landed capital deployed initial regression,675000');
  expect(csvText).toContain('Equipment Group gross sale contribution before losses/overhead,131250');
  expect(csvText).toContain('Equipment Group stress scenarios');
  expect(csvText).toContain('Financing liquidity shortage');
  const xlsxDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'XLSX' }).click();
  expect((await xlsxDownload).suggestedFilename()).toBe('synthetic-profitability.xlsx');
  const pdfDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'PDF' }).click();
  const pdfFile = await pdfDownload;
  expect(pdfFile.suggestedFilename()).toBe('synthetic-profitability.pdf');
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(readFileSync(await pdfFile.path()!)), useSystemFonts: true }).promise;
  let pdfText = '';
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const pdfPage = await pdf.getPage(pageNumber);
    pdfText += (await pdfPage.getTextContent()).items.map((item) => 'str' in item ? item.str : '').join(' ');
  }
  expect(pdfText).toContain('Equipment Group acquisition and in-house financing');
  expect(pdfText).toContain('capital recovery, never profit');

  await expect(page.getByText('Insufficient data.')).toBeVisible();
  await page.getByLabel('Actual annual profit input').fill('10000000');
  await expect(page.getByText('favorable_above_forecast')).toBeVisible();
  await page.getByLabel('Actual annual profit input').fill('-1000000');
  await expect(page.getByText('unfavorable_below_forecast')).toBeVisible();

  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { name: 'Equipment Group portfolio controls' })).toBeVisible();
  await expect(page.getByText(/principal is capital recovery/i).first()).toBeVisible();
});
