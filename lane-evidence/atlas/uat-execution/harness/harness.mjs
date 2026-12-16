// UAT harness — playwright browser control + DB helpers for evidence execution.
// Synthetic/nonproduction use only. Never writes secrets to evidence.
import { chromium } from 'playwright';
import { execSync } from 'node:child_process';
import fs from 'node:fs';

export const BASE = 'http://127.0.0.1:3110';
export const SHOTS = 'lane-evidence/atlas/uat-execution/screenshots';

export function ownerPw() { return fs.readFileSync('scratch/owner-pw', 'utf8').trim(); }
export function contractorPw() { return fs.readFileSync('scratch/contractor-pw', 'utf8').trim(); }

export function psql(sql, db = 'lease_purchase_os_atlas') {
  const bin = 'C:/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe';
  const out = execSync(`"${bin}" -h localhost -U lpos -d ${db} -At -c "${sql.replace(/"/g, '\\"')}"`, {
    env: { ...process.env, PGPASSWORD: 'rob-synth-pg-2026' }, maxBuffer: 32 * 1024 * 1024
  });
  return out.toString().trim();
}

// system-actor RLS context query; returns data rows only (strips BEGIN/set_config noise)
export function sysq(sql) {
  const raw = psql(`begin; select set_config('app.actor_type','system',true); ${sql}`);
  return raw.split('\n').filter(l => {
    const t = l.trim();
    return t && t !== 'BEGIN' && t !== 'system' && !t.startsWith('set_config');
  });
}

export async function browser() {
  return chromium.launch({ headless: true });
}

export async function shot(page, name) {
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });
  return `${SHOTS}/${name}.png`;
}

export function totpFor(secretCiphertext) {
  return execSync(`node scratch/totp.mjs "${secretCiphertext}"`).toString().trim();
}

// TOTP from a raw base32 secret (no DB decrypt needed)
export function totpFromSecret(secret) {
  return execSync(`node scratch/totp.mjs --raw "${secret}"`).toString().trim();
}

// wait until body text changes from snapshot or timeout
export async function waitBodyChange(page, before, timeout = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const now = await page.innerText('body').catch(() => '');
    if (now !== before) return now;
    await page.waitForTimeout(400);
  }
  return page.innerText('body').catch(() => '');
}

// login as owner; handles first-time MFA enrollment. Content-based detection throughout.
export async function loginOwner(page) {
  page.setDefaultTimeout(90000);
  page.setDefaultNavigationTimeout(120000);
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  for (let attempt = 0; attempt < 14; attempt++) {
    await page.waitForTimeout(700);
    const body = await page.innerText('body').catch(() => '');
    const emailField = await page.$('input[name=email]');
    const uriArea = await page.$('textarea[aria-label="Authenticator setup URI"]');
    const codeField = await page.$('input[name=code]');

    if (uriArea && codeField) {
      const uri = await uriArea.inputValue();
      const secret = uri.match(/secret=([A-Z2-7]+)/i)[1];
      const before = body;
      await codeField.fill(totpFromSecret(secret));
      await page.click('button[type=submit]:has-text("Confirm MFA")');
      await waitBodyChange(page, before);
      continue;
    }
    if (/Multifactor authentication setup/.test(body)) {
      if (/No authenticator secret has been created yet/.test(body) || /cannot be read/.test(body)) {
        const pwf = await page.$('input[name=password]');
        if (pwf) {
          const before = body;
          await pwf.fill(ownerPw());
          const genBtn = await page.$('button[type=submit]:has-text("Generate setup secret")');
          const altBtn = await page.$('button[type=submit]:has-text("Generate a different setup secret")');
          const btn = genBtn || altBtn;
          if (btn) { await btn.click(); await waitBodyChange(page, before); continue; }
        }
      }
      // enrolled, session verification pending
      if (codeField) {
        const ct = psql(`select secret_ciphertext from mfa_enrollments me join users u on u.id=me.user_id where u.email='info@truckprovider.com' order by me.created_at desc limit 1`) || '';
        if (ct) {
          const before = body;
          await codeField.fill(totpFor(ct));
          await page.click('button[type=submit]:has-text("Verify this session")');
          await waitBodyChange(page, before);
          continue;
        }
      }
    }
    if (emailField) {
      const ct = psql(`select secret_ciphertext from mfa_enrollments me join users u on u.id=me.user_id where u.email='info@truckprovider.com' and me.confirmed_at is not null order by me.created_at desc limit 1`) || '';
      let otp = '';
      if (ct) { try { otp = totpFor(ct); } catch { otp = ''; } }
      const before = body;
      await page.waitForSelector('input[name=email]', { state: 'attached', timeout: 90000 });
      await page.evaluate(({ email, pw, otp }) => {
        const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
        setVal(document.querySelector('input[name=email]'), email);
        setVal(document.querySelector('input[name=password]'), pw);
        const otpEl = document.querySelector('input[name=otp]');
        if (otpEl && otp) setVal(otpEl, otp);
        const form = document.querySelector('input[name=email]').closest('form');
        form.requestSubmit();
      }, { email: 'info@truckprovider.com', pw: ownerPw(), otp });
      await waitBodyChange(page, before);
      continue;
    }
    // neither login nor mfa content: authenticated
    if (!/Multifactor authentication setup/.test(body)) {
      return body.slice(0, 100).split(String.fromCharCode(10)).join(' ');
    }
  }
  throw new Error('loginOwner exhausted attempts');
}

