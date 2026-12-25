import { expect, test, type Page } from '@playwright/test';
import bcrypt from 'bcryptjs';
import '../load-env-helper';
import { migrationFixtureDb } from '../../scripts/fixture-db';
import { suffix } from '../unit/helpers';
import { createGeneratedSignatureFixture } from '../unit/legal-signature-fixture';

const contractorEmail = 'synthetic.contractor1@example.invalid';
const contractorLegalName = 'Synthetic Contractor 1 LLC';

function password() {
  const value = process.env.E2E_OWNER_PASSWORD;
  if (!value) throw new Error('E2E_OWNER_PASSWORD is required');
  return value;
}

async function signInContractor(page: Page, email: string) {
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password());
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/\/portal/);
}

async function arrangeContractorPortalPassword(email: string) {
  const hash = await bcrypt.hash(password(), 10);
  await migrationFixtureDb(async (db) => db.query(`update users set password_hash=$2,status='active',mfa_required=false where email=$1`, [email, hash]));
}

async function createPostedSettlementFixture(tag: string, contractorLegalNameOverride?: string) {
  return migrationFixtureDb(async (db) => {
    const organizationId = (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id;
    const contractor = await db.query<{ id: string }>(
      `select id from contractors where organization_id=$1 and legal_name=$2`,
      [organizationId, contractorLegalNameOverride ?? contractorLegalName]
    );
    if (!contractor.rows[0]) throw new Error(`seeded contractor missing: ${contractorLegalNameOverride ?? contractorLegalName}`);
    const contractorId = contractor.rows[0]!.id;
    const contract = await db.query<{ id: string }>(
      `select id from contract_instances where organization_id=$1 and contractor_id=$2 order by created_at limit 1`,
      [organizationId, contractorId]
    );
    const owner = await db.query<{ id: string }>(`select id from users where email='synthetic.owner@example.invalid' limit 1`);
    const statement = await db.query<{ id: string }>(
      `insert into settlement_statements(organization_id,contractor_id,contract_instance_id,period_start,period_end,status,gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,source_type,source_reference,prepared_by,payment_due_date,synthetic)
       values($1,$2,$3,date '2027-01-04',date '2027-01-10','posted',725000,125000,850000,50000,800000,'synthetic_freight',$4,$5,date '2027-01-25',true) returning id`,
      [organizationId, contractorId, contract.rows[0]?.id ?? null, `portal-view-${tag}`, owner.rows[0]?.id ?? null]
    );
    const statementId = statement.rows[0]!.id;
    await db.query(
      `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,source_reference,contractual_basis,waterfall_tier)
       values
        ($1,$2,'linehaul_revenue','Linehaul settlement compensation',725000,$3,'approved freight control total',null),
        ($1,$2,'accessorial_pass_through','Accessorial pass-through compensation',125000,$3,'approved freight control total',null),
        ($1,$2,'maintenance_reserve_contribution','Maintenance reserve contribution',-50000,$3,'signed maintenance reserve election','mileage_based_reserves')`,
      [organizationId, statementId, `portal-view-${tag}`]
    );
    await db.query(
      `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic,settlement_statement_id)
       values($1,$2,$3,'synthetic',$4,date '2026-12-09',725000,125000,2200,180,date '2026-12-09','approved_for_settlement',true,$5)`,
      [organizationId, contractorId, contract.rows[0]?.id ?? null, `PORTAL-FREIGHT-${tag}`, statementId]
    );
    return { organizationId, contractorId, statementId, tag };
  });
}

test.setTimeout(120_000);

test('contractor portal settlement list navigates to the scoped statement document', async ({ page }) => {
  const tag = suffix();
  const fixture = await createPostedSettlementFixture(tag);
  await arrangeContractorPortalPassword(contractorEmail);
  await signInContractor(page, contractorEmail);

  await page.goto('/portal');
  await expect(page.getByRole('heading', { name: 'Contractor Portal' })).toBeVisible();

  const settlementsRegion = page.locator('#settlements');
  await expect(settlementsRegion.getByText('2027-01-04 – 2027-01-10')).toBeVisible();
  await expect(settlementsRegion.locator('tr', { hasText: '2027-01-04 – 2027-01-10' })).toContainText('posted');
  await expect(settlementsRegion.locator('tr', { hasText: '2027-01-04 – 2027-01-10' })).toContainText('$8,000.00');

  await settlementsRegion.getByRole('link', { name: '2027-01-04 – 2027-01-10' }).click();
  await expect(page).toHaveURL(new RegExp(`/portal/settlements/${fixture.statementId}`));
  await expect(page.getByRole('heading', { name: 'Contractor Settlement Statement' })).toBeVisible();
  await expect(page.getByText(contractorLegalName)).toBeVisible();
  await expect(page.getByText('posted').first()).toBeVisible();
  await expect(page.getByText('Payment due: 2027-01-25')).toBeVisible();

  await expect(page.getByRole('heading', { name: 'Compensation' })).toBeVisible();
  await expect(page.getByText('Linehaul settlement compensation')).toBeVisible();
  await expect(page.getByText('Accessorial pass-through compensation')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Deductions and contractor-owned reserve contributions' })).toBeVisible();
  await expect(page.getByText('Maintenance reserve contribution')).toBeVisible();
  await expect(page.getByText('signed maintenance reserve election')).toBeVisible();

  await expect(page.getByRole('heading', { name: 'Freight control totals' })).toBeVisible();
  await expect(page.getByText(`PORTAL-FREIGHT-${tag}`)).toBeVisible();
  await expect(page.getByText('Net settlement:')).toBeVisible();
  await expect(page.getByText('$8,000.00').last()).toBeVisible();
});

test('contractor portal settlement statement fails closed for foreign and malformed identifiers', async ({ page }) => {
  const foreign = await createPostedSettlementFixture(`foreign-${suffix()}`, 'Synthetic Contractor 2 LLC');
  await arrangeContractorPortalPassword(contractorEmail);
  await signInContractor(page, contractorEmail);

  await page.goto(`/portal/settlements/${foreign.statementId}`);
  await expect(page.getByText(/404|not found/i).first()).toBeVisible();

  await page.goto('/portal/settlements/not-a-uuid');
  await expect(page.getByText(/404|not found/i).first()).toBeVisible();

  await page.goto(`/portal/settlements/${crypto.randomUUID()}`);
  await expect(page.getByText(/404|not found/i).first()).toBeVisible();
});

test('agreements completion progress counts executed optional documents in neither numerator nor percent overflow', async ({ page }) => {
  const organizationId = await migrationFixtureDb(async (db) => (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id);
  const fixture = await migrationFixtureDb(async (db) => createGeneratedSignatureFixture(db, organizationId, { contractorEmail }));
  const counts = await migrationFixtureDb(async (db) => {
    // Execution-reconciliation-gate fixture modernization: the gate correctly refuses bare
    // state flips into execution semantics — evidence must exist first. Arrange the valid
    // manual-execution chain (verified review + executed-document evidence) exactly as a
    // production wet-signature execution would present, then flip. Enforcement unchanged.
    const target = await db.query<{ id: string }>(
      `select rdi.id from legal_required_document_instances rdi join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
        where rdi.organization_id=$1 and rdi.workflow_instance_id=$2 and me.required_status <> 'internal_only' and rdi.state not in ('fully_executed','executed_copy_delivered') order by rdi.id limit 1`,
      [organizationId, fixture.workflow_instance_id]
    );
    const targetId = target.rows[0]!.id;
    // Separation-of-duties arrangement: verification requires an independent reviewer —
    // the submitter and reviewer must be distinct users (enforcement correct; arrange both).
    // Membership-scoped arrangement: the submitter must be an active member of the
    // fixture organization (fresh-seed databases order users differently across orgs —
    // a global users-table ordering is not a membership guarantee).
    const submitter = await db.query<{ id: string }>(
      `select u.id from users u join organization_memberships om on om.user_id=u.id where om.organization_id=$1 and om.membership_status='active' order by u.created_at limit 2`,
      [organizationId]
    );
    const reviewerId = submitter.rows[1]!.id;
    await db.query(
      `insert into manual_execution_records(organization_id,workflow_instance_id,required_document_instance_id,execution_method,submitted_by_user_id,verification_status,reviewer_user_id,verified_at,verification_notes,evidence)
       values($1,$2,$3,'wet_signature',$4,'verified',$5,now(),'synthetic e2e arrangement verification','{}'::jsonb)`,
      [organizationId, fixture.workflow_instance_id, targetId, submitter.rows[0]!.id, reviewerId]
    );
    await db.query(
      `insert into executed_legal_documents(organization_id,workflow_instance_id,required_document_instance_id,execution_method,executed_pdf_sha256,execution_evidence,fully_executed_at,nonbinding_synthetic)
       values($1,$2,$3,'wet_signature',repeat('c',64),'{}'::jsonb,now(),true)`,
      [organizationId, fixture.workflow_instance_id, targetId]
    );
    await db.query(
      `update legal_required_document_instances set requirement_status='optional',state='fully_executed',updated_at=now()
        where organization_id=$1 and id=$2`,
      [organizationId, targetId]
    );
    const result = await db.query<{ required: string; completed: string }>(
      `select count(*) filter(where rdi.requirement_status='required' and me.required_status <> 'internal_only')::text required,
        count(*) filter(where rdi.requirement_status='required' and rdi.state in ('fully_executed','executed_copy_delivered') and me.required_status <> 'internal_only')::text completed
       from legal_required_document_instances rdi join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
       where rdi.organization_id=$1 and rdi.workflow_instance_id=$2`,
      [organizationId, fixture.workflow_instance_id]
    );
    return result.rows[0]!;
  });
  expect(Number(counts.completed)).toBeLessThanOrEqual(Number(counts.required));
  await arrangeContractorPortalPassword(contractorEmail);
  await signInContractor(page, contractorEmail);
  await page.goto('/portal/agreements');
  await expect(page.getByText(`${counts.completed} of ${counts.required} required documents completed`)).toBeVisible();
});
