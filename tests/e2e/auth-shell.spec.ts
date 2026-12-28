import bcrypt from 'bcryptjs';
import { expect, test, type Page } from '@playwright/test';
import '../load-env-helper';
import { arrangeStepUpEvidenceForUser } from './step-up-arrangement';
import { systemDb } from '../../lib/db';
import { migrationFixtureDb } from '../../scripts/fixture-db';
import { encryptSecret } from '../../lib/crypto';
import { generateTotpCode, generateTotpSecret } from '../../lib/mfa';
import { completePasswordVerifiedMfaSetup } from './mfa-setup-helper';

const ownerEmail = 'synthetic.owner@example.invalid';
const capturedTotpSecrets = new Map<string, string>();

function ownerPassword() {
  const password = process.env.E2E_OWNER_PASSWORD;
  if (!password) throw new Error('E2E_OWNER_PASSWORD is required');
  return password;
}

async function arrangeConfirmedMfaEnrollment(email: string) {
  const secret = generateTotpSecret();
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into mfa_enrollments(user_id,secret_ciphertext,confirmed_at,disabled_at,last_otp_step)
       select id,$2,now(),null,null from users where email=$1
       on conflict(user_id) do update set secret_ciphertext=excluded.secret_ciphertext,confirmed_at=excluded.confirmed_at,disabled_at=null,last_otp_step=null`,
      [email, encryptSecret(secret)]
    );
    await db.query('update users set mfa_enabled=true where email=$1', [email]);
  });
  capturedTotpSecrets.set(email, secret);
}

async function signInManagementUser(page: Page, email: string, destination: RegExp = /dashboard/, options: { enrollThroughUi?: boolean } = {}) {
  let secret = capturedTotpSecrets.get(email);
  if (!secret && !options.enrollThroughUi) {
    await arrangeConfirmedMfaEnrollment(email);
    secret = capturedTotpSecrets.get(email);
  }
  await migrationFixtureDb(async (db) => db.query(`update mfa_enrollments set last_otp_step=null where user_id=(select id from users where email=$1)`, [email]));
  await arrangeStepUpEvidenceForUser(email);
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(ownerPassword());
  if (secret) {
    await page.locator('input[name="otp"]').fill(generateTotpCode(secret));
  }
  await page.getByRole('button', { name: 'Sign in' }).click();
  if (!secret) {
    await page.waitForURL(/mfa-setup/);
    secret = await completePasswordVerifiedMfaSetup(page, ownerPassword());
    capturedTotpSecrets.set(email, secret);
  }
  await page.waitForURL(destination);
}

async function signInOwner(page: Page, options: { enrollThroughUi?: boolean } = {}) {
  await signInManagementUser(page, ownerEmail, /dashboard/, options);
}

test('owner can sign in, enroll MFA, and inspect genuine synthetic foundation shell', async ({ page }) => {
  await migrationFixtureDb(async (db) => {
    await db.query(`update users set mfa_enabled=false where email=$1`, [ownerEmail]);
    await db.query(`delete from mfa_enrollments where user_id=(select id from users where email=$1)`, [ownerEmail]);
  });
  await signInOwner(page, { enrollThroughUi: true });
  await expect(page.getByRole('heading', { name: 'Executive Dashboard' })).toBeVisible();
  for (const label of ['Contractors','Equipment','Lease Agreements','Ownership Progress','Profitability','Settlements','Escrow and Reserves','Operating KPIs','Compliance','Disputes','Legal Documents','Reports','Administration']) {
    await expect(page.getByRole('link', { name: label, exact: true })).toBeVisible();
  }
  await expect(page.getByText('Synthetic data', { exact: false }).first()).toBeVisible();
  await expect(page.getByText('Production enrollment/execution/posting', { exact: false }).first()).toBeVisible();
  await expect(page.getByText('15% carrier operating-margin target')).toBeVisible();
  await expect(page.getByText('Carrier operating profit')).toBeVisible();
  await expect(page.locator('svg.recharts-surface').first()).toBeVisible();
  await expect(page.getByText('Latest operating KPI evidence')).toBeVisible();

  await page.getByRole('link', { name: 'Contractors' }).click();
  await expect(page.getByRole('heading', { name: 'Contractor lifecycle management' })).toBeVisible();
  await expect(page.getByText('Synthetic Contractor 1 LLC').first()).toBeVisible();

  await page.getByRole('link', { name: 'Compliance' }).click();
  await expect(page.getByRole('heading', { name: 'Compliance', exact: true })).toBeVisible();
  await expect(page.getByText('Production consequential actions remain disabled')).toBeVisible();
  await expect(page.getByRole('cell', { name: 'contract_execution' })).toBeVisible();
  await expect(page.getByText('IFTA administration control status')).toBeVisible();
  await expect(page.getByText('Optional supplemental insurance control status')).toBeVisible();
  await expect(page.getByText('Effective-dated Illinois/Indiana location records')).toBeVisible();
  await expect(page.getByText('Indiana relocation activation checklist')).toBeVisible();
  // wave-completion cascade segment split: the supplemental-control write acts
  // (IFTA event recording, insurance modeling cancellation) gate governance.manage =
  // compliance+executive_management post-0279 — owner deliberately excluded from
  // governance-register administration. the read-plane assertions above remain owner
  // measurements; the write segment hands off to a compliance officer.
  const shellComplianceWriteEmail = `shell-compliance-write-${Date.now()}@example.invalid`;
  await migrationFixtureDb(async (db) => {
    const organizationId = (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id;
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,password_hash,status,mfa_required)
       select $1,'Synthetic Shell Compliance Writer',password_hash,'active',true from users where email=$2 returning id`,
      [shellComplianceWriteEmail, ownerEmail]
    );
    await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2)', [organizationId, user.rows[0]!.id]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'compliance','organization',$1)`, [organizationId, user.rows[0]!.id]);
  });
  await page.context().clearCookies();
  await signInManagementUser(page, shellComplianceWriteEmail, /\/contractors/);
  await page.goto('/compliance');
  const iftaEventForm = page.locator('form:has(select[name="iftaEnrollmentId"])');
  await iftaEventForm.locator('select[name="eventType"]').selectOption('additional_permit');
  await iftaEventForm.locator('input[name="eventSubtype"]').fill(`pw-permit-${Date.now()}`);
  await iftaEventForm.locator('input[name="governmentPassThroughCents"]').fill('5000');
  await iftaEventForm.locator('input[name="administrationRevenueCents"]').fill('1000');
  await iftaEventForm.locator('input[name="servicingCostCents"]').fill('500');
  await iftaEventForm.getByRole('button', { name: 'Record synthetic event' }).click();
  await expect(page.getByText('Synthetic supplemental control update recorded')).toBeVisible();
  const insuranceCancelForm = page.locator('form:has(select[name="insuranceEnrollmentId"])');
  await insuranceCancelForm.locator('input[name="cancellationDate"]').fill('2026-06-30');
  await insuranceCancelForm.locator('input[name="cancellationRefundCents"]').fill('1250');
  await insuranceCancelForm.getByRole('button', { name: 'Record modeling cancellation' }).click();
  await expect(page.getByText('Synthetic supplemental control update recorded')).toBeVisible();
  await expect(page.getByText('All relocation checklist tasks are already documented not_applicable; no checklist update is available.')).toBeVisible();
  // plane boundary: the write segment ends here — owner resumes for the remaining
  // shell walkthrough (read-plane href sweep + integrations enforcement honesty).
  await page.context().clearCookies();
  await signInOwner(page);

  // post-adjudication-B3 enforcement honesty: integrations.manage is EX-only — the
  // Integrations nav label is genuinely absent from the owner shell. measured positively.
  await expect(page.getByRole('link', { name: 'Integrations' })).toHaveCount(0);

  for (const href of ['/equipment','/lease-agreements','/ownership-progress','/profitability','/settlements','/escrow-reserves','/operating-kpis','/disputes','/legal-documents','/reports','/administration']) {
    const response = await page.goto(href);
    expect(response?.status()).toBeLessThan(500);
    await expect(page.getByText(/Application error|column .* does not exist/i)).toHaveCount(0);
  }
});

