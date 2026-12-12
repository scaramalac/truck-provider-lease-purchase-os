import { expect, test, type Browser, type Page } from '@playwright/test';
import '../load-env-helper';
import { systemDb } from '../../lib/db';
import { decryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';
import { createGeneratedSignatureFixture } from '../unit/legal-signature-fixture';

function password() {
  const value = process.env.E2E_OWNER_PASSWORD;
  if (!value) throw new Error('E2E_OWNER_PASSWORD is required');
  return value;
}

async function signIn(page: Page, email: string, destination: RegExp) {
  const enrollment = await systemDb(async (db) => db.query<{ secret_ciphertext: string }>(
    `select me.secret_ciphertext from mfa_enrollments me join users u on u.id=me.user_id where u.email=$1 and me.confirmed_at is not null and me.disabled_at is null limit 1`, [email]
  ));
  await systemDb(async (db) => db.query(`update mfa_enrollments set last_otp_step=null where user_id=(select id from users where email=$1)`, [email]));
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password());
  if (enrollment.rows[0]) await page.locator('input[name="otp"]').fill(generateTotpCode(decryptSecret(enrollment.rows[0].secret_ciphertext)));
  await page.getByRole('button', { name: 'Sign in' }).click();
  if (!enrollment.rows[0] && email === 'info@truckprovider.com') {
    await page.waitForURL(/mfa-setup/);
    const uri = await page.locator('textarea').inputValue();
    const secret = new URL(uri).searchParams.get('secret');
    await page.locator('input[name="code"]').fill(generateTotpCode(secret!));
    await page.getByRole('button', { name: 'Confirm MFA' }).click();
  }
  await page.waitForURL(destination);
}

async function completeAffirmativeForm(page: Page, typedName: string, packageIntentName = 'packageIntent') {
  await page.locator('input[name="typedLegalName"]').first().fill(typedName);
  await page.locator(`input[name="${packageIntentName}"]`).first().check();
  await page.locator('input[name="identityAssertion"]').first().check();
}

test('synthetic signing wizard completes contractor signature and carrier countersignature with execution evidence', async ({ browser }: { browser: Browser }) => {
  test.setTimeout(180000);
  const contractorEmail = 'synthetic.performance.contractor1@example.invalid';
  const ownerEmail = 'info@truckprovider.com';
  const fixture = await systemDb(async (db) => {
    const organization = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
    return createGeneratedSignatureFixture(db, organization.rows[0]!.id, { contractorEmail });
  });

  const contractorContext = await browser.newContext();
  const contractorPage = await contractorContext.newPage();
  await signIn(contractorPage, contractorEmail, /portal/);
  await contractorPage.goto('/portal/agreements');
  if (await contractorPage.getByRole('heading', { name: 'Electronic signature consent' }).isVisible().catch(() => false)) {
    await contractorPage.locator('input[name="typedLegalName"]').fill('Synthetic Contractor Signer');
    await contractorPage.locator('input[name="electronicConsent"]').check();
    await contractorPage.locator('input[name="signatureIntent"]').check();
    await contractorPage.locator('input[name="identityAssertion"]').check();
    await contractorPage.getByRole('button', { name: 'Record consent' }).click();
    await expect(contractorPage).toHaveURL(/\/portal\/agreements/);
  }

  const managementContext = await browser.newContext();
  const managementPage = await managementContext.newPage();
  await signIn(managementPage, ownerEmail, /dashboard/);
  await managementPage.goto(`/legal-workflows/${fixture.workflow_instance_id}`);
  await expect(managementPage.getByRole('heading', { name: 'Synthetic signature package' })).toBeVisible();
  await managementPage.locator('input[name="syntheticReadinessAcknowledgment"]').check();
  await managementPage.getByRole('button', { name: 'Prepare synthetic signing package' }).click();
  await expect(managementPage).toHaveURL(new RegExp(`/legal-workflows/${fixture.workflow_instance_id}`));
  await expect(managementPage.getByText(/1\/2 signers|0\/2 signers/).first()).toBeVisible();

  await contractorPage.goto('/portal/agreements');
  await expect(contractorPage.getByRole('heading', { name: 'Synthetic signing packages' })).toBeVisible();
  await completeAffirmativeForm(contractorPage, 'Synthetic Contractor Signer');
  await contractorPage.getByRole('button', { name: 'Review and sign synthetic package' }).first().click();
  await expect(contractorPage).toHaveURL(/\/portal\/agreements\/sign\//);
  await expect(contractorPage.getByRole('heading', { name: 'Review and sign package' })).toBeVisible();
  await expect(contractorPage.getByText('TP-LP-001').first()).toBeVisible();
  await expect(contractorPage.getByText('not production execution').first()).toBeVisible();
  await completeAffirmativeForm(contractorPage, 'Synthetic Contractor Signer', 'signatureIntent');
  await contractorPage.getByRole('button', { name: 'Sign synthetic package' }).click();
  await expect(contractorPage).toHaveURL(/\/portal\/agreements$/);
  await expect(contractorPage.getByText('you: signed').first()).toBeVisible();
  await expect(contractorPage.getByText('1/2 signers').first()).toBeVisible();

  await managementPage.goto(`/legal-workflows/${fixture.workflow_instance_id}`);
  await expect(managementPage.getByText(/carrier: (created|invited)/).first()).toBeVisible();
  await completeAffirmativeForm(managementPage, 'Synthetic Carrier Countersigner');
  await managementPage.getByRole('button', { name: 'Begin carrier countersignature' }).click();
  await expect(managementPage).toHaveURL(/\/legal-workflows\/sign\//);
  await expect(managementPage.getByRole('heading', { name: 'Carrier countersignature review' })).toBeVisible();
  await completeAffirmativeForm(managementPage, 'Synthetic Carrier Countersigner', 'signatureIntent');
  await managementPage.getByRole('button', { name: 'Countersign synthetic package' }).click();
  await expect(managementPage).toHaveURL(new RegExp(`/legal-workflows/${fixture.workflow_instance_id}`));
  await expect(managementPage.getByText('2/2 signers').first()).toBeVisible();
  await expect(managementPage.getByText('completed').first()).toBeVisible();

  const evidence = await systemDb(async (db) => db.query<{ document_state: string; envelope_status: string; executed: string; delivered: string }>(
    `select rdi.state document_state,se.status envelope_status,count(eld.id)::text executed,
      (select count(*)::text from legal_document_delivery_records d join executed_legal_documents e2 on e2.id=d.executed_legal_document_id and e2.organization_id=d.organization_id where d.organization_id=eld.organization_id and e2.required_document_instance_id=rdi.id and d.status='delivered') delivered
       from legal_required_document_instances rdi
       join signature_envelope_documents sed on sed.required_document_instance_id=rdi.id and sed.organization_id=rdi.organization_id
       join signature_envelopes se on se.id=sed.signature_envelope_id and se.organization_id=sed.organization_id
       left join executed_legal_documents eld on eld.required_document_instance_id=rdi.id and eld.organization_id=rdi.organization_id
      where rdi.id=$1 group by rdi.state,se.status,eld.organization_id,rdi.id`,
    [fixture.required_document_instance_id]
  ));
  expect(evidence.rows[0]).toMatchObject({ document_state: 'executed_copy_delivered', envelope_status: 'completed', executed: '1', delivered: '2' });

  await contractorPage.goto('/portal/agreements');
  await expect(contractorPage.getByText('completed').first()).toBeVisible();
  await expect(contractorPage.getByText('executed copy delivered').first()).toBeVisible();
  await contractorContext.close();
  await managementContext.close();
});
