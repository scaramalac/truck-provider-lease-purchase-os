/**
 * ANGEL Queue Item 1 — end-to-end UI workflow verification driver.
 * Run from repo root:  node node_modules/tsx/dist/cli.mjs lane-evidence/angel/angel-workflow-verify.ts
 * Requires: app on APP_URL (default http://127.0.0.1:3100), seeded DB, E2E_OWNER_PASSWORD env.
 * Writes screenshots + transitions.jsonl into lane-evidence/angel/workflows/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium, type Browser, type Page } from '@playwright/test';
import '../../scripts/load-env';
import { migrationFixtureDb } from '../../scripts/fixture-db';
import { systemDb } from '../../lib/db';
import { encryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';
import { createGeneratedSignatureFixture } from '../../tests/unit/legal-signature-fixture';

const BASE = process.env.APP_URL ?? 'http://127.0.0.1:3100';
const OWNER = 'info@truckprovider.com';
const CONTRACTOR = 'synthetic.contractor1@example.invalid';
const PASSWORD = process.env.E2E_OWNER_PASSWORD;
if (!PASSWORD) throw new Error('E2E_OWNER_PASSWORD required');
const TOTP = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234568';
const OUT = path.resolve('lane-evidence/angel/workflows');
const log = fs.createWriteStream(path.join(OUT, 'transitions.jsonl'), { flags: 'a' });

function record(workflow: string, step: string, ok: boolean, detail: string, ms: number) {
  log.write(JSON.stringify({ t: new Date().toISOString(), workflow, step, ok, detail, ms }) + '\n');
  console.log(`${ok ? 'PASS' : 'FAIL'} ${workflow}/${step} (${ms}ms) ${detail}`);
}

async function shot(page: Page, name: string) {
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: false }).catch(() => {});
}

async function step<T>(workflow: string, name: string, fn: () => Promise<T>, page?: Page): Promise<T> {
  const t0 = Date.now();
  try {
    const r = await fn();
    record(workflow, name, true, String(r ?? ''), Date.now() - t0);
    if (page) await shot(page, `${workflow}-${name}`);
    return r;
  } catch (e) {
    record(workflow, name, false, (e as Error).message.slice(0, 300), Date.now() - t0);
    if (page) await shot(page, `${workflow}-${name}-FAIL`);
    throw e;
  }
}

async function signIn(page: Page, email: string, otp: boolean) {
  if (otp) {
    await migrationFixtureDb(async (db) => {
      await db.query(
        `insert into mfa_enrollments(user_id,secret_ciphertext,confirmed_at,disabled_at,last_otp_step)
         select id,$2,now(),null,null from users where email=$1
         on conflict(user_id) do update set secret_ciphertext=excluded.secret_ciphertext,confirmed_at=excluded.confirmed_at,disabled_at=null,last_otp_step=null`,
        [email, encryptSecret(TOTP)]
      );
      await db.query(`update users set mfa_enabled=true where email=$1`, [email]);
    });
  }
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(PASSWORD!);
  if (otp) await page.locator('input[name="otp"]').fill(generateTotpCode(TOTP));
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/dashboard|portal/, { timeout: 90000 });
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser: Browser = await chromium.launch();
  const ctx = await browser.newContext({ baseURL: BASE, viewport: { width: 1440, height: 900 } });
  ctx.setDefaultTimeout(90000);
  ctx.setDefaultNavigationTimeout(90000);
  const owner = await ctx.newPage();
  const ctx2 = await browser.newContext({ baseURL: BASE, viewport: { width: 1440, height: 900 } });
  ctx2.setDefaultTimeout(90000);
  ctx2.setDefaultNavigationTimeout(90000);

  /* ---------- Workflow A: contractor onboarding ---------- */
  const A = 'A-onboarding';
  await step(A, 'login-owner', () => signIn(owner, OWNER, true), owner);
  await step(A, 'goto-contractors', async () => {
    await owner.goto(`${BASE}/contractors`);
    await owner.getByRole('heading', { name: 'Contractor lifecycle management' }).waitFor({ timeout: 60000 });
    return 'heading visible';
  }, owner);
  const legalName = `Angel Verify ${Date.now()} LLC`;
  await step(A, 'submit-application', async () => {
    await owner.locator('input[name="legalName"]').fill(legalName);
    await owner.locator('input[name="businessEntityType"]').fill('LLC');
    await owner.locator('input[name="dotNumber"]').fill('ANGEL-DOT-1');
    await owner.locator('input[name="mcNumber"]').fill('ANGEL-MC-1');
    await owner.locator('input[name="yearsExperience"]').fill('5');
    await owner.locator('select[name="programInterest"]').selectOption('B_STANDARD');
    await owner.locator('input[name="disclosureNotes"]').fill('Angel workflow verification');
    await owner.getByRole('button', { name: 'Submit application' }).click();
    await owner.getByText(legalName).first().waitFor({ timeout: 60000 });
    return legalName;
  }, owner);
  await step(A, 'approve-decision', async () => {
    const row = owner.locator('tr', { hasText: legalName }).first();
    await row.locator('select[name="decision"]').selectOption('approved');
    await row.getByRole('button', { name: 'Apply' }).click();
    await owner.getByText('Collect and verify insurance records').first().waitFor({ timeout: 60000 });
    return 'approved; onboarding checklist rendered';
  }, owner);

  /* ---------- Workflow B: election/signing package ---------- */
  const B = 'B-election-signing';
  const fixture = await step(B, 'create-signature-fixture', () =>
    migrationFixtureDb(async (db) => {
      const org = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
      return createGeneratedSignatureFixture(db, org.rows[0]!.id, { contractorEmail: CONTRACTOR });
    })
  );
  const contractorLegalName = await step(B, 'grant-econsent', async () => {
    const name = await systemDb(async (db) => {
      const org = await db.query<{ organization_id: string }>(`select organization_id from legal_workflow_instances where id=$1`, [fixture.workflow_instance_id]);
      await db.query(
        `insert into electronic_consent_records(organization_id,contractor_id,consent_type,consent_document_version,action,consent_method,intent_confirmed,evidence)
         values($1,$2,'electronic_signatures','synthetic-electronic-consent-v1','granted','test_setup_grant',true,'{}'::jsonb)`,
        [org.rows[0]!.organization_id, fixture.contractor_id]
      );
      const c = await db.query<{ legal_name: string }>(`select legal_name from contractors where id=$1`, [fixture.contractor_id]);
      return c.rows[0]!.legal_name;
    });
    return name;
  });
  await step(B, 'prepare-package-owner', async () => {
    await owner.goto(`${BASE}/legal-workflows/${fixture.workflow_instance_id}`);
    await owner.locator('input[name="syntheticReadinessAcknowledgment"]').check();
    await owner.getByRole('button', { name: 'Prepare synthetic signing package' }).click();
    await owner.getByText(/\d\/2 signers/).first().waitFor({ timeout: 90000 });
    return fixture.workflow_instance_id;
  }, owner);
  const recipientId = await step(B, 'resolve-recipient', async () => {
    for (let i = 0; i < 10; i++) {
      const r = await systemDb(async (db) => db.query<{ id: string }>(
        `select ser.id from signature_envelope_recipients ser join signature_envelopes se on se.id=ser.signature_envelope_id and se.organization_id=ser.organization_id
          where se.workflow_instance_id=$1 and ser.recipient_role='contractor' order by se.created_at desc limit 1`,
        [fixture.workflow_instance_id]
      ));
      if (r.rows[0]) return r.rows[0].id;
      await new Promise((res) => setTimeout(res, 3000));
    }
    throw new Error('no contractor recipient after 30s');
  });
  const contractorPage = await ctx2.newPage();
  await step(B, 'login-contractor', () => signIn(contractorPage, CONTRACTOR, false), contractorPage);
  await step(B, 'contractor-sign-package', async () => {
    await contractorPage.goto(`${BASE}/portal/agreements`);
    const signingForm = contractorPage.locator(`form:has(input[name="signatureEnvelopeRecipientId"][value="${recipientId}"])`);
    await signingForm.locator('input[name="typedLegalName"]').fill(contractorLegalName);
    await signingForm.locator('input[name="packageIntent"]').check();
    await signingForm.locator('input[name="identityAssertion"]').check();
    await signingForm.getByRole('button', { name: 'Review and sign synthetic package' }).click();
    await contractorPage.waitForURL(/\/portal\/agreements\/sign\//, { timeout: 90000 });
    const affirm = contractorPage.locator('form:has(input[name="signatureIntent"])').first();
    await affirm.locator('input[name="typedLegalName"]').fill(contractorLegalName);
    await affirm.locator('input[name="signatureIntent"]').check();
    await affirm.locator('input[name="identityAssertion"]').check();
    await contractorPage.getByRole('button', { name: 'Sign synthetic package' }).click();
    await contractorPage.waitForLoadState('networkidle');
    return 'submitted signature form';
  }, contractorPage);
  const envelopeState = await step(B, 'verify-envelope-state', () =>
    systemDb(async (db) => db.query<{ status: string; signed: string }>(
      `select se.status, count(ser.id) filter (where ser.status='signed' or ser.status='completed')::text signed
       from signature_envelopes se join signature_envelope_recipients ser on ser.signature_envelope_id=se.id
       where se.workflow_instance_id=$1 group by se.status`,
      [fixture.workflow_instance_id]
    )).then((r) => JSON.stringify(r.rows))
  );
  void envelopeState;

  /* ---------- Workflow C: settlement cycle ---------- */
  const C = 'C-settlement';
  await step(C, 'settlements-index', async () => {
    await owner.goto(`${BASE}/settlements`);
    await owner.waitForLoadState('networkidle');
    return 'rendered';
  }, owner);
  const settlementLink = owner.locator('a[href*="/settlements/"]').first();
  const hasSettlement = await settlementLink.count();
  if (hasSettlement) {
    await step(C, 'settlement-detail', async () => {
      const href = await settlementLink.getAttribute('href');
      await owner.goto(`${BASE}${href}`);
      await owner.waitForLoadState('networkidle');
      return href ?? '';
    }, owner);
  } else {
    record(C, 'settlement-detail', false, 'no settlement links on index', 0);
  }
  await step(C, 'contractor-statement-csv', async () => {
    const res = await contractorPage.request.get(`${BASE}/portal/statement.csv`);
    const body = await res.text();
    if (res.status() !== 200) throw new Error(`status ${res.status()}`);
    return body.split('\n')[0];
  });

  /* ---------- Workflow D: dispute lifecycle ---------- */
  const D = 'D-dispute';
  const subject = `Angel dispute ${Date.now()}`;
  await step(D, 'contractor-submit-dispute', async () => {
    await contractorPage.goto(`${BASE}/portal`);
    await contractorPage.locator('select[name="category"]').selectOption('settlement');
    await contractorPage.locator('input[name="subject"]').fill(subject);
    await contractorPage.locator('textarea[name="description"]').fill('Angel workflow verification dispute.');
    await contractorPage.getByRole('button', { name: 'Submit confidential dispute' }).click();
    await contractorPage.getByText('Dispute submitted for management review.').waitFor({ timeout: 60000 });
    return subject;
  }, contractorPage);
  await step(D, 'owner-sees-dispute', async () => {
    await owner.goto(`${BASE}/disputes`);
    await owner.getByRole('heading', { name: 'Complaints and disputes' }).waitFor({ timeout: 60000 });
    await owner.getByText(subject).first().waitFor({ timeout: 15000 });
    return 'dispute visible to owner';
  }, owner);

  await browser.close();
  log.end();
  console.log('DONE — evidence in', OUT);
}

main().catch((e) => { console.error(e); process.exit(1); });
