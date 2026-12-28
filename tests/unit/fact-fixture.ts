import '../load-env-helper';
import { createHash } from 'node:crypto';
import { systemDb, withDbContext } from '@/lib/db';
import { ancillaryTermsCanonicalJson, ancillaryTermsDisclosureHash, ancillaryTermsPayload, ancillaryTermsSourceFromDb } from '@/lib/ancillary/terms';
import { firstUser } from './helpers';

export type ApplicationInput = {
  businessEntityType: string | null;
  submittedAt: string;
};

export type ContractInput = {
  createdAt: string;
  transactionType: string;
  programCode?: 'A_OWNER' | 'B_STANDARD' | 'C_NEWER' | 'D_INCLUSIVE';
  payload?: Record<string, unknown>;
  includeTransactionInput?: boolean;
};

export type ServiceInput = {
  serviceKey: string;
  status: 'elected_pending_activation' | 'active' | 'suspended' | 'cancelled' | 'rejected';
  affirmativeElection: boolean;
};

export type LifecycleInput = {
  eventType: string;
  occurredAt: string;
};

export type FactFixtureInput = {
  applications?: ApplicationInput[];
  driverStatuses?: Array<'prospect' | 'active' | 'inactive' | 'terminated'>;
  contracts?: ContractInput[];
  services?: ServiceInput[];
  lifecycleEvents?: LifecycleInput[];
};

export type FactFixture = {
  organizationId: string;
  contractorId: string;
  applications: Array<{ id: string; submittedAt: string }>;
  contracts: Array<{ id: string; createdAt: string }>;
};

const contractorTypeDerivation = 'current program population is limited to independent-contractor transactions; company-driver population remains a separate unimplemented document family';
const driverDerivation = 'derived from active driver count where performance driver records exist';
const transactionInputDerivation = 'derived from locked transaction input/contract transaction type';
const transactionPresentDerivation = 'transaction input indicates carrier/affiliate equipment transaction';
const serviceDerivation = 'active/pending affirmative service elections; empty array is authoritative when query returns no rows';
const lifecycleDerivation = 'mapped authoritative lifecycle events; empty array is authoritative when query returns no mapped events';

export function sha256Hex(value: string) {
  return createHash('sha256').update(value).digest('hex');
}

async function createDirectConsentFixture(input: { organizationId: string; contractorId: string; serviceId: string; priceVersionId: string; submittedBy: string; tag: string }) {
  const terms = await systemDb(async (db) => db.query(
    `select s.id service_id,s.service_key,s.name,s.category,s.revenue_classification,s.description,s.third_party_provider,s.inclusion_key,s.contractor_display_price_cents,s.contractor_display_billing_frequency,s.contractor_cancellation_summary,
            v.id price_version_id,v.version,v.contractor_price_cents,v.billing_frequency,v.cancellation_proration_method,v.terms_summary,v.effective_from::text,v.effective_to::text,v.version_hash
       from ancillary_service_catalog s
       join ancillary_service_price_versions v on v.organization_id=s.organization_id and v.service_catalog_id=s.id
      where s.id=$1 and s.organization_id=$2 and v.id=$3`,
    [input.serviceId, input.organizationId, input.priceVersionId]
  ));
  if (!terms.rows[0]) throw new Error('synthetic legal-fact consent terms missing');
  const termsSource = ancillaryTermsSourceFromDb(terms.rows[0]);
  const termsHash = ancillaryTermsDisclosureHash(termsSource);
  const termsPayload = ancillaryTermsPayload(termsSource);
  const termsCanonical = ancillaryTermsCanonicalJson(termsSource);
  const requestKey = `legal-fact-consent-${input.tag}`;
  const evidence = await withDbContext(
    { actorType: 'contractor', organizationId: input.organizationId, contractorId: input.contractorId, userId: input.submittedBy },
    async (db) => db.query<{ id: string }>(
      `insert into evidence_references(organization_id,evidence_type,evidence_hash,subject_content_hash,evidence_payload_hash,purpose,effective_start,contractor_id,source_system,external_reference,idempotency_key,submitted_by)
       values($1,'contractor_consent',$2,$2,$2,'Synthetic contractor affirmative consent for exact ancillary terms',null,$3,'contractor_portal',null,$4,$5) returning id`,
      [input.organizationId, termsHash, input.contractorId, requestKey, input.submittedBy]
    )
  );
  return { evidenceReferenceId: evidence.rows[0]!.id, termsHash, termsPayload, termsCanonical, requestKey };
}