test('financial controller dashboard does not expose restricted operating KPI values', async ({ page }) => {
  const controllerEmail = 'synthetic.controller@example.invalid';
  await migrationFixtureDb(async (db) => db.query('update users set password_hash=$1 where email=$2', [await bcrypt.hash(ownerPassword(), 10), controllerEmail]));
  await arrangeConfirmedMfaEnrollment(controllerEmail);
  await signInManagementUser(page, controllerEmail);
  await expect(page.getByRole('heading', { name: 'Executive Dashboard' })).toBeVisible();
  await expect(page.getByText('KPI values require operations.kpi.read permission and are not exposed on this dashboard.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open KPI workspace' })).toHaveCount(0);
  await expect(page.getByText('Median weekly contractor operating earnings')).toHaveCount(0);
});

test('unauthenticated protected page redirects to login', async ({ page }) => {
  await page.goto('/dashboard');
  await page.waitForURL(/login/);
  await expect(page.getByText('Production enrollment, binding execution, financial posting, escrow movement, and live integrations remain disabled.')).toBeVisible();
});


test('compliance officer can upload/download a private document and executive management can validate/approve a synthetic Datatruck CSV', async ({ page }) => {
  test.setTimeout(240_000);
  // monolith split per CTO adjudication 2026-12-27 A4 — post-canon no single persona spans
  // these planes: documents.write=LC+CP+DI (owner deliberately excluded) while
  // integrations.manage=executive_management-only post-adjudication-B1/B3. compliance
  // officer carries the document segment; an EX operator resumes at the integrations boundary.
  const complianceEmail = `shell-compliance-${Date.now()}@example.invalid`;
  await migrationFixtureDb(async (db) => {
    const organizationId = (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id;
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,password_hash,status,mfa_required)
       select $1,'Synthetic Shell Compliance Officer',password_hash,'active',true from users where email='synthetic.owner@example.invalid' returning id`,
      [complianceEmail]
    );
    await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2)', [organizationId, user.rows[0]!.id]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'compliance','organization',$1)`, [organizationId, user.rows[0]!.id]);
  });
  await signInManagementUser(page, complianceEmail, /\/contractors/);
  await page.goto('/legal-documents');
  await page.locator('input[name="file"]').setInputFiles({ name: 'evidence.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n synthetic test pdf\n%%EOF') });
  await page.getByRole('button', { name: 'Upload private document' }).click();
  await page.waitForURL(/legal-documents\?uploaded=1/);
  await expect(page.getByText('evidence.pdf').first()).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: 'authorized download' }).first().click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('evidence.pdf');
  const documentId = await systemDb(async (db) => db.query<{ id: string }>(`select id from document_objects where original_filename='evidence.pdf' order by created_at desc limit 1`));
  const issueResponse = await page.request.get(`/api/documents/${documentId.rows[0]!.id}/download`, { maxRedirects: 0 });
  expect(issueResponse.status()).toBe(200);
  expect(issueResponse.headers().location).toBeUndefined();
  expect(issueResponse.headers()['cache-control']).toBe('private,no-store');
  expect(issueResponse.headers()['x-content-type-options']).toBe('nosniff');
  expect((await issueResponse.body()).toString()).toContain('synthetic test pdf');

  await page.goto('/legal-documents');
  await page.locator('input[name="file"]').setInputFiles({ name: 'active-content.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n/JavaScript /OpenAction\n%%EOF') });
  await page.getByRole('button', { name: 'Upload private document' }).click();
  await page.waitForURL(/legal-documents\?uploaded=1/);
  const quarantinedDocument = await systemDb(async (db) => db.query<{ id: string; scan_status: string; quarantined: boolean }>(`select id,malware_scan_status scan_status,(quarantined_at is not null) quarantined from document_objects where original_filename='active-content.pdf' order by created_at desc limit 1`));
  expect(quarantinedDocument.rows[0]?.scan_status).toBe('suspicious');
  expect(quarantinedDocument.rows[0]?.quarantined).toBe(true);
  await expect(page.getByText('quarantined').first()).toBeVisible();
  await expect(page.getByText('download blocked').first()).toBeVisible();
  const quarantinedIssue = await page.request.get(`/api/documents/${quarantinedDocument.rows[0]!.id}/download`, { maxRedirects: 0 });
  expect(quarantinedIssue.status()).toBe(403);

  // plane boundary: the document segment ends here — post-adjudication-B1/B3
  // integrations.manage is executive_management-only; an EX operator takes over the
  // import lifecycle (reviewer/approver below are likewise distinct EX identities).
  const execImportEmail = `shell-exec-import-${Date.now()}@example.invalid`;
  await migrationFixtureDb(async (db) => {
    const organizationId = (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id;
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,password_hash,status,mfa_required)
       select $1,'Synthetic Shell Import Executive',password_hash,'active',true from users where email=$2 returning id`,
      [execImportEmail, ownerEmail]
    );
    await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2)', [organizationId, user.rows[0]!.id]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'executive_management','organization',$1)`, [organizationId, user.rows[0]!.id]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'compliance','organization',$1) on conflict do nothing`, [organizationId, user.rows[0]!.id]);
  });
  await page.context().clearCookies();
  await signInManagementUser(page, execImportEmail);
  await page.goto('/integrations');
  await expect(page.getByText('bank_statement').first()).toBeVisible();
  await expect(page.getByText('monitoring').first()).toBeVisible();
  await page.getByLabel('transactional_email credential reference').fill('raw-credential-value-not-a-reference');
  const invalidEmailForm = page.locator('form').filter({ has: page.getByLabel('transactional_email credential reference') });
  await invalidEmailForm.getByRole('button', { name: 'Save development adapter configuration' }).click();
  await page.waitForURL(/configError=/);
  await expect(page.getByText(/Adapter configuration rejected: invalid provider, credential reference format, or configuration content/)).toBeVisible();
  await page.getByLabel('transactional_email credential reference').fill('secretref:TRANSACTIONAL_EMAIL_CREDENTIAL');
  await page.getByLabel('transactional_email configuration').fill('{not-valid-json');
  const malformedEmailForm = page.locator('form').filter({ has: page.getByLabel('transactional_email credential reference') });
  await malformedEmailForm.getByRole('button', { name: 'Save development adapter configuration' }).click();
  await page.waitForURL(/configError=/);
  await expect(page.getByText(/Adapter configuration rejected: invalid provider, credential reference format, or configuration content/)).toBeVisible();
  await page.getByLabel('transactional_email credential reference').fill('secretref:TRANSACTIONAL_EMAIL_CREDENTIAL');
  await page.getByLabel('transactional_email configuration').fill(JSON.stringify({ mode: 'adapter_interface_only', deliveryOperational: false, productionClaim: false }));
  const emailForm = page.locator('form').filter({ has: page.getByLabel('transactional_email credential reference') });
  await emailForm.getByRole('button', { name: 'Save development adapter configuration' }).click();
  await page.waitForURL(/configured=[0-9a-f-]{36}/);
  await expect(page.getByText('Development adapter configuration saved; production activation remains disabled.')).toBeVisible();
  const malformedCsv = 'entity_type,external_record_id,legal_name\ncontractor,bad-1,"Unclosed name\ncontractor,bad-2,Valid Name\n';
  await page.locator('input[name="file"]').setInputFiles({ name: 'malformed.csv', mimeType: 'text/csv', buffer: Buffer.from(malformedCsv) });
  await page.getByRole('button', { name: 'Preview CSV import' }).click();
  await page.waitForURL(/csvError=/);
  await expect(page.getByText(/CSV rejected before preview: Malformed CSV: unclosed quoted field/)).toBeVisible();

  const unique = Date.now().toString();
  const reviewerEmail = `integration-reviewer-${unique}@example.invalid`;
  const approverEmail = `integration-approver-${unique}@example.invalid`;
  await migrationFixtureDb(async (db) => {
    const organizationId = (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id;
    for (const [email, fullName] of [[reviewerEmail, 'Synthetic Integration Reviewer'], [approverEmail, 'Synthetic Integration Approver']] as const) {
      const user = await db.query<{ id: string }>(
        `insert into users(email,full_name,password_hash,status,mfa_required)
         select $1,$2,password_hash,'active',false from users where email=$3 returning id`,
        [email, fullName, ownerEmail]
      );
      await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2)', [organizationId, user.rows[0]!.id]);
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'executive_management','organization',$1)`, [organizationId, user.rows[0]!.id]);
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'compliance','organization',$1) on conflict do nothing`, [organizationId, user.rows[0]!.id]);
    }
  });
  const csvRows = [
    ['entity_type','external_record_id','legal_name','unit_number','model_year','truck_external_record_id','contractor_external_record_id','assigned_at','transaction_date','gross_amount_cents','accessorial_cents','freight_external_record_id','document_type'],
    ['contractor',`csv-${unique}`,'Playwright Synthetic Carrier','','','','','','','','','',''],
    ['truck',`truck-${unique}`,'',`T-${unique}`,'2024','','','','','','','',''],
    ['equipment_assignment',`assign-${unique}`,'','','',`truck-${unique}`,`csv-${unique}`,'2026-12-10T12:00:00Z','','','','',''],
    ['freight_transaction',`freight-${unique}`,'','','','',`csv-${unique}`,'','2026-12-11','123456','1234','',''],
    ['delivery_document',`delivery-${unique}`,'','','','','','','','','',`freight-${unique}`,'proof_of_delivery']
  ];
  const csv = `${csvRows.map((row) => row.map((value) => /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value).join(',')).join('\n')}\n`;
  await page.locator('input[name="file"]').setInputFiles({ name: 'datatruck.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await page.getByRole('button', { name: 'Preview CSV import' }).click();
  await page.waitForURL(/integrations\?batch=/);
  await expect(page.getByText('imported_needs_review').first()).toBeVisible();
  await page.getByRole('button', { name: 'Process validated import' }).first().click();
  await page.waitForURL(/processed=[0-9a-f-]{36}/);
  await page.context().clearCookies();
  await signInManagementUser(page, reviewerEmail);
  await page.goto('/integrations');
  await page.getByRole('button', { name: 'Record independent review' }).first().click();
  await page.waitForURL(/reviewed=[0-9a-f-]{36}/);
  await page.context().clearCookies();
  await signInManagementUser(page, approverEmail);
  await page.goto('/integrations');
  await page.getByRole('button', { name: 'Record final approval' }).first().click();
  await page.waitForURL(/approved=[0-9a-f-]{36}/);
  await expect(page.getByText('approved').first()).toBeVisible();
  await page.context().clearCookies();
  await signInOwner(page);
  const workflowCount = await systemDb(async (db) => db.query<{ count: string }>(
    `select count(*)::text count from workflow_instances wi
     where wi.status='completed' and exists(
       select 1 from integration_import_batches b
       join integration_import_rows r on r.batch_id=b.id and r.organization_id=b.organization_id
       where b.id=wi.integration_import_batch_id and b.organization_id=wi.organization_id and r.external_record_id=$1
     )`, [`csv-${unique}`]
  ));
  expect(workflowCount.rows[0]!.count).toBe('1');
  const integrationResults = await systemDb(async (db) => ({
    freightCount: (await db.query<{ count: string }>(`select count(*)::text count from freight_transactions ft join integration_entity_mappings em on em.internal_freight_transaction_id=ft.id and em.organization_id=ft.organization_id where ft.provider='datatruck' and ft.external_record_id=$1 and ft.status='approved_for_settlement'`, [`freight-${unique}`])).rows[0]!.count,
    contractorMapped: (await db.query<{ count: string }>(`select count(*)::text count from integration_entity_mappings where entity_type='contractor' and external_record_id=$1 and internal_contractor_id is not null`, [`csv-${unique}`])).rows[0]!.count,
    equipmentMapped: (await db.query<{ count: string }>(`select count(*)::text count from integration_entity_mappings where entity_type='truck' and external_record_id=$1 and internal_equipment_unit_id is not null`, [`truck-${unique}`])).rows[0]!.count,
    assignmentMapped: (await db.query<{ count: string }>(`select count(*)::text count from integration_entity_mappings where entity_type='equipment_assignment' and external_record_id=$1 and internal_equipment_assignment_id is not null`, [`assign-${unique}`])).rows[0]!.count,
    deliveryEvidence: (await db.query<{ count: string }>(`select count(*)::text count from evidence_references where evidence_type='delivery_document' and external_reference=$1 and document_object_id is not null`, [`delivery-${unique}`])).rows[0]!.count,
    independentApprovals: (await db.query<{ count: string }>(`select count(*)::text count from approval_events s join approval_events r on r.prior_event_id=s.id join approval_events a on a.prior_event_id=r.id join freight_transactions ft on ft.id=a.subject_id where ft.external_record_id=$1 and s.event_type='submitted' and r.event_type='reviewed' and a.event_type='approved' and s.actor_user_id<>r.actor_user_id and r.actor_user_id<>a.actor_user_id and s.actor_user_id<>a.actor_user_id and a.evidence_reference_id is not null`, [`freight-${unique}`])).rows[0]!.count
  }));
  expect(integrationResults).toEqual({ freightCount: '1', contractorMapped: '1', equipmentMapped: '1', assignmentMapped: '1', deliveryEvidence: '1', independentApprovals: '1' });

  await page.goto('/reports');
  await expect(page.getByRole('heading', { name: 'Reports', exact: true })).toBeVisible();
  await page.locator('input[name="action"]').fill('auth.login_success');
  await page.getByRole('button', { name: 'Apply filters' }).click();
  await expect(page.getByText('auth.login_success').first()).toBeVisible();
  const exportResponse = await page.request.get('/api/audit/export');
  expect(exportResponse.status()).toBe(200);
  expect(await exportResponse.text()).toContain('auth.login_success');
});

test('contractor portal is scoped and contractor-only users cannot enter management shell', async ({ page }) => {
  await page.goto('/login');
  await page.locator('input[name="email"]').fill('synthetic.contractor1@example.invalid');
  await page.locator('input[name="password"]').fill(ownerPassword());
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/dashboard|portal/);
  await page.goto('/portal');
  await expect(page.getByRole('heading', { name: 'Contractor Portal' })).toBeVisible();
  await expect(page.getByText('Synthetic Contractor 1 LLC').first()).toBeVisible();
  await expect(page.getByText('TR-SYN-1').first()).toBeVisible();
  await page.goto('/dashboard');
  await page.waitForURL(/portal/);
  await expect(page.getByRole('heading', { name: 'Contractor Portal' })).toBeVisible();
});

test('executive management can invite an auditor who accepts, enrolls MFA, and is denied administration', async ({ page }) => {
  // re-principaled owner -> executive_management per the ratified enumeration: independent_auditor is
  // privileged-plane (0225 v_privileged), and users.assign_privileged is EX-only by deliberate anti-fraud
  // separation — owner manages users but cannot grant privileged authority, including via invitation.
  // The invite form byte-confirms the design: privileged role options are hidden from non-EX inviters.
  const execEmail = `exec-inviter-${Date.now()}@example.invalid`;
  await migrationFixtureDb(async (db) => {
    const organizationId = (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id;
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,password_hash,status,mfa_required)
       select $1,'Synthetic Executive Inviter',password_hash,'active',true from users where email=$2 returning id`,
      [execEmail, ownerEmail]
    );
    await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2)', [organizationId, user.rows[0]!.id]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'executive_management','organization',$1)`, [organizationId, user.rows[0]!.id]);
  });
  await signInManagementUser(page, execEmail, /dashboard/);
  const unique = Date.now().toString();
  const email = `auditor-${unique}@example.invalid`;
  const password = `Synthetic-${unique}-Pass!`;
  await page.goto('/administration');
  const inviteForm = page.getByTestId('invite-user-form');
  await inviteForm.locator('input[name="email"]').fill(email);
  await inviteForm.locator('input[name="fullName"]').fill('Synthetic Independent Auditor');
  await inviteForm.locator('select[name="roleCode"]').selectOption('independent_auditor');
  await inviteForm.getByRole('button', { name: 'Create invitation' }).click();
  await expect(page.getByText(/Invitation created/)).toBeVisible();
  const inviteUrl = await page.locator('textarea').first().inputValue();
  const token = new URL(inviteUrl).searchParams.get('token');
  expect(token).toBeTruthy();

  await page.goto(`/accept-invite?token=${encodeURIComponent(token!)}`);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole('button', { name: 'Accept invitation' }).click();
  await page.waitForURL(/login/);
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/mfa-setup/);
  await completePasswordVerifiedMfaSetup(page, password);
  await page.waitForURL(/dashboard/);
  await page.goto('/administration');
  await page.waitForURL(/forbidden/);
});

