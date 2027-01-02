import './load-env';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { migrationFixtureDb } from './fixture-db';
import { getEnv } from '@/lib/env';
import { importLegalPackage } from '@/lib/legal-package';
import { seedPerformanceFleet } from './performance-seed';
import { syncLegalWorkflowChecklist } from '@/lib/legal-workflow/persistence';
import { allocateDirectPaymentToInstallments } from '@/lib/lifecycle/purchase-payment-allocation';

const roles = [
  ['company_owner', 'Company owner'],
  ['executive_management', 'Executive management'],
  ['financial_controller', 'Financial controller'],
  ['accounting', 'Accounting'],
  ['compliance', 'Compliance'],
  ['legal_counsel', 'Legal counsel'],
  ['dispatcher', 'Dispatcher'],
  ['maintenance_personnel', 'Maintenance personnel'],
  ['equipment_management', 'Equipment management'],
  ['independent_auditor', 'Independent auditor'],
  ['contractor', 'Contractor'],
  ['system_administrator', 'System administrator']
] as const;

const permissions = [
  'dashboard.executive.read', 'finance.profitability.read', 'finance.scenario.create', 'finance.scenario.update', 'finance.scenario.approve', 'finance.scenario.archive', 'finance.scenario.delete', 'operations.kpi.read', 'operations.kpi.manage',  
    'config.read', 'config.propose',
  'config.approve',
  'contracts.execute', 'equipment.read', 'equipment.write', 'equipment.assign',
  'equipment.maintenance.write',
    'title.read',  
  'dispute.create_self',  'governance.read', 'governance.manage', 'risk.manage',
  'litigation_hold.manage',   'integrations.manage', 
     'decisions.manage', 'decisions.legal_resolve', 'launch_gate.read', 'launch_gate.approve_business',
  'launch_gate.approve_financial', 'launch_gate.approve_legal', 'launch_gate.approve_technical',
     'ancillary.read', 'ancillary.manage', 'ancillary.consent.prepare', 'ancillary.consent.review', 'ancillary.consent.approve', 'ancillary.consent.verify', 'ancillary.consent.reconcile', 'ancillary.consent.correct', 'performance.read', 'performance.analytics.read', 'performance.manage', 'performance.coach', 'performance.dispute.review', 'performance.read_self', 'performance.screening.review',
      'legal.workflow.read_self'
] as const;

const rolePermissionMap: Record<string, string[]> = {
  // AP-W2 equipment enumeration (0278, CTO escalation-equipment-permission-enumeration-gap
  // E1): owner is EXCLUDED from the equipment write/assign/maintenance plane consistent with
  // the staff-plane separation doctrine — read-plane visibility preserved. without this
  // excision the synthetic estate would contradict the migration-plane enumeration the
  // e2e plane measures against. 0279 wave completion extends the excision to the vacuum
  // families' staff-authority write planes (kpi.manage, governance.manage, decisions.manage,
  // ancillary.manage); integrations.manage owner-inclusion is adjudication-proposed as
  // owner-operational texture and deliberately NOT excised pending that adjudication.
  // pilot owner-operator staff-hat question rides the phase-40 open item — neither
  // expansion nor contraction by silent assumption.
  company_owner: permissions.filter((code) => !['equipment.write','equipment.assign','equipment.maintenance.write','operations.kpi.manage','governance.manage','decisions.manage','ancillary.manage','integrations.manage','performance.dispute.review'].includes(code)),
  executive_management: ['decisions.manage','ancillary.read','ancillary.consent.approve','dashboard.executive.read','finance.profitability.read','finance.scenario.create','finance.scenario.update','operations.kpi.read','operations.kpi.manage','performance.read','performance.analytics.read','performance.dispute.review','performance.screening.review','config.read','equipment.read','title.read','governance.read','launch_gate.read'],
  financial_controller: ['performance.analytics.read','ancillary.read','ancillary.consent.approve','ancillary.consent.correct','dashboard.executive.read','finance.profitability.read','finance.scenario.create','finance.scenario.update','finance.scenario.approve','finance.scenario.archive','config.read','launch_gate.read','launch_gate.approve_financial'],
  accounting: ['ancillary.read','ancillary.manage','launch_gate.read'],
  compliance: ['ancillary.read','ancillary.manage','ancillary.consent.prepare','ancillary.consent.review','ancillary.consent.reconcile','ancillary.consent.correct','decisions.manage','operations.kpi.manage','performance.read','performance.analytics.read','performance.manage','performance.coach','performance.screening.review','config.read','equipment.read','governance.read','governance.manage','risk.manage','launch_gate.read'],
  legal_counsel: ['decisions.manage','decisions.legal_resolve','governance.read','litigation_hold.manage','launch_gate.read','launch_gate.approve_legal'],
  dispatcher: ['equipment.read','performance.read'],
  maintenance_personnel: ['equipment.read','equipment.maintenance.write'],
  equipment_management: ['performance.read','ancillary.read','ancillary.manage','equipment.read','equipment.write','equipment.assign','title.read','launch_gate.read'],
  independent_auditor: ['performance.read','ancillary.read','ancillary.consent.verify','performance.analytics.read','dashboard.executive.read','finance.profitability.read','operations.kpi.read','config.read','equipment.read','launch_gate.read'],
  contractor: ['performance.read_self','legal.workflow.read_self','ancillary.elect_self','dispute.create_self'],
  system_administrator: ['launch_gate.approve_technical']
};

