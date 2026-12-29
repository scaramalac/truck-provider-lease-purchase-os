import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import bcrypt from 'bcryptjs';
import JSZip from 'jszip';
import '../load-env-helper';
import { arrangeStepUpEvidenceForUser } from './step-up-arrangement';
import { systemDb } from '../../lib/db';
import { migrationFixtureDb } from '../../scripts/fixture-db';
import { createCanonicalFinancingArtifacts } from '../unit/canonical-artifact-fixture';
import { encryptSecret } from '../../lib/crypto';
import { generateTotpCode, generateTotpSecret } from '../../lib/mfa';
import { suffix } from '../unit/helpers';

const ownerEmail = 'synthetic.owner@example.invalid';

const ownerTotpSecret = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

async function signInOwner(page: Page) {
  const password = process.env.E2E_OWNER_PASSWORD;
  if (!password) throw new Error('E2E_OWNER_PASSWORD is required');
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into mfa_enrollments(user_id,secret_ciphertext,confirmed_at,disabled_at,last_otp_step)
       select id,$2,now(),null,null from users where email=$1
       on conflict(user_id) do update set secret_ciphertext=excluded.secret_ciphertext,confirmed_at=excluded.confirmed_at,disabled_at=null,last_otp_step=null`,
      [ownerEmail, encryptSecret(ownerTotpSecret)]
    );
    await db.query(`update users set mfa_enabled=true where email=$1`, [ownerEmail]);
  });
  await arrangeStepUpEvidenceForUser(ownerEmail);
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(ownerEmail);
  await page.locator('input[name="password"]').fill(password);
  await page.locator('input[name="otp"]').fill(generateTotpCode(ownerTotpSecret));
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/\/(dashboard|contractors|equipment|lease-agreements|ownership-progress|profitability|settlements|escrow-reserves|operating-kpis|compliance|disputes|legal-documents|reports|integrations|administration|portal)(\?|$)/);
}

// AP-W1 ratified enumeration: contracts.draft and contracts.generate are legal_counsel-plane
// (LC-only for generate; the convergent-row table ratified draft to LC). The lease-agreement
// preparation flow below must therefore run as a counsel principal — company_owner holds none
// of the contract-generation permissions, and the workspace correctly fails closed for owner.
async function createCounselUser(email: string): Promise<string> {
  const passwordValue = process.env.E2E_OWNER_PASSWORD;
  if (!passwordValue) throw new Error('E2E_OWNER_PASSWORD is required');
  const secret = generateTotpSecret();
  const hash = await bcrypt.hash(passwordValue, 10);
  await migrationFixtureDb(async (db) => {
    const organizationId = (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id;
    const user = await db.query<{ id: string }>(`insert into users(email,full_name,password_hash,status,mfa_required,mfa_enabled) values($1,$2,$3,'active',true,true) returning id`, [email, `Synthetic counsel ${email}`, hash]);
    await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [organizationId, user.rows[0]!.id]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'legal_counsel','organization',$1)`, [organizationId, user.rows[0]!.id]);
    await db.query(`insert into mfa_enrollments(user_id,secret_ciphertext,confirmed_at) values($1,$2,now())`, [user.rows[0]!.id, encryptSecret(secret)]);
  });
  return secret;
}

async function signInCounsel(page: Page, email: string, secret: string) {
  const passwordValue = process.env.E2E_OWNER_PASSWORD;
  if (!passwordValue) throw new Error('E2E_OWNER_PASSWORD is required');
  await arrangeStepUpEvidenceForUser(email);
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(passwordValue);
  await page.locator('input[name="otp"]').fill(generateTotpCode(secret));
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/\/(dashboard|contractors|equipment|lease-agreements|ownership-progress|profitability|settlements|escrow-reserves|operating-kpis|compliance|disputes|legal-documents|reports|integrations|administration|portal)(\?|$)/);
}

