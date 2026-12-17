import { expect, test, type Page } from '@playwright/test';
import '../load-env-helper';
import { systemDb } from '../../lib/db';
import { decryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';

const ownerEmail = 'info@truckprovider.com';

function password() {
  const value = process.env.E2E_OWNER_PASSWORD;
  if (!value) throw new Error('E2E_OWNER_PASSWORD is required');
  return value;
}

async function signInOwner(page: Page) {
  const enrollment = await systemDb(async (db) => db.query<{ secret_ciphertext: string }>(`select me.secret_ciphertext from mfa_enrollments me join users u on u.id=me.user_id where u.email=$1 and me.confirmed_at is not null and me.disabled_at is null limit 1`, [ownerEmail]));
  await systemDb(async (db) => db.query(`update mfa_enrollments set last_otp_step=null where user_id=(select id from users where email=$1)`, [ownerEmail]));
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(ownerEmail);
  await page.locator('input[name="password"]').fill(password());
  if (enrollment.rows[0]) await page.locator('input[name="otp"]').fill(generateTotpCode(decryptSecret(enrollment.rows[0].secret_ciphertext)));
  await page.getByRole('button', { name: 'Sign in' }).click();
  if (!enrollment.rows[0]) {
    await page.waitForURL(/mfa-setup/);
    const uri = await page.locator('textarea').inputValue();
    const secret = new URL(uri).searchParams.get('secret');
    await page.locator('input[name="code"]').fill(generateTotpCode(secret!));
    await page.getByRole('button', { name: 'Confirm MFA' }).click();
  }
  await page.waitForURL(/dashboard/);
}

test('owner can review ancillary catalog, economics, compliance and profitability dashboard', async ({ page }) => {
  await signInOwner(page);
  await page.goto('/ancillary-revenue');
  await expect(page.getByRole('heading', { name: 'Ancillary Revenue & Optional Services' })).toBeVisible();
  await expect(page.getByText('Configurable service catalog')).toBeVisible();
  await expect(page.getByText('Oversize and overweight permits').first()).toBeVisible();
  const catalogForm = page.locator('input[name="serviceKey"][value="oversize_overweight_permits"]').locator('xpath=ancestor::form[1]');
  await catalogForm.locator('input[name="requiredLegalApproval"]').uncheck();
  await catalogForm.getByRole('button', { name: 'Save service' }).click();
  await page.waitForURL(/service=saved/);
  const uncheckedRequired = await systemDb(async (db) => db.query<{ required: boolean }>(`select required_legal_approval required from ancillary_service_catalog where service_key='oversize_overweight_permits' limit 1`));
  expect(uncheckedRequired.rows[0]?.required).toBe(false);
  await systemDb(async (db) => db.query(`update ancillary_service_catalog set required_legal_approval=true where service_key='oversize_overweight_permits'`));
  await expect(page.getByText('Ancillary profitability calculator')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Export ancillary CSV' })).toBeVisible();
  await expect(page.getByText('Tax, registration and permit compliance')).toBeVisible();
  await expect(page.getByText('Rental equipment inventory and assignments')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Insurance compensation controls' })).toBeVisible();
  await expect(page.getByText('Maintenance and repair profitability')).toBeVisible();
  await expect(page.getByText('government funds or refundable deposits as profit')).toBeVisible();
  await expect(page.getByText('New versions preserve historical pricing')).toBeVisible();
  await expect(page.getByText('15% is an illustrative modeling scenario only.')).toBeVisible();

  const filingYear = 2100 + Math.floor(Math.random() * 100);
  const filingJurisdiction = Array.from({ length: 2 }, () => String.fromCharCode(65 + Math.floor(Math.random() * 26))).join('');
  const filingForm = page.locator('form', { has: page.getByRole('button', { name: 'Record filing' }) });
  await filingForm.locator('input[name="jurisdictionCode"]').fill(filingJurisdiction);
  await filingForm.locator('select[name="programType"]').selectOption('other_state_permit');
  await filingForm.locator('input[name="periodYear"]').fill(String(filingYear));
  await filingForm.locator('input[name="periodQuarter"]').fill('4');
  await filingForm.locator('input[name="appliesToOperations"]').uncheck();
  await filingForm.getByRole('button', { name: 'Record filing' }).click();
  await page.waitForURL(/tax=recorded/);
  const filing = await systemDb(async (db) => db.query<{ applies: boolean }>(`select applies_to_operations applies from tax_compliance_filings where jurisdiction_code=$2 and program_type='other_state_permit' and period_year=$1 order by created_at desc limit 1`, [filingYear, filingJurisdiction]));
  expect(filing.rows[0]?.applies).toBe(false);
  const exportResponse = await page.request.get('/api/reports/ancillary');
  expect(exportResponse.status()).toBe(200);
  expect(await exportResponse.text()).toContain('ancillary_service_key');
});

test('contractor portal exposes safe optional-service disclosures without internal economics', async ({ page }) => {
  await systemDb(async (db) => {
    await db.query(`delete from contractor_service_elections where contractor_id in (select id from contractors where legal_name='Synthetic Contractor 1 LLC') and service_catalog_id in (select id from ancillary_service_catalog where service_key='additional_equipment_rental')`);
    const context = await db.query<{ organization_id: string; user_id: string; service_id: string }>(
      `select o.id organization_id,u.id user_id,s.id service_id from organizations o cross join users u join ancillary_service_catalog s on s.organization_id=o.id
       where u.email=$1 and s.service_key='additional_equipment_rental' order by o.created_at limit 1`, [ownerEmail]
    );
    const row = context.rows[0];
    if (!row) throw new Error('ancillary portal fixture missing');
    const evidence = await db.query<{ id: string }>(
      `insert into document_objects(organization_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,retention_class,uploaded_by,malware_scan_status,malware_scan_completed_at,scan_evidence_reference)
       values($1,'organization',$1,$2,'synthetic ancillary activation evidence.txt','text/plain',42,$3,'restricted','legal_evidence',$4,'clean',now(),'synthetic-browser-fixture') returning id`,
      [row.organization_id, `ancillary-browser-${crypto.randomUUID()}`, '0'.repeat(64), row.user_id]
    );
    await db.query(
      `update ancillary_service_catalog set active=true,legal_approval_status='approved',legal_evidence_document_id=$1,management_approved_by=$2,management_approved_at=now() where id=$3 and organization_id=$4`,
      [evidence.rows[0]!.id, row.user_id, row.service_id, row.organization_id]
    );
  });
  await page.goto('/login');
  await page.locator('input[name="email"]').fill('synthetic.contractor1@example.invalid');
  await page.locator('input[name="password"]').fill(password());
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/dashboard|portal/);
  await page.goto('/portal');
  await expect(page.getByText('Optional services and equipment rentals')).toBeVisible();
  await expect(page.getByText('internal margins, compensation arrangements and entity economics are excluded')).toBeVisible();
  await page.getByLabel('Search Contractor optional service catalog').fill('Additional equipment rental');
  await expect(page.getByText('Additional equipment rental').first()).toBeVisible();
  const row = page.locator('tr', { hasText: 'Additional equipment rental' }).first();
  await row.locator('input[name="affirmativeElection"]').check();
  await row.getByRole('button', { name: 'Elect' }).click();
  await expect(page.getByText('Optional service election recorded as pending legal/activation review.')).toBeVisible();
  await expect(page.getByText('Additional equipment rental').first()).toBeVisible();
  await expect(page.getByText('elected_pending_activation').first()).toBeVisible();
  await expect(row.getByRole('button', { name: 'Elect' })).toHaveCount(0);
  await expect(row.getByText('election recorded: elected_pending_activation')).toBeVisible();
});
