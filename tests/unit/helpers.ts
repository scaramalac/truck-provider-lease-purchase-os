import '../load-env-helper';
import type { PoolClient } from 'pg'; import { createHash, randomBytes } from 'node:crypto';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';

export function suffix() {
  return randomBytes(4).toString('hex');
}

export async function firstOrganization() {
  return systemDb(async (db) => {
    const result = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
    if (!result.rows[0]) throw new Error('seed organization missing');
    return result.rows[0].id;
  });
}

export async function firstUser() {
  return migrationFixtureDb(async (db) => {
    const result = await db.query<{ id: string }>(`select id from users where email='synthetic.owner@example.invalid' limit 1`);
    if (!result.rows[0]) throw new Error('seed user missing');
    return result.rows[0].id;
  });
}

export async function firstContractor(organizationId: string) {
  return migrationFixtureDb(async (db) => {
    const tag = `first-contractor-compat-${suffix()}`;
    const contractorId = (await createIsolatedContractorRecord(db, organizationId, tag, { label: 'compatibility fixture' })).id;
    const portalUserId = await createIsolatedUser(db, `${tag}-portal`, 'compatibility contractor portal');
    await db.query(`insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`, [organizationId, contractorId, portalUserId]);
    await createIsolatedEscrowAccount(db, organizationId, contractorId);
    return contractorId;
  });
}


function collisionProofTag(tag: string) {
  return `${tag}-${randomBytes(6).toString('hex')}`;
}