test('owner can issue and use a password reset token', async ({ page }) => {
  await signInOwner(page);
  const resetEmail = `reset-${Date.now()}@example.invalid`;
  await migrationFixtureDb(async (db) => {
    const organizationId = (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id;
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,password_hash,status,mfa_required)
       select $1,'Synthetic Reset Target',password_hash,'active',false from users where email=$2 returning id`,
      [resetEmail, ownerEmail]
    );
    await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2)', [organizationId, user.rows[0]!.id]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'dispatcher','organization',$1)`, [organizationId, user.rows[0]!.id]);
  });
  await page.goto('/administration');
  await page.getByTestId('password-reset-request-form').locator('input[name="email"]').fill(resetEmail);
  await page.getByTestId('password-reset-request-form').getByRole('button', { name: 'Request reset' }).click();
  await expect(page.getByText(/reset link ready/i)).toBeVisible();
  const resetUrl = await page.locator('textarea').last().inputValue();
  const token = new URL(resetUrl).searchParams.get('token');
  expect(token).toBeTruthy();
  await page.goto(`/reset-password?token=${encodeURIComponent(token!)}`);
  await page.locator('input[name="password"]').fill(ownerPassword());
  await page.getByRole('button', { name: 'Reset password' }).click();
  await page.waitForURL(/login\?reset=complete/);
});

