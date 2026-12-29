import '../load-env-helper';
import { afterAll, describe, expect, it, vi } from 'vitest';
import type { PoolClient } from 'pg';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { hashToken, randomToken } from '@/lib/crypto';
import { firstOrganization } from './helpers';
import {
  assignRentalEquipmentAction,
  createAncillaryPriceVersionAction,
  recordTaxComplianceFilingAction,
  updateTaxComplianceFilingAction
} from '@/lib/actions/ancillary';
import { calculateEscrowInterestAction, recordTreasuryRateAction } from '@/lib/actions/escrow';

const sessionState = vi.hoisted(() => ({ token: null as string | null }));

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => name === 'lpos_session' && sessionState.token ? { name, value: sessionState.token } : undefined
  })
}));

vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  }
}));

vi.mock('next/cache', () => ({
  revalidatePath: () => undefined
}));

function form(input: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(input)) data.set(key, value);
  return data;
}

const tag = Math.random().toString(16).slice(2, 10);
let organizationId = '';
let sessionToken = '';
let legalEntityId = '';
let contractorId = '';
let filingId = '';
let documentObjectId = '';
let serviceCatalogId = '';
let rentalItemId = '';
let escrowAccountId = '';

async function createSessionUser(db: PoolClient, permissions: string[]) {
  const roleCode = `stage_validation_${tag}`.slice(0, 60);
  await db.query(`insert into roles(code,name) values($1,$2) on conflict(code) do nothing`, [roleCode, 'Synthetic validation-guard role']);
  for (const permission of permissions) {
    await db.query(`insert into role_permissions(role_code,permission_code) values($1,$2) on conflict do nothing`, [roleCode, permission]);
  }
  const user = await db.query<{ id: string }>(
    `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
    [`synthetic.validation.${tag}@example.invalid`, `Synthetic validation ${tag}`]
  );
  const userId = user.rows[0]!.id;
  await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [organizationId, userId]);
  await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`, [organizationId, userId, roleCode]);
  const token = randomToken(32);
  await db.query(
    `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id)
     values($1,$2,true,now()+interval '2 hours',$3)`,
    [userId, hashToken(token), organizationId]
  );
  return token;
}

