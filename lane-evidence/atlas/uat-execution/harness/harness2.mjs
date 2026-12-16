// UAT harness v2 - canon-runnable reproduction infrastructure for RC-freeze re-execution.
// Addresses pluto uat-harness-rc-reproducibility-review findings HARNESS-REPRO-1/2/3, HARNESS-ISO-1.
//
// Synthetic/nonproduction use only. Hard requirements enforced at runtime:
//  - no credentials in source: all secrets injected via environment variables
//  - database host must be loopback; database name must match disposable naming pattern
//  - mutation preflight must pass before any write path executes
//  - MFA ciphertext never appears on a command line; TOTP is computed in-process
import { chromium } from 'playwright';
import { execSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';

// ---------- configuration (pluto item 14: parameterize everything) ----------
export function config() {
  const e = process.env;
  const errors = [];
  const cfg = {
    baseUrl: e.UAT_BASE_URL || 'http://127.0.0.1:3110',
    dbName: e.UAT_DB_NAME || '',
    dbHost: e.UAT_DB_HOST || 'localhost',
    dbUser: e.UAT_DB_USER || 'lpos',
    psqlBin: e.UAT_PSQL_BIN || 'psql',
    pgPassword: e.PGPASSWORD || '',
    authSecret: e.AUTH_SECRET || '',
    outputDir: e.UAT_OUTPUT_DIR || 'scratch/uat',
    shotsDir: e.UAT_SHOTS_DIR || 'lane-evidence/atlas/uat-execution/screenshots',
    ownerEmail: e.UAT_OWNER_EMAIL || 'info@truckprovider.com',
    contractorEmail: e.UAT_CONTRACTOR_EMAIL || 'synthetic.contractor1@example.invalid',
  };
  // password injection: direct env or operator file outside the repository
  cfg.ownerPw = e.UAT_OWNER_PW || (e.UAT_OWNER_PW_FILE ? fs.readFileSync(e.UAT_OWNER_PW_FILE, 'utf8').trim() : '');
  cfg.contractorPw = e.UAT_CONTRACTOR_PW || (e.UAT_CONTRACTOR_PW_FILE ? fs.readFileSync(e.UAT_CONTRACTOR_PW_FILE, 'utf8').trim() : '');
  if (!cfg.dbName) errors.push('UAT_DB_NAME is required (no default - forces explicit target selection)');
  if (!cfg.pgPassword) errors.push('PGPASSWORD environment variable is required');
  if (!cfg.ownerPw) errors.push('UAT_OWNER_PW or UAT_OWNER_PW_FILE is required');
  if (!cfg.contractorPw) errors.push('UAT_CONTRACTOR_PW or UAT_CONTRACTOR_PW_FILE is required');
  if (!/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?/.test(cfg.baseUrl)) errors.push('UAT_BASE_URL must be loopback');
  if (!/^(localhost|127\.0\.0\.1)$/.test(cfg.dbHost)) errors.push('UAT_DB_HOST must be loopback');
  if (errors.length) throw new Error(`UAT harness configuration invalid:
 - ` + errors.join(`
 - `));
  return cfg;
}

let CFG = null;
export function cfg() { if (!CFG) CFG = config(); return CFG; }

// ---------- db helpers ----------
export function psql(sql, db) {
  const c = cfg();
  const target = db || c.dbName;
  const out = execSync(
    `"${c.psqlBin}" -h ${c.dbHost} -U ${c.dbUser} -d ${target} -At -c "${sql.replace(/"/g, '\\"')}"`,
    { env: { ...process.env, PGPASSWORD: c.pgPassword }, maxBuffer: 32 * 1024 * 1024 }
  );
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

// ---------- fail-closed mutation preflight (pluto item 18 / HARNESS-ISO-1) ----------
// Must pass before ANY browser form submission or committed SQL write.
// Returns measured facts for evidence metadata.
export function mutationPreflight(opts = {}) {
  const c = cfg();
  const failures = [];
  // 1. loopback targets already enforced in config(); re-assert explicitly
  if (!/^(localhost|127\.0\.0\.1)$/.test(c.dbHost)) failures.push('db host not loopback');
  // 2. database name must carry a disposable marker
  if (!/lease_purchase_os_(atlas|rc_|synth|uat|test|disposable)/.test(c.dbName)) {
    failures.push(`database name '${c.dbName}' lacks a disposable-marker segment (atlas/rc_/synth/uat/test/disposable)`);
  }
  // 3. synthetic canary: zero non-synthetic contractors
  try {
    const nonSynthetic = psql("select count(*) from contractors where coalesce(synthetic,false) is not true;");
    if (nonSynthetic !== '0') failures.push(`non-synthetic contractor rows present: ${nonSynthetic}`);
  } catch (e) {
    // contractors table may lack a synthetic column in older schemas; fall back to email-domain canary
    try {
      const realDomains = psql("select count(*) from contractors where email not like '%example.invalid' and email not like '%example.com';");
      if (realDomains !== '0') failures.push(`contractor rows with non-synthetic email domains: ${realDomains}`);
    } catch (e2) {
      failures.push('synthetic canary query failed: ' + e2.message.slice(0, 120));
    }
  }
  // 4. expected seed organization exists
  try {
    const orgs = psql("select count(*) from organizations;");
    if (orgs === '0' || orgs === '') failures.push('no organizations present - database not seeded');
  } catch (e) { failures.push('organization canary failed: ' + e.message.slice(0, 120)); }
  // 5. migration head freshness: record actual head; optionally assert expected
  let migrationHead = '';
  try {
    migrationHead = psql("select filename from schema_migrations order by applied_at desc, filename desc limit 1;");
  } catch { failures.push('schema_migrations unreadable'); }
  if (opts.expectedMigrationHead && migrationHead !== opts.expectedMigrationHead) {
    failures.push(`migration head '${migrationHead}' != expected '${opts.expectedMigrationHead}'`);
  }
  // 6. APP_ENV nonproduction if the server exposes it via a settings table probe is not portable; rely on env of harness
  if (process.env.APP_ENV === 'production') failures.push('APP_ENV=production in harness environment');
  const facts = {
    dbName: c.dbName, dbHost: c.dbHost, migrationHead,
    checkedAt: new Date().toISOString(),
  };
  if (failures.length) {
    const err = new Error(`MUTATION PREFLIGHT FAILED - refusing to run mutating UAT drivers:
 - ` + failures.join(`
 - `));
    err.facts = facts;
    throw err;
  }
  return facts;
}

// ---------- in-process TOTP (pluto item 19: no ciphertext on command lines) ----------
function base32Decode(s) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = 0, value = 0; const out = [];
  for (const ch of s.replace(/=+$/, '').toUpperCase()) {
    const idx = alphabet.indexOf(ch);
    if (idx === -1) continue;
    value = (value << 5) | idx; bits += 5;
    if (bits >= 8) { out.push((value >>> (bits - 8)) & 0xff); bits -= 8; }
  }
  return Buffer.from(out);
}

export function totpFromBase32(secret) {
  const keyBytes = base32Decode(secret);
  const step = Math.floor(Date.now() / 1000 / 30);
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(step));
  const hmac = crypto.createHmac('sha1', keyBytes).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0xf;
  const code = ((hmac[offset] & 0x7f) << 24 | hmac[offset + 1] << 16 | hmac[offset + 2] << 8 | hmac[offset + 3]) % 1000000;
  return String(code).padStart(6, '0');
}