test('legal approver can record evidence-backed approval without unlocking missing domains', async ({ page, browser }) => {
  test.setTimeout(240_000);
  // Enumeration-coherent arrangement (ratified documents.write=LC+CP+DI): counsel uploads
  // counsel's own evidence document — the masked-era shape arranged the upload through the
  // owner session, which is dead authority post-canon (/forbidden byte-confirmed in CI).
  const unique = Date.now().toString();
  const filename = `gate-evidence-${unique}.pdf`;
  const legalEmail = `legal-${unique}@example.invalid`;
  const uploaderEmail = `legal-uploader-${unique}@example.invalid`;
  const organizationId = await systemDb(async (db) => (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id);
  await migrationFixtureDb(async (db) => {
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,password_hash,status,mfa_required)
       select $1,'Synthetic Legal Approver',password_hash,'active',true from users where email=$2 returning id`,
      [legalEmail, ownerEmail]
    );
    await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2)', [organizationId, user.rows[0]!.id]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'legal_counsel','organization',$1)`, [organizationId, user.rows[0]!.id]);
    const uploader = await db.query<{ id: string }>(
      `insert into users(email,full_name,password_hash,status,mfa_required)
       select $1,'Synthetic Legal Uploader',password_hash,'active',true from users where email=$2 returning id`,
      [uploaderEmail, ownerEmail]
    );
    await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2)', [organizationId, uploader.rows[0]!.id]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'legal_counsel','organization',$1)`, [organizationId, uploader.rows[0]!.id]);
  });

  // Upload segment runs in the distinct uploader session — enforce_launch_approval_separation
  // (byte-confirmed P0001) refuses uploader=approver on the same gate evidence.
  const uploaderContext = await browser.newContext();
  const uploaderPage = await uploaderContext.newPage();
  await uploaderPage.goto('/login');
  await uploaderPage.locator('input[name="email"]').fill(uploaderEmail);
  await uploaderPage.locator('input[name="password"]').fill(ownerPassword());
  await uploaderPage.getByRole('button', { name: 'Sign in' }).click();
  await uploaderPage.waitForURL(/mfa-setup/);
  await completePasswordVerifiedMfaSetup(uploaderPage, ownerPassword());
  await uploaderPage.waitForURL(/\/contractors/);
  await uploaderPage.goto('/legal-documents');
  await uploaderPage.locator('input[name="file"]').setInputFiles({ name: filename, mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n gate evidence\n%%EOF') });
  await uploaderPage.getByRole('button', { name: 'Upload private document' }).click();
  await uploaderPage.waitForURL(/legal-documents\?uploaded=1/);
  await uploaderContext.close();
  const evidence = await systemDb(async (db) => db.query<{ id: string; sha256: string; organization_id: string }>('select id,sha256,organization_id from document_objects where original_filename=$1 order by created_at desc limit 1', [filename]));
  expect(evidence.rows[0]).toBeTruthy();

  await page.goto('/login');
  await page.locator('input[name="email"]').fill(legalEmail);
  await page.locator('input[name="password"]').fill(ownerPassword());
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/mfa-setup/);
  await completePasswordVerifiedMfaSetup(page, ownerPassword());
  await page.waitForURL(/\/contractors/);
  await page.goto('/legal-documents');

  await expect(page.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/reports');
  await expect(page.locator('aside a').first()).toHaveAttribute('href', '/reports');

  await page.goto('/compliance');
  const launchApprovalForm = page.locator('form:has(select[name="launchGateId"])');
  await launchApprovalForm.locator('select[name="launchGateId"]').selectOption({ label: 'Contract execution' });
  await launchApprovalForm.locator('select[name="domain"]').selectOption('legal');
  await launchApprovalForm.locator('input[name="evidenceDocumentId"]').fill(evidence.rows[0]!.id);
  await launchApprovalForm.locator('input[name="artifactHash"]').fill(evidence.rows[0]!.sha256);
  await launchApprovalForm.getByRole('button', { name: 'Record approval' }).click();
  await page.waitForURL(/approval=[0-9a-f-]{36}/);
  const gateStatus = await systemDb(async (db) => db.query<{ status: string }>(`select status from launch_gates where organization_id=$1 and code='contract_execution'`, [organizationId]));
  expect(gateStatus.rows[0]!.status).toBe('evidence_submitted');
  const workflowCount = await systemDb(async (db) => db.query<{ count: string }>(`select count(*)::text count from workflow_instances wi join launch_gates lg on lg.id=wi.launch_gate_id and lg.organization_id=wi.organization_id where wi.organization_id=$1 and lg.code='contract_execution' and wi.status='completed'`, [organizationId]));
  expect(Number(workflowCount.rows[0]!.count)).toBeGreaterThan(0);
});