export async function loginOwnerAs(page, email, pw) {
  page.setDefaultTimeout(90000);
  page.setDefaultNavigationTimeout(120000);
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  for (let attempt = 0; attempt < 14; attempt++) {
    await page.waitForTimeout(700);
    const body = await page.innerText('body').catch(() => '');
    const emailField = await page.$('input[name=email]');
    const uriArea = await page.$('textarea[aria-label="Authenticator setup URI"]');
    const codeField = await page.$('input[name=code]');

    if (uriArea && codeField) {
      const uri = await uriArea.inputValue();
      const secret = uri.match(/secret=([A-Z2-7]+)/i)[1];
      const before = body;
      await codeField.fill(totpFromSecret(secret));
      await page.click('button[type=submit]:has-text("Confirm MFA")');
      await waitBodyChange(page, before);
      continue;
    }
    if (/Multifactor authentication setup/.test(body)) {
      if (/No authenticator secret has been created yet/.test(body) || /cannot be read/.test(body)) {
        const pwf = await page.$('input[name=password]');
        if (pwf) {
          const before = body;
          await pwf.fill(pw);
          const genBtn = await page.$('button[type=submit]:has-text("Generate setup secret")');
          const altBtn = await page.$('button[type=submit]:has-text("Generate a different setup secret")');
          const btn = genBtn || altBtn;
          if (btn) { await btn.click(); await waitBodyChange(page, before); continue; }
        }
      }
      // enrolled, session verification pending
      if (codeField) {
        const ct = psql(`select secret_ciphertext from mfa_enrollments me join users u on u.id=me.user_id where u.email='${email}' order by me.created_at desc limit 1`) || '';
        if (ct) {
          const before = body;
          await codeField.fill(totpFor(ct));
          await page.click('button[type=submit]:has-text("Verify this session")');
          await waitBodyChange(page, before);
          continue;
        }
      }
    }
    if (emailField) {
      const ct = psql(`select secret_ciphertext from mfa_enrollments me join users u on u.id=me.user_id where u.email='${email}' and me.confirmed_at is not null order by me.created_at desc limit 1`) || '';
      let otp = '';
      if (ct) { try { otp = totpFor(ct); } catch { otp = ''; } }
      const before = body;
      await page.waitForSelector('input[name=email]', { state: 'attached', timeout: 90000 });
      await page.evaluate(({ email, pw, otp }) => {
        const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
        setVal(document.querySelector('input[name=email]'), email);
        setVal(document.querySelector('input[name=password]'), pw);
        const otpEl = document.querySelector('input[name=otp]');
        if (otpEl && otp) setVal(otpEl, otp);
        const form = document.querySelector('input[name=email]').closest('form');
        form.requestSubmit();
      }, { email: email, pw: pw, otp });
      await waitBodyChange(page, before);
      continue;
    }
    // neither login nor mfa content: authenticated
    if (!/Multifactor authentication setup/.test(body)) {
      return body.slice(0, 100).split(String.fromCharCode(10)).join(' ');
    }
  }
  throw new Error('loginOwner exhausted attempts');
}


// authenticated-context helper: performs owner login once, persists storage state, reuses afterward.
export async function ownerContext(b, forceFresh = false) {
  const statePath = 'scratch/uat/storage-state.json';
  if (!forceFresh && fs.existsSync(statePath)) {
    try {
      const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, storageState: statePath });
      const probe = await ctx.newPage();
      probe.setDefaultTimeout(90000);
      probe.setDefaultNavigationTimeout(120000);
      await probe.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 120000 });
      const emailInput = await probe.$('input[name=email]');
      if (!emailInput) return { ctx, firstPage: probe, fresh: false };
      // session invalid: fall through to fresh login
      await ctx.close();
    } catch { /* fall through */ }
  }
  const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
  const page = await ctx.newPage();
  await loginOwner(page);
  await ctx.storageState({ path: statePath });
  return { ctx, firstPage: page, fresh: true };
}

// login as contractor portal user (no MFA) — DOM-level to survive starved hydration
export async function loginContractor(page, email = 'synthetic.contractor1@example.invalid') {
  page.setDefaultTimeout(90000);
  page.setDefaultNavigationTimeout(120000);
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForSelector('input[name=email]', { state: 'attached', timeout: 90000 });
  const before = await page.innerText('body').catch(() => '');
  await page.evaluate(({ email, pw }) => {
    const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
    setVal(document.querySelector('input[name=email]'), email);
    setVal(document.querySelector('input[name=password]'), pw);
    document.querySelector('input[name=email]').closest('form').requestSubmit();
  }, { email, pw: contractorPw() });
  await waitBodyChange(page, before, 60000);
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(1500);
    const stillLogin = await page.$('input[name=email]');
    if (!stillLogin) return page.url();
  }
  if (await page.$('input[name=email]')) throw new Error('contractor login failed — still on login page');
  return page.url();
}