test('counsel can search, preview, download, assemble, and inspect legal decision register', async ({ page }) => {
  // wave-completion cascade re-personaing: the Management Decisions register requires
  // decisions.manage (EX+CP+LC post-0279, owner excluded staff plane). counsel covers every
  // plane in this test — documents.read+download plus decisions.manage — coherent single
  // persona; assertions byte-unchanged.
  const counselEmail = `legal-decisions-counsel-${suffix()}@example.invalid`;
  const counselSecret = await createCounselUser(counselEmail);
  await signInCounsel(page, counselEmail, counselSecret);
  await page.goto('/legal-documents');
  await expect(page.getByRole('heading', { name: 'Legal document workspace' })).toBeVisible();
  await expect(page.getByText(/document authoritative legal package/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Independent Contractor Operating Agreement' })).toBeVisible();

  await expect(page.getByText('Share with selected contractor')).toBeVisible();
  await expect(page.getByLabel(/Shared purpose required/)).toBeVisible();

  await page.getByLabel('Search legal documents').fill('security escrow');
  await expect(page.getByRole('link', { name: 'Security Escrow Agreement' })).toBeVisible();
  expect(page.url()).toContain('q=security');
  await page.reload();
  await expect(page.getByLabel('Search legal documents')).toHaveValue('security escrow');
  await page.getByRole('link', { name: 'Security Escrow Agreement' }).click();
  await expect(page.getByRole('heading', { name: 'Security Escrow Agreement' })).toBeVisible();
  await expect(page.locator('iframe[title="Security Escrow Agreement preview"]')).toBeVisible();
  const htmlArtifactResponse = await page.evaluate(async () => {
    const src = document.querySelector<HTMLIFrameElement>('iframe[title="Security Escrow Agreement preview"]')?.src;
    const response = await fetch(src!);
    return { status: response.status, csp: response.headers.get('content-security-policy'), frame: response.headers.get('x-frame-options'), cacheControl: response.headers.get('cache-control') };
  });
  expect(htmlArtifactResponse.status).toBe(200);
  expect(htmlArtifactResponse.csp).toContain("default-src 'none'");
  expect(htmlArtifactResponse.frame).toBe('SAMEORIGIN');
  expect(htmlArtifactResponse.cacheControl).toBe('private,no-store');
  const missingArtifactResponse = await page.evaluate(async () => {
    const response = await fetch('/api/legal-documents/version/00000000-0000-0000-0000-000000000000/html');
    return { status: response.status, csp: response.headers.get('content-security-policy'), cacheControl: response.headers.get('cache-control') };
  });
  expect(missingArtifactResponse.status).toBe(404);
  expect(missingArtifactResponse.csp).toContain("default-src 'none'");
  expect(missingArtifactResponse.cacheControl).toBe('private,no-store');
  await expect(page.frameLocator('iframe[title="Security Escrow Agreement preview"]').getByText('Optional security escrow terms')).toBeVisible();
  await expect(page.getByText('Required inputs', { exact: true })).toBeVisible();
  await expect(page.getByText('Execution readiness status')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Full-screen preview' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'HTML redline diff' })).toBeVisible();
  await expect(page.getByText('HTML SHA-256')).toBeVisible();
  await expect(page.locator('dd code').filter({ hasText: /^[0-9a-f]{64}$/ }).first()).toBeVisible();

  const docxResponse = await page.evaluate(async (href) => {
    const response = await fetch(href!);
    return { status: response.status, cacheControl: response.headers.get('cache-control') };
  }, await page.locator('a', { hasText: 'DOCX' }).first().getAttribute('href'));
  expect(docxResponse.status).toBe(200);
  expect(docxResponse.cacheControl).toBe('private,no-store');
  const redlineResponse = await page.evaluate(async (href) => {
    const response = await fetch(href!);
    return { status: response.status, cacheControl: response.headers.get('cache-control') };
  }, await page.getByRole('link', { name: 'HTML redline diff' }).getAttribute('href'));
  expect(redlineResponse.status).toBe(200);
  expect(redlineResponse.cacheControl).toBe('private,no-store');
  const zipResponse = await page.evaluate(async () => {
    const response = await fetch('/api/legal-documents/package-zip');
    return { status: response.status, type: response.headers.get('content-type'), cacheControl: response.headers.get('cache-control'), hash: response.headers.get('x-package-sha256'), size: (await response.arrayBuffer()).byteLength };
  });
  expect(zipResponse.status).toBe(200);
  expect(zipResponse.type).toContain('application/zip');
  expect(zipResponse.cacheControl).toBe('private,no-store');
  expect(zipResponse.hash).toMatch(/^[0-9a-f]{64}$/);
  expect(zipResponse.size).toBeGreaterThan(100_000);

  await page.goto('/legal-documents');
  await page.getByLabel('Search legal documents').fill('Equipment Purchase Agreement');
  await expect(page.getByRole('link', { name: 'Equipment Purchase Agreement' })).toBeVisible();
  await expect(page.getByText('No comparison')).toBeVisible();

  await page.goto('/administration/decisions?q=dispute');
  await expect(page.getByRole('heading', { name: 'Management Decisions' })).toBeVisible();
  await expect(page.getByText(/DISPUTE FORUM|dispute/i).first()).toBeVisible();
});

test('counsel can prepare transaction inputs and generate a populated applicable package archive', async ({ page }) => {
  const counselEmail = `legal-counsel-${suffix()}@example.invalid`;
  const counselSecret = await createCounselUser(counselEmail);
  await signInCounsel(page, counselEmail, counselSecret);
  await page.goto('/lease-agreements');
  await expect(page.getByRole('heading', { name: 'Contract generation workspace' })).toBeVisible();
  await expect(page.getByText('Guided generation workflow')).toBeVisible();
  await page.locator('select[name="contractorId"]').selectOption({ index: 1 });
  await page.locator('select[name="programCode"]').selectOption('B_STANDARD');
  await page.getByRole('button', { name: 'Create draft' }).click();
  await page.waitForURL(/\/lease-agreements\/[0-9a-f-]+\/prepare/);
  const contractInstanceId = page.url().match(/\/lease-agreements\/([0-9a-f-]{36})\/prepare/)?.[1];
  if (!contractInstanceId) throw new Error('contract instance id missing from preparation redirect');
  // H0-R1/R2 artifact arrangement: generation verification fails closed until exactly one
  // active contractor financing-election artifact and a hash-verified transaction-scoped
  // TP-LP-048 matrix artifact exist. The fixture arranges the canonical non-blocking pair
  // exactly as a contractor-signed election plus counsel-approved matrix would present —
  // structure consistent with the equipment_group_in_house preparation input below.
  await migrationFixtureDb(async (db) => {
    const scope = await db.query<{ organization_id: string; contractor_id: string }>(`select organization_id, contractor_id from contract_instances where id=$1`, [contractInstanceId]);
    const user = await db.query<{ id: string }>(`select id from users where email='synthetic.owner@example.invalid' limit 1`);
    if (!scope.rows[0] || !user.rows[0]) throw new Error('artifact arrangement scope missing');
    await createCanonicalFinancingArtifacts(db, {
      organizationId: scope.rows[0].organization_id,
      contractInstanceId,
      contractorId: scope.rows[0].contractor_id,
      actorUserId: user.rows[0].id,
      structure: 'equipment_group_in_house',
      providerLegalName: 'Equipment Group LLC'
    });
  });
  await expect(page.getByRole('heading', { name: 'Guided transaction-specific contract preparation' })).toBeVisible();
  await expect(page.getByText('Structured field dictionary')).toBeVisible();
  await expect(page.getByLabel('Contract generation progress')).toBeVisible();
  await expect(page.getByText('Financing provider type').first()).toBeVisible();
  await expect(page.getByText('Related-party ownership/control summary')).toBeVisible();
  // C-2 canonical economics: financing charge is a derived fixed zero, never a management
  // input — the old 'Total financing charge dollars' input was removed by the compliance
  // remediation. The positive assertion is the visible canonical-economics derivation note.
  await expect(page.getByText(/Financing charge, financing rate, residual, and purchase-option amount are exactly zero/)).toBeVisible();
  await expect(page.getByText(/continue equipment payments directly/)).toBeVisible();
  await page.locator('select[name="financingProviderType"]').selectOption('equipment_group_in_house');
  await page.locator('input[name="lessorLegalName"]').fill('Equipment Group LLC');
  await page.locator('textarea[name="relatedPartyRelationshipSummary"]').fill('Synthetic Equipment Group common ownership/control matrix incomplete; execution blocked pending counsel.');
  await page.locator('select[name="tractorEquipmentUnitId"]').selectOption({ index: 1 });
  await page.locator('select[name="trailerEquipmentUnitId"]').selectOption({ index: 1 });
  const contractorEmailFallback = page.locator('input[name="contractorEmail"]');
  if ((await contractorEmailFallback.inputValue()) === '') await contractorEmailFallback.fill('synthetic.contractor@example.invalid');
  // C2A-R3 / C-2 fixture modernization: the preparation surface now requires the full
  // evidence-bound pre-signing material facts. Values mirror tests/unit/base-payload.ts.
  // Canonical arithmetic: weekly 650.00 x 104 weeks = 67,600.00 cash price; documented
  // acquisition basis 54,080.00 + exactly 25% markup amortizes exactly to zero residual.
  await page.locator('input[name="tractorEngineHours"]').fill('11200');
  await page.locator('input[name="tractorColor"]').fill('White');
  await page.locator('input[name="tractorPlateNumber"]').fill('SYNTHETIC-PLATE-IL-000');
  await page.locator('input[name="tractorLastPmDate"]').fill('2026-02-15');
  await page.locator('input[name="tractorLastPmMileage"]').fill('318000');
  await page.locator('input[name="firstSafetyComplianceEvidenceDueDate"]').fill('2026-06-30');
  await page.locator('input[name="tractorKnownDefectsSummary"]').fill('none documented at delivery — see TP-LP-014 condition report');
  await page.locator('input[name="factoryWarrantyStatus"]').fill('expired — no factory warranty remaining');
  await page.locator('input[name="extendedWarrantyCoverage"]').fill('none');
  await page.locator('input[name="possessionTransferDate"]').fill('2026-04-01');
  await page.locator('input[name="possessionTransferTimeOfDay"]').fill('09:00');
  await page.locator('input[name="possessionTransferLocation"]').fill('Synthetic Lessor yard, Joliet IL');
  await page.locator('input[name="uccFilingResponsibility"]').fill('Lessor files at Lessor expense; no filing-cost pass-through to Contractor');
  await page.locator('input[name="titleHoldingArrangement"]').fill('title held by Contractor with lien noted in favor of Lessor');
  await page.locator('input[name="illinoisTaxClassification"]').fill('motor vehicles required to be registered in Illinois — lease tax generally inapplicable per the structural addendum analysis; semitrailer status documented for the trailer unit');
  await page.locator('input[name="pmAInterval"]').fill('every 10,000 miles');
  await page.locator('input[name="pmBInterval"]').fill('every 25,000 miles');
  await page.locator('input[name="pmCInterval"]').fill('every 12 months');
  await page.locator('input[name="brakesServiceInterval"]').fill('inspected every PM-B service');
  await page.locator('input[name="tiresServiceInterval"]').fill('inspected every PM-A service');
  await page.locator('input[name="alignmentServiceInterval"]').fill('every 12 months or on documented tire-wear evidence');
  await page.locator('input[name="aftertreatmentDefServiceInterval"]').fill('inspected every PM-B service');
  await page.locator('input[name="coolingSystemServiceInterval"]').fill('inspected every PM-C service');
  await page.locator('input[name="fifthWheelServiceInterval"]').fill('lubricated and inspected every PM-B service');
  await page.locator('input[name="lightsServiceInterval"]').fill('inspected every PM-A service');
  await page.locator('input[name="mudflapsServiceInterval"]').fill('inspected every PM-A service');
  await page.locator('input[name="documentedVehiclePurchaseCostDollars"]').fill('54080.00');
  await page.locator('input[name="vehiclePurchaseEvidenceDate"]').fill('2026-03-01');
  await page.locator('input[name="vehiclePurchaseEvidenceReference"]').fill('SYNTHETIC-PURCHASE-INVOICE-0001');
  await page.locator('input[name="vehiclePurchaseEvidenceDocumentObjectId"]').fill('synthetic-evidence-object-0001');
  await page.locator('input[name="reconditioningEvidenceDate"]').fill('2026-03-05');
  await page.locator('input[name="reconditioningEvidenceReference"]').fill('SYNTHETIC-RECON-INVOICE-0001');
  await page.locator('input[name="reconditioningEvidenceDocumentObjectId"]').fill('synthetic-evidence-object-0002');
  await page.locator('input[name="valuationProviderOrSource"]').fill('Synthetic Valuation Service');
  await page.locator('input[name="valuationDate"]').fill('2026-03-02');
  await page.locator('input[name="valuationAmountDollars"]').fill('59000.00');
  await page.locator('input[name="valuationDocumentObjectId"]').fill('synthetic-evidence-object-0003');
  await page.locator('textarea[name="contractualDeadlines"]').fill(['payment_due|2026-04-15|First regular weekly payment due after startup deferral', 'title_submission_deadline|2028-04-15|Lessor-controlled title submission after cleared final payment', 'escrow_refund_deadline|2028-05-15|Final escrow/refund accounting completion deadline'].join('\n'));
  // Trailer-interchange applicability is program-derived canonically (B_STANDARD is a
  // trailer program): TP-LP-013 applies regardless of any management checkbox, and the
  // contractor-selected independent trailer owner/lessor identity is pre-signing material.
  // The flow exercises the interchange-only path: the rental election stays off (the rental
  // variant would additionally require payment-method, term, and substitution-procedure
  // facts), but the owner/lessor identity remains required under program-derived applicability.
  await page.locator('input[name="trailerRentalElection"]').uncheck();
  await page.locator('input[name="trailerOwnerLessorLegalName"]').fill('Independent Trailer Leasing Co LLC');
  await page.locator('input[name="trailerOwnerLessorAddress"]').fill('4550 Trailer Way, Joliet, IL 60436');
  await page.locator('input[name="trailerOwnerLessorEmail"]').fill('lessor@independent-trailer.example.com');
  await page.getByRole('button', { name: 'Validate and save transaction input' }).click();
  await expect(page.getByText('Transaction input validated and saved.')).toBeVisible();
  await page.getByRole('button', { name: 'Generate populated applicable package' }).click();
  await page.waitForURL(/\/lease-agreements\?assembled=[0-9a-f-]{36}/);
  const packageWitness = await systemDb(async (db) => db.query<{
    assembly_id: string;
    document_count: number;
    manifest_document_count: number;
    generated_document_count: number;
    package_size_bytes: string;
    package_sha256: string;
    package_document_id: string;
  }>(
    `select cpa.id assembly_id,
       coalesce((cpa.manifest->>'document_count')::integer,0) document_count,
       coalesce(jsonb_array_length(cpa.manifest->'documents'),0) manifest_document_count,
       (select count(*)::integer from contract_generated_documents cgd where cgd.package_assembly_id=cpa.id and cgd.organization_id=cpa.organization_id) generated_document_count,
       d.size_bytes::text package_size_bytes,
       d.sha256 package_sha256,
       d.id package_document_id
      from contract_package_assemblies cpa
      join document_objects d on d.id=cpa.package_document_id and d.organization_id=cpa.organization_id
      where cpa.contract_instance_id=$1
      order by cpa.created_at desc
      limit 1`,
    [contractInstanceId]
  ));
  const witness = packageWitness.rows[0];
  if (!witness) throw new Error('generated contract package assembly witness missing');
  const documentCount = witness.document_count;
  expect(documentCount).toBeGreaterThan(0);
  expect(witness.manifest_document_count).toBe(documentCount);
  expect(witness.generated_document_count).toBe(documentCount);
  expect(Number(witness.package_size_bytes)).toBeGreaterThan(0);
  expect(witness.package_sha256).toMatch(/^[0-9a-f]{64}$/);
  await expect(page.getByText(/Synthetic transaction-specific contract package assembled/)).toBeVisible();
  await expect(page.getByText(new RegExp(`with ${documentCount} applicable populated documents`))).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.locator(`a[href="/api/documents/${witness.package_document_id}/download"]`).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe(`transaction-contract-package-${contractInstanceId}.zip`);
  const archive = await JSZip.loadAsync(await readFile(await download.path()));
  const manifestEntry = archive.file('manifest.json');
  if (!manifestEntry) throw new Error('generated contract package archive manifest missing');
  const archiveManifest = JSON.parse(await manifestEntry.async('string')) as { document_count?: number; documents?: unknown[] };
  expect(archiveManifest.document_count).toBe(documentCount);
  expect(archiveManifest.documents).toHaveLength(documentCount);
  const artifactNames = Object.keys(archive.files).filter((name) => !archive.files[name]!.dir);
  expect(artifactNames).toHaveLength((documentCount * 3) + 1);
  expect(artifactNames.filter((name) => name.endsWith('.html'))).toHaveLength(documentCount);
  expect(artifactNames.filter((name) => name.endsWith('.docx'))).toHaveLength(documentCount);
  expect(artifactNames.filter((name) => name.endsWith('.pdf'))).toHaveLength(documentCount);
  for (const artifactName of artifactNames) {
    expect((await archive.files[artifactName]!.async('uint8array')).byteLength).toBeGreaterThan(0);
  }
});