// decrypt AES-256-GCM mfa ciphertext in-process using injected AUTH_SECRET; never leaves memory
export function totpFromCiphertext(secretCiphertext) {
  const c = cfg();
  if (!c.authSecret) throw new Error('AUTH_SECRET env required for MFA ciphertext decryption');
  const [ivText, tagText, encryptedText] = secretCiphertext.split('.');
  const key = crypto.createHash('sha256').update(c.authSecret).digest();
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivText, 'base64url'));
  decipher.setAuthTag(Buffer.from(tagText, 'base64url'));
  const secret = Buffer.concat([decipher.update(Buffer.from(encryptedText, 'base64url')), decipher.final()]).toString('utf8');
  return totpFromBase32(secret);
}

// ---------- browser helpers ----------
export async function browser() {
  return chromium.launch({ headless: true });
}

export async function shot(page, name) {
  const c = cfg();
  fs.mkdirSync(c.shotsDir, { recursive: true });
  await page.screenshot({ path: `${c.shotsDir}/${name}.png`, fullPage: true });
  return `${c.shotsDir}/${name}.png`;
}

export async function waitBodyChange(page, before, timeout = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const now = await page.innerText('body').catch(() => '');
    if (now !== before) return now;
    await page.waitForTimeout(400);
  }
  return page.innerText('body').catch(() => '');
}

