import { expect, test, type Page } from '@playwright/test';
import '../load-env-helper';
import { systemDb } from '../../lib/db';
import { migrationFixtureDb } from '../../scripts/fixture-db';
import { encryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';
import { arrangeStepUpEvidenceForUser } from './step-up-arrangement';

const ownerEmail = 'synthetic.owner@example.invalid';

function password() {
  const value = process.env.E2E_OWNER_PASSWORD;
  if (!value) throw new Error('E2E_OWNER_PASSWORD is required');
  return value;
}

const knownTestTotpSecret = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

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


// ancillary-plane re-principaling (wave-completion cascade): catalog/filing write acts require
// ancillary.manage = EM+AC+CP post-0279 — owner excluded as staff-authority write plane.
// compliance holds ancillary.read+manage — the coherent single persona for the full chain.
async function createComplianceAndSignIn(page: Page) {
  const email = `ancillary-compliance-${Date.now()}@example.invalid`;
  await migrationFixtureDb(async (db) => {
    const organizationId = (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id;
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,password_hash,status,mfa_required)
       select $1,'Synthetic Ancillary Compliance',password_hash,'active',true from users where email='synthetic.owner@example.invalid' returning id`,
      [email]
    );
    await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2)', [organizationId, user.rows[0]!.id]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'compliance','organization',$1)`, [organizationId, user.rows[0]!.id]);
    await db.query(
      `insert into mfa_enrollments(user_id,secret_ciphertext,confirmed_at,disabled_at,last_otp_step)
       select id,$2,now(),null,null from users where email=$1
       on conflict(user_id) do update set secret_ciphertext=excluded.secret_ciphertext,confirmed_at=excluded.confirmed_at,disabled_at=null,last_otp_step=null`,
      [email, encryptSecret(knownTestTotpSecret)]
    );
    await db.query('update users set mfa_enabled=true where email=$1', [email]);
  });
  await arrangeStepUpEvidenceForUser(email);
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password());
  await page.locator('input[name="otp"]').fill(generateTotpCode(knownTestTotpSecret));
  await page.getByRole('button', { name: 'Sign in' }).click();
  // compliance first-hit landing: contractor.read precedes in the candidate order -> /contractors
  await page.waitForURL(/\/contractors/);
}

test('compliance can manage ancillary catalog, economics, compliance and profitability dashboard', async ({ page }) => {
  await createComplianceAndSignIn(page);
  await page.goto('/ancillary-revenue');
  await expect(page.getByRole('heading', { name: 'Ancillary Revenue & Optional Services' })).toBeVisible();
  await expect(page.getByText('Configurable service catalog')).toBeVisible();
  await expect(page.getByText('Oversize and overweight permits').first()).toBeVisible();
  const catalogForm = page.locator('input[name="serviceKey"][value="oversize_overweight_permits"]').locator('xpath=ancestor::form[1]');
  await catalogForm.locator('input[name="requiredLegalApproval"]').uncheck();
  await catalogForm.getByRole('button', { name: 'Save service' }).click();
  await page.waitForURL(/service=[0-9a-f-]{36}/);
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
  await page.waitForURL(/tax=[0-9a-f-]{36}/);
  const filing = await systemDb(async (db) => db.query<{ applies: boolean }>(`select applies_to_operations applies from tax_compliance_filings where jurisdiction_code=$2 and program_type='other_state_permit' and period_year=$1 order by created_at desc limit 1`, [filingYear, filingJurisdiction]));
  expect(filing.rows[0]?.applies).toBe(false);
  const exportResponse = await page.request.get('/api/reports/ancillary');
  expect(exportResponse.status()).toBe(200);
  expect(await exportResponse.text()).toContain('ancillary_service_key');
});

test('contractor portal exposes safe optional-service disclosures without internal economics', async ({ page }) => {
  await migrationFixtureDb(async (db) => {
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
  // CI deliberately runs the unit suite before e2e against the same seeded estate. Batch-specific
  // database-control fixtures leave active synthetic services in the first organization, so the
  // portal's interactive table can legitimately paginate this seeded service past the first page.
  // Filter the contractor-facing table to the exact service under test instead of weakening the
  // arrangement or depending on residue volume/page position.
  await page.getByRole('textbox', { name: 'Search Contractor optional service catalog' }).fill('Additional equipment rental');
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
