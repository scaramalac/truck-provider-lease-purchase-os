import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import '../load-env-helper';
import { migrationFixtureDb } from '../../scripts/fixture-db';
import { encryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';

function password() {
  const value = process.env.E2E_OWNER_PASSWORD;
  if (!value) throw new Error('E2E_OWNER_PASSWORD is required');
  return value;
}

const ownerTotpSecret = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

async function signInAsOwner(page: Page) {
  const email = 'synthetic.owner@example.invalid';
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into mfa_enrollments(user_id,secret_ciphertext,confirmed_at,disabled_at,last_otp_step)
       select id,$2,now(),null,null from users where email=$1
       on conflict(user_id) do update set secret_ciphertext=excluded.secret_ciphertext,confirmed_at=excluded.confirmed_at,disabled_at=null,last_otp_step=null`,
      [email, encryptSecret(ownerTotpSecret)]
    );
    await db.query(`update users set mfa_enabled=true where email=$1`, [email]);
  });
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password());
  await page.locator('input[name="otp"]').fill(generateTotpCode(ownerTotpSecret));
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/\/(dashboard)?$/);
}

async function expectNoSeriousAxe(page: Page) {
  const result = await new AxeBuilder({ page }).analyze();
  expect(result.violations.filter((violation) => ['serious', 'critical'].includes(violation.impact ?? ''))).toEqual([]);
}

async function expectNoHorizontalOverflow(page: Page) {
  const measurement = await page.evaluate(() => {
    const documentWidth = document.documentElement.clientWidth;
    const offenders = Array.from(document.querySelectorAll<HTMLElement>('body *')).map((element) => {
      const rect = element.getBoundingClientRect();
      const style = window.getComputedStyle(element);
      return { tag: element.tagName.toLowerCase(), cls: element.className.toString().slice(0,100), text: (element.textContent ?? '').trim().slice(0, 80), right: rect.right, width: rect.width, clipped: style.overflowX === 'hidden' || style.overflowX === 'clip' || element.closest('table') !== null };
    }).filter((item) => item.width > 0 && item.right > documentWidth + 2 ).slice(0, 8);
    return { overflow: document.documentElement.scrollWidth - documentWidth, offenders };
  });
  if (measurement.overflow > 1) console.log('analytics overflow offenders', JSON.stringify(measurement.offenders, null, 2));
  expect(measurement.overflow).toBeLessThanOrEqual(1);
}

test('performance profitability analytics, alerting and export controls render end to end', async ({ page }) => {
  await signInAsOwner(page);
  await page.goto('/performance/analytics');
  await expect(page.getByRole('heading', { name: 'Performance profitability intelligence' })).toBeVisible();
  await expect(page.getByText('not causal proof')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Correlation evidence' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Configurable benefit scenario' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Notification and investigation center' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Contractor profitability correlation register' })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoSeriousAxe(page);

  await page.getByLabel('Preventable damage reduction %').fill('25');
  await page.getByRole('button', { name: 'Update scenario' }).click();
  await expect(page).toHaveURL(/damageReduction=25/);
  await expect(page.getByText('Scenario sensitivity total:')).toBeVisible();

  const saveButtons = page.getByRole('button', { name: 'Save' });
  if (await saveButtons.count()) {
    await saveButtons.first().click();
    await expect(page).toHaveURL(/alertRule=updated/);
  }
  const updateButtons = page.locator('form:has(input[name="alertEventId"]) button[type="submit"]');
  if (await updateButtons.count()) {
    await page.locator('input[name="resolutionNote"]').first().fill('Synthetic browser investigation acknowledgement evidence.');
    await updateButtons.first().click();
    await expect(page).toHaveURL(/alertEvent=updated/);
  }

  for (const path of ['/api/reports/performance.csv','/api/reports/performance.xlsx','/api/reports/performance.pdf']) {
    const response = await page.context().request.get(path);
    expect(response.status(), path).toBe(200);
    expect((await response.body()).length, path).toBeGreaterThan(300);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/performance/analytics');
  await expect(page.getByRole('heading', { name: 'Performance profitability intelligence' })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoSeriousAxe(page);
});
