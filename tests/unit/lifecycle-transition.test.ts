import '../load-env-helper';
import { describe, expect, it, vi } from 'vitest';
import type { PoolClient } from 'pg';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { hashToken, randomToken } from '@/lib/crypto';
import { firstOrganization, suffix } from './helpers';
import { recordContractorLifecycleTransitionAction, createPurchaseScheduleAction } from '@/lib/actions/lifecycle';
import { saveTransactionInput } from '@/lib/contracts/generation';
import type { EquipmentAcquisitionSnapshot } from '@/lib/contracts/field-dictionary';
import { baseCanonicalContractPayload, persistCanonicalArtifactReferences } from './canonical-artifact-fixture';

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

function form(input: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(input)) data.set(key, value);
  return data;
}

async function createSessionUser(db: PoolClient, input: { organizationId: string; tag: string; roleCode: string }) {
  const user = await db.query<{ id: string }>(
    `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
    [`synthetic.lifecycle.${input.tag}@example.invalid`, `Synthetic lifecycle ${input.tag}`]
  );
  const userId = user.rows[0]!.id;
  await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [input.organizationId, userId]);
  await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`, [input.organizationId, userId, input.roleCode]);
  const token = randomToken(32);
  await db.query(
    `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id)
     values($1,$2,true,now()+interval '2 hours',$3)`,
    [userId, hashToken(token), input.organizationId]
  );
  return { userId, token };
}