// ---------- dynamic subject discovery (pluto item 17 / HARNESS-REPRO-3) ----------
// No hardcoded UUIDs: discover or create fresh subjects per run.
export function discoverOwnerOrganization() {
  const rows = sysq("select id::text, legal_name from organizations order by created_at asc limit 5;");
  if (!rows.length) throw new Error('no organizations discoverable');
  const [id, name] = rows[0].split('|');
  return { id, name };
}

export function discoverPortalContractor() {
  // a contractor with a portal user login, no completed/terminal envelope required
  const rows = sysq(`select c.id::text, c.email from contractors c join contractor_users cu on cu.contractor_id=c.id join users u on u.id=cu.user_id where u.status='active' order by c.created_at asc limit 10;`);
  if (!rows.length) throw new Error('no portal contractors discoverable - check seed');
  return rows.map(r => { const [id, email] = r.split('|'); return { id, email }; });
}

export function findReusableContractChain(contractorId) {
  const rows = sysq(`select ci.id::text, ci.status from contract_instances ci where ci.contractor_id='${contractorId}' order by ci.created_at desc limit 5;`);
  return rows.map(r => { const [id, status] = r.split('|'); return { id, status }; });
}

// ---------- measured environment metadata (pluto item 20 / emitters) ----------
export function measureEnvironment(extra = {}) {
  const c = cfg();
  let commit = '';
  try { commit = execSync('git rev-parse HEAD').toString().trim(); } catch {}
  let dirty = '';
  try { dirty = execSync('git status --porcelain').toString().trim() ? 'dirty' : 'clean'; } catch {}
  let migrationHead = '';
  try { migrationHead = psql('select filename from schema_migrations order by applied_at desc, filename desc limit 1;'); } catch {}
  let buildId = '';
  try { buildId = fs.readFileSync('.next/BUILD_ID', 'utf8').trim(); } catch {}
  return {
    commit,
    treeState: dirty,
    nodeVersion: process.version,
    platform: process.platform + '/' + process.arch,
    baseUrl: c.baseUrl,
    dbName: c.dbName,
    migrationHead,
    buildId,
    measuredAt: new Date().toISOString(),
    ...extra,
  };
}

// output helpers
export function writeResult(name, obj) {
  const c = cfg();
  fs.mkdirSync(c.outputDir, { recursive: true });
  fs.writeFileSync(`${c.outputDir}/${name}`, JSON.stringify(obj, null, 2));
}

