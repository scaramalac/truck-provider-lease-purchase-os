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
      return { tag: element.tagName.toLowerCase(), text: (element.textContent ?? '').trim().slice(0, 80), right: rect.right, width: rect.width, clipped: style.overflowX === 'hidden' || style.overflowX === 'clip' || element.closest('table') !== null };
    }).filter((item) => item.width > 0 && item.right > documentWidth + 2 && !item.clipped).slice(0, 5);
    return { overflow: document.documentElement.scrollWidth - documentWidth, offenders };
  });
  if (measurement.overflow > 1) console.log('operations overflow offenders', JSON.stringify(measurement.offenders, null, 2));
  expect(measurement.overflow).toBeLessThanOrEqual(1);
}

test('performance operations workflows render and preserve protected adjudication controls', async ({ page }) => {
  await signInAsOwner(page);
  await page.goto('/performance/operations');
  await expect(page.getByRole('heading', { name: 'Performance operations center' })).toBeVisible();
  await expect(page.getByText('Protected conduct boundary:')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'FMCSA roadside inspections and violations' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Load offers and commitment outcomes' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Equipment stewardship adjudication' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Complaint investigation' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Mobile and flatbed compliance evidence' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Financial obligation evidence' })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoSeriousAxe(page);

  await page.locator('#violations form button[type="submit"]').first().click();
  await expect(page).toHaveURL(/\/performance\/operations/);
  await page.locator('#loads form button[type="submit"]').first().click();
  await expect(page).toHaveURL(/\/performance\/operations/);
  await page.locator('#equipment form button[type="submit"]').first().click();
  await expect(page).toHaveURL(/\/performance\/operations/);
  await page.locator('#complaints form button[type="submit"]').first().click();
  await expect(page).toHaveURL(/\/performance\/operations/);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/performance/operations');
  await expect(page.getByRole('heading', { name: 'Performance operations center' })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoSeriousAxe(page);
});

test('restricted screening workspace logs access and records qualification status metadata only', async ({ page }) => {
  await signInAsOwner(page);
  await page.goto('/performance/screening');
  await expect(page.getByRole('heading', { name: 'Driver qualification and screening status' })).toBeVisible();
  await expect(page.getByText('PSP information is limited to lawful pre-employment screening')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Restricted access log' })).toBeVisible();
  const reason = `Synthetic browser workflow qualification status evidence ${Date.now()}.`;
  await page.getByLabel('Effective from').fill('2026-12-01');
  await page.getByLabel('Reason / evidence summary').fill(reason);
  await page.getByLabel('Access purpose').fill('Synthetic browser workflow restricted qualification review.');
  await page.getByRole('button', { name: 'Record restricted status' }).click();
  await expect(page).toHaveURL(/status=recorded/);
  await expect(page.getByText(reason)).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoSeriousAxe(page);
});
