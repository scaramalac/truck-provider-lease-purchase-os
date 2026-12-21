import fs from 'node:fs';
import path from 'node:path';
import { chromium, type Page } from '@playwright/test';
import './load-env';
import { migrationFixtureDb } from './fixture-db';
import { encryptSecret } from '../lib/crypto';
import { generateTotpCode } from '../lib/mfa';

const ownerEmail = 'synthetic.owner@example.invalid';
const password = process.env.E2E_OWNER_PASSWORD ?? process.env.SEED_OWNER_PASSWORD;
if (!password) throw new Error('E2E_OWNER_PASSWORD or SEED_OWNER_PASSWORD is required');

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
  await page.locator('input[name="password"]').fill(password!);
  await page.locator('input[name="otp"]').fill(generateTotpCode(ownerTotpSecret));
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/dashboard/);
}

async function measure(page: Page, route: string, width: number, theme: 'light' | 'dark') {
  await page.setViewportSize({ width, height: 900 });
  await page.evaluate((selectedTheme) => localStorage.setItem('tp-theme', selectedTheme), theme);
  const started = Date.now();
  await page.goto(route, { waitUntil: 'load' });
  await page.waitForLoadState('networkidle');
  const wallClockMs = Date.now() - started;
  return page.evaluate(({ route: measuredRoute, width: measuredWidth, theme: measuredTheme, wallClockMs: measuredWallClockMs }) => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    const scripts = resources.filter((entry) => entry.initiatorType === 'script');
    const stylesheets = resources.filter((entry) => entry.initiatorType === 'link' || entry.initiatorType === 'css');
    const images = resources.filter((entry) => entry.initiatorType === 'img');
    return {
      route: measuredRoute,
      width: measuredWidth,
      theme: measuredTheme,
      wallClockMs: Math.round(measuredWallClockMs),
      responseEndMs: Math.round(navigation?.responseEnd ?? 0),
      domContentLoadedMs: Math.round(navigation?.domContentLoadedEventEnd ?? 0),
      loadMs: Math.round(navigation?.loadEventEnd ?? 0),
      navigationTransferBytes: navigation?.transferSize ?? 0,
      navigationEncodedBodyBytes: navigation?.encodedBodySize ?? 0,
      resourceCount: resources.length,
      scriptCount: scripts.length,
      stylesheetCount: stylesheets.length,
      imageCount: images.length,
      resourceTransferBytes: resources.reduce((total, entry) => total + (entry.transferSize || 0), 0),
      resourceEncodedBodyBytes: resources.reduce((total, entry) => total + (entry.encodedBodySize || 0), 0),
      largestResources: resources.slice().sort((a, b) => (b.encodedBodySize || 0) - (a.encodedBodySize || 0)).slice(0, 5).map((entry) => ({
        name: entry.name.replace(/^https?:\/\/[^/]+/, ''),
        initiatorType: entry.initiatorType,
        transferBytes: entry.transferSize || 0,
        encodedBodyBytes: entry.encodedBodySize || 0
      }))
    };
  }, { route, width, theme, wallClockMs });
}

async function main() {
  const browser = await chromium.launch();
  const context = await browser.newContext({ baseURL: process.env.APP_URL ?? 'http://localhost:3000' });
  const page = await context.newPage();
  const results: unknown[] = [];
  await signInOwner(page);
  for (const route of ['/dashboard', '/profitability', '/equipment-financing', '/legal-documents', '/settlements']) {
    results.push(await measure(page, route, 1440, 'light'));
    results.push(await measure(page, route, 390, 'dark'));
  }
  await context.close();

  const contractorContext = await browser.newContext({ baseURL: process.env.APP_URL ?? 'http://localhost:3000' });
  const contractorPage = await contractorContext.newPage();
  await contractorPage.goto('/login');
  await contractorPage.locator('input[name="email"]').fill('synthetic.contractor1@example.invalid');
  await contractorPage.locator('input[name="password"]').fill(password!);
  await contractorPage.getByRole('button', { name: 'Sign in' }).click();
  await contractorPage.waitForURL(/\/portal/);
  results.push(await measure(contractorPage, '/portal', 1440, 'light'));
  results.push(await measure(contractorPage, '/portal', 390, 'dark'));
  await contractorContext.close();
  await browser.close();

  const outputDir = path.resolve(process.cwd(), '.frontend-performance');
  fs.mkdirSync(outputDir, { recursive: true });
  const output = {
    generatedAt: new Date().toISOString(),
    appVersion: process.env.APP_VERSION ?? 'local',
    basis: 'Production build served locally; Chromium navigation/resource timing after authentication; not a Lighthouse or real-user measurement.',
    results
  };
  fs.writeFileSync(path.join(outputDir, 'frontend-performance.json'), `${JSON.stringify(output, null, 2)}\n`);
  console.log(JSON.stringify(output, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