export async function createFactFixture(tag: string, input: FactFixtureInput = {}): Promise<FactFixture> {
  const serviceInputs = input.services ?? [];
  const needsConsent = serviceInputs.some((service) => service.status === 'elected_pending_activation' || service.status === 'active');
  const consentUserId = needsConsent ? await firstUser() : null;
  const base = await systemDb(async (db) => {
    const organization = await db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type,status) values($1,'operating_company','active') returning id`,
      [`Synthetic Legal Fact Derivation ${tag}`]
    );
    const organizationId = organization.rows[0]!.id;
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
      [organizationId, `Synthetic Legal Fact Contractor ${tag}`]
    );
    const contractorId = contractor.rows[0]!.id;
    const config = await db.query<{ id: string }>(
      `insert into business_config_versions(organization_id,version,effective_from,status,terms,config_hash,created_at)
       values($1,$2,date '1999-12-01','draft','{}'::jsonb,$3,timestamptz '1999-12-01 00:00:00+00') returning id`,
      [organizationId, `legal-facts-${tag}`, sha256Hex(`config-${tag}`)]
    );
    const configId = config.rows[0]!.id;
    const programIds = new Map<string, string>();
    const programMeta = new Map<string, { contractorPercent: number; grossPoolPercent: number }>();
    for (const [code, contractorPercent, grossPoolPercent] of [
      ['A_OWNER', 80, 20],
      ['B_STANDARD', 75, 25],
      ['C_NEWER', 70, 30],
      ['D_INCLUSIVE', 65, 35]
    ] as const) {
      const program = await db.query<{ id: string }>(
        `insert into program_options(organization_id,config_version_id,code,label,contractor_percent,gross_pool_percent,weekly_trailer_rent_cents,ordinary_trailer_tires_included)
         values($1,$2,$3,$4,$5,$6,0,false) returning id`,
        [organizationId, configId, code, `Synthetic ${code} ${tag}`, contractorPercent, grossPoolPercent]
      );
      programIds.set(code, program.rows[0]!.id);
      programMeta.set(code, { contractorPercent, grossPoolPercent });
    }
    const equipment = await db.query<{ id: string }>(
      `insert into equipment_units(organization_id,unit_type,unit_number,model_year,status,synthetic) values($1,'tractor',$2,2020,'assigned',true) returning id`,
      [organizationId, `LF-${tag}`]
    );
    const equipmentId = equipment.rows[0]!.id;

    const applications: Array<{ id: string; submittedAt: string }> = [];
    for (const [index, application] of (input.applications ?? []).entries()) {
      const inserted = await db.query<{ id: string; submitted_at: string }>(
        `insert into contractor_applications(organization_id,contractor_id,application_number,status,business_entity_type,submitted_at,synthetic)
         values($1,$2,$3,'submitted',$4,$5::timestamptz,true) returning id,submitted_at::text`,
        [organizationId, contractorId, `APP-${tag}-${index}`, application.businessEntityType, application.submittedAt]
      );
      applications.push({ id: inserted.rows[0]!.id, submittedAt: inserted.rows[0]!.submitted_at });
    }

    for (const [index, status] of (input.driverStatuses ?? []).entries()) {
      await db.query(
        `insert into performance_drivers(organization_id,contractor_id,driver_type,display_name,status,synthetic)
         values($1,$2,'additional_contractor_driver',$3,$4,true)`,
        [organizationId, contractorId, `Synthetic driver ${tag} ${index}`, status]
      );
    }

    const contracts: Array<{ id: string; createdAt: string }> = [];
    for (const [index, contractInput] of (input.contracts ?? []).entries()) {
      const programOptionId = contractInput.programCode ? programIds.get(contractInput.programCode)! : null;
      const contract = await db.query<{ id: string; created_at: string }>(
        `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,program_option_id,created_at,synthetic)
         values($1,$2,$3,$4,$5,'draft',$6,$7::timestamptz,true) returning id,created_at::text`,
        [organizationId, contractorId, configId, `legal-facts-${tag}-${index}`, contractInput.transactionType, programOptionId, contractInput.createdAt]
      );
      const contractId = contract.rows[0]!.id;
      contracts.push({ id: contractId, createdAt: contract.rows[0]!.created_at });
      if (contractInput.includeTransactionInput !== false) {
        await db.query(
          `insert into contract_transaction_inputs(organization_id,contract_instance_id,contractor_id,program_option_id,tractor_equipment_unit_id,field_dictionary_version,payload,payload_hash,purchase_price_cents,down_payment_cents,weekly_payment_cents,payment_term_months,residual_amount_cents)
           values($1,$2,$3,$4,$5,$6,$7::jsonb,$8,1000000,0,25000,12,0)`,
          (() => {
            // Generation-faithful frozen compensation snapshot (charge-vs-snapshot tripwire,
            // settlements.ts): the immutable locked input must carry the percent the contractor
            // signed, read from the genuine program row exactly as the real pipeline writes.
            const effectiveProgramCode = contractInput.programCode ?? 'A_OWNER';
            const meta = programMeta.get(effectiveProgramCode)!;
            const payload = {
              ...(contractInput.payload ?? {}),
              businessConfigurationSnapshot: {
                configVersionId: configId,
                configVersion: `legal-facts-${tag}`,
                configHash: sha256Hex(`config-${tag}`),
                programCode: effectiveProgramCode,
                programLabel: `Synthetic ${effectiveProgramCode} ${tag}`,
                contractorPercent: meta.contractorPercent,
                grossPoolPercent: meta.grossPoolPercent,
                weeklyTrailerRentCents: 0,
                ordinaryTrailerTiresIncluded: false,
                tractorTiresIncluded: false
              }
            };
            return [
              organizationId,
              contractId,
              contractorId,
              programOptionId ?? programIds.get('A_OWNER')!,
              equipmentId,
              `legal-facts-${tag}-${index}`,
              JSON.stringify(payload),
              sha256Hex(`payload-${tag}-${index}`)
            ];
          })()
        );
      }
    }

    const serviceRows: Array<{ input: ServiceInput; serviceCatalogId: string; priceVersionId: string }> = [];
    if (serviceInputs.length > 0) {
      const legalEntity = await db.query<{ id: string }>(
        `insert into legal_entities(organization_id,legal_name,entity_type) values($1,$2,'synthetic_service_entity') returning id`,
        [organizationId, `Synthetic Legal Fact Service Entity ${tag}`]
      );
      if (consentUserId) {
        await db.query(
          `insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`,
          [organizationId, contractorId, consentUserId]
        );
      }
      for (const service of serviceInputs) {
        const catalog = await db.query<{ id: string }>(
          `insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,required_legal_approval,legal_approval_status,active,management_approved_by,management_approved_at,revenue_classification,synthetic)
           values($1,$2,$3,'other',$4,$5,false,'not_required',true,$6,timestamptz '2020-01-01 00:00:00+00','commercial_revenue',true) returning id`,
          [organizationId, service.serviceKey, `Synthetic ${service.serviceKey}`, `Synthetic service ${service.serviceKey}`, legalEntity.rows[0]!.id, consentUserId]
        );
        const price = await db.query<{ id: string }>(
          `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,contractor_price_cents,billing_frequency,cancellation_proration_method,terms_summary,version_hash,approved_by,approved_at)
           values($1,$2,1,date '2020-01-01','approved_for_modeling',3000,'usage','pro_rata_daily','Synthetic exact terms',$3,$4,timestamptz '2020-01-01 00:00:00+00') returning id`,
          [organizationId, catalog.rows[0]!.id, sha256Hex(`price-${tag}-${service.serviceKey}`), consentUserId]
        );
        serviceRows.push({ input: service, serviceCatalogId: catalog.rows[0]!.id, priceVersionId: price.rows[0]!.id });
      }
    }

    for (const event of input.lifecycleEvents ?? []) {
      await db.query(
        `insert into contractor_lifecycle_events(organization_id,contractor_id,event_type,payload,occurred_at)
         values($1,$2,$3,'{}'::jsonb,$4::timestamptz)`,
        [organizationId, contractorId, event.eventType, event.occurredAt]
      );
    }

    return { organizationId, contractorId, applications, contracts, serviceRows };
  });

  const consentByServiceKey = new Map<string, Awaited<ReturnType<typeof createDirectConsentFixture>>>();
  for (const serviceRow of base.serviceRows) {
    if (serviceRow.input.status === 'elected_pending_activation' || serviceRow.input.status === 'active') {
      consentByServiceKey.set(serviceRow.input.serviceKey, await createDirectConsentFixture({
        organizationId: base.organizationId,
        contractorId: base.contractorId,
        serviceId: serviceRow.serviceCatalogId,
        priceVersionId: serviceRow.priceVersionId,
        submittedBy: consentUserId!,
        tag: `${tag}-${serviceRow.input.serviceKey}`
      }));
    }
  }

  if (base.serviceRows.length > 0) {
    await systemDb(async (db) => {
      for (const serviceRow of base.serviceRows) {
        const consent = consentByServiceKey.get(serviceRow.input.serviceKey) ?? null;
        await db.query(
          `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,elected_at,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
           values($1,$2,$3,$4,$5,$6,timestamptz '2020-01-02 00:00:00+00',$7,$8,$9::jsonb,$10,$11,true)`,
          [
            base.organizationId,
            base.contractorId,
            serviceRow.serviceCatalogId,
            serviceRow.priceVersionId,
            serviceRow.input.status,
            serviceRow.input.affirmativeElection,
            consent?.evidenceReferenceId ?? null,
            consent?.termsHash ?? null,
            consent ? JSON.stringify(consent.termsPayload) : null,
            consent?.termsCanonical ?? null,
            consent?.requestKey ?? null
          ]
        );
      }
    });
  }

  return {
    organizationId: base.organizationId,
    contractorId: base.contractorId,
    applications: base.applications,
    contracts: base.contracts
  };
}

