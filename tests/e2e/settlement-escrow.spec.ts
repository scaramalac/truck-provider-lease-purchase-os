import { expect, test, type Browser, type Page } from '@playwright/test';
import bcrypt from 'bcryptjs';
import '../load-env-helper';
import { systemDb } from '../../lib/db';
import { decryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';
import { suffix } from '../unit/helpers';

const ownerEmail = 'info@truckprovider.com';

function password() {
  const value = process.env.E2E_OWNER_PASSWORD;
  if (!value) throw new Error('E2E_OWNER_PASSWORD is required');
  return value;
}

async function signIn(page: Page, email: string) {
  const enrollment = await systemDb(async (db) => db.query<{ secret_ciphertext: string }>(`select me.secret_ciphertext from mfa_enrollments me join users u on u.id=me.user_id where u.email=$1 and me.confirmed_at is not null and me.disabled_at is null limit 1`, [email]));
  if (!enrollment.rows[0]) throw new Error(`confirmed MFA enrollment missing for ${email}`);
  await systemDb(async (db) => db.query(`update mfa_enrollments set last_otp_step=null where user_id=(select id from users where email=$1)`, [email]));
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password());
  await page.locator('input[name="otp"]').fill(generateTotpCode(decryptSecret(enrollment.rows[0].secret_ciphertext)));
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/dashboard/);
}

async function createPrivilegedUser(email: string, role = 'company_owner') {
  const organizationId = await systemDb(async (db) => (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id);
  const ownerSecret = await systemDb(async (db) => (await db.query<{ secret_ciphertext: string }>(`select me.secret_ciphertext from mfa_enrollments me join users u on u.id=me.user_id where u.email=$1 limit 1`, [ownerEmail])).rows[0]!.secret_ciphertext);
  const hash = await bcrypt.hash(password(), 10);
  await systemDb(async (db) => {
    const user = await db.query<{ id: string }>(`insert into users(email,full_name,password_hash,status,mfa_required,mfa_enabled) values($1,$2,$3,'active',true,true) returning id`, [email, `Synthetic privileged ${email}`, hash]);
    await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [organizationId, user.rows[0]!.id]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`, [organizationId, user.rows[0]!.id, role]);
    await db.query(`insert into mfa_enrollments(user_id,secret_ciphertext,confirmed_at) values($1,$2,now())`, [user.rows[0]!.id, ownerSecret]);
  });
}

async function createSyntheticContract(contractorName: string) {
  return systemDb(async (db) => {
    const organizationId = (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id;
    const contractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`, [organizationId, contractorName]);
    const source = await db.query<{ config_version_id: string; contract_package_version: string }>(`select config_version_id,contract_package_version from contract_instances where organization_id=$1 and program_option_code='B_STANDARD' order by created_at limit 1`, [organizationId]);
    const contract = await db.query<{ id: string }>(
      `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,program_option_code,synthetic)
       values($1,$2,$3,$4,'synthetic_development_contract','draft','B_STANDARD',true) returning id`,
      [organizationId, contractor.rows[0]!.id, source.rows[0]!.config_version_id, source.rows[0]!.contract_package_version]
    );
    await db.query(`insert into escrow_accounts(organization_id,contractor_id,account_type,synthetic) values($1,$2,'security_escrow',true)`, [organizationId, contractor.rows[0]!.id]);
    const account = await db.query<{ id: string }>(`select id from escrow_accounts where organization_id=$1 and contractor_id=$2`, [organizationId, contractor.rows[0]!.id]);
    await db.query(`insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,synthetic) values($1,$2,date '2025-12-31',1,'deposit',100000,100000,0,'Synthetic opening principal for workflow test',true)`, [organizationId, account.rows[0]!.id]);
    return { contractorId: contractor.rows[0]!.id, contractId: contract.rows[0]!.id };
  });
}

test.setTimeout(150_000);