export async function createIsolatedUser(db: PoolClient, tag: string, label = 'validation user') {
  const unique = collisionProofTag(tag);
  const user = await db.query<{ id: string }>(
    `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
    [`${unique}@example.invalid`, `Synthetic ${label} ${unique}`]
  );
  return user.rows[0]!.id;
}

export async function createIsolatedContractorRecord(
  db: PoolClient,
  organizationId: string,
  tag: string,
  options: { label?: string; email?: string | null | undefined; status?: 'prospect' | 'onboarding' | 'active' | 'suspended' | 'terminated' } = {}
) {
  const unique = collisionProofTag(tag);
  const status = options.status ?? 'active';
  const contractor = await db.query<{ id: string; legal_name: string; email: string | null }>(
    `insert into contractors(organization_id,legal_name,email,status,activated_at,synthetic) values($1,$2,$3,$4,case when $4='active' then now() else null end,true) returning id,legal_name,email::text`,
    [
      organizationId,
      `Synthetic ${options.label ?? 'contractor'} isolation ${unique}`,
      options.email === undefined ? `contractor-${unique}@example.invalid` : options.email,
      status
    ]
  );
  return contractor.rows[0]!;
}

export async function createIsolatedEquipmentUnit(
  db: PoolClient,
  organizationId: string,
  tag: string,
  unitType: 'tractor' | 'trailer'
) {
  const unique = collisionProofTag(tag).replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  const vin = `${unitType === 'tractor' ? 'T' : 'R'}${randomBytes(8).toString('hex').toUpperCase()}`;
  const unit = await db.query<{ id: string; unit_number: string; vin: string; model_year: number; make: string; model: string }>(
    `insert into equipment_units(organization_id,unit_type,unit_number,vin,model_year,make,model,status,synthetic) values($1,$2,$3,$4,2024,'Synthetic Make','Synthetic Model','available',true) returning id,unit_number,vin,model_year,make,model`,
    [organizationId, unitType, `${unitType === 'tractor' ? 'TRK' : 'TRL'}-${unique}`.slice(0, 60), vin]
  );
  return unit.rows[0]!;
}

export async function createIsolatedContractor(db: PoolClient, organizationId: string, tag: string, label: string, portalUserId: string) {
    const contractorId = (await createIsolatedContractorRecord(db, organizationId, tag, { label })).id;
    await db.query(`insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`, [organizationId, contractorId, portalUserId]);
    return contractorId;
}

export async function createMinimalContractFixture(
  db: PoolClient,
  organizationId: string,
  tag: string,
  options: { label?: string; includeTransactionInput?: boolean } = {}
) {
  const unique = collisionProofTag(tag);
  const contractor = await createIsolatedContractorRecord(db, organizationId, unique, { label: options.label ?? 'contract fixture' });
  await db.query(
    `insert into contractor_applications(organization_id,contractor_id,application_number,status,business_entity_type,synthetic) values($1,$2,$3,'approved','llc',true)`,
    [organizationId, contractor.id, `APP-${unique}`.slice(0, 80)]
  );
  const program = await db.query<{ id: string; config_version_id: string }>(
    `select id,config_version_id from program_options where organization_id=$1 and code='B_STANDARD' order by created_at limit 1`,
    [organizationId]
  );
  if (!program.rows[0]) throw new Error('seed program option missing');
  const tractor = await createIsolatedEquipmentUnit(db, organizationId, `${unique}-tractor`, 'tractor');
  const trailer = await createIsolatedEquipmentUnit(db, organizationId, `${unique}-trailer`, 'trailer');
  const inputHash = randomBytes(32).toString('hex');
  const contract = await db.query<{ id: string }>(
    `insert into contract_instances(organization_id,contractor_id,program_option_id,config_version_id,contract_package_version,transaction_type,status,input_hash,executable,synthetic)
     values($1,$2,$3,$4,'isolated-test-fixture','accelerated_lease_purchase','draft',$5,false,true) returning id`,
    [organizationId, contractor.id, program.rows[0].id, program.rows[0].config_version_id, inputHash]
  );
  const contractInstanceId = contract.rows[0]!.id;
  if (options.includeTransactionInput !== false) {
    const payload = {
      transactionType: 'accelerated_lease_purchase',
      financingProviderType: 'independent_financing_provider',
      escrowReserveElections: { maintenanceReserve: true, tireReserve: false, securityEscrow: true },
      jurisdiction: 'Illinois'
    };
    const payloadHash = createHash('sha256').update(JSON.stringify(payload)).digest('hex');
    await db.query(
      `insert into contract_transaction_inputs(organization_id,contract_instance_id,contractor_id,program_option_id,tractor_equipment_unit_id,trailer_equipment_unit_id,field_dictionary_version,payload,payload_hash,purchase_price_cents,down_payment_cents,weekly_payment_cents,payment_term_months,startup_deferral_weeks,residual_amount_cents,financing_provider_type)
       values($1,$2,$3,$4,$5,$6,'isolated-test-fixture',$7::jsonb,$8,4500000,0,65000,24,2,100,'independent_financing_provider')`,
      [organizationId, contractInstanceId, contractor.id, program.rows[0].id, tractor.id, trailer.id, JSON.stringify(payload), payloadHash]
    );
  }
  return { contractorId: contractor.id, contractInstanceId, tractor, trailer, programOptionId: program.rows[0].id, configVersionId: program.rows[0].config_version_id };
}

export async function createIsolatedDocumentObject(
  db: PoolClient,
  organizationId: string,
  contractorId: string,
  tag: string,
  uploadedBy?: string | null
) {
  const unique = collisionProofTag(tag);
  const document = await db.query<{ id: string }>(
    `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,retention_class,uploaded_by)
     values($1,$2,'contractor',$2,$3,'validation-fixture.pdf','application/pdf',16,repeat('a',64),'internal','business_record',$4) returning id`,
    [organizationId, contractorId, `validation-fixture/${unique}.pdf`, uploadedBy ?? null]
  );
  return document.rows[0]!.id;
}

export async function createIsolatedEscrowAccount(
  db: PoolClient,
  organizationId: string,
  contractorId: string,
  accountType: 'security_escrow' | 'maintenance_reserve' | 'tire_reserve' = 'maintenance_reserve'
) {
  const account = await db.query<{ id: string }>(
    `insert into escrow_accounts(organization_id,contractor_id,account_type,status,synthetic) values($1,$2,$3,'open',true) returning id`,
    [organizationId, contractorId, accountType]
  );
  return account.rows[0]!.id;
}

export async function createIsolatedTaxComplianceFiling(
  db: PoolClient,
  organizationId: string,
  contractorId: string,
  responsibleLegalEntityId: string
) {
  const filing = await db.query<{ id: string }>(
    `insert into tax_compliance_filings(organization_id,contractor_id,responsible_legal_entity_id,jurisdiction_code,program_type,period_year,period_quarter,period_start,period_end,filing_frequency,status,synthetic)
     values($1,$2,$3,'NM','new_mexico_weight_distance',2099,1,date '2099-01-01',date '2099-03-31','quarterly','not_started',true) returning id`,
    [organizationId, contractorId, responsibleLegalEntityId]
  );
  return filing.rows[0]!.id;
}

export async function createIsolatedGovernanceControl(
  db: PoolClient,
  organizationId: string,
  tag: string
) {
  const control = await db.query<{ id: string }>(
    `insert into governance_controls(organization_id,control_type,title,applicable_requirement,implementation_status,verification_status,synthetic)
     values($1,'compliance_control',$2,'synthetic validation fixture','documented_policy','unverified',true) returning id`,
    [organizationId, `Synthetic validation control ${collisionProofTag(tag)}`]
  );
  return control.rows[0]!.id;
}

export function hash64(value: string) {
  return value.padEnd(64, '0').slice(0, 64).replace(/[^0-9a-f]/gi, 'a').toLowerCase();
}