async function createFixture(tag: string) {
  const organizationId = await firstOrganization();
  return systemDb(async (db) => {
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,email,phone,status,synthetic)
       values($1,$2,$3,null,'active',true) returning id`,
      [organizationId, `Lifecycle Transition ${tag} LLC`, `synthetic.lifecycle.${tag}@example.invalid`]
    );
    const contractorId = contractor.rows[0]!.id;
    const unit = await db.query<{ id: string }>(
      `insert into equipment_units(organization_id,unit_type,unit_number,model_year,status,synthetic)
       values($1,'tractor',$2,2020,'assigned',true) returning id`,
      [organizationId, `LT-${tag}`]
    );
    const assignment = await db.query<{ id: string }>(
      `insert into equipment_assignments(organization_id,equipment_unit_id,contractor_id,status,assignment_reason,synthetic)
       values($1,$2,$3,'active','synthetic lifecycle transition fixture',true) returning id`,
      [organizationId, unit.rows[0]!.id, contractorId]
    );
    return { organizationId, contractorId, equipmentUnitId: unit.rows[0]!.id, assignmentId: assignment.rows[0]!.id };
  });
}

describe('recordContractorLifecycleTransitionAction', () => {
  it('voluntary termination flips status, timestamps, and ends active equipment assignments', async () => {
    const tag = suffix();
    const fixture = await createFixture(tag);
    const manager = await migrationFixtureDb(async (db) => createSessionUser(db, { organizationId: fixture.organizationId, tag, roleCode: 'company_owner' }));

    sessionState.token = manager.token;
    await expect(recordContractorLifecycleTransitionAction(form({
      contractorId: fixture.contractorId,
      transition: 'voluntary_termination',
      notes: 'Synthetic voluntary termination regression notes'
    }))).rejects.toThrow('redirect:/contractors');
    sessionState.token = null;

    const after = await systemDb(async (db) => db.query<{ status: string; terminated_at: string | null; open_assignments: string; events: string }>(
      `select c.status,c.terminated_at::text,
         (select count(*) from equipment_assignments ea where ea.contractor_id=c.id and ea.organization_id=c.organization_id and ea.status='active')::text open_assignments,
         (select count(*) from contractor_lifecycle_events e where e.contractor_id=c.id and e.organization_id=c.organization_id and e.event_type='voluntary_termination')::text events
       from contractors c where c.organization_id=$1 and c.id=$2`,
      [fixture.organizationId, fixture.contractorId]
    ));
    expect(after.rows[0]!.status).toBe('terminated');
    expect(after.rows[0]!.terminated_at).toBeTruthy();
    expect(after.rows[0]!.open_assignments).toBe('0');

    const assignment = await systemDb(async (db) => db.query<{ status: string; ended_at: string | null }>(
      `select status,ended_at::text from equipment_assignments where organization_id=$1 and id=$2`,
      [fixture.organizationId, fixture.assignmentId]
    ));
    expect(assignment.rows[0]!.status).toBe('ended');
    expect(assignment.rows[0]!.ended_at).toBeTruthy();
    expect(Number(after.rows[0]!.events)).toBeGreaterThanOrEqual(1);
  });
});

describe('createPurchaseScheduleAction', () => {
  async function canonicalScheduleFixture(tag: string) {
    const organizationId = await firstOrganization();
    const seeded = await systemDb(async (db) => {
      const contractor = await db.query<{ id: string; legal_name: string }>(`select id,legal_name from contractors where organization_id=$1 and status='active' order by created_at limit 1`, [organizationId]);
      const program = await db.query<{ id: string; config_version_id: string }>(
        `select po.id,po.config_version_id from program_options po join business_config_versions bcv on bcv.id=po.config_version_id and bcv.organization_id=po.organization_id where po.organization_id=$1 and po.code='B_STANDARD' limit 1`,
        [organizationId]
      );
      const contract = await db.query<{ id: string }>(
        `insert into contract_instances(organization_id,contractor_id,program_option_id,config_version_id,contract_package_version,transaction_type,status,input_hash,executable,synthetic)
         values($1,$2,$3,$4,'canonical-purchase-schedule-test','counsel_unresolved','draft',repeat('d',64),false,true) returning id`,
        [organizationId, contractor.rows[0]!.id, program.rows[0]!.id, program.rows[0]!.config_version_id]
      );
      const tractor = await db.query<{ id: string; unit_number: string; vin: string; model_year: number; make: string; model: string }>(
        `insert into equipment_units(organization_id,unit_type,unit_number,vin,model_year,make,model,status,synthetic)
         values($1,'tractor',$2,$3,2021,'Freightliner','Cascadia','available',true) returning id,unit_number,vin,model_year,make,model`,
        [organizationId, `LTC-${tag}`, `LTCTRACTOR${tag.replaceAll('-', '').slice(0, 8)}`]
      );
      const trailer = await db.query<{ id: string; unit_number: string; vin: string; model_year: number; make: string; model: string }>(
        `insert into equipment_units(organization_id,unit_type,unit_number,vin,model_year,make,model,status,synthetic)
         values($1,'trailer',$2,$3,2020,'Utility','Flatbed','available',true) returning id,unit_number,vin,model_year,make,model`,
        [organizationId, `LTR-${tag}`, `LTRTRAILER${tag.replaceAll('-', '').slice(0, 8)}`]
      );
      return { organizationId, contractorId: contractor.rows[0]!.id, contractorLegalName: contractor.rows[0]!.legal_name, programOptionId: program.rows[0]!.id, contractInstanceId: contract.rows[0]!.id, tractor: tractor.rows[0]!, trailer: trailer.rows[0]! };
    });
    const manager = await migrationFixtureDb(async (db) => createSessionUser(db, { organizationId, tag, roleCode: 'company_owner' }));
    const persisted = await systemDb(async (db) => {
      const valuation = await db.query<{ id: string }>(
        `insert into equipment_market_valuations(organization_id,equipment_unit_id,valuation_date,fair_market_value_cents,comparable_equipment_description,mileage,condition_summary,specifications_summary,valuation_source,synthetic)
         values($1,$2,date '2026-03-02',5500000,'synthetic comparable tractor valuation',325000,'serviceable synthetic condition','synthetic tractor specifications','synthetic independent appraisal',true) returning id`,
        [organizationId, seeded.tractor.id]
      );
      const acquisition = await db.query<{ id: string }>(
        `insert into equipment_acquisition_records(organization_id,equipment_unit_id,market_valuation_id,acquisition_date,auction_source,fair_market_value_cents,auction_discount_percent,auction_purchase_price_cents,auction_buyer_fees_cents,transportation_cents,inspection_certification_cents,reconditioning_repairs_cents,taxes_title_cents,inventory_holding_cents,depreciation_before_placement_cents,total_landed_cost_cents,status,synthetic)
         values($1,$2,$3,date '2026-03-01','synthetic auction invoice',5500000,0,5108000,0,0,0,300000,0,0,0,5408000,'ready_for_placement',true) returning id`,
        [organizationId, seeded.tractor.id, valuation.rows[0]!.id]
      );
      const artifacts = await persistCanonicalArtifactReferences(db, {
        organizationId,
        contractInstanceId: seeded.contractInstanceId,
        contractorId: seeded.contractorId,
        tractorEquipmentUnitId: seeded.tractor.id,
        submittedBy: manager.userId,
        contractorLegalName: seeded.contractorLegalName
      });
      const acquisitionSnapshot: EquipmentAcquisitionSnapshot = {
        equipmentAcquisitionRecordId: acquisition.rows[0]!.id,
        equipmentUnitId: seeded.tractor.id,
        marketValuationId: valuation.rows[0]!.id,
        acquisitionDate: '2026-03-01',
        acquisitionStatus: 'ready_for_placement',
        auctionSource: 'synthetic auction invoice',
        documentedVehiclePurchaseCostCents: 5_108_000,
        documentedPreSaleReconditioningCostCents: 300_000,
        documentedAcquisitionCostBasisCents: 5_408_000,
        fixedProgramMarkupPercent: 25,
        fixedProgramMarkupCents: 1_352_000,
        cashPriceCents: 6_760_000,
        fairMarketValueCents: 5_500_000,
        valuationSource: 'synthetic independent appraisal',
        valuationDate: '2026-03-02',
        valuationEvidenceSummary: 'synthetic comparable tractor valuation; condition: serviceable synthetic condition; specifications: synthetic tractor specifications'
      };
      const payload = baseCanonicalContractPayload({
        contractorLegalName: seeded.contractorLegalName,
        tractorUnitId: seeded.tractor.id,
        tractorUnitNumber: seeded.tractor.unit_number,
        tractorVin: seeded.tractor.vin,
        tractorYearMakeModel: `${seeded.tractor.model_year} ${seeded.tractor.make} ${seeded.tractor.model}`,
        trailerUnitId: seeded.trailer.id,
        trailerUnitNumber: seeded.trailer.unit_number,
        trailerVin: seeded.trailer.vin,
        trailerYearMakeModel: `${seeded.trailer.model_year} ${seeded.trailer.make} ${seeded.trailer.model}`,
        equipmentAcquisition: acquisitionSnapshot,
        financingElection: artifacts.financingElection,
        relatedPartyMatrix: artifacts.relatedPartyMatrix
      });
      await saveTransactionInput(db, {
        organizationId,
        contractInstanceId: seeded.contractInstanceId,
        contractorId: seeded.contractorId,
        programOptionId: seeded.programOptionId,
        tractorEquipmentUnitId: seeded.tractor.id,
        trailerEquipmentUnitId: seeded.trailer.id,
        payload,
        userId: manager.userId
      });
      await db.query(`update contract_transaction_inputs set locked_at=now() where organization_id=$1 and contract_instance_id=$2`, [organizationId, seeded.contractInstanceId]);
      return { payload };
    });
    return { ...seeded, manager, payload: persisted.payload, canonicalEconomicsReference: `${seeded.contractInstanceId}:${persisted.payload.acceleratedOwnershipEconomics!.canonicalJsonSha256}` };
  }

  it('creates a canonical zero-charge schedule only from the locked economics object and exact acquisition evidence', async () => {
    const tag = suffix();
    const fixture = await canonicalScheduleFixture(tag);
    sessionState.token = fixture.manager.token;
    await expect(createPurchaseScheduleAction(form({ canonicalEconomicsReference: fixture.canonicalEconomicsReference }))).rejects.toThrow('redirect:/ownership-progress');
    sessionState.token = null;

    const schedule = await systemDb(async (db) => db.query<{ id: string; status: string; agreed: string; weekly: string; term: string; financing: string; option: string; residual: string; installments: string; scheduled: string; principal: string; installment_financing: string; maturity: string | null }>(
      `select ps.id,ps.status,ps.agreed_equipment_value_cents::text agreed,ps.weekly_payment_cents::text weekly,ps.term_weeks::text term,ps.financing_charge_cents::text financing,ps.purchase_option_cents::text option,ps.residual_obligation_cents::text residual,
         (select count(*) from purchase_schedule_installments i where i.purchase_schedule_id=ps.id and i.organization_id=ps.organization_id)::text installments,
         (select coalesce(sum(i.scheduled_amount_cents),0) from purchase_schedule_installments i where i.purchase_schedule_id=ps.id and i.organization_id=ps.organization_id)::text scheduled,
         (select coalesce(sum(i.principal_cents),0) from purchase_schedule_installments i where i.purchase_schedule_id=ps.id and i.organization_id=ps.organization_id)::text principal,
         (select coalesce(sum(i.financing_charge_cents),0) from purchase_schedule_installments i where i.purchase_schedule_id=ps.id and i.organization_id=ps.organization_id)::text installment_financing,
         ps.contractual_maturity_date::text maturity
       from purchase_schedules ps where ps.organization_id=$1 and ps.contract_instance_id=$2`,
      [fixture.organizationId, fixture.contractInstanceId]
    ));
    expect(schedule.rows[0]).toMatchObject({ status: 'draft', agreed: '6760000', weekly: '65000', term: '104', financing: '0', option: '0', residual: '0', installments: '104', scheduled: '6760000', principal: '6760000', installment_financing: '0' });
    expect(schedule.rows[0]!.maturity).toBeTruthy();
  }, 60_000);

  it('rejects raw legacy economics and hash-mismatched canonical references without schedule or installment rows', async () => {
    const tag = suffix();
    const fixture = await canonicalScheduleFixture(tag);
    sessionState.token = fixture.manager.token;
    await expect(createPurchaseScheduleAction(form({
      contractInstanceId: fixture.contractInstanceId,
      equipmentUnitId: fixture.tractor.id,
      agreedEquipmentValueCents: '6760000',
      initialPaymentCents: '0',
      weeklyPaymentCents: '65000',
      termWeeks: '104',
      financingChargeCents: '1'
    }))).rejects.toThrow('canonicalEconomicsReference');
    await expect(createPurchaseScheduleAction(form({ canonicalEconomicsReference: `${fixture.contractInstanceId}:${'0'.repeat(64)}` }))).rejects.toThrow('canonical economics hash does not match');
    sessionState.token = null;
    const count = await systemDb(async (db) => db.query<{ schedules: string; installments: string }>(
      `select count(*)::text schedules,coalesce((select count(*) from purchase_schedule_installments i join purchase_schedules ps on ps.id=i.purchase_schedule_id and ps.organization_id=i.organization_id where ps.contract_instance_id=$2),0)::text installments from purchase_schedules ps where ps.organization_id=$1 and ps.contract_instance_id=$2`,
      [fixture.organizationId, fixture.contractInstanceId]
    ));
    expect(count.rows[0]).toEqual({ schedules: '0', installments: '0' });
  }, 60_000);
});
