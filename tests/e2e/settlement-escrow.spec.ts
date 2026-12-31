import { expect, test, type Browser, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import bcrypt from 'bcryptjs';
import '../load-env-helper';
import { arrangeStepUpEvidenceForUser } from './step-up-arrangement';
import { systemDb } from '../../lib/db';
import { migrationFixtureDb } from '../../scripts/fixture-db';
import { encryptSecret } from '../../lib/crypto';
import { generateTotpCode, generateTotpSecret } from '../../lib/mfa';
import { suffix, mirrorContractTransactionInputs } from '../unit/helpers';
import { createAncillaryConsentFixture } from '../unit/ancillary-consent-test-helper';

const ownerEmail = 'synthetic.owner@example.invalid';
const arrangedTotpSecrets = new Map<string, string>();

function password() {
  const value = process.env.E2E_OWNER_PASSWORD;
  if (!value) throw new Error('E2E_OWNER_PASSWORD is required');
  return value;
}

async function signIn(page: Page, email: string) {
  let secret = arrangedTotpSecrets.get(email);
  if (!secret && email === ownerEmail) {
    const arrangedSecret = generateTotpSecret();
    secret = arrangedSecret;
    await migrationFixtureDb(async (db) => {
      await db.query(
        `insert into mfa_enrollments(user_id,secret_ciphertext,confirmed_at,disabled_at,last_otp_step)
         select id,$2,now(),null,null from users where email=$1
         on conflict(user_id) do update set secret_ciphertext=excluded.secret_ciphertext,confirmed_at=excluded.confirmed_at,disabled_at=null,last_otp_step=null`,
        [email, encryptSecret(arrangedSecret)]
      );
      await db.query(`update users set mfa_enabled=true where email=$1`, [email]);
    });
    arrangedTotpSecrets.set(email, arrangedSecret);
  }
  if (!secret) throw new Error(`confirmed MFA enrollment missing for ${email}`);
  await migrationFixtureDb(async (db) => db.query(`update mfa_enrollments set last_otp_step=null where user_id=(select id from users where email=$1)`, [email]));
  await arrangeStepUpEvidenceForUser(email);
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password());
  await page.locator('input[name="otp"]').fill(generateTotpCode(secret));
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/\/(dashboard|contractors|equipment|lease-agreements|ownership-progress|profitability|settlements|escrow-reserves|operating-kpis|compliance|disputes|legal-documents|reports|integrations|administration|portal)(\?|$)/);
}

async function signInContractor(page: Page, email: string) {
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password());
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/\/portal/);
}

