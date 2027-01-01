import { expect, test, type Browser, type Page } from '@playwright/test';
import '../load-env-helper';
import { arrangeStepUpEvidenceForUser } from './step-up-arrangement';
import { systemDb } from '../../lib/db';
import { migrationFixtureDb } from '../../scripts/fixture-db';
import { encryptSecret } from '../../lib/crypto';
import { generateTotpCode } from '../../lib/mfa';
import bcrypt from 'bcryptjs';
import { createGeneratedSignatureFixture } from '../unit/legal-signature-fixture';
import { sha256Hex } from '../../lib/legal-workflow/signature-provider';

function password() {
  const value = process.env.E2E_OWNER_PASSWORD;
  if (!value) throw new Error('E2E_OWNER_PASSWORD is required');
  return value;
}

const knownTestTotpSecret = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

async function createCounselUser(email: string) {
  await migrationFixtureDb(async (db) => {
    const organizationId = (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id;
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,password_hash,status,mfa_required)
       select $1,'Synthetic Legal Counsel',password_hash,'active',true from users where email='synthetic.owner@example.invalid' returning id`,
      [email]
    );
    await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing', [organizationId, user.rows[0]!.id]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'legal_counsel','organization',$1) on conflict do nothing`, [organizationId, user.rows[0]!.id]);
  });
}