// ---------- login flows (ported from v1 iterated implementation; config-driven) ----------
const OWNER_EMAIL = cfg().ownerEmail;
const CONTRACTOR_EMAIL_DEFAULT = cfg().contractorEmail;
// login as owner; handles first-time MFA enrollment. Content-based detection throughout.
export async function loginOwner(page) {
  page.setDefaultTimeout(90000);
  page.setDefaultNavigationTimeout(120000);
  await page.goto(`${cfg().baseUrl}/login`, { waitUntil: 'domcontentloaded', timeout: 30000 });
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
      await codeField.fill(totpFromBase32(secret));
      await page.click('button[type=submit]:has-text("Confirm MFA")');
      await waitBodyChange(page, before);
      continue;
    }
    if (/Multifactor authentication setup/.test(body)) {
      if (/No authenticator secret has been created yet/.test(body) || /cannot be read/.test(body)) {
        const pwf = await page.$('input[name=password]');
        if (pwf) {
          const before = body;
          await pwf.fill(cfg().ownerPw);
          const genBtn = await page.$('button[type=submit]:has-text("Generate setup secret")');
          const altBtn = await page.$('button[type=submit]:has-text("Generate a different setup secret")');
          const btn = genBtn || altBtn;
          if (btn) { await btn.click(); await waitBodyChange(page, before); continue; }
        }
      }
      // enrolled, session verification pending
      if (codeField) {
        const ct = psql(`select secret_ciphertext from mfa_enrollments me join users u on u.id=me.user_id where u.email='${OWNER_EMAIL}' order by me.created_at desc limit 1`) || '';
        if (ct) {
          const before = body;
          await codeField.fill(totpFromCiphertext(ct));
          await page.click('button[type=submit]:has-text("Verify this session")');
          await waitBodyChange(page, before);
          continue;
        }
      }
    }
    if (emailField) {
      const ct = psql(`select secret_ciphertext from mfa_enrollments me join users u on u.id=me.user_id where u.email='${OWNER_EMAIL}' and me.confirmed_at is not null order by me.created_at desc limit 1`) || '';
      let otp = '';
      if (ct) { try { otp = totpFromCiphertext(ct); } catch { otp = ''; } }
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
      }, { email: OWNER_EMAIL, pw: cfg().ownerPw, otp });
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
  await page.goto(`${cfg().baseUrl}/login`, { waitUntil: 'domcontentloaded', timeout: 30000 });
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
      await codeField.fill(totpFromBase32(secret));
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
          await codeField.fill(totpFromCiphertext(ct));
          await page.click('button[type=submit]:has-text("Verify this session")');
          await waitBodyChange(page, before);
          continue;
        }
      }
    }
    if (emailField) {
      const ct = psql(`select secret_ciphertext from mfa_enrollments me join users u on u.id=me.user_id where u.email='${email}' and me.confirmed_at is not null order by me.created_at desc limit 1`) || '';
      let otp = '';
      if (ct) { try { otp = totpFromCiphertext(ct); } catch { otp = ''; } }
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
  const statePath = `${cfg().outputDir}/storage-state.json`;
  if (!forceFresh && fs.existsSync(statePath)) {
    try {
      const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, storageState: statePath });
      const probe = await ctx.newPage();
      probe.setDefaultTimeout(90000);
      probe.setDefaultNavigationTimeout(120000);
      await probe.goto(`${cfg().baseUrl}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 120000 });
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
export async function loginContractor(page, email = CONTRACTOR_EMAIL_DEFAULT) {
  page.setDefaultTimeout(90000);
  page.setDefaultNavigationTimeout(120000);
  await page.goto(`${cfg().baseUrl}/login`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForSelector('input[name=email]', { state: 'attached', timeout: 90000 });
  const before = await page.innerText('body').catch(() => '');
  await page.evaluate(({ email, pw }) => {
    const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
    setVal(document.querySelector('input[name=email]'), email);
    setVal(document.querySelector('input[name=password]'), pw);
    document.querySelector('input[name=email]').closest('form').requestSubmit();
  }, { email, pw: cfg().contractorPw });
  await waitBodyChange(page, before, 60000);
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(1500);
    const stillLogin = await page.$('input[name=email]');
    if (!stillLogin) return page.url();
  }
  if (await page.$('input[name=email]')) throw new Error('contractor login failed — still on login page');
  return page.url();
}
