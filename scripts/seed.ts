import './load-env';
import { migrationDatabaseUrl } from './migration-env';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { systemDb } from '@/lib/db';
import { getEnv } from '@/lib/env';
import { importLegalPackage } from '@/lib/legal-package';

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
  'dashboard.executive.read', 'finance.profitability.read', 'operations.kpi.read', 'contractor.read', 'contractor.write',
  'contractor.financial_sensitive.read', 'contractor.onboarding.manage', 'config.read', 'config.propose',
  'config.approve', 'contracts.read', 'contracts.draft', 'contracts.generate', 'contracts.counsel_approve',
  'contracts.business_approve', 'contracts.execute', 'equipment.read', 'equipment.write', 'equipment.assign',
  'equipment.maintenance.write', 'settlement.read', 'settlement.import', 'settlement.draft', 'settlement.approve',
  'settlement.correct', 'escrow.read', 'escrow.post_draft', 'escrow.approve_disbursement', 'escrow.verify_interest',
  'escrow.reconcile', 'purchase.read', 'purchase.manage', 'title.read', 'title.manage', 'dispute.read',
  'dispute.create_self', 'dispute.manage', 'governance.read', 'governance.manage', 'risk.manage',
  'litigation_hold.manage', 'users.manage', 'users.assign_privileged', 'integrations.manage', 'audit.read_scoped', 'reports.export_scoped',
  'documents.read', 'documents.write', 'documents.download', 'decisions.manage', 'decisions.legal_resolve', 'launch_gate.read', 'launch_gate.approve_business',
  'launch_gate.approve_financial', 'launch_gate.approve_legal', 'launch_gate.approve_technical',
  'ledger.prepare', 'ledger.approve', 'ledger.post'
] as const;

const rolePermissionMap: Record<string, string[]> = {
  company_owner: [...permissions],
  executive_management: ['decisions.manage','dashboard.executive.read','finance.profitability.read','operations.kpi.read','contractor.read','config.read','contracts.read','equipment.read','settlement.read','escrow.read','purchase.read','title.read','dispute.read','governance.read','audit.read_scoped','reports.export_scoped','documents.read','launch_gate.read'],
  financial_controller: ['ledger.prepare','ledger.approve','ledger.post','dashboard.executive.read','finance.profitability.read','contractor.read','config.read','settlement.read','settlement.approve','settlement.correct','escrow.read','escrow.approve_disbursement','escrow.verify_interest','escrow.reconcile','purchase.read','audit.read_scoped','reports.export_scoped','documents.read','launch_gate.read','launch_gate.approve_financial'],
  accounting: ['ledger.prepare','ledger.post','contractor.read','settlement.read','settlement.import','settlement.draft','escrow.read','escrow.post_draft','purchase.read','documents.read','documents.write','launch_gate.read'],
  compliance: ['decisions.manage','contractor.read','contractor.write','contractor.onboarding.manage','config.read','equipment.read','dispute.read','dispute.manage','governance.read','governance.manage','risk.manage','audit.read_scoped','documents.read','launch_gate.read'],
  legal_counsel: ['decisions.manage','decisions.legal_resolve','contracts.read','contracts.draft','contracts.counsel_approve','governance.read','litigation_hold.manage','documents.read','documents.download','launch_gate.read','launch_gate.approve_legal'],
  dispatcher: ['contractor.read','equipment.read'],
  maintenance_personnel: ['equipment.read','equipment.maintenance.write'],
  equipment_management: ['contractor.read','equipment.read','equipment.write','equipment.assign','purchase.read','title.read','title.manage','documents.read','launch_gate.read'],
  independent_auditor: ['dashboard.executive.read','operations.kpi.read','contractor.read','config.read','contracts.read','equipment.read','settlement.read','escrow.read','purchase.read','audit.read_scoped','reports.export_scoped','documents.read','launch_gate.read'],
  contractor: ['contractor.read','settlement.read','escrow.read','purchase.read','dispute.create_self','documents.read','documents.download'],
  system_administrator: ['users.manage','integrations.manage','launch_gate.read','launch_gate.approve_technical']
};

