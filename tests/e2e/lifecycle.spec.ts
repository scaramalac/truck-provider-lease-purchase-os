import { expect, test, type Page } from '@playwright/test';
import '../load-env-helper';
import { systemDb } from '../../lib/db';
import { migrationFixtureDb } from '../../scripts/fixture-db';
import { encryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';

const ownerEmail = 'synthetic.owner@example.invalid';

function password() {
  const value = process.env.E2E_OWNER_PASSWORD;
  if (!value) throw new Error('E2E_OWNER_PASSWORD is required');
  return value;
}

const knownTestTotpSecret = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

async function createStaffUser(email: string, ...roleCodes: string[]) {
  await migrationFixtureDb(async (db) => {
    const organizationId = (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id;
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,password_hash,status,mfa_required)
       select $1,'Synthetic Lifecycle Staff',password_hash,'active',true from users where email=$2 returning id`,
      [email, ownerEmail]
    );
    await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing', [organizationId, user.rows[0]!.id]);
    for (const roleCode of roleCodes) {
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1) on conflict do nothing`, [organizationId, user.rows[0]!.id, roleCode]);
    }
  });
}

async function signInUser(page: Page, email: string, destination: RegExp) {
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into mfa_enrollments(user_id,secret_ciphertext,confirmed_at,disabled_at,last_otp_step)
       select id,$2,now(),null,null from users where email=$1
       on conflict(user_id) do update set secret_ciphertext=excluded.secret_ciphertext,confirmed_at=excluded.confirmed_at,disabled_at=null,last_otp_step=null`,
      [email, encryptSecret(knownTestTotpSecret)]
    );
    await db.query(`update users set mfa_enabled=true where email=$1`, [email]);
  });
  await page.context().clearCookies();
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password());
  await page.locator('input[name="otp"]').fill(generateTotpCode(knownTestTotpSecret));
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(destination);
}

async function signInOwner(page: Page) {
  await migrationFixtureDb(async (db) => {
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

test.setTimeout(90_000);

test('staff personas can manage synthetic contractor application, equipment history, and ownership progress', async ({ page }) => {
  // segment-level persona splitting per CTO adjudication A4 (2026-12-27): the masked-era owner
  // monolith spans three planes no single ratified role covers — application decisions are
  // contractor.onboarding.manage (CP+EX), equipment history events equipment.maintenance.write
  // (CO+maintenance_personnel — byte-verified lib/actions/lifecycle.ts addEquipmentHistoryEventAction),
  // ownership payments purchase.manage (FC+EX). executive + maintenance_personnel staff personas
  // cover the flow with zero owner-plane texture. measurements byte-unchanged.
  const execEmail = `lifecycle-exec-${Date.now()}@example.invalid`;
  const equipmentEmail = `lifecycle-equipment-${Date.now()}@example.invalid`;
  await createStaffUser(execEmail, 'executive_management');
  await createStaffUser(equipmentEmail, 'maintenance_personnel');
  await signInUser(page, execEmail, /dashboard/);
  await page.goto('/contractors');
  await expect(page.getByRole('heading', { name: 'Contractor lifecycle management' })).toBeVisible();
  const undecidedName = `Undecided Program ${Date.now()} LLC`;
  await page.locator('input[name="legalName"]').fill(undecidedName);
  await page.getByRole('button', { name: 'Submit application' }).click();
  await expect(page.getByText(undecidedName).first()).toBeVisible();
  await expect(page.getByText(/Application error|ERROR \d+/)).toHaveCount(0);

  const legalName = `Lifecycle Test ${Date.now()} LLC`;
  await page.locator('input[name="legalName"]').fill(legalName);
  await page.locator('input[name="businessEntityType"]').fill('LLC');
  await page.locator('input[name="dotNumber"]').fill('SYN-DOT-E2E');
  await page.locator('input[name="mcNumber"]').fill('SYN-MC-E2E');
  await page.locator('input[name="yearsExperience"]').fill('4');
  await page.locator('select[name="programInterest"]').selectOption('B_STANDARD');
  await page.locator('input[name="disclosureNotes"]').fill('Synthetic disclosure');
  await page.getByRole('button', { name: 'Submit application' }).click();
  await expect(page.getByText(legalName).first()).toBeVisible();
  const row = page.locator('tr', { hasText: legalName }).first();
  await row.locator('select[name="decision"]').selectOption('approved');
  await row.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByText(/approved|onboarding/).first()).toBeVisible();
  await expect(page.getByText('Collect and verify insurance records').first()).toBeVisible();

  const purchaseFixture = await systemDb(async (db) => {
    const organization = await db.query<{ id: string }>(`select id from organizations where legal_name='Truck Provider LLC' order by created_at limit 1`);
    const contractor = await db.query<{ id: string }>(`select id from contractors where legal_name=$1 order by created_at desc limit 1`, [legalName]);
    const equipment = await db.query<{ id: string; unit_number: string }>(`select id,unit_number from equipment_units where organization_id=$1 and unit_type='tractor' order by unit_number limit 1`, [organization.rows[0]!.id]);
    const config = await db.query<{ id: string }>(`select id from business_config_versions where organization_id=$1 order by created_at desc limit 1`, [organization.rows[0]!.id]);
    const contract = await db.query<{ id: string }>(
      `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,executable,synthetic)
       values($1,$2,$3,'e2e-controlled-synthetic-package','counsel_unresolved','draft',false,true) returning id`,
      [organization.rows[0]!.id, contractor.rows[0]!.id, config.rows[0]!.id]
    );
    const schedule = await db.query<{ id: string }>(
      `insert into purchase_schedules(organization_id,contract_instance_id,equipment_unit_id,agreed_equipment_value_cents,initial_payment_cents,weekly_payment_cents,term_weeks,deferred_payment_weeks,financing_charge_cents,purchase_option_cents,residual_obligation_cents,prepayment_penalty_cents,status,transaction_structure,legal_characterization_status,contractual_maturity_date,projected_ownership_date,title_transfer_status,synthetic)
       values($1,$2,$3,5000000,0,65000,78,0,70000,0,0,0,'draft','purchase_option_lease','counsel_review_required',(current_date + interval '78 weeks')::date,(current_date + interval '78 weeks')::date,'blocked_legal_review',true) returning id`,
      [organization.rows[0]!.id, contract.rows[0]!.id, equipment.rows[0]!.id]
    );
    // Level-payment decomposition per allocateLevelPayment: financing 70000 over 78 weeks,
    // base 897 remainder 34 — installments 1-34 split 64102/898, installments 35-78 split 64103/897.
    await db.query(
      `insert into purchase_schedule_installments(organization_id,purchase_schedule_id,installment_number,due_date,scheduled_amount_cents,principal_cents,financing_charge_cents,fee_cents,status)
       select $1,$2,n,(current_date + (n * 7))::date,65000,case when n<=34 then 64102 else 64103 end,case when n<=34 then 898 else 897 end,0,'scheduled'
         from generate_series(1,78) n`,
      [organization.rows[0]!.id, schedule.rows[0]!.id]
    );
    return { label: `${legalName} — ${equipment.rows[0]!.unit_number}` };
  });

  await signInUser(page, equipmentEmail, /\/equipment/);
  await page.goto('/equipment');
  await expect(page.getByRole('heading', { name: 'Equipment management' })).toBeVisible();
  await expect(page.getByText('Newer-model trailer eligibility rule')).toBeVisible();
  await page.locator('select[aria-label="Equipment"]').selectOption({ index: 1 });
  await page.locator('select[aria-label="Event type"]').selectOption('inspection');
  await page.locator('input[aria-label="History mileage"]').fill('186000');
  const inspectionNote = `Synthetic passing inspection ${Date.now()}`;
  await page.locator('input[aria-label="History notes"]').fill(inspectionNote);
  await page.getByRole('button', { name: 'Record event' }).click();
  await expect(page.getByText('Equipment history event recorded.')).toBeVisible();
  await expect(page.getByText(inspectionNote).first()).toBeVisible();

  await signInUser(page, execEmail, /dashboard/);
  await page.goto('/ownership-progress');
  await expect(page.getByRole('heading', { name: 'Ownership and purchase balance management' })).toBeVisible();
  await expect(page.getByText('Synthetic Contractor 1 LLC / TR-SYN-1').first()).toBeVisible();
  await page.locator('select[aria-label="Purchase schedule"]').first().selectOption({ label: purchaseFixture.label });
  await page.locator('input[aria-label="Payment date"]').fill('2026-12-03');
  await page.locator('input[placeholder="Amount cents"]').fill('50000');
  await page.locator('input[placeholder="Principal cents"]').fill('99999');
  await page.locator('input[placeholder="Financing/interest cents"]').fill('0');
  await page.locator('input[placeholder="Fee cents"]').fill('0');
  await page.getByRole('button', { name: 'Record payment' }).click();
  await expect(page.getByText('Payment rejected: principal + financing/interest + fees must exactly equal the payment amount.')).toBeVisible();
  await expect(page.getByText(/Application error|ERROR \d+/)).toHaveCount(0);
  await page.locator('select[aria-label="Purchase schedule"]').first().selectOption({ label: purchaseFixture.label });
  await page.locator('input[aria-label="Payment date"]').fill('2026-12-03');
  await page.locator('input[placeholder="Amount cents"]').fill('65000');
  await page.locator('input[placeholder="Principal cents"]').fill('64102');
  await page.locator('input[placeholder="Financing/interest cents"]').fill('898');
  await page.locator('input[placeholder="Fee cents"]').fill('0');
  const paymentSourceReference = `e2e-payment-${Date.now()}`;
  await page.locator('input[placeholder="Synthetic source reference"]').fill(paymentSourceReference);
  const paymentIdempotencyKey = await page.locator('input[name="idempotencyKey"]').first().inputValue();
  expect(paymentIdempotencyKey.length).toBeGreaterThanOrEqual(16);
  const paymentSubmissionBeforeUrl = page.url();
  const paymentResponse = page.waitForResponse((response) => response.request().method() === 'POST' && new URL(response.url()).pathname === '/ownership-progress');
  await page.getByRole('button', { name: 'Record payment' }).click();
  await paymentResponse;
  await expect(page.getByText(paymentSourceReference)).toBeVisible();
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => undefined);
  const paymentSubmissionUrl = new URL(page.url());
  const paymentSubmissionDiagnostics = {
    beforeUrl: paymentSubmissionBeforeUrl,
    afterUrl: page.url(),
    urlChanged: page.url() !== paymentSubmissionBeforeUrl,
    error: paymentSubmissionUrl.searchParams.get('error'),
    duplicate: paymentSubmissionUrl.searchParams.get('duplicate')
  };
  console.log('payment submission redirect diagnostics', JSON.stringify(paymentSubmissionDiagnostics));
  await test.info().attach('payment-submission-redirect.json', { body: JSON.stringify(paymentSubmissionDiagnostics, null, 2), contentType: 'application/json' });
  await expect(page.getByText('Append-only payment events')).toBeVisible();
  const persistedPayment = await systemDb(async (db) => db.query<{ count: string }>(
    `select count(*)::text count from purchase_payment_events where idempotency_key=$1 and source_reference=$2`,
    [paymentIdempotencyKey, paymentSourceReference]
  ));
  expect(Number(persistedPayment.rows[0]!.count)).toBe(1);
  await expect(page.getByText('Payment progress is not characterized as vested ownership equity')).toBeVisible();
  await expect(page.locator('td', { hasText: 'counsel_review_required' }).first()).toBeVisible();
});

test('contractor portal shows scoped lifecycle, ownership, documents, statement, and dispute workflow', async ({ page }) => {
  await page.goto('/login');
  await page.locator('input[name="email"]').fill('synthetic.contractor1@example.invalid');
  await page.locator('input[name="password"]').fill(password());
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/dashboard|portal/);
  await page.goto('/portal');
  await expect(page.getByRole('heading', { name: 'Contractor Portal' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
  await expect(page.getByText('Synthetic Contractor 1 LLC', { exact: true })).toBeVisible();
  await expect(page.getByText('TR-SYN-1').first()).toBeVisible();
  await expect(page.getByText('Truck payment history, remaining purchase obligations, and ownership progress')).toBeVisible();
  await expect(page.getByText('$50,000.00').first()).toBeVisible();
  await expect(page.getByText('Management profitability, other contractors, internal legal analysis, and privileged workflows are excluded.')).toBeVisible();
  await expect(page.getByText('Optional IFTA and supplemental insurance disclosures')).toBeVisible();
  await expect(page.getByText('IFTA administration').first()).toBeVisible();
  await expect(page.getByText('tractor_physical_damage').first()).toBeVisible();
  await expect(page.getByText('No IFTA administration fee, insurance charge, markup, commission, referral fee, or supplemental product is active.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Profitability' })).toHaveCount(0);
  const statement = await page.request.get('/portal/statement.csv');
  expect(statement.status()).toBe(200);
  expect(await statement.text()).toContain('Synthetic contractor account statement');
  const subject = `Portal dispute ${Date.now()}`;
  await page.locator('select[name="category"]').selectOption('settlement');
  await page.locator('input[name="subject"]').fill(subject);
  await page.locator('textarea[name="description"]').fill('Synthetic settlement deduction dispute for regression testing.');
  await page.getByRole('button', { name: 'Submit confidential dispute' }).click();
  await expect(page.getByText('Dispute submitted for management review.')).toBeVisible();
  await expect(page.getByText(subject)).toBeVisible();

  await page.goto('/dashboard');
  await page.waitForURL(/portal/);
});

test('owner can review contractor disputes while unauthorized roles remain scoped by permissions', async ({ page }) => {
  await signInOwner(page);
  await page.goto('/disputes');
  await expect(page.getByRole('heading', { name: 'Complaints and disputes' })).toBeVisible();
  await expect(page.getByText('Confidential contractor dispute workflow')).toBeVisible();
});

test('equipment management can review Equipment Group acquisition financing portfolio and record a documented synthetic acquisition', async ({ page }) => {
  const financingEmail = `lifecycle-financing-${Date.now()}@example.invalid`;
  await createStaffUser(financingEmail, 'equipment_management', 'compliance');
  await signInUser(page, financingEmail, /\/contractors/);
  await page.goto('/equipment-financing');
  await expect(page.getByRole('heading', { name: 'Equipment Group acquisition and financing portfolio' })).toBeVisible();
  await expect(page.getByText('principal is capital recovery, not profit').first()).toBeVisible();
  await expect(page.getByText('never acquisition capital').first()).toBeVisible();
  await expect(page.getByText('Financing income collected').first()).toBeVisible();
  await expect(page.getByText('Credit exposure').first()).toBeVisible();
  await expect(page.getByText('Interactive capital deployment simulator')).toBeVisible();
  await expect(page.getByText('Five-year portfolio deployment projection')).toBeVisible();
  await page.locator('input[name="acquisitionDate"]').fill('2026-01-10');
  await page.locator('input[name="valuationDate"]').fill('2026-01-08');
  await page.locator('input[name="auctionSource"]').fill(`Synthetic browser auction ${Date.now()}`);
  await page.getByRole('button', { name: 'Record acquisition' }).click();
  await expect(page.getByText('Synthetic acquisition record saved at documented landed cost.')).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'FMV less landed cost' })).toBeVisible();
  await expect(page.getByText(/Application error|ERROR \d+/)).toHaveCount(0);
});