function sha256(value: unknown) {
  return crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

async function main() {
  if (getEnv().APP_ENV === 'production') throw new Error('Synthetic seed cannot run in production');
  await migrationFixtureDb(async (db) => {
    for (const [code, name] of roles) {
      await db.query('insert into roles(code,name) values($1,$2) on conflict(code) do update set name=excluded.name', [code, name]);
    }
    for (const code of permissions) {
      await db.query('insert into permissions(code,description) values($1,$2) on conflict(code) do nothing', [code, code.replaceAll('.', ' / ')]);
    }
    for (const [role, codes] of Object.entries(rolePermissionMap)) {
      for (const permission of codes) {
        await db.query('insert into role_permissions(role_code,permission_code) values($1,$2) on conflict do nothing', [role, permission]);
      }
    }

    const org = await db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type) values('Truck Provider LLC','carrier')
       on conflict do nothing returning id`
    );
    let organizationId = org.rows[0]?.id as string | undefined;
    if (!organizationId) {
      organizationId = (await db.query<{ id: string }>(`select id from organizations where legal_name='Truck Provider LLC' limit 1`)).rows[0]?.id;
    }
    if (!organizationId) throw new Error('organization seed failed');

    await db.query(
      `insert into legal_entities(organization_id,legal_name,entity_type,independence_evidence_status)
       values($1,'Truck Provider LLC','carrier','unverified')
       on conflict do nothing`, [organizationId]
    );
    await db.query(
      `insert into legal_entities(organization_id,legal_name,entity_type,independence_evidence_status)
       values($1,'Equipment Group LLC','equipment_provider_or_financing_party_unverified','unverified')
       on conflict do nothing`, [organizationId]
    );
    await db.query(
      `insert into legal_entities(organization_id,legal_name,entity_type,independence_evidence_status)
       values($1,'GFS Truck & Trailer Repair LLC','maintenance_provider_independence_unverified','unverified')
       on conflict do nothing`, [organizationId]
    );

    const ownerPassword = process.env.SEED_OWNER_PASSWORD || crypto.randomBytes(12).toString('base64url');
    const passwordHash = await bcrypt.hash(ownerPassword, 12);
    const owner = await db.query<{ id: string }>(
      `insert into users(email,full_name,password_hash,status,mfa_required)
       values('synthetic.owner@example.invalid','Vlad Ursu',$1,'active',true)
       on conflict(email) do update set password_hash=excluded.password_hash, status='active', mfa_required=true
       returning id`, [passwordHash]
    );
    const ownerId = owner.rows[0]?.id as string;
    await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing', [organizationId, ownerId]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id)
      values($1,$2,'company_owner','organization',$1) on conflict do nothing`, [organizationId, ownerId]);

    const financeUsers: Record<string, string> = {};
    for (const [email, fullName, role, key] of [
      ['synthetic.controller@example.invalid', 'Synthetic Financial Controller', 'financial_controller', 'financial_controller'],
      ['synthetic.accounting@example.invalid', 'Synthetic Accounting Poster', 'accounting', 'accounting'],
      ['synthetic.accounting.preparer@example.invalid', 'Synthetic Accounting Preparer', 'accounting', 'accounting_preparer']
    ] as const) {
      const user = await db.query<{ id: string }>(
        `insert into users(email,full_name,password_hash,status,mfa_required)
         values($1,$2,$3,'active',true)
         on conflict(email) do update set full_name=excluded.full_name,status='active'
         returning id`, [email, fullName, await bcrypt.hash(crypto.randomBytes(18).toString('base64url'), 12)]
      );
      const userId = user.rows[0]!.id;
      financeUsers[key] = userId;
      await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing', [organizationId, userId]);
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id)
        values($1,$2,$3,'organization',$1) on conflict do nothing`, [organizationId, userId, role]);
    }

    const contractorPassword = process.env.SEED_CONTRACTOR_PASSWORD || ownerPassword;
    const contractorPasswordHash = await bcrypt.hash(contractorPassword, 12);
    const contractorUser = await db.query<{ id: string }>(
      `insert into users(email,full_name,password_hash,status,mfa_required)
       values('synthetic.contractor1@example.invalid','Synthetic Contractor One',$1,'active',false)
       on conflict(email) do update set password_hash=excluded.password_hash,status='active',mfa_required=false
       returning id`, [contractorPasswordHash]
    );
    const contractorUserId = contractorUser.rows[0]?.id as string;
    await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing', [organizationId, contractorUserId]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id)
      values($1,$2,'contractor','organization',$1) on conflict do nothing`, [organizationId, contractorUserId]);

    const terms = {
      schema_version: '1.0.0-draft-2026-12-10',
      management_decisions_subject_to_counsel: {
        prepayment_penalty_cents: 0,
        lessor_controlled_title_deadline_business_days: 10,
        repository_direction: 'separate_private_production_application_repository',
        newer_model_trailer_rule: {
          maximum_model_year_age: 3,
          reference_date: 'contract_effective_date',
          reference_model_year_rule: 'calendar year of the contract effective date',
          qualification_formula: 'trailer_model_year >= reference_model_year - 3 and trailer_model_year <= reference_model_year + 1',
          equipment_condition_required: 'documented safety and condition inspection passed before newer-model election',
          non_retroactive_calendar_change: true,
          precise_definition: 'For each contract, use the calendar year of that contract effective date as the reference model year. A trailer qualifies only when its model year is no more than three years older than the reference model year and no more than one model year ahead of it (permitting normal next-model-year equipment), and the trailer passes documented safety/condition inspection before the newer-model election. Once lawfully elected under an effective contract, the election is not downgraded merely because a later calendar year begins; a new substitution or new contract is evaluated using its own applicable effective date.'
        },
        equipment_financing_structure: 'genuinely_independent_third_party_financing',
        public_website_scope: 'approved_recruiting_educational_blank_documents_only',
        initial_controlled_pilot_contractors: 5,
        target_carrier_operating_profit_margin_percent: '15'
      },
      program_options: 'rows in program_options table are canonical relational terms',
      contract_package_version_reference: '1.0.0-final-form-pending-counsel-2026-12-09',
      contract_package_activation_status: 'pending counsel approval; no executable production package',
      additional_terms: {
        no_compensation_escalations: true,
        no_free_trailer_rental_weeks: true,
        irp_weekly_cents: 6500,
        irp_annual_processing_cents: 15000,
        eld_monthly_cents: 20000,
        fuel_administration_per_gallon_cents: 15,
        annual_eligible_freight_baseline_cents: 50000000,
        accessorial_pass_through_percent: '100',
        supplemental_programs_modeling_only: {
          ifta: {
            quarterly_return_preparation_and_filing: true,
            mileage_and_fuel_tax_reconciliation: true,
            annual_registration_and_renewal_administration: true,
            decals_and_replacements: true,
            administration_processing: true,
            additional_permits: true,
            proposed_administration_charge_monthly_cents: 4000,
            estimated_servicing_cost_monthly_cents: 1500,
            annual_registration_administration_fee_cents: 5000,
            replacement_decal_processing_fee_cents: 1500,
            government_taxes_and_fees_are_pass_through_not_carrier_profit: true,
            every_amount_separately_configurable: true,
            activation_status: 'legal_truth_in_leasing_and_state_review_required'
          },
          physical_damage_insurance: {
            optional_tractor_coverage: true,
            optional_trailer_coverage: true,
            illustrative_tractor_actual_premium_monthly_cents: 30000,
            illustrative_trailer_actual_premium_monthly_cents: 5000,
            proposed_markup_percent: '15',
            editable_markup_scenarios_percent: ['0','10','15','20','25'],
            contractor_choice_preserved_where_required: true,
            cancellation_and_prorated_refunds_required: true,
            activation_status: 'insurer_counsel_and_insurance_licensing_review_required'
          },
          indiana_relocation: {
            not_used: true, not_used_reason: 'Illinois is permanent under the owner decision; Indiana relocation machinery is retained but inactive',
            illinois_and_indiana_records_must_be_effective_dated: true,
            address_change_alone_does_not_establish_eligibility_or_governing_law: true,
            editable_insurance_savings_scenarios_percent: [], activation_status: 'not_used_illinois_permanent_owner_decision'
          }
        },
        financial_rounding_rules_subject_to_accounting_approval: {
          authoritative_posted_amounts: 'integer cents',
          intermediate_amounts: 'exact decimal/numeric until final posting',
          final_posting_rounding: 'half-up to the nearest cent for each independently priced line before summation',
          reconciliation_differences: 'investigate and correct through linked reversal/replacement entries; never silently plug differences'
        }
      },
      feature_gates: {
        production_enrollment_enabled: false,
        contract_execution_enabled: false,
        electronic_signature_enabled: false,
        real_financial_posting_enabled: false,
        real_bank_payments_enabled: false,
        real_datatruck_sync_enabled: false,
        production_integrations_enabled: false,
        public_website_internal_tools_enabled: false
      }
    };
    const configHash = sha256(terms);
    const configVersion = '1.0.4-supplemental-modeling-input-2026-12-10';
    let configId = (await db.query<{ id: string }>('select id from business_config_versions where organization_id=$1 and version=$2', [organizationId, configVersion])).rows[0]?.id as string | undefined;
    if (!configId) {
      await db.query(`update business_config_versions set status='superseded',superseded_at=coalesce(superseded_at,now()) where organization_id=$1 and status in ('approved_for_modeling','active')`, [organizationId]);
      const config = await db.query<{ id: string }>(
        `insert into business_config_versions(organization_id,version,effective_from,status,terms,config_hash,management_approved_by,management_approved_at,created_by)
         values($1,$2,date '2026-12-10','approved_for_modeling',$3,$4,$5,now(),$5) returning id`,
        [organizationId, configVersion, terms, configHash, ownerId]
      );
      configId = config.rows[0]?.id;
    }
    if (!configId) throw new Error('config seed failed');

    const programOptions = [
      ['A_OWNER', 'Own trailer', '77', '23', 0, false],
      ['B_STANDARD', 'Standard rental', '77', '23', 35000, false],
      ['C_NEWER', 'Newer-model rental', '77', '23', 40000, false],
      ['D_INCLUSIVE', 'Trailer-inclusive', '70', '30', 0, true]
    ];
    for (const [code, label, contractor, pool, rent, tires] of programOptions) {
      await db.query(
        `insert into program_options(organization_id,config_version_id,code,label,contractor_percent,gross_pool_percent,weekly_trailer_rent_cents,ordinary_trailer_tires_included,tractor_tires_included)
         values($1,$2,$3,$4,$5,$6,$7,$8,false) on conflict do nothing`,
        [organizationId, configId, code, label, contractor, pool, rent, tires]
      );
    }

    const ancillaryTruckProviderEntity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC'`, [organizationId]);
    const equipmentGroupEntity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Equipment Group LLC'`, [organizationId]);
    const gfsEntity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='GFS Truck & Trailer Repair LLC'`, [organizationId]);
    const truckProviderEntityId = ancillaryTruckProviderEntity.rows[0]?.id;
    const equipmentGroupEntityId = equipmentGroupEntity.rows[0]?.id ?? truckProviderEntityId;
    const gfsEntityId = gfsEntity.rows[0]?.id ?? truckProviderEntityId;
    const ancillaryServices = [
      ['irp_registration_service','IRP registration service','tax_registration','irp','IRP registration administration represented in the legacy financial baseline; catalog row prevents omission and double-counting controls apply.',truckProviderEntityId,null,'legacy_irp',6500,4500,0,'weekly',0,0],
      ['eld_service','ELD service','administrative','eld','ELD service represented in the legacy financial baseline; catalog row prevents omission and double-counting controls apply.',truckProviderEntityId,null,'legacy_eld',20000,8000,0,'monthly',0,0],
      ['fuel_administration','Fuel administration','administrative','fuel_administration','Fuel administration represented in the legacy financial baseline; catalog row prevents omission and double-counting controls apply.',truckProviderEntityId,null,'legacy_fuel',20032,0,0,'monthly',0,0],
      ['ifta_administration','IFTA administration','tax_registration','ifta','IFTA administration represented in the legacy financial baseline; catalog row prevents omission and double-counting controls apply.',truckProviderEntityId,null,'legacy_ifta',4000,1500,0,'monthly',0,0],
      ['tractor_physical_damage_insurance','Tractor physical damage insurance','insurance','tractor_physical_damage','Tractor physical damage insurance represented in the legacy financial baseline; compensation remains legally unapproved pending insurer/licensing/counsel approval.',truckProviderEntityId,'insurance provider TBD','legacy_tractor_physical_damage',34500,30000,0,'monthly',0,0],
      ['trailer_physical_damage_insurance','Trailer physical damage insurance','insurance','trailer_physical_damage','Trailer physical damage insurance represented in the legacy financial baseline; compensation remains legally unapproved pending insurer/licensing/counsel approval.',truckProviderEntityId,'insurance provider TBD','legacy_trailer_physical_damage',5750,5000,0,'monthly',0,0],
      ['form_2290_filing','Form 2290 filing','tax_registration','form_2290','Annual federal heavy vehicle use tax filing administration; government tax is separate pass-through.',truckProviderEntityId,null,'form_2290',5000,1500,0,'annual',0,0],
      ['ny_hut_registration','NY HUT registration','tax_registration','ny_hut','New York highway use tax registration administration plus transparent government fees.',truckProviderEntityId,null,'ny_hut',5000,1500,0,'annual',0,0],
      ['ny_hut_reporting','NY HUT reporting','tax_registration','ny_hut','Quarterly New York HUT reporting service when applicable to operations.',truckProviderEntityId,null,'ny_hut_reporting',4000,1500,0,'quarterly',0,0],
      ['kentucky_kyu_reporting','Kentucky KYU reporting','tax_registration','kentucky_kyu','Quarterly Kentucky weight-distance reporting service when applicable.',truckProviderEntityId,null,'kyu_reporting',4000,1500,0,'quarterly',0,0],
      ['new_mexico_weight_distance','New Mexico weight-distance reporting','tax_registration','new_mexico_weight_distance','Quarterly New Mexico weight-distance reporting service when applicable.',truckProviderEntityId,null,'nm_wdt_reporting',4000,1500,0,'quarterly',0,0],
      ['oregon_weight_mile','Oregon weight-mile reporting','tax_registration','oregon_weight_mile','Oregon weight-mile filing service when applicable.',truckProviderEntityId,null,'or_wmt_reporting',4000,1500,0,'per_transaction',0,0],
      ['occupational_accident_insurance','Occupational accident insurance','insurance','occupational_accident','Optional occupational accident coverage; compensation scenario is illustrative pending insurer, licensing and counsel approval.',truckProviderEntityId,'insurance provider TBD','occupational_accident',0,0,0,'monthly',0,15],
      ['non_trucking_liability_insurance','Non-trucking liability insurance','insurance','non_trucking_liability','Optional non-trucking liability coverage; compensation scenario is illustrative pending insurer, licensing and counsel approval.',truckProviderEntityId,'insurance provider TBD','non_trucking_liability',0,0,0,'monthly',0,15],
      ['roadside_assistance','Roadside assistance','insurance','roadside_assistance','Optional roadside assistance service/coverage subject to provider terms and legal approval.',truckProviderEntityId,'roadside provider TBD','roadside_assistance',4000,2500,0,'monthly',0,0],
      ['truck_maintenance_services','Truck maintenance services','maintenance','tractor_maintenance','Configurable tractor maintenance and repair services with transparent parts, labor, vendor expense and pricing.',gfsEntityId,'GFS Truck & Trailer Repair LLC','tractor_maintenance',0,0,0,'usage',25,0],
      ['trailer_maintenance_services','Trailer maintenance services','maintenance','trailer_maintenance','Configurable trailer maintenance and repair services preserving agreement-specific included responsibilities.',gfsEntityId,'GFS Truck & Trailer Repair LLC','trailer_maintenance',0,0,0,'usage',25,0],
      ['oversize_overweight_permits','Oversize and overweight permits','compliance_permit','oversize_overweight','Permit processing at $30 contractor charge and $10 stated processing cost; government permit fees are separately disclosed and never double-charged.',truckProviderEntityId,null,'oversize_overweight',3000,1000,0,'per_transaction',0,0],
      ['additional_equipment_rental','Additional equipment rental','equipment_rental','load_securement','Configurable weekly rental for tarps, chains, binders, straps, dunnage, racks and securement equipment not already included.',equipmentGroupEntityId,'Equipment Group LLC','additional_equipment',0,0,0,'weekly',30,0]
    ] as const;
    for (const [key,name,category,subtype,description,entityId,provider,inclusionKey,price,cost,government,billing,targetMargin,commissionPercent] of ancillaryServices) {
      const catalog = await db.query<{ id: string }>(
        `insert into ancillary_service_catalog(organization_id,service_key,name,category,service_subtype,description,responsible_legal_entity_id,third_party_provider,inclusion_key,required_legal_approval,legal_approval_status,active,contractor_display_price_cents,contractor_display_billing_frequency,revenue_classification,synthetic)
         values($1,$2,$3,$4,$5,$6,$7,$8,$9,true,'pending',false,$10,$11,'commercial_revenue',true)
         on conflict(organization_id,service_key) do update set name=excluded.name,category=excluded.category,service_subtype=excluded.service_subtype,description=excluded.description,responsible_legal_entity_id=excluded.responsible_legal_entity_id,third_party_provider=excluded.third_party_provider,inclusion_key=excluded.inclusion_key,active=false,legal_approval_status='pending',contractor_display_price_cents=excluded.contractor_display_price_cents,contractor_display_billing_frequency=excluded.contractor_display_billing_frequency,updated_at=now() returning id`,
        [organizationId,key,name,category,subtype,description,entityId,provider,inclusionKey,price,billing]
      );
      const billingMode = billing as string;
      const pricingMode = targetMargin > 0 ? 'target_gross_margin' : commissionPercent > 0 ? 'authorized_percentage_commission' : billingMode === 'weekly' ? (category === 'equipment_rental' ? 'weekly_rental' : 'fixed_selling_price') : billingMode === 'per_transaction' ? 'per_transaction' : billingMode === 'per_mile' ? 'per_mile' : billingMode === 'usage' ? 'usage_based' : ['monthly','quarterly','annual'].includes(billingMode) ? 'subscription' : 'fixed_selling_price';
      const versionPayload = { key, price, cost, government, billing, targetMargin, commissionPercent, pricingMode, modelingOnly: true };
      // The overlap guard runs in BEFORE INSERT before ON CONFLICT can reconcile an existing
      // version-1 row. Seed is deliberately rerun-safe, so update the existing synthetic row
      // first and insert only when it is genuinely absent; this preserves the production
      // approved-for-modeling birth texture instead of bypassing or weakening the guard.
      const existingPriceVersion = await db.query<{ id: string }>(
        `select id from ancillary_service_price_versions where organization_id=$1 and service_catalog_id=$2 and version=1`,
        [organizationId, catalog.rows[0]!.id]
      );
      if (existingPriceVersion.rows[0]) {
        await db.query(
          `update ancillary_service_price_versions set actual_cost_cents=$3,government_fee_cents=$4,premium_reimbursement_cents=0,contractor_price_cents=$5,target_gross_margin_percent=$6,authorized_compensation_percent=$7,pricing_mode=$8,billing_frequency=$9,terms_summary=$10,version_hash=$11
           where organization_id=$1 and service_catalog_id=$2 and version=1`,
          [organizationId,catalog.rows[0]!.id,cost,government,price,targetMargin,commissionPercent,pricingMode,billing,'Synthetic editable modeling assumption only; no legal approval or contractor charge activation is represented.',sha256(versionPayload)]
        );
      } else {
        await db.query(
          `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,actual_cost_cents,government_fee_cents,premium_reimbursement_cents,contractor_price_cents,target_gross_margin_percent,authorized_compensation_percent,pricing_mode,billing_frequency,participation_rate_percent,terms_summary,version_hash,approved_by,approved_at)
           values($1,$2,1,date '2026-01-01','approved_for_modeling',$3,$4,0,$5,$6,$7,$8,$9,0,$10,$11,$12,now())`,
          [organizationId,catalog.rows[0]!.id,cost,government,price,targetMargin,commissionPercent,pricingMode,billing,'Synthetic editable modeling assumption only; no legal approval or contractor charge activation is represented.',sha256(versionPayload),ownerId]
        );
      }
    }
    const rentalItems = [
      ['tarps','RE-TARP-001','Steel tarp set',45000,60000],['chains_binders','RE-CHAIN-001','Chain and binder kit',30000,40000],['straps','RE-STRAP-001','Winch strap set',12000,18000],['dunnage','RE-DUNNAGE-001','Dunnage bundle',20000,25000],['edge_protectors','RE-EDGE-001','Edge protector set',8000,10000],['coil_racks','RE-COIL-001','Coil rack pair',35000,45000],['lumber_racks','RE-LUMBER-001','Lumber rack set',28000,36000],['load_securement','RE-SECURE-001','General load securement kit',50000,65000]
    ] as const;
    for (const [type,tag,description,acquisition,replacement] of rentalItems) {
      await db.query(
        `insert into rental_equipment_items(organization_id,item_type,inventory_tag,description,acquisition_cost_cents,replacement_value_cents,owning_legal_entity_id,synthetic)
         values($1,$2,$3,$4,$5,$6,$7,true) on conflict(organization_id,inventory_tag) do nothing`,
        [organizationId,type,tag,description,acquisition,replacement,equipmentGroupEntityId]
      );
    }

    const legalImport = await importLegalPackage(db, organizationId, ownerId);
    if (legalImport.templates !== 49) throw new Error(`expected 49 legal document templates, imported ${legalImport.templates}`);

    const managementSelections = [
      ['MD-0001', 'Early payoff penalty', 'Zero prepayment penalty selected by management, subject to applicable counsel approval.', 'resolved'],
      ['MD-0002', 'Lessor-controlled title documentation deadline', 'Ten business days after cleared final payment and satisfaction of specified purchase obligations, subject to counsel confirmation.', 'management_selected'],
      ['MD-0003', 'Production application repository', 'Separate private production application repository selected; temporary public development does not waive production privacy launch gates.', 'management_selected'],
      ['MD-0004', 'Newer-model trailer eligibility', 'Three model years old or newer using contract-effective-date reference year, documented equipment condition, and no retroactive downgrade merely because the calendar year changes.', 'management_selected'],
      ['MD-0005', 'Equipment financing structure', 'Equipment Group LLC in-house lease-purchase financing is the proposed management direction, while genuine contractor choice and lawful independent financing alternatives must be preserved; actual related-party structure, characterization, licensing, disclosures and counsel approval remain unresolved.', 'management_selected'],
      ['MD-0006', 'Public website scope', 'Public website limited to approved recruiting materials, educational information, and approved blank documents.', 'management_selected'],
      ['MD-0007', 'Initial controlled pilot', 'Initial controlled pilot limited to five contractors.', 'management_selected'],
      ['MD-0008', 'Target carrier operating profit margin', 'Target carrier operating profit margin is 15%.', 'management_selected']
    ] as const;
    for (const [identifier, title, resolution, status] of managementSelections) {
      const finalStatus = ['resolved', 'not_applicable'].includes(status);
      await db.query(
        `insert into management_decisions(organization_id,decision_identifier,affected_agreements,affected_calculations,affected_workflows,description,category,responsible_approver,required_evidence,legal_significance,financial_significance,available_alternatives,recommended_resolution,status,execution_blocking,resolution_text,resolved_by,resolved_at)
         values($1,$2,$3,$4,$5,$6,'management_direction','Vlad Ursu','written management selection plus applicable counsel/accounting approval where required','material_program_structure','material_financial_assumption','[]',$7,$8,true,$9,$10,$11)
         on conflict(organization_id,decision_identifier) do nothing`,
        [organizationId, identifier, [title], ['profitability'], ['contract_preparation','launch_gate'], `${title}: ${resolution}`, resolution, status, finalStatus ? resolution : null, finalStatus ? ownerId : null, finalStatus ? new Date() : null]
      );
    }

    await db.query(
      `update management_decisions set description=$2,resolution_text=null,resolved_by=null,resolved_at=null,status='management_selected',execution_blocking=true,updated_at=now()
       where organization_id=$1 and decision_identifier='MD-0005' and description like 'Equipment financing structure: Genuinely independent third-party equipment financing selected%'`,
      [organizationId, 'Equipment financing structure: Equipment Group LLC in-house lease-purchase financing is the proposed management direction, while genuine contractor choice and lawful independent financing alternatives must be preserved; actual related-party structure, characterization, licensing, disclosures and counsel approval remain unresolved.']
    );

    const supplementalSelections = [
      {
        identifier: 'MD-0009',
        title: 'IFTA commercial administration model',
        resolution: 'Model a transparent flat administration charge with separately recorded government pass-through amounts and servicing costs; activation remains blocked pending Truth-in-Leasing/state/counsel review.',
        alternatives: ['No carrier IFTA service; contractor self-manages directly', 'Pass-through-only reimbursement of documented government fees without commercial markup', 'Transparent flat administration fee with editable assumptions', 'Use an independent third-party IFTA service provider', 'Lawful referral arrangement if licensing/disclosure requirements permit']
      },
      {
        identifier: 'MD-0010',
        title: 'Supplemental insurance compensation model',
        resolution: 'Model optional physical-damage coverage using actual premium, contractor charge, markup, servicing cost, gross and net contribution; no compensation is active pending insurer/licensing/counsel approval.',
        alternatives: ['No carrier participation; contractor independently obtains required coverage', 'Licensed commission model if legally and contractually permitted', 'Documented administration or service fee subject to counsel and insurer approval', 'Insurer-approved group-program allocation with written evidence', 'Transparent premium markup only if lawful, disclosed, and approved']
      },
      {
        identifier: 'MD-0011',
        title: 'Illinois/Indiana relocation structure',
        resolution: 'Retain effective-dated Illinois history and evaluate a genuine Indiana relocation only after actual operations, addresses, filings, insurance eligibility, tax and counsel verification.',
        alternatives: ['Remain based in Illinois', 'Genuinely relocate qualifying operations to Indiana after verification', 'Operate in both states with accurate registrations and tax/jurisdiction treatment', 'Defer relocation indefinitely']
      }
,
      {
        identifier: 'MD-0015',
        title: 'Equipment Group auction acquisition and resale economics',
        resolution: 'Model editable synthetic baseline of $60,000 documented market value, 30% auction discount, $42,000 auction purchase, $3,000 acquisition/reconditioning costs, $45,000 landed cost, $60,000 contractor selling price and $15,000 gross equipment-sale contribution; no real acquisition is authorized.',
        alternatives: ['No equipment acquisition business', 'Brokered third-party equipment sales', 'Auction acquisition with documented valuation and reconditioning controls', 'Retail equipment acquisition', 'Independent non-affiliated financing only']
      },
      {
        identifier: 'MD-0016',
        title: 'Equipment Group in-house financing structure',
        resolution: 'Model configurable zero-interest and interest-bearing in-house financing over 12/18/24/30/36 months with down payments, deferrals, schedules, principal/income allocation, delinquency, credit loss, recovery, payoff, lien release and title transfer. No interest rate, finance charge, remedy or characterization is approved.',
        alternatives: ['Independent third-party financing only', 'Equipment Group zero-interest in-house financing', 'Equipment Group interest-bearing in-house financing after counsel approval', 'Contractor-owned equipment only', 'Hybrid contractor choice among lawful alternatives']
      }
    ];
    for (const selection of supplementalSelections) {
      await db.query(
        `insert into management_decisions(organization_id,decision_identifier,affected_agreements,affected_calculations,affected_workflows,description,category,responsible_approver,required_evidence,legal_significance,financial_significance,available_alternatives,recommended_resolution,status,execution_blocking)
         values($1,$2,$3,$4,$5,$6,'supplemental_management_direction','Vlad Ursu','written management selection plus counsel, insurer, licensing, tax and accounting evidence as applicable','material_program_structure','material_financial_assumption',$7::jsonb,$8,'management_selected',true)
         on conflict(organization_id,decision_identifier) do nothing`,
        [organizationId, selection.identifier, [selection.title], ['profitability','settlements'], ['contract_preparation','launch_gate','compliance'], `${selection.title}: ${selection.resolution}`, JSON.stringify(selection.alternatives), selection.resolution]
      );
    }

    const ancillarySelections = [
      ['MD-0012', 'Ancillary configurable service catalog', 'Database-backed ancillary catalog must support management-controlled pricing versions, legal approval evidence, activation gates, contractor affirmative elections, entity allocation, cancellation/refund terms, and immutable historical pricing. No charge is active merely because seeded modeling rows exist.', ['No ancillary service', 'Pass-through only', 'Transparent administration fee', 'Third-party provider contract', 'Licensed compensation where legally authorized']],
      ['MD-0013', 'Permit processing economics and government fees', 'Model permit administration using $30 charge, $10 direct cost, $20 gross contribution, 200% markup on cost, and 66.67% gross margin as an editable assumption. Management/counsel must determine whether government permit fees are included in the $10 cost or separately payable; government amounts are pass-through and cannot be recognized as profit.', ['No permit service', 'Cost-only reimbursement', 'Transparent flat administration fee plus pass-through government fees', 'Third-party permit service', 'Bundled carrier compliance service']],
      ['MD-0014', 'Insurance compensation and ancillary legal approval register', 'Occupational accident, non-trucking liability, roadside assistance, physical damage, tax filings, permits, maintenance, and equipment rentals remain blocked pending required insurer, producer licensing, state/federal, tax, accounting, contractual and management evidence. Authoritative workflow baselines include IRS Form 2290 monthly-after-first-use deadlines, NY HUT quarterly/monthly/annual frequency rules, KYU quarterly zero-mile filing, NM weight-distance quarterly/electronic filing, and Oregon ODOT weight-mile reporting rules.', ['Do not offer insurance or ancillary services', 'Contractor obtains all services independently', 'Use licensed independent providers', 'Use transparent fee schedules after counsel approval', 'Use insurer-approved compensation only after written authorization']]
    ] as const;
    for (const [identifier, title, resolution, alternatives] of ancillarySelections) {
      await db.query(
        `insert into management_decisions(organization_id,decision_identifier,affected_agreements,affected_calculations,affected_workflows,description,category,responsible_approver,required_evidence,legal_significance,financial_significance,available_alternatives,recommended_resolution,status,execution_blocking)
         values($1,$2,$3,$4,$5,$6,'ancillary_management_direction','Vlad Ursu','written management selection plus counsel, insurer/licensing, tax, accounting and provider evidence as applicable','material_program_structure','material_financial_assumption',$7::jsonb,$8,'management_selected',true)
         on conflict(organization_id,decision_identifier) do nothing`,
        [organizationId, identifier, [title, 'TP-LP-036', 'TP-LP-037'], ['ancillary_revenue','profitability','settlements','ledger'], ['optional_service_enrollment','tax_permit_compliance','launch_gate'], `${title}: ${resolution}`, JSON.stringify(alternatives), resolution]
      );
    }

    const contractors: string[] = [];
    const equipmentEntity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Equipment Group LLC'`, [organizationId]);
    const equipmentOwnerLegalEntityId = equipmentEntity.rows[0]?.id ?? null;

    for (let index = 1; index <= 5; index += 1) {
      const result = await db.query<{ id: string }>(
        `insert into contractors(organization_id,legal_name,email,status,synthetic)
         values($1,$2,$3,'active',true)
         on conflict(organization_id,legal_name) do update set email=excluded.email
         returning id`,
        [organizationId, `Synthetic Contractor ${index} LLC`, `synthetic.contractor${index}@example.invalid`]
      );
      contractors.push(result.rows[0]!.id);
    }

    if (contractors[0]) {
      await db.query(
        `insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active') on conflict do nothing`,
        [organizationId, contractors[0], contractorUserId]
      );
    }

    const additionalPortalContractors = [
      [2, 'Two'],
      [3, 'Three'],
      [4, 'Four']
    ] as const;
    for (const [index, ordinal] of additionalPortalContractors) {
      const contractorId = contractors[index - 1];
      if (!contractorId) throw new Error(`synthetic contractor ${index} seed failed`);
      const portalUser = await db.query<{ id: string }>(
        `insert into users(email,full_name,password_hash,status,mfa_required)
         values($1,$2,$3,'active',false)
         on conflict(email) do update set password_hash=excluded.password_hash,status='active',mfa_required=false
         returning id`,
        [`synthetic.contractor${index}@example.invalid`, `Synthetic Contractor ${ordinal}`, contractorPasswordHash]
      );
      const portalUserId = portalUser.rows[0]!.id;
      await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing', [organizationId, portalUserId]);
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id)
        values($1,$2,'contractor','organization',$1) on conflict do nothing`, [organizationId, portalUserId]);
      await db.query(
        `insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active') on conflict do nothing`,
        [organizationId, contractorId, portalUserId]
      );
    }

    for (let index = 1; index <= 5; index += 1) {
      await db.query(
        `insert into equipment_units(organization_id,owner_legal_entity_id,unit_type,unit_number,vin,model_year,make,model,status,synthetic)
         values($1,$4,'tractor',$2,$3,2021,'Synthetic Motors','Day Cab','assigned',true)
         on conflict(organization_id,unit_number) do nothing`,
        [organizationId, `TR-SYN-${index}`, `SYNTRACTOR${String(index).padStart(10, '0')}`, equipmentOwnerLegalEntityId]
      );
      await db.query(
        `insert into equipment_units(organization_id,owner_legal_entity_id,unit_type,unit_number,vin,model_year,make,model,status,synthetic)
         values($1,$4,'trailer',$2,$3,2024,'Synthetic Trailers','Flatbed','assigned',true)
         on conflict(organization_id,unit_number) do nothing`,
        [organizationId, `TL-SYN-${index}`, `SYNTRAILER${String(index).padStart(10, '0')}`, equipmentOwnerLegalEntityId]
      );
    }

    await db.query('update equipment_units set owner_legal_entity_id=$2 where organization_id=$1 and owner_legal_entity_id is null', [organizationId, equipmentOwnerLegalEntityId]);

    for (let index = 0; index < contractors.length; index += 1) {
      const tractor = await db.query<{ id: string }>('select id from equipment_units where organization_id=$1 and unit_number=$2', [organizationId, `TR-SYN-${index + 1}`]);
      const trailer = await db.query<{ id: string }>('select id from equipment_units where organization_id=$1 and unit_number=$2', [organizationId, `TL-SYN-${index + 1}`]);
      for (const equipment of [tractor.rows[0]?.id, trailer.rows[0]?.id]) {
        if (equipment) {
          const existing = await db.query('select id from equipment_assignments where organization_id=$1 and equipment_unit_id=$2 and status=$3', [organizationId, equipment, 'active']);
          if (!existing.rows[0]) {
            await db.query(
              `insert into equipment_assignments(organization_id,equipment_unit_id,contractor_id,status,assignment_reason)
               values($1,$2,$3,'active','synthetic seed assignment')`,
              [organizationId, equipment, contractors[index]]
            );
          }
        }
      }
    }

    // Synthetic lifecycle seed records. These rows are development fixtures only and do not
    // represent real enrollment, executed contracts, actual payment history, or production title transfer.
    if (contractors[0]) {
      const contractorId = contractors[0];
      const application = await db.query<{ id: string }>(
        `insert into contractor_applications(organization_id,contractor_id,application_number,status,business_entity_type,dot_number,mc_number,years_experience,program_interest,agreement_selection,financial_disclosure,synthetic)
         values($1,$2,'SYN-APP-0001','approved','LLC','SYN-DOT-0001','SYN-MC-0001',5,'B_STANDARD','B_STANDARD','{"synthetic":true,"note":"seed disclosure only"}',true)
         on conflict(organization_id,application_number) do update set status=excluded.status returning id`,
        [organizationId, contractorId]
      );
      const applicationId = application.rows[0]!.id;
      const seedTasks = [
        ['insurance', 'Collect and verify insurance records'],
        ['registration', 'Collect registration/authority records'],
        ['financial_disclosure', 'Review financial disclosures'],
        ['agreement_selection', 'Confirm agreement and program selection'],
        ['equipment_assignment', 'Complete tractor/trailer assignment'],
        ['contract_preparation', 'Prepare counsel-controlled contract package']
      ];
      for (const [taskType, title] of seedTasks) {
        await db.query(
          `insert into contractor_onboarding_tasks(organization_id,contractor_id,contractor_application_id,task_type,title,status,completed_by,completed_at)
           values($1,$2,$3,$4,$5,'completed',$6,now()) on conflict do nothing`,
          [organizationId, contractorId, applicationId, taskType, title, ownerId]
        );
      }
      const complianceRows = [
        ['insurance', 'verified', 'SYN-INS-0001', '2026-01-01', '2027-01-01'],
        ['registration', 'verified', 'SYN-REG-0001', '2026-01-01', '2026-12-31'],
        ['operating_authority', 'verified', 'SYN-MC-0001', '2026-01-01', null],
        ['financial_disclosure', 'verified', 'SYN-FIN-0001', '2026-01-01', null]
      ];
      for (const [recordType, status, identifier, effectiveDate, expirationDate] of complianceRows) {
        const existing = await db.query('select id from contractor_compliance_records where organization_id=$1 and contractor_id=$2 and record_type=$3 and identifier=$4', [organizationId, contractorId, recordType, identifier]);
        if (!existing.rows[0]) {
          await db.query(
            `insert into contractor_compliance_records(organization_id,contractor_id,record_type,status,identifier,effective_date,expiration_date,verified_by,verified_at,synthetic)
             values($1,$2,$3,$4,$5,$6::date,$7::date,$8,now(),true)`,
            [organizationId, contractorId, recordType, status, identifier, effectiveDate, expirationDate, ownerId]
          );
        }
      }
      const lifecycleExists = await db.query(`select id from contractor_lifecycle_events where organization_id=$1 and contractor_id=$2 and event_type='synthetic_seed_lifecycle_complete'`, [organizationId, contractorId]);
      if (!lifecycleExists.rows[0]) {
        await db.query(`insert into contractor_lifecycle_events(organization_id,contractor_id,actor_user_id,event_type,payload) values($1,$2,$3,'synthetic_seed_lifecycle_complete','{"source":"seed"}')`, [organizationId, contractorId, ownerId]);
      }
    }

    await db.query(
      `update equipment_units set acquisition_date=date '2025-01-15',acquisition_cost_cents=case when unit_type='tractor' then 6500000 else 4200000 end,financing_source='synthetic independent third-party financing evidence pending',mileage=case when unit_type='tractor' then 185000 else 62000 end,condition_status='serviceable',title_status='held_by_lessor',updated_at=now()
       where organization_id=$1 and synthetic=true`,
      [organizationId]
    );

    const configForContract = await db.query<{ id: string }>(`select id from business_config_versions where organization_id=$1 order by created_at desc limit 1`, [organizationId]);
    const tractorOne = await db.query<{ id: string }>(`select id from equipment_units where organization_id=$1 and unit_number='TR-SYN-1'`, [organizationId]);
    if (contractors[0] && configForContract.rows[0] && tractorOne.rows[0]) {
      let contract = await db.query<{ id: string }>(`select id from contract_instances where organization_id=$1 and contractor_id=$2 order by created_at limit 1`, [organizationId, contractors[0]]);
      if (!contract.rows[0]) {
        contract = await db.query<{ id: string }>(
          `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,executable,synthetic)
           values($1,$2,$3,'verified-35-document-blank-package','counsel_unresolved','draft',false,true) returning id`,
          [organizationId, contractors[0], configForContract.rows[0]!.id]
        );
      }
      const contractId = contract.rows[0]!.id;
      await db.query(`update contract_instances set program_option_code='B_STANDARD' where id=$1 and organization_id=$2 and program_option_code is null`, [contractId, organizationId]);
      // Generation-faithful frozen compensation snapshot: the charge-vs-snapshot fail-closed
      // tripwire (settlements) refuses draft creation when the immutable transaction input lacks
      // the percent the contractor signed. Synthetic estate must carry the same shape the real
      // generation pipeline writes — seeded contracts without it are unverifiable by design.
      const standardOption = await db.query<{ id: string; contractor_percent: string; gross_pool_percent: string; weekly_trailer_rent_cents: number }>(`select id,contractor_percent::text,gross_pool_percent::text,weekly_trailer_rent_cents from program_options where organization_id=$1 and config_version_id=$2 and code='B_STANDARD'`, [organizationId, configForContract.rows[0]!.id]);
      const seedConfigRow = await db.query<{ version: string; config_hash: string | null }>(`select version,config_hash from business_config_versions where organization_id=$1 and id=$2`, [organizationId, configForContract.rows[0]!.id]);
      if (standardOption.rows[0] && seedConfigRow.rows[0]) {
        const inputExists = await db.query(`select id from contract_transaction_inputs where organization_id=$1 and contract_instance_id=$2`, [organizationId, contractId]);
        if (!inputExists.rows[0]) {
          const seedPayload = {
            syntheticOnly: true,
            programCode: 'B_STANDARD',
            businessConfigurationSnapshot: {
              configVersionId: configForContract.rows[0]!.id,
              configVersion: seedConfigRow.rows[0]!.version,
              configHash: seedConfigRow.rows[0]!.config_hash ?? '',
              programCode: 'B_STANDARD',
              programLabel: 'Standard rental',
              contractorPercent: Number(standardOption.rows[0]!.contractor_percent),
              grossPoolPercent: Number(standardOption.rows[0]!.gross_pool_percent),
              weeklyTrailerRentCents: Number(standardOption.rows[0]!.weekly_trailer_rent_cents ?? 0),
              ordinaryTrailerTiresIncluded: false,
              tractorTiresIncluded: false
            }
          };
          await db.query(
            `insert into contract_transaction_inputs(organization_id,contract_instance_id,contractor_id,program_option_id,tractor_equipment_unit_id,field_dictionary_version,payload,payload_hash,purchase_price_cents,down_payment_cents,weekly_payment_cents,payment_term_months,residual_amount_cents,created_by)
             values($1,$2,$3,$4,$5,'synthetic-seed-v1',$6::jsonb,$7,5000000,0,65000,18,0,$8)`,
            [organizationId, contractId, contractors[0], standardOption.rows[0]!.id, tractorOne.rows[0]!.id, JSON.stringify(seedPayload), crypto.createHash('sha256').update(JSON.stringify(seedPayload)).digest('hex'), ownerId]
          );
        }
      }
      let schedule = await db.query<{ id: string }>(`select id from purchase_schedules where organization_id=$1 and contract_instance_id=$2 and equipment_unit_id=$3`, [organizationId, contractId, tractorOne.rows[0]!.id]);
      if (!schedule.rows[0]) {
        schedule = await db.query<{ id: string }>(
          `insert into purchase_schedules(organization_id,contract_instance_id,equipment_unit_id,agreed_equipment_value_cents,initial_payment_cents,weekly_payment_cents,term_weeks,deferred_payment_weeks,financing_charge_cents,purchase_option_cents,residual_obligation_cents,prepayment_penalty_cents,status,transaction_structure,legal_characterization_status,contractual_maturity_date,projected_ownership_date,title_transfer_status)
           values($1,$2,$3,5000000,0,65000,78,0,70000,0,0,0,'draft','purchase_option_lease','counsel_review_required',(current_date + interval '78 weeks')::date,(current_date + interval '78 weeks')::date,'blocked_legal_review') returning id`,
          [organizationId, contractId, tractorOne.rows[0]!.id]
        );
      }
      const scheduleId = schedule.rows[0]!.id;
      const installmentCount = await db.query<{ count: string }>(`select count(*)::text count from purchase_schedule_installments where organization_id=$1 and purchase_schedule_id=$2`, [organizationId, scheduleId]);
      if (installmentCount.rows[0]!.count === '0') {
        const baseFinancing = Math.floor(70000 / 78);
        let financingRemainder = 70000 - baseFinancing * 78;
        for (let installment = 1; installment <= 78; installment += 1) {
          const financing = baseFinancing + (financingRemainder > 0 ? 1 : 0);
          if (financingRemainder > 0) financingRemainder -= 1;
          const adjustedPrincipal = 65000 - financing;
          await db.query(
            `insert into purchase_schedule_installments(organization_id,purchase_schedule_id,installment_number,due_date,scheduled_amount_cents,principal_cents,financing_charge_cents,fee_cents)
             values($1,$2,$3,(current_date + (($4)::text || ' weeks')::interval)::date,65000,$5,$6,0)`,
            [organizationId, scheduleId, installment, installment, adjustedPrincipal, financing]
          );
        }
      }
      const paymentExists = await db.query(`select id from purchase_payment_events where organization_id=$1 and purchase_schedule_id=$2 and source_reference='synthetic-seed-week-1'`, [organizationId, scheduleId]);
      if (!paymentExists.rows[0]) {
        const firstInstallment = await db.query<{ scheduled_amount_cents: string; principal_cents: string; financing_charge_cents: string; fee_cents: string }>(
          `select scheduled_amount_cents::text,principal_cents::text,financing_charge_cents::text,fee_cents::text
             from purchase_schedule_installments
            where organization_id=$1 and purchase_schedule_id=$2 and installment_number=1`,
          [organizationId, scheduleId]
        );
        if (!firstInstallment.rows[0]) throw new Error('seed purchase payment requires first installment');
        const installment = firstInstallment.rows[0];
        const payment = await db.query<{ id: string }>(
          `insert into purchase_payment_events(organization_id,purchase_schedule_id,payment_date,amount_cents,principal_cents,interest_cents,fee_cents,source_reference)
           values($1,$2,current_date - interval '7 days',$3,$4,$5,$6,'synthetic-seed-week-1') returning id`,
          [organizationId, scheduleId, Number(installment.scheduled_amount_cents), Number(installment.principal_cents), Number(installment.financing_charge_cents), Number(installment.fee_cents)]
        );
        await allocateDirectPaymentToInstallments(db, {
          organizationId,
          purchaseScheduleId: scheduleId,
          paymentEventId: payment.rows[0]!.id,
          amountCents: Number(installment.scheduled_amount_cents)
        });
      }

      let iftaEnrollment = await db.query<{ id: string }>(`select id from ifta_service_enrollments where organization_id=$1 and contractor_id=$2 order by created_at limit 1`, [organizationId, contractors[0]]);
      if (!iftaEnrollment.rows[0]) {
        iftaEnrollment = await db.query<{ id: string }>(
          `insert into ifta_service_enrollments(organization_id,contractor_id,contract_instance_id,status,effective_date,monthly_administration_charge_cents,monthly_servicing_cost_cents,annual_registration_administration_fee_cents,replacement_decal_processing_fee_cents,synthetic)
           values($1,$2,$3,'approved_for_modeling',date '2026-01-01',4000,1500,5000,1500,true) returning id`,
          [organizationId, contractors[0], contractId]
        );
      }
      const iftaEnrollmentId = iftaEnrollment.rows[0]!.id;
      const iftaEvents = [
        ['quarterly_return', '', 2026, 1, '2026-04-30', null, 'in_preparation', 250000, 12000, 4500],
        ['annual_registration', '', null, null, '2026-11-30', null, 'not_started', 45000, 5000, 0],
        ['decal_replacement', 'synthetic-example', null, null, null, null, 'not_started', 1000, 1500, 0]
      ];
      for (const [eventType, subtype, year, quarter, dueDate, completedDate, status, governmentPassThrough, adminRevenue, serviceCost] of iftaEvents) {
        const existingEvent = await db.query(`select id from ifta_compliance_events where organization_id=$1 and ifta_service_enrollment_id=$2 and event_type=$3 and event_subtype=$4 and period_year is not distinct from $5 and period_quarter is not distinct from $6`, [organizationId, iftaEnrollmentId, eventType, subtype, year, quarter]);
        if (!existingEvent.rows[0]) {
          await db.query(
            `insert into ifta_compliance_events(organization_id,ifta_service_enrollment_id,contractor_id,event_type,event_subtype,period_year,period_quarter,due_date,completed_date,status,government_pass_through_cents,administration_revenue_cents,servicing_cost_cents,synthetic)
             values($1,$2,$3,$4,$5,$6,$7,$8::date,$9::date,$10,$11,$12,$13,true)`,
            [organizationId, iftaEnrollmentId, contractors[0], eventType, subtype, year, quarter, dueDate, completedDate, status, governmentPassThrough, adminRevenue, serviceCost]
          );
        }
      }

      const trailerOne = await db.query<{ id: string }>(`select id from equipment_units where organization_id=$1 and unit_type='trailer' order by created_at limit 1`, [organizationId]);
      const insuranceRows = [
        ['tractor_physical_damage', tractorOne.rows[0]!.id, 6500000, 250000, 30000, 34500, '15', '5.5385', 500],
        ['trailer_physical_damage', trailerOne.rows[0]?.id ?? null, 4200000, 100000, 5000, 5750, '15', '1.4286', 100]
      ];
      for (const [coverageType, equipmentId, insuredValue, deductible, premium, charge, markup, premiumRate, servicingCost] of insuranceRows) {
        const existingCoverage = await db.query(`select id from supplemental_insurance_enrollments where organization_id=$1 and contractor_id=$2 and coverage_type=$3 and equipment_unit_id is not distinct from $4`, [organizationId, contractors[0], coverageType, equipmentId]);
        if (!existingCoverage.rows[0]) {
          await db.query(
            `insert into supplemental_insurance_enrollments(organization_id,contractor_id,equipment_unit_id,coverage_type,status,insurer_name,policy_or_program_reference,insured_value_cents,deductible_cents,actual_monthly_premium_cents,contractor_monthly_charge_cents,markup_percent,premium_rate_percent,servicing_cost_monthly_cents,compensation_model,effective_date,prorated_refund_method,synthetic)
             values($1,$2,$3,$4,'insurer_counsel_licensing_review_required','Synthetic Insurer Example','SYN-PD-MODEL',$5,$6,$7,$8,$9,$10,$11,'premium_markup',date '2026-01-01','daily pro-rata subject to insurer and counsel approval',true)`,
            [organizationId, contractors[0], equipmentId, coverageType, insuredValue, deductible, premium, charge, markup, premiumRate, servicingCost]
          );
        }
      }
    }

    const truckProviderEntity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
    if (truckProviderEntity.rows[0]) {
      const entityId = truckProviderEntity.rows[0].id;
      const locations = [
        ['principal', 'IL', '601 N East St', '', 'Gardner', '60424', '2026-01-01', null, 'active_synthetic'],
        ['operations', 'IN', 'Indiana address not used', '', 'Not used', '00000', '2027-01-01', null, 'rejected']
      ];
      for (const [locationType, state, line1, line2, city, postal, effectiveFrom, effectiveTo, status] of locations) {
        const existingLocation = await db.query(`select id from company_location_records where organization_id=$1 and legal_entity_id=$2 and location_type=$3 and state_code=$4 and effective_from=$5`, [organizationId, entityId, locationType, state, effectiveFrom]);
        if (!existingLocation.rows[0]) {
          await db.query(
            `insert into company_location_records(organization_id,legal_entity_id,location_type,state_code,address_line_1,address_line_2,city,postal_code,effective_from,effective_to,status,notes,synthetic)
             values($1,$2,$3,$4,$5,$6,$7,$8,$9::date,$10::date,$11,$12,true)`,
            [organizationId, entityId, locationType, state, line1, line2, city, postal, effectiveFrom, effectiveTo, status, state === 'IN' ? 'NOT USED — Illinois is permanent under the owner decision; this inactive controlled record is rejected and never evidences Indiana operations.' : 'Synthetic representation of current management-provided Illinois address.']
          );
        }
      }
      const jurisdictionRows = [
        ['formation', 'IL', '2026-01-01', null, 'active_synthetic', 'Synthetic representation of current Illinois formation/jurisdiction baseline; verify against formation records.'],
        ['principal_operations', 'IL', '2026-01-01', null, 'active_synthetic', 'Synthetic representation of current Illinois operations baseline.'],
        ['principal_operations', 'IN', '2027-01-01', null, 'rejected', 'NOT USED — Illinois is permanent under the owner decision; Indiana operations are inactive controlled machinery only.'],
        ['irp_base', 'IL', '2026-01-01', null, 'active_synthetic', 'Current base jurisdiction requires verification before any transition.'],
        ['ifta_base', 'IL', '2026-01-01', null, 'active_synthetic', 'Current base jurisdiction requires verification before any transition.']
      ];
      for (const [jurisdictionType, jurisdictionCode, effectiveFrom, effectiveTo, status, notes] of jurisdictionRows) {
        await db.query(
          `insert into entity_jurisdiction_records(organization_id,legal_entity_id,jurisdiction_type,jurisdiction_code,effective_from,effective_to,status,notes,synthetic)
           values($1,$2,$3,$4,$5::date,$6::date,$7,$8,true)
           on conflict(organization_id,legal_entity_id,jurisdiction_type,jurisdiction_code,effective_from) do nothing`,
          [organizationId, entityId, jurisdictionType, jurisdictionCode, effectiveFrom, effectiveTo, status, notes]
        );
      }
      const relocationTasks = [
        ['entity_registration', 'Indiana', 'Confirm Indiana registration/foreign qualification'],
        ['fmcsa_usdot', 'Federal', 'Update FMCSA/USDOT registration after genuine qualifying operations'],
        ['operating_authority', 'Federal', 'Review operating authority and process-agent records'],
        ['irp_ifta', 'Multi-state', 'Determine IRP/IFTA base jurisdiction and filing transition'],
        ['insurance_filings', 'Indiana', 'Obtain accurate insurance rating and filing review'],
        ['garaging_operations', 'Indiana', 'Verify genuine garaging and operational presence'],
        ['titles_liens', 'Multi-state', 'Review equipment titles, liens, and lessor records'],
        ['tax_registration', 'Indiana', 'Register applicable Indiana tax accounts'],
        ['contractor_classification', 'Multi-state', 'Compare Illinois/Indiana contractor classification requirements'],
        ['governing_law', 'Multi-state', 'Counsel review of governing law and dispute jurisdiction'],
        ['escrow_interest', 'Multi-state', 'Counsel review of escrow interest/refund obligations by jurisdiction'],
        ['financing_ucc', 'Multi-state', 'Review financing statements, UCC filings, and fixture/lien implications']
      ];
      for (const [category, jurisdiction, title] of relocationTasks) {
        await db.query(
          `insert into business_relocation_tasks(organization_id,legal_entity_id,category,jurisdiction,title,status,required_evidence,blocks_activation,synthetic)
           values($1,$2,$3,$4,$5,'not_applicable','NOT USED — Illinois is permanent under the owner decision; no relocation evidence is required or activation-effective',false,true)
           on conflict(organization_id,category,jurisdiction,title) do nothing`,
          [organizationId, entityId, category, jurisdiction, title]
        );
      }
    }

    const gates = [
      ['contract_execution', 'Contract execution', 'Counsel exact package/version/hash approval and owner activation approval'],
      ['settlement_posting', 'Settlement posting', 'Controller/accounting approval, reconciliation evidence, and production activation approval'],
      ['escrow_contributions', 'Escrow contributions', 'Counsel/accounting custody and interest methodology approval'],
      ['escrow_disbursements', 'Escrow disbursements', 'Controller approval, support evidence, and reconciliation controls'],
      ['bank_payments', 'Bank payments', 'Approved banking integration, dual control, and reconciliation'],
      ['title_transfer', 'Title transfer', 'Counsel-approved title/lien/default workflow'],
      ['production_enrollment', 'Production contractor enrollment', 'All legal, security, accounting, operational, data, and technical launch gates'],
      ['ifta_charge_activation', 'IFTA administration charge activation', 'Truth-in-Leasing/state/counsel review, exact contractor disclosure, reconciliation/refund controls, duplicate-charge review, and written management approval'],
      ['supplemental_insurance_charge_activation', 'Supplemental insurance charge activation', 'Insurer approval, applicable insurance licensing evidence, counsel-approved compensation/disclosure structure, contractor choice preservation, cancellation/proration controls, and written management approval'],
      ['indiana_relocation_activation', 'Indiana relocation activation', 'NOT USED — Illinois is permanent under the owner decision; the gate is documented not applicable and cannot activate relocation']
    ];
    for (const [code, name, evidence] of gates) {
      await db.query(
        `insert into launch_gates(organization_id,code,name,status,evidence_requirements)
         values($1,$2,$3,$5,$4) on conflict(organization_id,code) do nothing`,
        [organizationId, code, name, evidence, code === 'indiana_relocation_activation' ? 'not_applicable_documented' : 'blocked_not_started']
      );
    }

    const workflowDefinitions = [
      ['launch_gate_evidence_review', 'Launch gate evidence review', 'compliance', 'governance', 'manual', 72, true],
      ['integration_import_review', 'Integration import review', 'integrations', 'integrations', 'import_submitted', 72, true],
      ['contractor_onboarding', 'Contractor onboarding', 'contractors', 'contractor_lifecycle', 'application_qualified', 336, true],
      ['document_collection', 'Document collection', 'contractors', 'contractor_lifecycle', 'missing_required_document', 168, true],
      ['contract_approval', 'Contract approval', 'contracts', 'legal', 'draft_contract_created', 168, true],
      ['insurance_renewal', 'Insurance renewal', 'compliance', 'compliance', 'expiration_approaching', 720, true],
      ['registration_renewal', 'Registration renewal', 'compliance', 'compliance', 'expiration_approaching', 720, true],
      ['maintenance_requirement', 'Maintenance requirement', 'equipment', 'equipment', 'maintenance_event_or_interval', 336, true],
      ['payment_monitoring', 'Payment monitoring', 'settlements', 'financial', 'settlement_or_invoice_posted', 168, false],
      ['negative_settlement', 'Negative settlement review', 'settlements', 'financial', 'negative_net_settlement', 72, true],
      ['escrow_funding', 'Escrow funding review', 'escrow', 'financial', 'escrow_account_opened_or_reconciled', 168, true],
      ['quarterly_interest_payment', 'Quarterly interest payment', 'escrow', 'financial', 'quarter_end', 720, true],
      ['escrow_refund', 'Escrow refund', 'escrow', 'financial', 'termination_or_account_closure', 720, true],
      ['complaint_dispute', 'Complaint or dispute', 'disputes', 'contractor_relations', 'complaint_submitted', 168, true],
      ['equipment_assignment', 'Equipment assignment', 'equipment', 'equipment', 'assignment_requested', 72, true],
      ['equipment_return', 'Equipment return', 'equipment', 'equipment', 'lease_end_or_substitution', 168, true],
      ['early_payoff', 'Early payoff review', 'ownership', 'financial', 'payoff_requested', 168, true],
      ['lease_completion', 'Lease completion', 'ownership', 'ownership', 'final_payment_cleared', 240, true],
      ['title_transfer', 'Title transfer', 'ownership', 'legal', 'purchase_obligation_completed', 240, true],
      ['regulatory_review', 'Quarterly regulatory review', 'governance', 'governance', 'quarterly_schedule', 2160, true],
      ['annual_audit', 'Annual independent audit', 'governance', 'governance', 'annual_schedule', 4320, true],
      ['corrective_action', 'Corrective action verification', 'governance', 'governance', 'deficiency_identified', 720, true]
    ] as const;
    for (const [code, name, module, domain, triggerType, deadlineHours, requiresEvidence] of workflowDefinitions) {
      await db.query(
        `insert into workflow_definitions(organization_id,code,name,module,workflow_domain,trigger_type,default_deadline_hours,escalation_rules,requires_evidence,definition)
         values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         on conflict(organization_id,code) do update set name=excluded.name,module=excluded.module,workflow_domain=excluded.workflow_domain,trigger_type=excluded.trigger_type,default_deadline_hours=excluded.default_deadline_hours,escalation_rules=excluded.escalation_rules,requires_evidence=excluded.requires_evidence,definition=excluded.definition`,
        [organizationId, code, name, module, domain, triggerType, deadlineHours, JSON.stringify({ warningBeforeHours: 24, escalateToRole: 'executive_management', prohibitAutomaticPunitiveAction: true }), requiresEvidence, JSON.stringify({ requiredEvidence: requiresEvidence, blocksConsequentialActions: true, syntheticDevelopmentOnly: true })]
      );
    }

    const governanceControls = [
      ['legal_compliance_matrix', 'Truth-in-Leasing deduction and settlement control matrix', '49 CFR Part 376 payment, deduction, escrow and documentation requirements; exact applicability subject to counsel', 'compliance', 'software_implemented', 'pending_evidence', 'Counsel verification and operational evidence remain outstanding', 'Map every deduction type to executed authorization and counsel-reviewed agreement language'],
      ['compliance_control', 'Settlement deduction documentation control', 'Every deduction requires documented contractual or legal basis and immutable audit history', 'compliance', 'software_implemented', 'pending_evidence', 'Operational verification evidence not yet available', 'Perform sampled settlement/deduction audit before production activation'],
      ['independent_attorney_approval', 'Independent attorney contract package approval', 'No production contract execution until licensed counsel approves exact package/version/hash', 'legal_counsel', 'documented_policy', 'unverified', 'No independent attorney approval exists', 'Engage counsel and record exact version/hash approval evidence'],
      ['annual_independent_audit', 'Annual independent audit workflow', 'Annual independent financial/control audit with evidence export and corrective action tracking', 'executive_management', 'documented_policy', 'unverified', 'No independent audit has occurred', 'Schedule audit after controlled pilot design is complete'],
      ['quarterly_regulatory_review', 'Quarterly regulatory review', 'Quarterly review of federal/state legal and regulatory changes affecting lease-purchase operations', 'compliance', 'documented_policy', 'unverified', 'First quarterly evidence package not yet produced', 'Assign quarterly regulatory review workflow'],
      ['regulatory_change', 'Regulatory change intake and assessment', 'Material regulatory changes must be logged, assessed, assigned and implemented before reliance', 'compliance', 'software_implemented', 'pending_evidence', 'No completed regulatory review cycle exists', 'Populate counsel-reviewed initial regulatory baseline'],
      ['risk_management', 'Enterprise risk register', 'Material legal, financial, operational, safety, privacy and integration risks must have owners, mitigation and review dates', 'executive_management', 'software_implemented', 'pending_evidence', 'Risk treatment evidence incomplete', 'Complete initial management risk review'],
      ['corrective_action', 'Corrective action tracking', 'Deficiencies require owner, due date, corrective plan, evidence and effectiveness verification', 'compliance', 'software_implemented', 'pending_evidence', 'No corrective action has been independently verified effective', 'Verify first corrective-action evidence package'],
      ['contractor_complaints', 'Contractor complaint intake and confidential handling', 'Complaints must be tracked without dispatcher access to confidential details or retaliatory use', 'compliance', 'software_implemented', 'pending_evidence', 'Operational handling evidence incomplete', 'Audit access and closure-time evidence'],
      ['non_retaliation', 'Non-retaliation monitoring', 'No punishment for rejecting freight, complaints, or exercising lawful contractual rights', 'compliance', 'documented_policy', 'unverified', 'Monitoring methodology not yet independently verified', 'Define measurable adverse-action review and counsel-approved safeguards'],
      ['deduction_documentation', 'Deduction documentation register', 'All chargebacks and deductions need contractual basis, support, duplicate prevention and contractor visibility', 'financial_controller', 'software_implemented', 'pending_evidence', 'No production-sample verification exists', 'Perform synthetic end-to-end deduction audit then production control design review'],
      ['escrow_compliance', 'Escrow compliance control', 'Escrow principal, interest, refund deadlines and contractor funds must remain separately accounted', 'financial_controller', 'software_implemented', 'pending_evidence', 'Treasury methodology and custody design remain counsel/accounting gated', 'Obtain counsel/accounting approval and reconcile pilot evidence'],
      ['ownership_outcome_tracking', 'Ownership outcome tracking', 'Track completion, payoff, title transfer and post-title retention without fabricating missing outcomes', 'executive_management', 'software_implemented', 'pending_evidence', 'No mature real cohort exists', 'Validate synthetic lifecycle then collect real pilot data only after activation'],
      ['repeated_failed_lease_monitoring', 'Repeated failed lease monitoring', 'Repeat defaults/early exits require fair-cause review and program correction rather than automatic punitive action', 'compliance', 'documented_policy', 'unverified', 'No production cohort exists', 'Define review thresholds and management investigation process'],
      ['equipment_repossession_tracking', 'Equipment repossession tracking', 'Repossession/default events require legal basis, notices, condition evidence, no breach of peace and accounting reconciliation', 'equipment_management', 'documented_policy', 'unverified', 'No counsel-approved repossession workflow exists', 'Complete counsel review and evidence checklist'],
      ['conflict_of_interest', 'Affiliated equipment ownership conflict control', 'Truck Provider and Equipment Group relationships/independence must be documented and conflicts mitigated', 'executive_management', 'documented_policy', 'unverified', 'Independence and conflict evidence remains unverified', 'Document ownership, financing, pricing, allocation and independent decision controls'],
      ['recruiting_integrity', 'Recruiting integrity control', 'Recruiting statements must match approved blank documents and must not promise profit, ownership, or legal compliance', 'compliance', 'documented_policy', 'unverified', 'No approved recruiting script/package exists', 'Create counsel-approved recruiting materials and audit usage'],
      ['management_incentive_safeguards', 'Management incentive safeguards', 'Management incentives must not reward unsafe freight coercion, unsupported deductions, escrow misuse, or contractor misclassification', 'executive_management', 'documented_policy', 'unverified', 'No incentive plan review exists', 'Document incentive restrictions and committee/counsel review'],
      ['record_retention', 'Record retention and preservation control', 'Operational, financial, contract, dispute and audit evidence must be preserved according to approved retention and litigation-hold rules', 'compliance', 'software_implemented', 'pending_evidence', 'Retention schedule and legal-hold execution evidence incomplete', 'Approve retention schedule and test restoration/evidence export'],
      ['litigation_hold', 'Litigation hold control', 'Litigation holds must prevent ordinary deletion/overwrite of relevant evidence', 'legal_counsel', 'software_implemented', 'pending_evidence', 'No independent legal verification exists', 'Review hold scope, storage controls and audit export'],
      ['evidence_export', 'Evidence export control', 'Authorized audit/compliance exports must be scoped, logged, CSV-safe and reproducible', 'compliance', 'software_implemented', 'pending_evidence', 'Independent export verification incomplete', 'Perform audit export reconciliation test'],
      ['production_launch_readiness', 'Production launch readiness control', 'All legal, accounting, security, operational and technical gates must be approved before production activation', 'executive_management', 'software_implemented', 'pending_evidence', 'Production launch remains blocked', 'Complete evidence-backed multi-domain approvals']
    ] as const;
    for (const [controlType, title, requirement, roleCode, implementationStatus, verificationStatus, deficiency, corrective] of governanceControls) {
      const control = await db.query<{ id: string }>(
        `insert into governance_controls(organization_id,control_type,title,applicable_requirement,responsible_owner_user_id,responsible_role_code,implementation_status,verification_status,review_deadline,outstanding_deficiency,corrective_action_summary,independent_approval_status,synthetic)
         values($1,$2,$3,$4,$5,$6,$7,$8,date '2027-03-31',$9,$10,'pending',true)
         on conflict(organization_id,control_type,title) do update set applicable_requirement=excluded.applicable_requirement,implementation_status=excluded.implementation_status,verification_status=excluded.verification_status,outstanding_deficiency=excluded.outstanding_deficiency,corrective_action_summary=excluded.corrective_action_summary,updated_at=now()
         returning id`,
        [organizationId, controlType, title, requirement, ownerId, roleCode, implementationStatus, verificationStatus, deficiency, corrective]
      );
      if (control.rows[0]) {
        await db.query(
          `insert into governance_control_events(organization_id,governance_control_id,actor_user_id,event_type,payload)
           values($1,$2,$3,'synthetic_control_seeded',$4)`,
          [organizationId, control.rows[0].id, ownerId, JSON.stringify({ implementationStatus, verificationStatus })]
        );
      }
    }

    const riskRows = [
      ['legal', 'Contractor misclassification or lease characterization challenge', 'Independent-contractor and true-lease/security-interest outcomes remain counsel-gated across Illinois/Indiana and federal requirements.', 'high', 'critical', 'open', 'Independent structure, counsel review, accurate disclosures, no retroactive document changes', 'high'],
      ['financial', 'Negative settlement and deduction dispute exposure', 'High fixed deductions can create negative settlements, disputes, Truth-in-Leasing risk and contractor harm if unsupported.', 'high', 'high', 'mitigating', 'Deduction basis enforcement, transparent statements, negative-settlement workflow, management review', 'medium'],
      ['operational', 'Insufficient real operational history', 'Synthetic lifecycle validation cannot establish real completion rates, contractor earnings or operational compliance.', 'high', 'high', 'open', 'Controlled pilot, data-quality indicators, no fabricated outcomes, independent audit', 'high'],
      ['data_security', 'Sensitive contractor and financial data exposure', 'Private documents, audit evidence and settlement data require strong access controls, immutable storage and secure operations.', 'medium', 'critical', 'mitigating', 'MFA, RBAC, RLS, private storage, immutable audit, scoped service credentials', 'medium'],
      ['compliance', 'Escrow interest/refund noncompliance', 'Incorrect interest methodology, refund timing or commingling could create contractor liability and regulatory exposure.', 'medium', 'critical', 'mitigating', 'Exact ledger controls, Treasury evidence framework, deadline tracking, counsel/accounting approval', 'medium']
    ] as const;
    for (const [category, title, description, likelihood, impact, status, mitigation, residual] of riskRows) {
      await db.query(
        `insert into risk_register(organization_id,category,title,description,likelihood,impact,status,owner_user_id,owner_role_code,mitigation_summary,residual_risk,review_deadline,synthetic)
         values($1,$2,$3,$4,$5,$6,$7,$8,'executive_management',$9,$10,date '2027-01-31',true)
         on conflict(organization_id,category,title) do update set description=excluded.description,likelihood=excluded.likelihood,impact=excluded.impact,status=excluded.status,mitigation_summary=excluded.mitigation_summary,residual_risk=excluded.residual_risk,updated_at=now()`,
        [organizationId, category, title, description, likelihood, impact, status, ownerId, mitigation, residual]
      );
    }

    await db.query(
      `insert into corrective_actions(organization_id,title,deficiency_description,corrective_plan,owner_user_id,owner_role_code,due_date,status,synthetic)
       values($1,'Complete independent counsel and operational verification baseline','Most governance controls are documented or software-implemented but not independently verified.','Assign counsel, compliance, accounting and operational owners; collect evidence; verify effectiveness before production activation.',$2,'compliance',date '2027-02-28','open',true)
       on conflict do nothing`, [organizationId, ownerId]
    );
    await db.query(
      `insert into regulatory_change_register(organization_id,jurisdiction,topic,source_title,source_url,change_summary,impact_assessment,status,owner_user_id,owner_role_code,review_deadline,synthetic)
       values($1,'Federal/Illinois','Lease-purchase deductions, escrow, and contractor classification','Synthetic initial counsel-review placeholder','', 'No regulatory conclusion is represented. This row tracks required counsel review of Truth-in-Leasing, Illinois classification, escrow, tax, and insurance requirements. Indiana relocation is not used because Illinois is permanent under the owner decision.','Potentially material to contract execution, deductions, and escrow.','counsel_review',$2,'legal_counsel',date '2027-01-31',true)
       on conflict(organization_id,jurisdiction,topic,source_title) do nothing`, [organizationId, ownerId]
    );
    await db.query(
      `insert into conflict_of_interest_register(organization_id,person_name,role_description,relationship_type,related_party,disclosure_summary,status,mitigation_controls,review_deadline,synthetic)
       values($1,'Vlad Ursu','Management signer / ownership influence','affiliated_entity_ownership','Equipment Group LLC','Equipment Group LLC may be separately owned according to management direction, but actual ownership, management, control, guarantees, financing support, family/proxy/nominee relationships and decision independence are unverified; no independence representation is approved.','under_review','Document ownership/control, financing independence, equipment pricing, entity allocation, decision separation and counsel/accounting review.',date '2027-01-31',true)
       on conflict(organization_id,person_name,relationship_type,related_party) do update set
         disclosure_summary=excluded.disclosure_summary,status='under_review',mitigation_controls=excluded.mitigation_controls,updated_at=now()`, [organizationId]
    );
    await db.query(
      `update conflict_of_interest_register set common_ownership=null,common_management=null,common_control=null,guarantee_or_credit_support=null,financial_support=null,family_proxy_nominee_relationship=null,decision_independence=null,ownership_percent=null,evidence_source=null,evidence_date=null,counsel_review_status='unreviewed',execution_blocking=true
       where organization_id=$1 and person_name='Vlad Ursu' and relationship_type='affiliated_entity_ownership' and related_party='Equipment Group LLC'`, [organizationId]
    );

    const kpiDefinitions = [
      ['lease_completion_rate','Lease completion rate','ownership','Above 60% for mature cohorts','Verified title-transfer outcomes divided by mature original participant cohorts; refinancing, equipment replacement, or recreation does not reset cohort','lt',60],
      ['early_exit_rate','Early exits','ownership','Investigate above 40%','Early termination/default/void exits divided by started cohort before expected completion maturity','gt',40],
      ['median_weekly_contractor_net','Median weekly contractor operating earnings','contractor_success','$2,000+ before income tax at 2,400–2,700 miles','Median settlement cash less complete outside business expenses for mileage-qualified active weeks; financing principal and refundable reserves separately distinguished','lt',2000],
      ['negative_settlement_frequency','Negative settlement frequency','financial','Below 3%','Posted settlements with negative net divided by posted settlements','gt',3],
      ['maintenance_reserve_sufficiency','Maintenance reserve sufficiency','equipment','Adequate for projected obligations','Reserve balance divided by documented projected maintenance obligations; insufficient data when projections are absent','lt',100],
      ['load_decline_rate','Load decline rate','operations','Track without punishment','Valid declined freight offers divided by valid freight offers; duplicate, withdrawn and unavailable offers excluded; never automatic punishment','gt',20],
      ['average_deadhead_percent','Average deadhead','operations','Ideally below 10%, target maximum 12%','Empty miles divided by total miles from authoritative source records','gt',12],
      ['time_to_ownership_months','Time to ownership','ownership','Lease commencement to completed title transfer','Median months from original lease commencement to verified title transfer for completed ownership outcomes',null,null],
      ['title_administration_days','Title administration time','ownership','Ten business days after cleared final payment, subject to counsel confirmation','Days from cleared final payment to completed title transfer/document submission milestone','gt',14],
      ['escrow_refund_cycle_days','Escrow refund cycle','escrow','Internal 30-day target and applicable legal deadline','Median days from legally relevant termination/account closure date to account-level completed final refund; partial refunds and overdue open accounts tracked separately','gt',30],
      ['dispute_closure_days','Dispute closure time','disputes','Under seven days','Days from dispute creation to resolution/closure','gt',7],
      ['post_title_retention_6m','Post-title retention at six months','contractor_success','Track at six months','Percentage of completed title recipients still active/retained at six months where measurable',null,null],
      ['post_title_retention_12m','Post-title retention at twelve months','contractor_success','Track at twelve months','Percentage of completed title recipients still active/retained at twelve months where measurable',null,null],
      ['ifta_deadline_compliance','IFTA deadline compliance','compliance','No overdue synthetic compliance deadlines','Completed/filed IFTA events by due date divided by due events','lt',100],
      ['insurance_evidence_currency','Insurance evidence currency','compliance','No expired required insurance evidence','Verified/unexpired insurance records divided by required insurance records','lt',100]
    ] as const;
    for (const [key, name, category, target, methodology, operator, threshold] of kpiDefinitions) {
      await db.query(
        `insert into kpi_metric_definitions(organization_id,metric_key,name,category,target_text,methodology,alert_operator,alert_threshold)
         values($1,$2,$3,$4,$5,$6,$7,$8)
         on conflict(organization_id,metric_key) do update set name=excluded.name,category=excluded.category,target_text=excluded.target_text,methodology=excluded.methodology,alert_operator=excluded.alert_operator,alert_threshold=excluded.alert_threshold`,
        [organizationId, key, name, category, target, methodology, operator, threshold]
      );
    }

    const reviewDefinition = await db.query<{ id: string }>(`select id from workflow_definitions where organization_id=$1 and code='regulatory_review'`, [organizationId]);
    if (reviewDefinition.rows[0]) {
      const workflow = await db.query<{ id: string }>(
        `insert into workflow_instances(organization_id,workflow_definition_id,owner_user_id,status,deadline_at,trigger_description,escalation_level)
         values($1,$2,$3,'open',now()+interval '90 days','Synthetic initial quarterly regulatory review cycle',0)
         returning id`,
        [organizationId, reviewDefinition.rows[0].id, ownerId]
      );
      await db.query(
        `insert into workflow_events(organization_id,workflow_instance_id,actor_user_id,event_type,payload)
         values($1,$2,$3,'workflow_opened',$4)`,
        [organizationId, workflow.rows[0]!.id, ownerId, JSON.stringify({ synthetic: true, trigger: 'seed' })]
      );
      await db.query(
        `insert into notifications(organization_id,recipient_user_id,workflow_instance_id,severity,title,body,action_url)
         values($1,$2,$3,'warning','Synthetic regulatory review workflow open','Initial quarterly regulatory review requires evidence before production reliance. Email delivery is not configured or claimed.','/compliance')`,
        [organizationId, ownerId, workflow.rows[0]!.id]
      );
    }

    const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC'`, [organizationId]);
    const legalEntityId = entity.rows[0]?.id;
    const ledgerEntities = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1`, [organizationId]);
    if (ledgerEntities.rows.length) {
      const accounts = [
        ['1000', 'Cash', 'asset', 'debit'],
        ['1100', 'Contractor receivable', 'asset', 'debit'],
        ['1110', 'Negative settlement carryforward for settlement recovery', 'asset', 'debit'],
        ['1150', 'Ancillary compensation receivable', 'asset', 'debit'],
        ['1200', 'Intercompany service-provider receivable', 'asset', 'debit'],
        ['2000', 'Contractor settlement payable', 'liability', 'credit'],
        ['2200', 'Contractor deductions clearing', 'liability', 'credit'],
        ['2210', 'Supplemental insurance clearing', 'liability', 'credit'],
        ['2230', 'Ancillary service collections clearing', 'liability', 'credit'],
        ['2300', 'Due to ancillary service providers', 'liability', 'credit'],
        ['2310', 'Equipment financing pass-through payable', 'liability', 'credit'], ['2320', 'Purchase-credit obligation', 'liability', 'credit'],
        ['4100', 'IFTA administration revenue', 'revenue', 'credit'],
        ['4200', 'Ancillary optional-service revenue', 'revenue', 'credit'],
        ['4210', 'Ancillary commission and referral revenue', 'revenue', 'credit'],
        ['2100', 'Escrow principal liability', 'liability', 'credit'],
        ['2110', 'Escrow interest payable', 'liability', 'credit'],
        ['2120', 'Maintenance reserve liability', 'liability', 'credit'],
        ['2130', 'Tire reserve liability', 'liability', 'credit'],
        ['4000', 'Freight revenue clearing', 'clearing', 'credit'],
        ['1300', 'Equipment inventory', 'asset', 'debit'],
        ['1310', 'Equipment financing receivable', 'asset', 'debit'],
        ['4300', 'Equipment sale revenue', 'revenue', 'credit'],
        ['4310', 'Equipment financing income', 'revenue', 'credit'], ['4320', 'Contractually retained purchase-credit income', 'revenue', 'credit'],
        ['5000', 'Contractor compensation expense', 'expense', 'debit'],
        ['5210', 'Negative settlement balance write-off', 'expense', 'debit'],
        ['5200', 'Equipment cost of sales', 'expense', 'debit'],
        ['6300', 'Equipment expected credit loss expense', 'expense', 'debit'],
        ['6310', 'Equipment repossession and recovery expense', 'expense', 'debit'],
        ['6320', 'Equipment cost of capital expense', 'expense', 'debit'],
        ['6000', 'Escrow interest expense', 'expense', 'debit']
      ];
      for (const ledgerEntity of ledgerEntities.rows) {
        for (const [code, name, type, normal] of accounts) {
          const chart = await db.query<{ id: string }>(
            `insert into chart_of_accounts(organization_id,legal_entity_id,code,name,account_type,normal_balance)
             values($1,$2,$3,$4,$5,$6) on conflict do nothing returning id`,
            [organizationId, ledgerEntity.id, code, name, type, normal]
          );
          let chartId = chart.rows[0]?.id;
          if (!chartId) chartId = (await db.query<{ id: string }>('select id from chart_of_accounts where organization_id=$1 and legal_entity_id=$2 and code=$3', [organizationId, ledgerEntity.id, code])).rows[0]?.id;
          await db.query('insert into ledger_accounts(organization_id,chart_account_id,legal_entity_id,name) values($1,$2,$3,$4) on conflict do nothing', [organizationId, chartId, ledgerEntity.id, name]);
        }
        // Synthetic accounting periods span 2026-01 (fixtures carry fixed 2026 dates) through
        // 12 months ahead of the seeding date — a fixed 12-month window drifts stale as real time
        // crosses the seeded horizon and posting starts failing closed on a missing open period.
        const monthsAheadOfHorizon = 12;
        const seedNow = new Date();
        const monthSpan = (seedNow.getUTCFullYear() - 2026) * 12 + seedNow.getUTCMonth() + 1 + monthsAheadOfHorizon;
        for (let month = 0; month < monthSpan; month += 1) {
          await db.query(
            `insert into accounting_periods(organization_id,legal_entity_id,period_start,period_end,status)
             values($1,$2,(date '2026-01-01' + ($3::int * interval '1 month'))::date,(date '2026-01-01' + (($3::int + 1) * interval '1 month') - interval '1 day')::date,'open') on conflict do nothing`,
            [organizationId, ledgerEntity.id, month]
          );
        }
      }
    }


    const settlementContract = contractors[0] ? await db.query<{ id: string }>(`select id from contract_instances where organization_id=$1 and contractor_id=$2 order by created_at limit 1`, [organizationId, contractors[0]]) : { rows: [] as { id: string }[] };
    if (contractors[0] && settlementContract.rows[0]) {
      const freightRows = [
        ['SYN-FREIGHT-001', '2026-12-01', 650000, 75000, 2450, 210],
        ['SYN-FREIGHT-002', '2026-12-03', 600000, 50000, 2380, 190]
      ] as const;
      for (const [externalId, freightDate, linehaul, accessorial, loaded, empty] of freightRows) {
        await db.query(
          `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
           values($1,$2,$3,'synthetic',$4,$5,$6,$7,$8,$9,$5,'approved_for_settlement',true)
           on conflict do nothing`,
          [organizationId, contractors[0], settlementContract.rows[0]!.id, externalId, freightDate, linehaul, accessorial, loaded, empty]
        );
      }
      const reserveAccount = await db.query<{ id: string }>(
        `insert into escrow_accounts(organization_id,contractor_id,account_type,synthetic) values($1,$2,'maintenance_reserve',true)
         on conflict(organization_id,contractor_id,account_type) do update set contractor_id=excluded.contractor_id returning id`,
        [organizationId, contractors[0]]
      );
      const accountId = reserveAccount.rows[0]!.id;
      const existingEscrow = await db.query<{ count: string }>(`select count(*)::text count from escrow_transactions where organization_id=$1 and escrow_account_id=$2`, [organizationId, accountId]);
      if (existingEscrow.rows[0]!.count === '0') {
        await db.query(`insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,synthetic) values($1,$2,date '2026-01-01',1,'deposit',1000000,1000000,0,'Canonical synthetic opening reserve principal',true)`, [organizationId, accountId]);
        await db.query(`insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,synthetic) values($1,$2,date '2026-03-31',2,'interest_accrual',10000,0,10000,'Canonical synthetic accrued interest payable',true)`, [organizationId, accountId]);
        await db.query(`insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,synthetic) values($1,$2,date '2026-04-05',3,'interest_payment',10000,0,-10000,'Canonical synthetic interest payment leaving zero interest payable',true)`, [organizationId, accountId]);
      }
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
      const legalEntityId = entity.rows[0]?.id;
      const accountFor = async (code: string) => (await db.query<{ id: string }>(`select la.id from ledger_accounts la join chart_of_accounts ca on ca.id=la.chart_account_id and ca.organization_id=la.organization_id where la.organization_id=$1 and la.legal_entity_id=$2 and ca.code=$3 limit 1`, [organizationId, legalEntityId, code])).rows[0]!.id;
      const postOpeningEntry = async (date: string, sourceReference: string, memo: string, lines: unknown[]) => {
        if (!legalEntityId) return;
        const period = await db.query<{ id: string }>(`select id from accounting_periods where organization_id=$1 and legal_entity_id=$2 and period_start<=$3 and period_end>=$3 and status='open' limit 1`, [organizationId, legalEntityId, date]);
        const batch = await db.query<{ id: string }>(
          `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic)
           values($1,$2,'escrow_opening_balance',$3,'approved',$4,$5,true) on conflict do nothing returning id`,
          [organizationId, legalEntityId, sourceReference, financeUsers.accounting_preparer, financeUsers.financial_controller]
        );
        if (!batch.rows[0] || !period.rows[0]) return;
        await db.query(`select post_journal_entry($1,$2,$3,$4,$5,$6,$7::jsonb,$8,null)`, [organizationId, legalEntityId, batch.rows[0].id, period.rows[0].id, date, memo, JSON.stringify(lines), financeUsers.accounting]);
      };
      if (legalEntityId) {
        const cash = await accountFor('1000');
        const reservePrincipal = await accountFor('2120');
        const interestPayable = await accountFor('2110');
        const interestExpense = await accountFor('6000');
        await postOpeningEntry('2026-01-01', 'canonical-reserve-opening-principal', 'Canonical synthetic reserve opening principal', [
          { ledger_account_id: cash, debit_cents: 1000000, credit_cents: 0, memo: 'Synthetic cash funding of contractor escrow principal' },
          { ledger_account_id: reservePrincipal, contractor_id: contractors[0], debit_cents: 0, credit_cents: 1000000, memo: 'Contractor-owned maintenance-reserve principal liability' }
        ]);
        await postOpeningEntry('2026-03-31', 'canonical-escrow-interest-accrual', 'Canonical synthetic escrow interest accrual', [
          { ledger_account_id: interestExpense, debit_cents: 10000, credit_cents: 0, memo: 'Synthetic escrow interest expense' },
          { ledger_account_id: interestPayable, contractor_id: contractors[0], debit_cents: 0, credit_cents: 10000, memo: 'Contractor escrow interest payable' }
        ]);
        await postOpeningEntry('2026-04-05', 'canonical-escrow-interest-payment', 'Canonical synthetic escrow interest payment', [
          { ledger_account_id: interestPayable, contractor_id: contractors[0], debit_cents: 10000, credit_cents: 0, memo: 'Synthetic escrow interest payment liability reduction' },
          { ledger_account_id: cash, debit_cents: 0, credit_cents: 10000, memo: 'Synthetic cash payment; no real funds moved' }
        ]);
      }
      await db.query(
        `insert into treasury_rate_records(organization_id,auction_date,security_term,yield_percent,source_record_identifier,source_url,retrieval_date,synthetic)
         values($1,date '2026-12-01','13-week Treasury bill','5.000000','SYNTHETIC-TREASURY-13W-2026-12-01','https://home.treasury.gov/resource-center/data-chart-center/interest-rates',current_date,true)
         on conflict(organization_id,source_record_identifier) do nothing`,
        [organizationId]
      );
    }

    const performanceSeed = await seedPerformanceFleet(db, organizationId, ownerId);
    const performancePortalContractor = await db.query<{ id: string }>(`select id from contractors where organization_id=$1 and legal_name='Synthetic Performance Contractor 01 LLC'`, [organizationId]);
    if (performancePortalContractor.rows[0]) {
      const performancePortalUser = await db.query<{ id: string }>(
        `insert into users(email,full_name,password_hash,status,mfa_required)
         values('synthetic.performance.contractor1@example.invalid','Synthetic Performance Contractor One',$1,'active',false)
         on conflict(email) do update set password_hash=excluded.password_hash,status='active',mfa_required=false
         returning id`, [contractorPasswordHash]
      );
      const performancePortalUserId = performancePortalUser.rows[0]!.id;
      await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing', [organizationId, performancePortalUserId]);
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'contractor','organization',$1) on conflict do nothing`, [organizationId, performancePortalUserId]);
      await db.query(`insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active') on conflict do nothing`, [organizationId, performancePortalContractor.rows[0]!.id, performancePortalUserId]);
    }
    console.log(`synthetic performance fleet complete: ${performanceSeed.contractors} contractors, ${performanceSeed.drivers} drivers, ${performanceSeed.calculation.snapshotsInserted} new score snapshots`);

    const legalDemoContractors = await db.query<{ id: string; legal_name: string }>(
      `select id,legal_name from contractors where organization_id=$1 and legal_name like 'Synthetic Performance Contractor %' order by legal_name limit 8`,
      [organizationId]
    );
    let legalWorkflowCount = 0;
    for (const [index, contractor] of legalDemoContractors.rows.entries()) {
      const programCode = (['A_OWNER', 'B_STANDARD', 'C_NEWER', 'D_INCLUSIVE'] as const)[index % 4]!;
      const financedEquipment = programCode !== 'A_OWNER';
      const triggerEvents = [
        ...(index === 4 ? ['cargo_or_property_damage_claim'] : []),
        ...(index === 5 ? ['voluntary_or_walkaway_exit', 'equipment_return'] : []),
        ...(index === 6 ? ['equipment_delivery'] : []),
        ...(index === 7 ? ['payoff_or_title_transfer', 'final_settlement'] : [])
      ];
      await syncLegalWorkflowChecklist(db, {
        organizationId,
        contractorId: contractor.id,
        contractInstanceId: null,
        createdBy: ownerId,
        facts: {
          contractorType: 'independent_contractor',
          contractorEntityType: index % 3 === 0 ? 'individual' : 'business_entity',
          driverStructure: index % 5 === 0 ? 'multi_driver' : 'single_driver',
          programCode,
          jurisdiction: index === 5 ? 'Indiana' : 'Illinois',
          equipmentTransactionPresent: financedEquipment,
          equipmentOwnershipStructure: financedEquipment ? (index % 2 === 0 ? 'equipment_group_financed_tractor' : 'third_party_financed_tractor') : 'contractor_owned_tractor',
          ...(financedEquipment ? { equipmentTransactionType: 'financed_purchase' as const } : {}),
          ownershipPath: financedEquipment ? (index % 4 === 3 ? 'walkaway_lease' : 'accelerated_lease_purchase') : 'none',
          walkawaySelected: financedEquipment && index % 4 === 3,
          maintenanceReserveRequired: financedEquipment,
          tireReserveRequired: programCode !== 'D_INCLUSIVE',
          securityEscrowRequired: financedEquipment,
          optionalServiceSlugs: [
            ...(index % 3 === 0 ? ['ifta_administration'] : []),
            ...(index % 4 === 1 ? ['tractor_physical_damage_insurance'] : []),
            ...(index % 4 === 2 ? ['fuel_administration'] : [])
          ],
          triggerEvents
        }
      });
      legalWorkflowCount += 1;
    }
    console.log(`synthetic legal workflow foundation complete: ${legalWorkflowCount} contractor checklist workflows`);

    const integrationConnections = [
      ['datatruck', 'csv_import', 'inbound', ['contractor','truck','trailer','equipment_assignment','freight_transaction','delivery_document'], { mode: 'versioned_csv_foundation', writeback: false, liveApiDocumentationAvailable: false, syntheticFixtures: true }],
      ['accounting_system', 'general_ledger_export', 'outbound', ['journal_entry','account_mapping','reconciliation'], { mode: 'adapter_interface_only', liveConnectionConfigured: false }],
      ['bank_statement', 'statement_import', 'inbound', ['bank_transaction','reconciliation'], { mode: 'adapter_interface_only', liveConnectionConfigured: false }],
      ['fuel_card', 'transaction_import', 'inbound', ['fuel_transaction','fuel_tax_allocation'], { mode: 'adapter_interface_only', liveConnectionConfigured: false }],
      ['tms_provider', 'dispatch_settlement_import', 'inbound', ['dispatch_order','load_tender','settlement_export'], { mode: 'adapter_interface_only', liveConnectionConfigured: false }],
      ['eld_provider', 'telemetry_import', 'inbound', ['eld_status','mileage','location_event'], { mode: 'adapter_interface_only', liveConnectionConfigured: false }],
      ['maintenance_system', 'repair_order_import', 'inbound', ['maintenance_order','parts_labor_cost'], { mode: 'adapter_interface_only', liveConnectionConfigured: false }],
      ['electronic_signature', 'envelope_api', 'bidirectional', ['contract_envelope','signature_evidence'], { mode: 'adapter_interface_only', sendingDisabled: true, liveConnectionConfigured: false }],
      ['official_treasury', 'reference_data_import', 'inbound', ['treasury_rate'], { mode: 'manual_reference_import', syntheticFixtureOnly: true }],
      ['insurance_provider', 'policy_data_adapter', 'inbound', ['coverage','premium','proof_of_insurance'], { mode: 'adapter_interface_only', purchaseDisabled: true, liveConnectionConfigured: false }],
      ['registration_service', 'filing_adapter', 'bidirectional', ['registration','permit','filing_evidence'], { mode: 'adapter_interface_only', filingDisabled: true, liveConnectionConfigured: false }],
      ['transactional_email', 'notification_provider', 'notification', ['email_notification'], { mode: 'adapter_interface_only', deliveryOperational: false, credentialsConfigured: false, productionClaim: false }],
      ['sms_notifications', 'notification_provider', 'notification', ['sms_notification'], { mode: 'adapter_interface_only', deliveryOperational: false, credentialsConfigured: false, productionClaim: false }],
      ['object_storage', 'private_document_storage', 'storage', ['document_object'], { mode: 'private_local_development_storage', managedProductionStorageConfigured: false, versioningRequired: true, retentionLockRequired: true }],
      ['monitoring', 'observability_exporter', 'monitoring', ['application_log','metric','alert'], { mode: 'adapter_interface_only', productionMonitoringConfigured: false }]
    ] as const;
    for (const [provider, adapterType, direction, supportedEntityTypes, configuration] of integrationConnections) {
      await db.query(
        `insert into integration_connections(organization_id,provider,environment,status,capabilities,adapter_type,direction,supported_entity_types,configuration)
         values($1,$2,'development','disabled',$3,$4,$5,$6::jsonb,$7::jsonb)
         on conflict(organization_id,provider,environment) do update set capabilities=excluded.capabilities,adapter_type=excluded.adapter_type,direction=excluded.direction,supported_entity_types=excluded.supported_entity_types,configuration=excluded.configuration,status='disabled',updated_at=now()`,
        [organizationId, provider, JSON.stringify(configuration), adapterType, direction, JSON.stringify(supportedEntityTypes), JSON.stringify(configuration)]
      );
    }

    console.log('synthetic seed complete');
    if (!process.env.SEED_OWNER_PASSWORD) {
      console.log('Generated owner password was not requested through env; set SEED_OWNER_PASSWORD and rerun seed for a known local password.');
    }
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