function sha256(value: unknown) {
  return crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

async function main() {
  if (getEnv().APP_ENV === 'production') throw new Error('Synthetic seed cannot run in production');
  await systemDb(async (db) => {
    for (const [code, name] of roles) {
      await db.query('insert into roles(code,name) values($1,$2) on conflict(code) do update set name=excluded.name', [code, name]);
    }
    for (const code of permissions) {
      await db.query('insert into permissions(code,description) values($1,$2) on conflict(code) do nothing', [code, code.replaceAll('.', ' / ')]);
    }
    await db.query('delete from role_permissions');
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
       values($1,'Equipment Group LLC','independent_equipment_lessor_unverified','unverified')
       on conflict do nothing`, [organizationId]
    );

    const ownerPassword = process.env.SEED_OWNER_PASSWORD || crypto.randomBytes(12).toString('base64url');
    const passwordHash = await bcrypt.hash(ownerPassword, 12);
    const owner = await db.query<{ id: string }>(
      `insert into users(email,full_name,password_hash,status,mfa_required)
       values('info@truckprovider.com','Vlad Ursu',$1,'active',true)
       on conflict(email) do update set password_hash=excluded.password_hash, status='active', mfa_required=true
       returning id`, [passwordHash]
    );
    const ownerId = owner.rows[0]?.id as string;
    await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing', [organizationId, ownerId]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id)
      values($1,$2,'company_owner','organization',$1) on conflict do nothing`, [organizationId, ownerId]);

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
    const configVersion = '1.0.3-approved-business-input-2026-12-10';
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

    const legalImport = await importLegalPackage(db, organizationId, ownerId);
    if (legalImport.templates !== 32) throw new Error(`expected 32 legal document templates, imported ${legalImport.templates}`);

    const managementSelections = [
      ['MD-0001', 'Early payoff penalty', 'Zero prepayment penalty selected by management, subject to applicable counsel approval.', 'resolved'],
      ['MD-0002', 'Lessor-controlled title documentation deadline', 'Ten business days after cleared final payment and satisfaction of specified purchase obligations, subject to counsel confirmation.', 'management_selected'],
      ['MD-0003', 'Production application repository', 'Separate private production application repository selected; temporary public development does not waive production privacy launch gates.', 'management_selected'],
      ['MD-0004', 'Newer-model trailer eligibility', 'Three model years old or newer using contract-effective-date reference year, documented equipment condition, and no retroactive downgrade merely because the calendar year changes.', 'management_selected'],
      ['MD-0005', 'Equipment financing structure', 'Genuinely independent third-party equipment financing selected subject to legal verification.', 'management_selected'],
      ['MD-0006', 'Public website scope', 'Public website limited to approved recruiting materials, educational information, and approved blank documents.', 'management_selected'],
      ['MD-0007', 'Initial controlled pilot', 'Initial controlled pilot limited to five contractors.', 'management_selected'],
      ['MD-0008', 'Target carrier operating profit margin', 'Target carrier operating profit margin is 15%.', 'management_selected']
    ] as const;
    for (const [identifier, title, resolution, status] of managementSelections) {
      await db.query(
        `insert into management_decisions(organization_id,decision_identifier,affected_agreements,affected_calculations,affected_workflows,description,category,responsible_approver,required_evidence,legal_significance,financial_significance,available_alternatives,recommended_resolution,status,execution_blocking,resolution_text,resolved_by,resolved_at)
         values($1,$2,$3,$4,$5,$6,'management_direction','Vlad Ursu','written management selection plus applicable counsel/accounting approval where required','material_program_structure','material_financial_assumption','[]',$7,$8,true,$7,$9,now())
         on conflict(organization_id,decision_identifier) do update set resolution_text=excluded.resolution_text,status=excluded.status,updated_at=now()`,
        [organizationId, identifier, [title], ['profitability'], ['contract_preparation','launch_gate'], `${title}: ${resolution}`, resolution, status, ownerId]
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

    const gates = [
      ['contract_execution', 'Contract execution', 'Counsel exact package/version/hash approval and owner activation approval'],
      ['settlement_posting', 'Settlement posting', 'Controller/accounting approval, reconciliation evidence, and production activation approval'],
      ['escrow_contributions', 'Escrow contributions', 'Counsel/accounting custody and interest methodology approval'],
      ['escrow_disbursements', 'Escrow disbursements', 'Controller approval, support evidence, and reconciliation controls'],
      ['bank_payments', 'Bank payments', 'Approved banking integration, dual control, and reconciliation'],
      ['title_transfer', 'Title transfer', 'Counsel-approved title/lien/default workflow'],
      ['production_enrollment', 'Production contractor enrollment', 'All legal, security, accounting, operational, data, and technical launch gates']
    ];
    for (const [code, name, evidence] of gates) {
      await db.query(
        `insert into launch_gates(organization_id,code,name,status,evidence_requirements)
         values($1,$2,$3,'blocked_not_started',$4) on conflict(organization_id,code) do nothing`,
        [organizationId, code, name, evidence]
      );
    }

    const workflowDefinitions = [
      ['launch_gate_evidence_review', 'Launch gate evidence review', 'compliance', { requiredEvidence: true, blocksConsequentialActions: true }],
      ['integration_import_review', 'Integration import review', 'integrations', { requireValidationBeforeApproval: true, replayProtection: true }]
    ];
    for (const [code, name, module, definition] of workflowDefinitions) {
      await db.query(
        `insert into workflow_definitions(organization_id,code,name,module,definition)
         values($1,$2,$3,$4,$5) on conflict(organization_id,code) do nothing`,
        [organizationId, code, name, module, definition]
      );
    }

    const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC'`, [organizationId]);
    const legalEntityId = entity.rows[0]?.id;
    if (legalEntityId) {
      const accounts = [
        ['1000', 'Cash', 'asset', 'debit'],
        ['2000', 'Contractor settlement payable', 'liability', 'credit'],
        ['2100', 'Escrow principal liability', 'liability', 'credit'],
        ['2110', 'Escrow interest payable', 'liability', 'credit'],
        ['4000', 'Freight revenue clearing', 'clearing', 'credit'],
        ['5000', 'Contractor compensation expense', 'expense', 'debit'],
        ['6000', 'Escrow interest expense', 'expense', 'debit']
      ];
      for (const [code, name, type, normal] of accounts) {
        const chart = await db.query<{ id: string }>(
          `insert into chart_of_accounts(organization_id,legal_entity_id,code,name,account_type,normal_balance)
           values($1,$2,$3,$4,$5,$6) on conflict do nothing returning id`,
          [organizationId, legalEntityId, code, name, type, normal]
        );
        let chartId = chart.rows[0]?.id;
        if (!chartId) chartId = (await db.query<{ id: string }>('select id from chart_of_accounts where organization_id=$1 and legal_entity_id=$2 and code=$3', [organizationId, legalEntityId, code])).rows[0]?.id;
        await db.query('insert into ledger_accounts(organization_id,chart_account_id,legal_entity_id,name) values($1,$2,$3,$4) on conflict do nothing', [organizationId, chartId, legalEntityId, name]);
      }
      await db.query(
        `insert into accounting_periods(organization_id,legal_entity_id,period_start,period_end,status)
         values($1,$2,date '2026-12-01',date '2026-12-31','open') on conflict do nothing`,
        [organizationId, legalEntityId]
      );
    }

    await db.query(
      `insert into integration_connections(organization_id,provider,environment,status,capabilities)
       values($1,'datatruck','development','disabled','{"mode":"csv_foundation_only","writeback":false}')
       on conflict do nothing`, [organizationId]
    );

    console.log('synthetic seed complete');
    if (!process.env.SEED_OWNER_PASSWORD) {
      console.log('Generated owner password was not requested through env; set SEED_OWNER_PASSWORD and rerun seed for a known local password.');
    }
  }, migrationDatabaseUrl());
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