test('synthetic settlement posts through three-person separation and escrow workflow calculates provisional interest', async ({ page, browser }) => {
  const tag = suffix();
  const contractorName = `Settlement Workflow ${tag} LLC`;
  await createSyntheticContract(contractorName);
  const approverEmail = `settlement-approver-${tag}@example.invalid`;
  const posterEmail = `settlement-poster-${tag}@example.invalid`;
  await createPrivilegedUser(approverEmail);
  await createPrivilegedUser(posterEmail);

  await signIn(page, ownerEmail);
  await page.goto('/settlements');
  await expect(page.getByRole('heading', { name: 'Settlements' })).toBeVisible();
  const freightForm = page.locator('form:has(input[name="externalRecordId"])');
  await freightForm.locator('select[name="contractorId"]').selectOption({ label: contractorName });
  await freightForm.locator('select[name="contractInstanceId"]').selectOption({ label: `${contractorName} — Standard rental` });
  await freightForm.locator('input[name="externalRecordId"]').fill(`E2E-FREIGHT-${tag}`);
  await freightForm.locator('input[name="freightDate"]').fill('2026-12-10');
  await freightForm.locator('input[name="linehaulCents"]').fill('500000');
  await freightForm.locator('input[name="accessorialCents"]').fill('25000');
  await freightForm.locator('input[name="loadedMiles"]').fill('1000');
  await freightForm.locator('input[name="emptyMiles"]').fill('100');
  await freightForm.locator('input[name="deliveryDocumentsSubmittedAt"]').fill('2026-12-10');
  await freightForm.getByRole('button', { name: 'Record freight' }).click();
  await expect(page.getByText('Synthetic freight transaction recorded for settlement review.')).toBeVisible();

  const draftForm = page.locator('form:has(input[name="periodStart"])');
  await draftForm.locator('select[name="contractorId"]').selectOption({ label: contractorName });
  await draftForm.locator('select[name="contractInstanceId"]').selectOption({ label: `${contractorName} — Standard rental` });
  await draftForm.locator('input[name="periodStart"]').fill('2026-12-10');
  await draftForm.locator('input[name="periodEnd"]').fill('2026-12-16');
  await draftForm.locator('input[name="maintenanceReserveContributionCents"]').fill('10000');
  await draftForm.locator('input[name="maintenanceReserveBasis"]').fill('Synthetic maintenance reserve authorization');
  await draftForm.locator('input[name="escrowContributionCents"]').fill('5000');
  await draftForm.locator('input[name="escrowBasis"]').fill('Synthetic security escrow authorization');
  await draftForm.getByRole('button', { name: 'Create draft' }).click();
  await expect(page.getByText('Synthetic settlement draft created and reconciled to source freight.')).toBeVisible();
  await expect(page.locator('tr', { hasText: contractorName }).first()).toContainText('draft');

  const approverContext = await browser.newContext();
  const approverPage = await approverContext.newPage();
  await signIn(approverPage, approverEmail);
  await approverPage.goto('/settlements');
  await approverPage.locator('tr', { hasText: contractorName }).first().getByRole('button', { name: 'Approve' }).click();
  await expect(approverPage.getByText('Settlement approved.')).toBeVisible();
  await approverContext.close();

  const posterContext = await browser.newContext();
  const posterPage = await posterContext.newPage();
  await signIn(posterPage, posterEmail);
  await posterPage.goto('/settlements');
  await posterPage.locator('tr', { hasText: contractorName }).first().getByRole('button', { name: 'Post ledger' }).click();
  await expect(posterPage.getByText('Settlement posted to the balanced synthetic ledger.')).toBeVisible();
  await expect(posterPage.locator('tr', { hasText: contractorName }).first()).toContainText('posted');
  await expect(posterPage.getByText('settlement_journal_control').first()).toBeVisible();
  await posterPage.locator('tr', { hasText: contractorName }).first().getByRole('link', { name: 'View statement' }).click();
  await expect(posterPage.getByRole('heading', { name: 'Contractor Settlement Statement' })).toBeVisible();
  await expect(posterPage.getByText('Deductions and contractor-owned reserve contributions')).toBeVisible();
  await posterContext.close();

  await page.goto('/escrow-reserves');
  await expect(page.getByRole('heading', { name: 'Escrow and Reserves' })).toBeVisible();
  const calculationForm = page.locator('form:has(input[name="periodEnd"])').first();
  await calculationForm.locator('select[name="escrowAccountId"]').selectOption({ label: `${contractorName} — security_escrow` });
  await calculationForm.locator('select[name="treasuryRateRecordId"]').selectOption({ index: 0 });
  await calculationForm.locator('input[name="periodStart"]').fill('2026-01-01');
  await calculationForm.locator('input[name="periodEnd"]').fill('2026-04-01');
  await calculationForm.getByRole('button', { name: 'Calculate interest' }).click();
  await expect(page.locator('tr', { hasText: contractorName }).filter({ hasText: 'security_escrow' }).first()).toBeVisible();
  await expect(page.getByText('provisional').first()).toBeVisible();
  const reconciliationForm = page.locator('form:has-text("Reconcile principal")');
  await reconciliationForm.locator('input[name="periodStart"]').fill('2026-01-01');
  await reconciliationForm.locator('input[name="periodEnd"]').fill('2026-12-31');
  await reconciliationForm.getByRole('button', { name: 'Reconcile principal and interest' }).click();
  await expect(page.getByText('escrow_principal_control').first()).toBeVisible();
  await expect(page.getByText('escrow_interest_control').first()).toBeVisible();
});