async function createPrivilegedUser(email: string, role = 'company_owner') {
  const organizationId = await systemDb(async (db) => (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id);
  const secret = generateTotpSecret();
  arrangedTotpSecrets.set(email, secret);
  const hash = await bcrypt.hash(password(), 10);
  await migrationFixtureDb(async (db) => {
    const user = await db.query<{ id: string }>(`insert into users(email,full_name,password_hash,status,mfa_required,mfa_enabled) values($1,$2,$3,'active',true,true) returning id`, [email, `Synthetic privileged ${email}`, hash]);
    await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [organizationId, user.rows[0]!.id]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`, [organizationId, user.rows[0]!.id, role]);
    await db.query(`insert into mfa_enrollments(user_id,secret_ciphertext,confirmed_at) values($1,$2,now())`, [user.rows[0]!.id, encryptSecret(secret)]);
  });
}

async function createSyntheticContract(contractorName: string, openingPosterEmail: string) {
  const portalEmail = `${contractorName.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@example.invalid`;
  const portalPasswordHash = await bcrypt.hash(password(), 10);
  return migrationFixtureDb(async (db) => {
    const organizationId = (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id;
    const contractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`, [organizationId, contractorName]);
    const source = await db.query<{ id: string; config_version_id: string; contract_package_version: string }>(`select id,config_version_id,contract_package_version from contract_instances where organization_id=$1 and program_option_code='B_STANDARD' order by created_at limit 1`, [organizationId]);
    const portalUser = await db.query<{ id: string }>(
      `insert into users(email,full_name,password_hash,status,mfa_required) values($1,$2,$3,'active',false) returning id`,
      [portalEmail, `${contractorName} Portal User`, portalPasswordHash]
    );
    await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2)', [organizationId, portalUser.rows[0]!.id]);
    await db.query(
      `insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'contractor','organization',$1)`,
      [organizationId, portalUser.rows[0]!.id]
    );
    await db.query(
      `insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`,
      [organizationId, contractor.rows[0]!.id, portalUser.rows[0]!.id]
    );
    const contract = await db.query<{ id: string }>(
      `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,program_option_code,synthetic)
       values($1,$2,$3,$4,'synthetic_development_contract','draft','B_STANDARD',true) returning id`,
      [organizationId, contractor.rows[0]!.id, source.rows[0]!.config_version_id, source.rows[0]!.contract_package_version]
    );
    await mirrorContractTransactionInputs(db, organizationId, source.rows[0]!.id, contract.rows[0]!.id, contractor.rows[0]!.id);
    await db.query(`insert into escrow_accounts(organization_id,contractor_id,account_type,synthetic) values($1,$2,'maintenance_reserve',true)`, [organizationId, contractor.rows[0]!.id]);
    const account = await db.query<{ id: string }>(`select id from escrow_accounts where organization_id=$1 and contractor_id=$2`, [organizationId, contractor.rows[0]!.id]);
    const deposit = await db.query<{ id: string }>(`insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,synthetic) values($1,$2,date '2026-01-01',1,'deposit',100000,100000,0,'Synthetic opening principal for workflow test',true) returning id`, [organizationId, account.rows[0]!.id]);
    const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
    const users = await db.query<{ email: string; id: string }>(`select email::text,id from users where email in ('synthetic.owner@example.invalid','synthetic.controller@example.invalid','synthetic.accounting@example.invalid')`);
    const owner = users.rows.find((row) => row.email === 'synthetic.owner@example.invalid')!.id;
    const controller = users.rows.find((row) => row.email === 'synthetic.controller@example.invalid')!.id;
    const accounting = users.rows.find((row) => row.email === 'synthetic.accounting@example.invalid')!.id;
    const accountFor = async (code: string) => (await db.query<{ id: string }>(`select la.id from ledger_accounts la join chart_of_accounts ca on ca.id=la.chart_account_id and ca.organization_id=la.organization_id where la.organization_id=$1 and la.legal_entity_id=$2 and ca.code=$3 limit 1`, [organizationId, entity.rows[0]!.id, code])).rows[0]!.id;
    const period = await db.query<{ id: string }>(`select id from accounting_periods where organization_id=$1 and legal_entity_id=$2 and period_start<=date '2026-01-01' and period_end>=date '2026-01-01' and status='open' limit 1`, [organizationId, entity.rows[0]!.id]);
    const batch = await db.query<{ id: string }>(`insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic) values($1,$2,'escrow_opening_balance',$3,'approved',$4,$5,true) returning id`, [organizationId, entity.rows[0]!.id, `workflow-opening-${deposit.rows[0]!.id}`, accounting, controller]);
    const cash = await accountFor('1000');
    const escrowPrincipal = await accountFor('2120');
    await db.query(`select post_journal_entry($1,$2,$3,$4,date '2026-01-01',$5,$6::jsonb,$7,null)`, [organizationId, entity.rows[0]!.id, batch.rows[0]!.id, period.rows[0]!.id, 'Synthetic workflow reserve opening principal', JSON.stringify([
      { ledger_account_id: cash, debit_cents: 100000, credit_cents: 0, memo: 'Synthetic cash funding of contractor escrow principal' },
      { ledger_account_id: escrowPrincipal, contractor_id: contractor.rows[0]!.id, debit_cents: 0, credit_cents: 100000, memo: 'Contractor-owned maintenance-reserve principal liability' }
    ]), (await db.query<{ id: string }>(`select id from users where email=$1`, [openingPosterEmail])).rows[0]!.id]);
    return { contractorId: contractor.rows[0]!.id, contractId: contract.rows[0]!.id, portalEmail };
  });
}