describe('validation guards — tier 1+2 worst-5 actions', () => {
  it('fixture setup', async () => {
    organizationId = await firstOrganization();
    await migrationFixtureDb(async (db) => {
      sessionToken = await createSessionUser(db, ['ancillary.manage', 'escrow.verify_interest', 'escrow.post_draft']);
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 order by created_at limit 1`, [organizationId]);
      legalEntityId = entity.rows[0]!.id;
      const contractor = await db.query<{ id: string }>(`select id from contractors where organization_id=$1 order by created_at limit 1`, [organizationId]);
      contractorId = contractor.rows[0]!.id;
      // seed-estate composition changed: the union seed carries no tax compliance filings,
      // so the fixture arranges its own minimal row instead of reading seed state.
      const filing = await db.query<{ id: string }>(
        `insert into tax_compliance_filings(organization_id,contractor_id,responsible_legal_entity_id,jurisdiction_code,program_type,period_year,period_quarter,period_start,period_end,filing_frequency,status,synthetic) values($1,$2,$3,'NM','new_mexico_weight_distance',2026+(ascii($4)%20),1+(ascii($4)%4),date '2026-01-01'+(ascii($4)||' days')::interval,date '2026-01-02'+(ascii($4)||' days')::interval,'quarterly','not_started',true) returning id`,
        [organizationId, contractorId, legalEntityId, tag]
      );
      filingId = filing.rows[0]!.id;
      const doc = await db.query<{ id: string }>(`select id from document_objects where organization_id=$1 order by created_at limit 1`, [organizationId]);
      documentObjectId = doc.rows[0]!.id;
      const service = await db.query<{ id: string }>(
        `insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,revenue_classification,contractor_cancellation_summary,synthetic) values($1,$2,$3,'tax_registration','x',$4,'commercial_revenue','cancel summary',true) returning id`,
        [organizationId, `svc-${tag}`, `Svc ${tag}`, legalEntityId]
      );
      serviceCatalogId = service.rows[0]!.id;
      const item = await db.query<{ id: string }>(
        `insert into rental_equipment_items(organization_id,item_type,inventory_tag,description,owning_legal_entity_id,synthetic) values($1,'tarps',$2,'x',$3,true) returning id`,
        [organizationId, `TAG-${tag}`, legalEntityId]
      );
      rentalItemId = item.rows[0]!.id;
      const account = await db.query<{ id: string }>(`select id from escrow_accounts where organization_id=$1 limit 1`, [organizationId]);
      escrowAccountId = account.rows[0]!.id;
    });
    sessionState.token = sessionToken;
    expect(filingId && documentObjectId && serviceCatalogId && rentalItemId && escrowAccountId).toBeTruthy();
  });

  afterAll(async () => {
    await migrationFixtureDb(async (db) => {
      await db.query(`delete from ancillary_service_catalog where id=$1`, [serviceCatalogId]);
      await db.query(`delete from rental_equipment_items where id=$1`, [rentalItemId]);
    });
  });

  it('updateTaxComplianceFiling: non-uuid evidence id redirects instead of 22P02', async () => {
    await expect(updateTaxComplianceFilingAction(form({
      taxFilingId: filingId, status: 'in_progress', filingEvidenceDocumentId: 'not-a-uuid'
    }))).rejects.toThrow('redirect:/ancillary-revenue?error=invalid-filing-evidence-document');
  });

  it('updateTaxComplianceFiling: nonexistent evidence uuid redirects instead of 23503', async () => {
    await expect(updateTaxComplianceFilingAction(form({
      taxFilingId: filingId, status: 'in_progress', filingEvidenceDocumentId: '00000000-0000-0000-0000-000000000000'
    }))).rejects.toThrow('redirect:/ancillary-revenue?error=invalid-filing-evidence-document');
  });

  it('updateTaxComplianceFiling: real document id passes the guard', async () => {
    await expect(updateTaxComplianceFilingAction(form({
      taxFilingId: filingId, status: 'in_progress', filingEvidenceDocumentId: documentObjectId
    }))).rejects.toThrow(/redirect:\/ancillary-revenue\?taxUpdated=[0-9a-f-]{36}/);
  });

  it('recordTaxComplianceFiling: reversed period redirects instead of 23514', async () => {
    await expect(recordTaxComplianceFilingAction(form({
      responsibleLegalEntityId: legalEntityId, jurisdictionCode: 'CA', programType: 'ifta',
      periodStart: '2026-12-10', periodEnd: '2026-01-01', allocationLegalReviewStatus: 'not_required', status: 'in_progress'
    }))).rejects.toThrow('redirect:/ancillary-revenue?error=invalid-filing-period');
  });

  it('recordTaxComplianceFiling: out-of-range period year/quarter redirects instead of 23514', async () => {
    await expect(recordTaxComplianceFilingAction(form({
      responsibleLegalEntityId: legalEntityId, jurisdictionCode: 'CA', programType: 'ifta',
      periodYear: '1999', periodQuarter: '7', allocationLegalReviewStatus: 'not_required', status: 'in_progress'
    }))).rejects.toThrow('redirect:/ancillary-revenue?error=invalid-filing-period');
  });

  it('assignRentalEquipment: reversed rental dates redirect instead of 23514', async () => {
    await expect(assignRentalEquipmentAction(form({
      rentalItemId: rentalItemId, contractorId, rentalStart: '2026-12-10', rentalEnd: '2026-01-01', weeklyChargeCents: '10000', depositCents: '50000'
    }))).rejects.toThrow('redirect:/ancillary-revenue?error=invalid-rental-period');
  });

  it('createAncillaryPriceVersion: non-ordered effective dates redirect instead of 23514', async () => {
    await expect(createAncillaryPriceVersionAction(form({
      serviceCatalogId, effectiveFrom: '2026-12-10', effectiveTo: '2026-12-10',
      pricingMode: 'fixed_selling_price', billingFrequency: 'monthly', cancellationProrationMethod: 'none',
      contractorPriceCents: '5000', participationRatePercent: '50'
    }))).rejects.toThrow('redirect:/ancillary-revenue?error=invalid-price-dates');
  });

  it('createAncillaryPriceVersion: out-of-range percents redirect instead of 23514', async () => {
    await expect(createAncillaryPriceVersionAction(form({
      serviceCatalogId, effectiveFrom: '2026-12-10',
      pricingMode: 'fixed_selling_price', billingFrequency: 'monthly', cancellationProrationMethod: 'none',
      contractorPriceCents: '5000', participationRatePercent: '150'
    }))).rejects.toThrow('redirect:/ancillary-revenue?error=invalid-price-percent');
  });

  it('createAncillaryPriceVersion: pricing-mode precedence violation redirects instead of 23514', async () => {
    await expect(createAncillaryPriceVersionAction(form({
      serviceCatalogId, effectiveFrom: '2026-12-10',
      pricingMode: 'fixed_selling_price', billingFrequency: 'monthly', cancellationProrationMethod: 'none',
      contractorPriceCents: '5000', percentageMarkup: '5', participationRatePercent: '50'
    }))).rejects.toThrow('redirect:/ancillary-revenue?error=invalid-pricing-fields');
  });

  it('calculateEscrowInterest: reversed period redirects instead of 23514', async () => {
    await expect(calculateEscrowInterestAction(form({
      escrowAccountId, treasuryRateRecordId: '00000000-0000-0000-0000-000000000000',
      periodStart: '2026-12-10', periodEnd: '2026-01-01', preparedByUserId: 'x', postingUserId: 'y'
    }))).rejects.toThrow('redirect:/escrow-reserves?error=invalid-interest-period');
  });

  it.each([['abc'], ['-1']])('recordTreasuryRate: invalid yield %s redirects instead of 22022/23514', async (yieldPercent) => {
    await expect(recordTreasuryRateAction(form({
      auctionDate: '2026-12-08', securityTerm: '13-week', yieldPercent,
      sourceRecordIdentifier: `SRC-${tag}`, sourceUrl: 'https://home.treasury.gov/x', retrievalDate: '2026-12-14'
    }))).rejects.toThrow('redirect:/escrow-reserves?error=invalid-yield-percent');
  });
});