test('owner can use contextual help and filtered operational reports', async ({ page }) => {
  await signInOwner(page);
  await page.goto('/help');
  await expect(page.getByRole('heading', { name: 'How to use this synthetic workspace' })).toBeVisible();
  await expect(page.getByText('Preparer, approver and poster must be distinct')).toBeVisible();

  await page.goto('/reports?dateFrom=2026-01-01&dateTo=2028-12-31&action=settlement');
  await expect(page.getByRole('heading', { name: 'Reports' })).toBeVisible();
  for (const heading of ['Settlement financial summary','Contractor-owned reserve/escrow activity','Ownership portfolio summary','Integration exception summary','Document control summary','KPI data-quality summary']) {
    await expect(page.getByRole('heading', { name: heading })).toBeVisible();
  }
  const exportLink = page.getByRole('link', { name: 'Export filtered audit evidence as CSV' });
  await expect(exportLink).toHaveAttribute('href', /dateFrom=2026-01-01/);
  const response = await page.request.get('/api/audit/export?dateFrom=2026-01-01&dateTo=2028-12-31');
  expect(response.status()).toBe(200);
  const exportText = await response.text();
  expect(exportText).toContain('# export-meta:');
  expect(exportText).toContain('chain_columns=omitted-filtered-export');

  const invalidResponse = await page.goto('/reports?dateFrom=not-a-date&dateTo=2028-99-99');
  expect(invalidResponse?.status()).toBeLessThan(500);
  await expect(page.getByRole('heading', { name: 'Reports' })).toBeVisible();
});

