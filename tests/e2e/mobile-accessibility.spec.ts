import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import '../load-env-helper';

test.use({ viewport: { width: 390, height: 844 } });

test('mobile contractor portal renders without horizontal overflow or serious accessibility violations', async ({ page }) => {
  const password = process.env.E2E_OWNER_PASSWORD;
  if (!password) throw new Error('E2E_OWNER_PASSWORD is required for the seeded synthetic contractor in the test environment');
  await page.goto('/login');
  const loginAccessibility = await new AxeBuilder({ page }).analyze();
  expect(loginAccessibility.violations.filter((violation) => ['serious', 'critical'].includes(violation.impact ?? ''))).toEqual([]);

  await page.locator('input[name="email"]').fill('synthetic.contractor1@example.invalid');
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/\/portal/);
  await expect(page.getByRole('heading', { name: 'Contractor Portal' })).toBeVisible();
  await expect(page.getByText('Synthetic Contractor 1 LLC')).toBeVisible();
  await page.waitForLoadState('networkidle');

  const horizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  expect(horizontalOverflow).toBe(false);
  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations.filter((violation) => ['serious', 'critical'].includes(violation.impact ?? ''))).toEqual([]);
});