async function createAncillarySettlementCharges(contractorId: string, tag: string) {
  return migrationFixtureDb(async (db) => {
    const organizationId = (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id;
    const ownerId = (await db.query<{ id: string }>(`select id from users where email='synthetic.owner@example.invalid' limit 1`)).rows[0]!.id;
    const createCharge = async (key: string, entityName: string, category: string, chargeCents: number, governmentCents: number, commercialCents: number, directCostCents: number) => {
      const entityId = (await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name=$2 limit 1`, [organizationId, entityName])).rows[0]!.id;
      const service = await db.query<{ id: string }>(
        `insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,required_legal_approval,legal_approval_status,active,management_approved_by,management_approved_at,contractor_display_price_cents,contractor_display_billing_frequency,revenue_classification,synthetic)
         values($1,$2,$3,$4,'Synthetic settlement accounting integration service',$5,false,'not_required',true,$6,now(),$7,'per_transaction','commercial_revenue',true) returning id`,
        [organizationId, `${key}-${tag}`, `Synthetic ${key} ${tag}`, category, entityId, ownerId, chargeCents]
      );
      const version = await db.query<{ id: string }>(
        `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,actual_cost_cents,government_fee_cents,contractor_price_cents,billing_frequency,terms_summary,version_hash,approved_by,approved_at)
         values($1,$2,1,date '2026-01-01','approved_for_modeling',$3,$4,$5,'per_transaction','synthetic accounting fixture',$6,$7,now()) returning id`,
        [organizationId, service.rows[0]!.id, directCostCents, governmentCents, chargeCents, `vh-${key}-${tag}`, ownerId]
      );
      const consent = await createAncillaryConsentFixture(db, { organizationId, contractorId, serviceId: service.rows[0]!.id, priceVersionId: version.rows[0]!.id, submittedBy: ownerId, tag: `${key}-${tag}` });
      const election = await db.query<{ id: string }>(
        `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,eligibility_status,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
         values($1,$2,$3,$4,'elected_pending_activation',true,'verified',$5,$6,$7::jsonb,$8,$9,true) returning id`,
        [organizationId, contractorId, service.rows[0]!.id, version.rows[0]!.id, consent.evidenceReferenceId, consent.termsHash, JSON.stringify(consent.termsPayload), consent.termsCanonical, consent.requestKey]
      );
      await db.query(
        `update contractor_service_elections set status='active' where organization_id=$1 and id=$2`,
        [organizationId, election.rows[0]!.id]
      );
      const charge = await db.query<{ id: string }>(
        `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,government_fee_cents,premium_reimbursement_cents,commercial_revenue_cents,direct_cost_cents,status,contractual_basis,synthetic)
         values($1,$2,$3,$4,$5,$6,date '2026-12-11',$7,$8,0,$9,$10,'authorized','Synthetic written optional-service authorization for accounting integration test',true) returning id`,
        [organizationId, election.rows[0]!.id, contractorId, service.rows[0]!.id, entityId, `ANC-${key}-${tag}`, chargeCents, governmentCents, commercialCents, directCostCents]
      );
      return charge.rows[0]!.id;
    };
    const carrierChargeId = await createCharge('carrier-permit', 'Truck Provider LLC', 'compliance_permit', 3000, 500, 2500, 1000);
    const externalChargeId = await createCharge('external-maintenance', 'GFS Truck & Trailer Repair LLC', 'maintenance', 10000, 0, 8000, 6000);
    return { carrierChargeId, externalChargeId };
  });
}

test.setTimeout(600_000);

test('synthetic settlement posts through three-person separation and escrow workflow calculates provisional interest', async ({ page, browser }) => {
  const tag = suffix();
  const contractorName = `Settlement Workflow ${tag} LLC`;
  // Personas follow the ratified AP-W1 enumeration: freight/draft/escrow-verification are
  // accounting-plane (settlement.import/draft AC-only; escrow.verify_interest/reconcile AC+FC),
  // approval/correction are financial_controller. Owner-omnipotence arrangement is dead
  // authority — the test's three-person separation now matches canon rather than masking it.
  // Personas arrange BEFORE the contract because the escrow-opening journal post requires a
  // third distinct ledger.post-holding actor — the opening batch is prepared by
  // synthetic.accounting and approved by synthetic.controller, so the poster persona (AC,
  // distinct from both) executes the post per correct SoD enforcement.
  const drafterEmail = `settlement-drafter-${tag}@example.invalid`;
  const approverEmail = `settlement-approver-${tag}@example.invalid`;
  const posterEmail = `settlement-poster-${tag}@example.invalid`;
  const correctorEmail = `settlement-corrector-${tag}@example.invalid`;
  await createPrivilegedUser(drafterEmail, 'accounting');
  await createPrivilegedUser(approverEmail, 'financial_controller');
  await createPrivilegedUser(posterEmail, 'accounting');
  await createPrivilegedUser(correctorEmail, 'financial_controller');
  // Correction is dual-plane by convergent design: settlement.correct = financial_controller
  // (0264) while the embedded reversal journal requires ledger.post = accounting (0269), and
  // no single role holds both. The corrector principal therefore wears both hats — distinct
  // from the poster principal, which is what the SoD enforcement actually binds.
  await migrationFixtureDb(async (db) => {
    const organizationId = (await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`)).rows[0]!.id;
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) select $1,id,'accounting','organization',$1 from users where email=$2 on conflict do nothing`, [organizationId, correctorEmail]);
  });
  const contract = await createSyntheticContract(contractorName, posterEmail);
  const ancillaryCharges = await createAncillarySettlementCharges(contract.contractorId, tag);

  await signIn(page, drafterEmail);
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
  await page.waitForURL(/freight=[0-9a-f-]{36}/);
  await expect(page.getByText('Synthetic freight transaction recorded for settlement review.')).toBeVisible();

  const draftForm = page.locator('form:has(input[name="periodStart"])');
  await draftForm.locator('select[name="contractorId"]').selectOption({ label: contractorName });
  await draftForm.locator('select[name="contractInstanceId"]').selectOption({ label: `${contractorName} — Standard rental` });
  await draftForm.locator('input[name="periodStart"]').fill('2026-12-10');
  await draftForm.locator('input[name="periodEnd"]').fill('2026-12-16');
  await draftForm.locator('input[name="maintenanceReserveContributionCents"]').fill('10000');
  await draftForm.locator('input[name="maintenanceReserveBasis"]').fill('Synthetic maintenance reserve authorization');
  await draftForm.locator('input[name="iftaAdministrationChargeCents"]').fill('923');
  await draftForm.locator('input[name="iftaAdministrationBasis"]').fill('Synthetic IFTA enrollment/version disclosure');
  await draftForm.locator('input[name="supplementalInsuranceChargeCents"]').fill('7958');
  await draftForm.locator('input[name="supplementalInsuranceBasis"]').fill('Synthetic voluntary physical damage enrollment pending activation');
  await draftForm.locator('select[name="authorizedDeductionProtectionClass"]').selectOption('carrier_controlled_market_driven');
  await draftForm.locator('select[name="adjustmentDebitProtectionClass"]').selectOption('carrier_controlled_market_driven');
  await draftForm.getByRole('button', { name: 'Create draft' }).click();
  await page.waitForURL(/draft=[0-9a-f-]{36}/);
  await expect(page.getByText('Synthetic settlement draft created and reconciled to source freight.')).toBeVisible();
  await expect(page.locator('tr', { hasText: contractorName }).first()).toContainText('draft');
  const settlementSearch = page.getByLabel('Search Settlement statements');
  await settlementSearch.fill('no matching synthetic settlement');
  await expect(page.getByText(/no match in the first \d+ of \d+ organizational records/)).toBeVisible();
  await settlementSearch.fill(contractorName);
  await expect(page.locator('tr', { hasText: contractorName }).first()).toContainText('draft');
  await page.getByLabel('Sort Settlement statements').selectOption({ label: 'Sort: Net' });

  const approverContext = await browser.newContext();
  const approverPage = await approverContext.newPage();
  await signIn(approverPage, approverEmail);
  await approverPage.goto('/settlements');
  await approverPage.locator('tr', { hasText: contractorName }).first().getByRole('button', { name: 'Approve' }).click();
  await approverPage.waitForURL(/approved=[0-9a-f-]{36}/);
  await expect(approverPage.getByText('Settlement approved.')).toBeVisible();
  await approverContext.close();

  const posterContext = await browser.newContext();
  const posterPage = await posterContext.newPage();
  await signIn(posterPage, posterEmail);
  await posterPage.goto('/settlements');
  await posterPage.locator('tr', { hasText: contractorName }).first().getByRole('button', { name: 'Post ledger' }).click();
  await posterPage.waitForURL(/posted=[0-9a-f-]{36}/);
  await expect(posterPage.getByText('Settlement posted to the balanced synthetic ledger.')).toBeVisible();
  await expect(posterPage.locator('tr', { hasText: contractorName }).first()).toContainText('posted');
  await expect(posterPage.getByText('settlement_journal_control').first()).toBeVisible();
  await posterPage.locator('tr', { hasText: contractorName }).first().getByRole('link', { name: 'View statement' }).click();
  await expect(posterPage.getByRole('heading', { name: 'Contractor Settlement Statement' })).toBeVisible();
  await expect(posterPage.getByText('Deductions and contractor-owned reserve contributions')).toBeVisible();
  await expect(posterPage.getByText('IFTA administration service charge')).toBeVisible();
  await expect(posterPage.getByText('Optional supplemental insurance charge')).toBeVisible();
  await expect(posterPage.getByText('Synthetic carrier-permit')).toBeVisible();
  await expect(posterPage.getByText('Synthetic external-maintenance')).toBeVisible();
  const ancillaryLedger = await systemDb(async (db) => ({
    charges: await db.query<{ id: string; status: string; journal_entry_id: string | null }>(`select id,status,journal_entry_id::text from ancillary_service_charge_events where id=any($1::uuid[]) order by invoice_number`, [[ancillaryCharges.carrierChargeId, ancillaryCharges.externalChargeId]]),
    settlementLines: await db.query<{ code: string; credit: string }>(`select ca.code,sum(jl.credit_cents)::text credit from journal_lines jl join journal_entries je on je.id=jl.journal_entry_id and je.organization_id=jl.organization_id join settlement_statements ss on ss.journal_entry_id=je.id and ss.organization_id=je.organization_id join ledger_accounts la on la.id=jl.ledger_account_id and la.organization_id=jl.organization_id join chart_of_accounts ca on ca.id=la.chart_account_id and ca.organization_id=la.organization_id where ss.contractor_id=$1 and ca.code in ('2230','2300') group by ca.code`, [contract.contractorId]),
    recognition: await db.query<{ entity_name: string; code: string; debit: string; credit: string }>(`select le.legal_name entity_name,ca.code,sum(jl.debit_cents)::text debit,sum(jl.credit_cents)::text credit from journal_lines jl join journal_entries je on je.id=jl.journal_entry_id and je.organization_id=jl.organization_id join legal_entities le on le.id=je.legal_entity_id and le.organization_id=je.organization_id join ledger_accounts la on la.id=jl.ledger_account_id and la.organization_id=jl.organization_id join chart_of_accounts ca on ca.id=la.chart_account_id and ca.organization_id=la.organization_id where je.memo like 'Ancillary revenue recognition for synthetic settlement%' and je.id in (select journal_entry_id from ancillary_service_charge_events where id=any($1::uuid[]) and journal_entry_id is not null) and ca.code in ('1200','2230','4200') group by le.legal_name,ca.code order by le.legal_name,ca.code`, [[ancillaryCharges.carrierChargeId, ancillaryCharges.externalChargeId]])
  }));
  expect(ancillaryLedger.charges.rows.map((row) => [row.status, Boolean(row.journal_entry_id)])).toEqual([['settled', true], ['settled', true]]);
  expect(Object.fromEntries(ancillaryLedger.settlementLines.rows.map((row) => [row.code, row.credit]))).toEqual({ '2230': '3000', '2300': '10000' });
  expect(ancillaryLedger.recognition.rows.map((row) => [row.entity_name, row.code, row.debit, row.credit])).toEqual([
    ['GFS Truck & Trailer Repair LLC', '1200', '8000', '0'],
    ['GFS Truck & Trailer Repair LLC', '4200', '0', '8000'],
    ['Truck Provider LLC', '2230', '2500', '0'],
    ['Truck Provider LLC', '4200', '0', '2500']
  ]);

  const postedSettlement = await systemDb(async (db) => db.query<{ id: string; status: string }>(
    `select id,status from settlement_statements where contractor_id=$1 order by created_at desc limit 1`,
    [contract.contractorId]
  ));
  expect(postedSettlement.rows[0]?.status).toBe('posted');
  const contractorPortalContext = await browser.newContext();
  const contractorPortalPage = await contractorPortalContext.newPage();
  await signInContractor(contractorPortalPage, contract.portalEmail);
  await contractorPortalPage.goto('/portal');
  await contractorPortalPage.getByRole('link', { name: /2026-12-10\s*–\s*2026-12-16/ }).click();
  await expect(contractorPortalPage).toHaveURL(new RegExp(`/portal/settlements/${postedSettlement.rows[0]!.id}$`));
  await expect(contractorPortalPage.getByRole('heading', { name: 'Contractor Settlement Statement' })).toBeVisible();
  await expect(contractorPortalPage.getByText(contractorName).first()).toBeVisible();
  await expect(contractorPortalPage.getByText(`E2E-FREIGHT-${tag}`)).toBeVisible();
  await expect(contractorPortalPage.getByRole('columnheader', { name: 'Freight record' })).toBeVisible();
  await expect(contractorPortalPage.getByRole('rowheader', { name: new RegExp(`E2E-FREIGHT-${tag}`) })).toBeVisible();
  await expect(contractorPortalPage.getByRole('columnheader', { name: 'Documented basis' })).toBeVisible();
  await expect(contractorPortalPage.getByRole('heading', { name: 'Settlement summary' })).toBeVisible();
  const freightTable = contractorPortalPage.locator('table', { hasText: `E2E-FREIGHT-${tag}` });
  await expect(freightTable.locator('caption')).toHaveText('Freight control totals');
  await expect(contractorPortalPage.locator('table caption')).toHaveText([
    'Compensation lines',
    'Deduction and contractor-owned reserve lines',
    'Protected floor waterfall proof rows',
    'Originated protected floor deferrals',
    'Originated negative balance obligations',
    'Negative balance recovery applications',
    'Protected floor recoupments',
    'Freight control totals'
  ]);
  // 35 column headers: pre-wave 26 + wave disclosure surfaces (originated
    // negative-balance obligations 6 + recovery applications 3) — contractor-visible
    // election-effect evidence deliberately additive at the protection surface.
    await expect(contractorPortalPage.locator('thead th[scope="col"]')).toHaveCount(35);
  await expect(freightTable.locator('thead th').first()).toHaveAttribute('scope', 'col');
  await contractorPortalPage.setViewportSize({ width: 390, height: 844 });
  await contractorPortalPage.reload();
  await expect(contractorPortalPage.getByRole('heading', { name: 'Contractor Settlement Statement' })).toBeVisible();
  await contractorPortalPage.waitForLoadState('networkidle');
  const portalOverflow = await contractorPortalPage.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(portalOverflow, 'contractor portal settlement mobile horizontal overflow').toBeLessThanOrEqual(1);
  const portalAccessibility = await new AxeBuilder({ page: contractorPortalPage }).analyze();
  expect(portalAccessibility.violations.filter((violation) => ['serious', 'critical'].includes(violation.impact ?? ''))).toEqual([]);
  await contractorPortalContext.close();
  await posterContext.close();

  const correctorContext = await browser.newContext();
  const correctorPage = await correctorContext.newPage();
  await signIn(correctorPage, correctorEmail);
  await correctorPage.goto('/settlements');
  const postedRow = correctorPage.locator('tr', { hasText: contractorName }).first();
  await postedRow.locator('input[name="reversalReason"]').fill('Synthetic correction validation');
  await postedRow.getByRole('button', { name: 'Reverse' }).click();
  await expect(correctorPage.getByRole('dialog', { name: 'Confirm consequential action' })).toBeVisible();
  await correctorPage.getByRole('button', { name: 'Confirm reversal' }).click();
  await expect(correctorPage.getByText('Settlement correction reversal posted; original history preserved.')).toBeVisible();
  await expect(correctorPage.locator('tr', { hasText: contractorName }).first()).toContainText('corrected');
  await correctorContext.close();
  const correctedEscrow = await systemDb(async (db) => db.query<{ principal: string }>(`select coalesce(sum(et.principal_effect_cents),0)::text principal from escrow_transactions et join escrow_accounts ea on ea.id=et.escrow_account_id and ea.organization_id=et.organization_id where ea.contractor_id=$1 and ea.account_type='maintenance_reserve'`, [contract.contractorId]));
  expect(correctedEscrow.rows[0]!.principal).toBe('100000');

  // seed-inherited arrangement pending AP-W2 ledger-chain redesign — does not represent production-shape operational authority.
  // (Verbatim per CTO adjudication-ledger-chain-
  // disposition-2026-12-27 D4.2.) The calculation/execution surfaces are performed by the
  // FC persona — the only principal for whom the current clicker-as-approver chain can ever
  // pass: escrow.post_draft interim-amended to {AC,FC} and ledger.approve is FC-held.
  // Preparer/posting actors are distinct users: drafter (AC, ledger.prepare) prepares,
  // poster (AC, ledger.post) posts — never the session user. FC holds neither prepare nor
  // post under the ratified enumeration (0269) — corrector-as-preparer is dead authority.
  const escrowContext = await browser.newContext();
  const escrowPage = await escrowContext.newPage();
  await signIn(escrowPage, approverEmail);
  await escrowPage.goto('/escrow-reserves');
  await expect(escrowPage.getByRole('heading', { name: 'Escrow and Reserves' })).toBeVisible();
  const calculationForm = escrowPage.locator('form:has(input[name="periodEnd"])').first();
  await calculationForm.locator('select[name="escrowAccountId"]').selectOption({ label: `${contractorName} — maintenance_reserve` });
  await calculationForm.locator('select[name="treasuryRateRecordId"]').selectOption({ index: 0 });
  await calculationForm.locator('select[name="preparedByUserId"]').selectOption({ label: `Synthetic privileged ${drafterEmail}` });
  await calculationForm.locator('select[name="postingUserId"]').selectOption({ label: `Synthetic privileged ${posterEmail}` });
  await calculationForm.locator('input[name="periodStart"]').fill('2026-01-01');
  await calculationForm.locator('input[name="periodEnd"]').fill('2026-04-01');
  await calculationForm.getByRole('button', { name: 'Calculate interest' }).click();
  await escrowPage.waitForURL(/interest=[0-9a-f-]{36}/);
  await expect(escrowPage.locator('tr', { hasText: contractorName }).filter({ hasText: 'maintenance_reserve' }).first()).toBeVisible();
  await expect(escrowPage.getByText('provisional').first()).toBeVisible();
  await escrowPage.waitForLoadState('networkidle');
  const reconciliationForm = escrowPage.locator('form:has-text("Reconcile principal")');
  await reconciliationForm.locator('input[name="periodStart"]').fill('2026-01-01');
  await reconciliationForm.locator('input[name="periodEnd"]').fill('2026-12-31');
  await reconciliationForm.getByRole('button', { name: 'Reconcile principal and interest' }).click();
  await escrowPage.waitForURL(/reconciliation=[0-9a-f-]{36}/);
  await expect(escrowPage.getByText('escrow_principal_control').first()).toBeVisible();
  await expect(escrowPage.getByText('escrow_interest_control').first()).toBeVisible();
  await escrowPage.waitForLoadState('networkidle');
  await escrowPage.waitForTimeout(1000);

  const reserveRow = escrowPage.locator('tr', { hasText: contractorName }).filter({ hasText: 'maintenance_reserve' }).first();
  const closeForm = escrowPage.locator(`form[data-action="close"][data-account-type="maintenance_reserve"][data-account-name="${contractorName}"]`);
  await closeForm.locator('input[aria-label="Termination date"]').fill('2026-01-15');
  await closeForm.getByRole('button', { name: 'Start termination refund' }).click();
  await escrowPage.waitForURL(/closing=[0-9a-f-]{36}/);
  await expect(reserveRow).toContainText('closing');
  const interestForm = escrowPage.locator(`form[data-action="pay-interest"][data-account-type="maintenance_reserve"][data-account-name="${contractorName}"]`);
  await interestForm.locator('select[aria-label="Preparer user"]').selectOption({ label: `Synthetic privileged ${drafterEmail}` });
  await interestForm.locator('select[aria-label="Posting user"]').selectOption({ label: `Synthetic privileged ${posterEmail}` });
  await interestForm.locator('input[aria-label="Interest payment cents"]').fill('1233');
  await interestForm.locator('input[aria-label="Interest payment date"]').fill('2026-01-20');
  await interestForm.getByRole('button', { name: 'Pay interest' }).click();
  await escrowPage.waitForURL(/interest_payment=[0-9a-f-]{36}/);
  await expect(escrowPage.getByText('Synthetic interest payment recorded; no real funds moved.')).toBeVisible();
  const refundForm = escrowPage.locator(`form[data-action="refund"][data-account-type="maintenance_reserve"][data-account-name="${contractorName}"]`);
  await refundForm.locator('select[aria-label="Preparer user"]').selectOption({ label: `Synthetic privileged ${drafterEmail}` });
  await refundForm.locator('select[aria-label="Posting user"]').selectOption({ label: `Synthetic privileged ${posterEmail}` });
  await refundForm.locator('input[aria-label="Refund cents"]').fill('100000');
  await refundForm.locator('input[aria-label="Refund date"]').fill('2026-01-20');
  await refundForm.getByRole('button', { name: 'Record refund' }).click();
  await escrowPage.waitForURL(/refund=[0-9a-f-]{36}/);
  await expect(escrowPage.getByText('Synthetic escrow refund recorded; no real funds moved.')).toBeVisible();
  await expect(reserveRow).toContainText('closed');
  await escrowPage.waitForLoadState('networkidle');
  await reconciliationForm.locator('select[name="escrowAccountId"]').selectOption({ label: `${contractorName} — maintenance_reserve` });
  await reconciliationForm.locator('input[name="periodStart"]').fill('2026-01-01');
  await reconciliationForm.locator('input[name="periodEnd"]').fill('2026-12-31');
  await reconciliationForm.getByRole('button', { name: 'Reconcile principal and interest' }).click();
  await escrowPage.waitForURL(/reconciliation=[0-9a-f-]{36}/);
  await expect(escrowPage.locator('tr', { hasText: 'escrow_account_principal_control' }).first()).toContainText('matched');
  await expect(escrowPage.locator('tr', { hasText: 'escrow_account_interest_control' }).first()).toContainText('matched');
  const finalDocument = await systemDb(async (db) => db.query<{ final_accounting_document_id: string | null }>(`select final_accounting_document_id from escrow_accounts where contractor_id=$1 and account_type='maintenance_reserve'`, [contract.contractorId]));
  expect(finalDocument.rows[0]!.final_accounting_document_id).toBeTruthy();
  await escrowContext.close();
});