test('contractor portal requires MFA verification when MFA becomes required mid-session', async ({ page }) => {
  const contractorEmail = 'synthetic.contractor1@example.invalid';
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(contractorEmail);
  await page.locator('input[name="password"]').fill(ownerPassword());
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/portal/);
  await migrationFixtureDb(async (db) => {
    await db.query('update users set mfa_required=true where email=$1', [contractorEmail]);
    await db.query('update auth_sessions set mfa_verified=false where user_id=(select id from users where email=$1) and revoked_at is null', [contractorEmail]);
  });
  try {
    await page.goto('/portal');
    await page.waitForURL(/mfa-setup/);
    await expect(page.getByText(/multifactor/i).first()).toBeVisible();
  } finally {
    await migrationFixtureDb(async (db) => {
      await db.query('update users set mfa_required=false where email=$1', [contractorEmail]);
      await db.query('update auth_sessions set mfa_verified=true where user_id=(select id from users where email=$1) and revoked_at is null', [contractorEmail]);
    });
  }
});

test('administration identity forms persist one-time reset idempotency keys', async ({ page }) => {
  await signInOwner(page);
  // non-privileged reset target (dispatcher): post-canon privileged-role resets require
  // users.assign_privileged=EX-only; owner resetting operational staff is the genuine owner-operable flow
  const resetTargetEmail = `reset-target-${Date.now()}@example.invalid`;
  await migrationFixtureDb(async (db) => {
    const organizationId = (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id;
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,password_hash,status,mfa_required)
       select $1,'Synthetic Reset Target',password_hash,'active',false from users where email=$2 returning id`,
      [resetTargetEmail, ownerEmail]
    );
    await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2)', [organizationId, user.rows[0]!.id]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'dispatcher','organization',$1)`, [organizationId, user.rows[0]!.id]);
  });
  await page.goto('/administration');
  await expect(page.getByRole('heading', { name: 'Administration' })).toBeVisible();
  const inviteKey = await page.locator('form[data-testid="invite-user-form"] input[name="idempotencyKey"]').inputValue();
  const resetKey = await page.locator('form[data-testid="password-reset-request-form"] input[name="idempotencyKey"]').inputValue();
  expect(inviteKey.length).toBeGreaterThanOrEqual(16);
  expect(resetKey.length).toBeGreaterThanOrEqual(16);
  expect(resetKey).not.toBe(inviteKey);

  const resetForm = page.locator('form[data-testid="password-reset-request-form"]');
  await resetForm.locator('input[name="email"]').fill(resetTargetEmail);
  await resetForm.getByRole('button', { name: 'Request reset' }).click();
  await expect(page.getByText('Development reset link ready')).toBeVisible();
  const resetUrlField = resetForm.locator('textarea');
  await expect(resetUrlField).toBeVisible();
  const firstResetUrl = await resetUrlField.inputValue();
  expect(firstResetUrl).toContain('/reset-password?token=');
  expect(await resetForm.locator('input[name="idempotencyKey"]').inputValue()).toBe(resetKey);
  await resetForm.locator('input[name="email"]').fill(resetTargetEmail);
  await resetForm.getByRole('button', { name: 'Request reset' }).click();
  await expect(resetForm.getByText('Duplicate reset request already processed. Use the original reset link; no second reset token was created.')).toBeVisible();
  await expect(resetForm.locator('textarea')).toHaveCount(0);
  await page.goto(firstResetUrl);
  await page.locator('input[name="password"]').fill(ownerPassword());
  await page.getByRole('button', { name: 'Reset password' }).click();
  await page.waitForURL(/login\?reset=complete/);
  await migrationFixtureDb(async (db) => db.query(
    `delete from password_reset_tokens prt using users u where prt.user_id=u.id and u.email=$1 and prt.idempotency_key=$2`,
    [resetTargetEmail, resetKey]
  ));
});