async function signIn(page: Page, email: string, destination: RegExp) {
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into mfa_enrollments(user_id,secret_ciphertext,confirmed_at,disabled_at,last_otp_step)
       select id,$2,now(),null,null from users where email=$1
       on conflict(user_id) do update set secret_ciphertext=excluded.secret_ciphertext,confirmed_at=excluded.confirmed_at,disabled_at=null,last_otp_step=null`,
      [email, encryptSecret(knownTestTotpSecret)]
    );
    await db.query(`update users set mfa_enabled=true where email=$1`, [email]);
  });
  await arrangeStepUpEvidenceForUser(email);
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password());
  await page.locator('input[name="otp"]').fill(generateTotpCode(knownTestTotpSecret));
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(destination);
}

async function completeAffirmativeForm(form: ReturnType<Page['locator']>, typedName: string, packageIntentName = 'packageIntent') {
  await form.locator('input[name="typedLegalName"]').fill(typedName);
  await form.locator(`input[name="${packageIntentName}"]`).check();
  await form.locator('input[name="identityAssertion"]').check();
}

async function contractorRecipientId(workflowInstanceId: string) {
  const recipient = await systemDb(async (db) => db.query<{ id: string }>(
    `select ser.id from signature_envelope_recipients ser join signature_envelopes se on se.id=ser.signature_envelope_id and se.organization_id=ser.organization_id
      where se.workflow_instance_id=$1 and ser.recipient_role='contractor' order by se.created_at desc limit 1`,
    [workflowInstanceId]
  ));
  return recipient.rows[0]!.id;
}

test('controlled signing prerequisite failures render operator errors without crashing', async ({ browser }: { browser: Browser }) => {
  test.setTimeout(180000);
  const contractorEmail = 'synthetic.performance.contractor1@example.invalid';
  const counselEmail = `counsel-${Date.now()}-1@example.invalid`;
  await createCounselUser(counselEmail);
  const fixture = await migrationFixtureDb(async (db) => {
    const organization = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
    const created = await createGeneratedSignatureFixture(db, organization.rows[0]!.id, { contractorEmail });
    await db.query(
      `update legal_required_document_instances set generated_document_id=null,updated_at=now() where organization_id=$1 and workflow_instance_id=$2`,
      [organization.rows[0]!.id, created.workflow_instance_id]
    );
    return created;
  });

  const managementContext = await browser.newContext();
  const managementPage = await managementContext.newPage();
  await signIn(managementPage, counselEmail, /\/contractors/);
  await managementPage.goto(`/legal-workflows/${fixture.workflow_instance_id}`);
  await managementPage.locator('input[name="syntheticReadinessAcknowledgment"]').check();
  await managementPage.getByRole('button', { name: 'Prepare synthetic signing package' }).click();
  await expect(managementPage).toHaveURL(new RegExp(`/legal-workflows/${fixture.workflow_instance_id}\\?signing_error=no-signature-ready-documents`));
  await expect(managementPage.getByText('generate the transaction-specific signature-ready documents first')).toBeVisible();
  await expect(managementPage.getByRole('button', { name: 'Prepare synthetic signing package' })).toBeVisible();

  await systemDb(async (db) => {
    const organization = await db.query<{ organization_id: string }>(`select organization_id from legal_workflow_instances where id=$1`, [fixture.workflow_instance_id]);
    await db.query(
      `update legal_required_document_instances rdi
          set generated_document_id=cgd.id,state='awaiting_internal_approval',updated_at=now()
         from legal_document_manifest_entries me,legal_workflow_instances wi,contract_generated_documents cgd
        where rdi.organization_id=$1 and rdi.workflow_instance_id=$2
          and me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
          and wi.id=rdi.workflow_instance_id and wi.organization_id=rdi.organization_id
          and cgd.organization_id=rdi.organization_id and cgd.contract_instance_id=wi.contract_instance_id and cgd.slug=me.slug`,
      [organization.rows[0]!.organization_id, fixture.workflow_instance_id]
    );
    await db.query(
      `update legal_required_document_instances set generated_document_id=$1,state='ready_for_signature',updated_at=now() where organization_id=$2 and id=$3`,
      [fixture.generated_document_id, organization.rows[0]!.organization_id, fixture.required_document_instance_id]
    );
    await db.query(
      `insert into electronic_consent_records(organization_id,contractor_id,consent_type,consent_document_version,action,consent_method,intent_confirmed,evidence)
       values($1,$2,'electronic_signatures','synthetic-electronic-consent-v1','withdrawn','test_setup_withdrawal',false,'{}'::jsonb)`,
      [organization.rows[0]!.organization_id, fixture.contractor_id]
    );
  });
  await managementPage.goto(`/legal-workflows/${fixture.workflow_instance_id}`);
  await managementPage.locator('input[name="syntheticReadinessAcknowledgment"]').check();
  await managementPage.getByRole('button', { name: 'Prepare synthetic signing package' }).click();
  await expect(managementPage).toHaveURL(new RegExp(`/legal-workflows/${fixture.workflow_instance_id}\\?signing_error=contractor-consent-required`));
  await expect(managementPage.getByText('contractor must first grant current affirmative electronic signature consent')).toBeVisible();
  await expect(managementPage.getByRole('button', { name: 'Prepare synthetic signing package' })).toBeVisible();

  await systemDb(async (db) => {
    const organization = await db.query<{ organization_id: string }>(`select organization_id from legal_workflow_instances where id=$1`, [fixture.workflow_instance_id]);
    await db.query(
      `insert into electronic_consent_records(organization_id,contractor_id,consent_type,consent_document_version,action,consent_method,intent_confirmed,evidence)
       values($1,$2,'electronic_signatures','synthetic-electronic-consent-v1','granted','test_setup_grant',true,'{}'::jsonb)`,
      [organization.rows[0]!.organization_id, fixture.contractor_id]
    );
  });
  await managementPage.goto(`/legal-workflows/${fixture.workflow_instance_id}`);
  await managementPage.locator('input[name="syntheticReadinessAcknowledgment"]').check();
  await managementPage.getByRole('button', { name: 'Prepare synthetic signing package' }).click();
  await expect(managementPage).toHaveURL(new RegExp(`/legal-workflows/${fixture.workflow_instance_id}`));
  await expect(managementPage.getByText(/0\/2 signers|1\/2 signers/).first()).toBeVisible();

  const contractorContext = await browser.newContext();
  const contractorPage = await contractorContext.newPage();
  await signIn(contractorPage, contractorEmail, /portal/);
  await contractorPage.goto('/portal/agreements');
  const recipientId = await contractorRecipientId(fixture.workflow_instance_id);
  const signingForm = contractorPage.locator(`form:has(input[name="signatureEnvelopeRecipientId"][value="${recipientId}"])`);
  await completeAffirmativeForm(signingForm, 'Synthetic Contractor Signer');
  await signingForm.getByRole('button', { name: 'Review and sign synthetic package' }).click();
  await expect(contractorPage).toHaveURL(/\/portal\/agreements\/sign\//);
  await completeAffirmativeForm(contractorPage.locator('form:has(input[name="signatureIntent"])').first(), 'Wrong Legal Name', 'signatureIntent');
  await contractorPage.getByRole('button', { name: 'Sign synthetic package' }).click();
  await expect(contractorPage).toHaveURL(/\/portal\/agreements\/sign\/[0-9a-f-]+\?signing_error=typed-name-mismatch/);
  await expect(contractorPage.getByText('typed legal name must exactly match')).toBeVisible();
  await expect(contractorPage.getByRole('button', { name: 'Sign synthetic package' })).toBeVisible();

  await contractorContext.close();
  await managementContext.close();
});

test('synthetic signing wizard completes contractor signature and carrier countersignature with execution evidence', async ({ browser }: { browser: Browser }) => {
  test.setTimeout(180000);
  const contractorEmail = 'synthetic.performance.contractor1@example.invalid';
  const counselEmail = `counsel-${Date.now()}-2@example.invalid`;
  await createCounselUser(counselEmail);
  const fixture = await migrationFixtureDb(async (db) => {
    const organization = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
    const created = await createGeneratedSignatureFixture(db, organization.rows[0]!.id, { contractorEmail });
    await db.query(
      `insert into electronic_consent_records(organization_id,contractor_id,consent_type,consent_document_version,action,consent_method,intent_confirmed,evidence)
       values($1,$2,'electronic_signatures','synthetic-electronic-consent-v1','withdrawn','test_setup_withdrawal',false,'{}'::jsonb)`,
      [organization.rows[0]!.id, created.contractor_id]
    );
    return created;
  });

  const contractorContext = await browser.newContext();
  const contractorPage = await contractorContext.newPage();
  await signIn(contractorPage, contractorEmail, /portal/);
  await contractorPage.goto('/portal/agreements');
  if (await contractorPage.getByRole('heading', { name: 'Electronic signature consent', exact: true }).isVisible().catch(() => false)) {
    // Scope to the consent form explicitly: the page intentionally co-renders per-package
    // signing forms (each with its own typedLegalName/signatureIntent inputs) alongside the
    // consent gate — unscoped page-level selectors are ambiguous by design.
    const consentForm = contractorPage.locator('form:has(input[name="electronicConsent"])');
    await consentForm.locator('input[name="typedLegalName"]').fill('Synthetic Contractor Signer');
    await consentForm.locator('input[name="electronicConsent"]').check();
    await consentForm.locator('input[name="signatureIntent"]').check();
    await consentForm.locator('input[name="identityAssertion"]').check();
    await consentForm.getByRole('button', { name: 'Record consent' }).click();
    await expect(contractorPage).toHaveURL(/\/portal\/agreements/);
  }

  const managementContext = await browser.newContext();
  const managementPage = await managementContext.newPage();
  await signIn(managementPage, counselEmail, /\/contractors/);
  await managementPage.goto(`/legal-workflows/${fixture.workflow_instance_id}`);
  await expect(managementPage.getByRole('heading', { name: 'Synthetic signature package' })).toBeVisible();
  await managementPage.locator('input[name="syntheticReadinessAcknowledgment"]').check();
  await managementPage.getByRole('button', { name: 'Prepare synthetic signing package' }).click();
  await expect(managementPage).toHaveURL(new RegExp(`/legal-workflows/${fixture.workflow_instance_id}`));
  await expect(managementPage.getByText(/1\/2 signers|0\/2 signers/).first()).toBeVisible();

  const recipientId = await contractorRecipientId(fixture.workflow_instance_id);
  await contractorPage.goto('/portal/agreements');
  await expect(contractorPage.getByRole('heading', { name: 'Synthetic signing packages' })).toBeVisible();
  const signingForm = contractorPage.locator(`form:has(input[name="signatureEnvelopeRecipientId"][value="${recipientId}"])`);
  await completeAffirmativeForm(signingForm, 'Synthetic Contractor Signer');
  await signingForm.getByRole('button', { name: 'Review and sign synthetic package' }).click();
  await expect(contractorPage).toHaveURL(/\/portal\/agreements\/sign\//);
  await expect(contractorPage.getByRole('heading', { name: 'Review and sign package' })).toBeVisible();
  await expect(contractorPage.getByText('TP-LP-001').first()).toBeVisible();
  await expect(contractorPage.getByText('not production execution').first()).toBeVisible();
  await completeAffirmativeForm(contractorPage.locator('form:has(input[name="signatureIntent"])').first(), 'Synthetic Contractor Signer', 'signatureIntent');
  await contractorPage.getByRole('button', { name: 'Sign synthetic package' }).click();
  await expect(contractorPage).toHaveURL(/\/portal\/agreements$/);
  await expect(contractorPage.getByText('you: signed').first()).toBeVisible();
  await expect(contractorPage.getByText('1/2 signers').first()).toBeVisible();

  await managementPage.goto(`/legal-workflows/${fixture.workflow_instance_id}`);
  await expect(managementPage.getByText(/carrier: (created|invited)/).first()).toBeVisible();
  await completeAffirmativeForm(managementPage.locator('form:has(input[name="packageIntent"])').first(), 'Synthetic Carrier Countersigner');
  await managementPage.getByRole('button', { name: 'Begin carrier countersignature' }).click();
  await expect(managementPage).toHaveURL(/\/legal-workflows\/sign\//);
  await expect(managementPage.getByRole('heading', { name: 'Carrier countersignature review' })).toBeVisible();
  await completeAffirmativeForm(managementPage.locator('form:has(input[name="signatureIntent"])').first(), 'Synthetic Carrier Countersigner', 'signatureIntent');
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

  const requestCaptureEvidence = await systemDb(async (db) => {
    const workflow = await db.query<{ organization_id: string }>(`select organization_id from legal_workflow_instances where id=$1`, [fixture.workflow_instance_id]);
    return db.query<{ consent_agent_hash: string | null; intent_hashed: string; intent_total: string; session_hashed: string; session_total: string }>(
      `with envelope as (
        select se.id,se.signature_request_id
          from signature_envelopes se
         where se.organization_id=$1 and se.workflow_instance_id=$3
         order by se.created_at desc limit 1
      )
      select
        (select evidence->'capture'->>'userAgentHash' from electronic_consent_records where organization_id=$1 and contractor_id=$2 order by occurred_at desc,created_at desc limit 1) consent_agent_hash,
        count(distinct pir.id) filter(where pir.evidence->'capture'->>'userAgentHash' is not null)::text intent_hashed,
        count(distinct pir.id)::text intent_total,
        count(distinct ess.id) filter(where ess.evidence->'capture'->>'userAgentHash' is not null)::text session_hashed,
        count(distinct ess.id)::text session_total
        from envelope e
        join signature_package_intent_records pir on pir.organization_id=$1 and pir.signature_request_id=e.signature_request_id
        left join embedded_signing_sessions ess on ess.organization_id=$1 and ess.signature_envelope_id=e.id and ess.status='completed'
       group by e.id`,
      [workflow.rows[0]!.organization_id, fixture.contractor_id, fixture.workflow_instance_id]
    );
  });
  expect(requestCaptureEvidence.rows[0]).toMatchObject({ intent_hashed: '2', intent_total: '2', session_hashed: '2', session_total: '2' });
  expect(requestCaptureEvidence.rows[0]!.consent_agent_hash).toMatch(/^[0-9a-f]{64}$/);
  expect(requestCaptureEvidence.rows[0]!.consent_agent_hash).not.toBe(sha256Hex('server-action'));

  await contractorPage.goto('/portal/agreements');
  await expect(contractorPage.getByText('completed').first()).toBeVisible();
  await expect(contractorPage.getByText('executed copy delivered').first()).toBeVisible();
  await contractorContext.close();
  await managementContext.close();
});

test('contractor decline creates an explicit terminal synthetic lifecycle outcome', async ({ browser }: { browser: Browser }) => {
  test.setTimeout(180000);
  const contractorEmail = 'synthetic.performance.contractor1@example.invalid';
  const counselEmail = `counsel-${Date.now()}-3@example.invalid`;
  await createCounselUser(counselEmail);
  const fixture = await migrationFixtureDb(async (db) => {
    const organization = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
    return createGeneratedSignatureFixture(db, organization.rows[0]!.id, { contractorEmail });
  });
  const contractorContext = await browser.newContext();
  const contractorPage = await contractorContext.newPage();
  await signIn(contractorPage, contractorEmail, /portal/);
  await contractorPage.goto('/portal/agreements');
  if (await contractorPage.getByRole('heading', { name: 'Electronic signature consent', exact: true }).isVisible().catch(() => false)) {
    // Scope to the consent form explicitly: the page intentionally co-renders per-package
    // signing forms (each with its own typedLegalName/signatureIntent inputs) alongside the
    // consent gate — unscoped page-level selectors are ambiguous by design.
    const consentForm = contractorPage.locator('form:has(input[name="electronicConsent"])');
    await consentForm.locator('input[name="typedLegalName"]').fill('Synthetic Contractor Signer');
    await consentForm.locator('input[name="electronicConsent"]').check();
    await consentForm.locator('input[name="signatureIntent"]').check();
    await consentForm.locator('input[name="identityAssertion"]').check();
    await consentForm.getByRole('button', { name: 'Record consent' }).click();
  }
  const managementContext = await browser.newContext();
  const managementPage = await managementContext.newPage();
  await signIn(managementPage, counselEmail, /\/contractors/);
  await managementPage.goto(`/legal-workflows/${fixture.workflow_instance_id}`);
  await managementPage.locator('input[name="syntheticReadinessAcknowledgment"]').check();
  await managementPage.getByRole('button', { name: 'Prepare synthetic signing package' }).click();
  await expect(managementPage).toHaveURL(new RegExp(`/legal-workflows/${fixture.workflow_instance_id}`));
  await expect(managementPage.getByText(/0\/2 signers|1\/2 signers/).first()).toBeVisible();
  const recipientId = await contractorRecipientId(fixture.workflow_instance_id);
  await contractorPage.goto('/portal/agreements');
  const signingForm = contractorPage.locator(`form:has(input[name="signatureEnvelopeRecipientId"][value="${recipientId}"])`);
  await completeAffirmativeForm(signingForm, 'Synthetic Contractor Signer');
  await signingForm.getByRole('button', { name: 'Review and sign synthetic package' }).click();
  await expect(contractorPage).toHaveURL(/\/portal\/agreements\/sign\//);
  await contractorPage.locator('textarea[name="declineReason"]').fill('Synthetic test decline: package requires correction before signing.');
  await contractorPage.getByRole('button', { name: 'Decline package' }).click();
  await expect(contractorPage).toHaveURL(/\/portal\/agreements/);
  await expect(contractorPage.getByText('declined').first()).toBeVisible();
  const state = await systemDb(async (db) => db.query<{ declined_envelopes: string; declined_documents: string }>(
    `select count(distinct se.id)::text declined_envelopes,count(distinct rdi.id)::text declined_documents
       from signature_envelopes se join signature_envelope_documents sed on sed.signature_envelope_id=se.id and sed.organization_id=se.organization_id
       join legal_required_document_instances rdi on rdi.id=sed.required_document_instance_id and rdi.organization_id=sed.organization_id
      where se.workflow_instance_id=$1 and se.status='declined' and rdi.state='declined'`,
    [fixture.workflow_instance_id]
  ));
  expect(Number(state.rows[0]!.declined_envelopes)).toBeGreaterThan(0);
  expect(Number(state.rows[0]!.declined_documents)).toBeGreaterThan(0);
  await contractorContext.close();
  await managementContext.close();
});

test('manual wet-signature evidence requires review before lifecycle completion evidence', async ({ browser }: { browser: Browser }) => {
  test.setTimeout(120000);
  const counselEmail = `counsel-${Date.now()}-4@example.invalid`;
  await createCounselUser(counselEmail);
  const fixture = await migrationFixtureDb(async (db) => {
    const organization = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
    return createGeneratedSignatureFixture(db, organization.rows[0]!.id, { contractorEmail: 'synthetic.performance.contractor1@example.invalid' });
  });
  const context = await browser.newContext();
  const page = await context.newPage();
  await signIn(page, counselEmail, /\/contractors/);
  await page.goto(`/legal-workflows/${fixture.workflow_instance_id}`);
  await expect(page.getByRole('heading', { name: 'Manual, wet-signature and notarization fallback' })).toBeVisible();
  await page.locator('select[name="requiredDocumentInstanceId"]').selectOption(fixture.required_document_instance_id);
  await page.locator('select[name="executionMethod"]').selectOption('wet_signature');
  await page.locator('input[name="manualExecutionFile"]').setInputFiles({ name: 'wet-signed.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n% synthetic wet signature evidence\n') });
  await page.getByRole('button', { name: 'Submit manual evidence' }).click();
  await expect(page).toHaveURL(new RegExp(`/legal-workflows/${fixture.workflow_instance_id}`));
  await expect(page.getByText('pending review').first()).toBeVisible();
  const reviewerEmail = `synthetic.independent.reviewer.${fixture.workflow_instance_id.slice(0, 8)}@example.invalid`;
  await migrationFixtureDb(async (db) => {
    const organization = await db.query<{ organization_id: string }>(`select organization_id from legal_workflow_instances where id=$1`, [fixture.workflow_instance_id]);
    const organizationId = organization.rows[0]!.organization_id;
    const reviewer = await db.query<{ id: string }>(
      `insert into users(email,full_name,status,mfa_required,password_hash)
       values($1,'Synthetic Independent Manual Reviewer','active',true,$2)
       on conflict(email) do update set password_hash=excluded.password_hash,status='active'
       returning id`,
      [reviewerEmail, bcrypt.hashSync(password(), 10)]
    );
    await db.query(`insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active') on conflict(organization_id,user_id) do update set membership_status='active'`, [organizationId, reviewer.rows[0]!.id]);
    await db.query(
      `insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id)
       values($1,$2,'compliance','organization',$1)
       on conflict(organization_id,user_id,role_code,scope_type,scope_id) do update set revoked_at=null`,
      [organizationId, reviewer.rows[0]!.id]
    );
  });
  const reviewerContext = await browser.newContext();
  const reviewerPage = await reviewerContext.newPage();
  await signIn(reviewerPage, reviewerEmail, /\/contractors/);
  await reviewerPage.goto(`/legal-workflows/${fixture.workflow_instance_id}`);
  await reviewerPage.locator('input[name="verificationNotes"]').fill('Rendered synthetic hash and scan evidence verified.');
  await reviewerPage.getByRole('button', { name: 'Verify manual execution' }).click();
  await expect(reviewerPage.getByText('verified').first()).toBeVisible();
  const evidence = await systemDb(async (db) => db.query<{ state: string; execution_method: string; delivered: string }>(
    `select rdi.state,eld.execution_method,
      (select count(*)::text from legal_document_delivery_records d where d.organization_id=eld.organization_id and d.executed_legal_document_id=eld.id and d.status='delivered') delivered
       from legal_required_document_instances rdi join executed_legal_documents eld on eld.required_document_instance_id=rdi.id and eld.organization_id=rdi.organization_id
      where rdi.id=$1 order by eld.created_at desc limit 1`,
    [fixture.required_document_instance_id]
  ));
  expect(evidence.rows[0]).toMatchObject({ state: 'executed_copy_delivered', execution_method: 'wet_signature', delivered: '2' });
  await context.close();
  await reviewerContext.close();
});
