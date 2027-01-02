import '../load-env-helper';
import { describe, expect, it, vi } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import manifestJson from '@/legal-package/phase11-legal-document-manifest.json';
import { resolveLegalChecklist, type LegalManifest } from '@/lib/legal-workflow/rules-engine';
import { deriveLegalTransactionFacts } from '@/lib/legal-workflow/fact-derivation';
import { captureTemplateSnapshots, generatePopulatedContractPackage, saveTransactionInput } from '@/lib/contracts/generation';
import { validateContractTransactionPayload, type ContractTransactionPayload } from '@/lib/contracts/field-dictionary';
import { ancillaryTermsCanonicalJson, ancillaryTermsDisclosureHash, ancillaryTermsPayload, ancillaryTermsSourceFromDb } from '@/lib/ancillary/terms';
import { basePayload } from './base-payload';
import { createCanonicalFinancingArtifacts } from './canonical-artifact-fixture';
import { createFactFixture, sha256Hex } from './fact-fixture';
import { activateSessionHarnessToken, arrangeAndActivateActorSession, firstUser, suffix } from './helpers';

// 0320-genus arrangement completion: createFactFixture's internal consent path writes the
// contractor consent evidence through the real contractor request lane, which post-0320
// requires the server-side session binding production always carries (submitted_by must
// resolve to the session user and the contractor mapping of the session user+organization).
// The fixture births a brand-new organization internally, so the session cannot be arranged
// before it exists — the service/consent arrangement is therefore performed here, after the
// fixture returns, through the identical byte texture the fixture used (same tables, same
// column sets, same election statuses) with one addition: the consent evidence write is
// preceded by a genuine auth_sessions binding row plus the served raw cookie token, exactly
// what a production contractor portal session provides. No assertion or election-shape byte
// is altered.
vi.mock('next/headers', async () => (await import('./helpers')).sessionHarnessNextHeadersMock());

type ServiceArrangementInput = {
  serviceKey: string;
  status: 'elected_pending_activation' | 'active' | 'suspended' | 'cancelled' | 'rejected';
  affirmativeElection: boolean;
};

async function insertDirectConsentEvidence(
  fixture: { organizationId: string; contractorId: string },
  serviceRow: { serviceCatalogId: string; priceVersionId: string },
  submittedBy: string,
  tag: string
) {
  const terms = await systemDb(async (db) => db.query(
    `select s.id service_id,s.service_key,s.name,s.category,s.revenue_classification,s.description,s.third_party_provider,s.inclusion_key,s.contractor_display_price_cents,s.contractor_display_billing_frequency,s.contractor_cancellation_summary,
            v.id price_version_id,v.version,v.contractor_price_cents,v.billing_frequency,v.cancellation_proration_method,v.terms_summary,v.effective_from::text,v.effective_to::text,v.version_hash
       from ancillary_service_catalog s
       join ancillary_service_price_versions v on v.organization_id=s.organization_id and v.service_catalog_id=s.id
      where s.id=$1 and s.organization_id=$2 and v.id=$3`,
    [serviceRow.serviceCatalogId, fixture.organizationId, serviceRow.priceVersionId]
  ));
  if (!terms.rows[0]) throw new Error('synthetic legal-fact consent terms missing');
  const termsSource = ancillaryTermsSourceFromDb(terms.rows[0]);
  const termsHash = ancillaryTermsDisclosureHash(termsSource);
  const termsPayload = ancillaryTermsPayload(termsSource);
  const termsCanonical = ancillaryTermsCanonicalJson(termsSource);
  const requestKey = `legal-fact-consent-${tag}`;
  const evidence = await withDbContext(
    { actorType: 'contractor', organizationId: fixture.organizationId, contractorId: fixture.contractorId, userId: submittedBy },
    async (db) => db.query<{ id: string }>(
      `insert into evidence_references(organization_id,evidence_type,evidence_hash,subject_content_hash,evidence_payload_hash,purpose,effective_start,contractor_id,source_system,external_reference,idempotency_key,submitted_by)
       values($1,'contractor_consent',$2,$2,$2,'Synthetic contractor affirmative consent for exact ancillary terms',null,$3,'contractor_portal',null,$4,$5) returning id`,
      [fixture.organizationId, termsHash, fixture.contractorId, requestKey, submittedBy]
    )
  );
  return { evidenceReferenceId: evidence.rows[0]!.id, termsHash, termsPayload, termsCanonical, requestKey };
}

async function arrangeServicesWithGenuineConsent(fixture: { organizationId: string; contractorId: string }, tag: string, services: ServiceArrangementInput[]) {
  const consentUserId = await firstUser();
  const needsConsent = services.some((service) => service.status === 'elected_pending_activation' || service.status === 'active');
  const serviceRows = await systemDb(async (db) => {
    const legalEntity = await db.query<{ id: string }>(
      `insert into legal_entities(organization_id,legal_name,entity_type) values($1,$2,'synthetic_service_entity') returning id`,
      [fixture.organizationId, `Synthetic Legal Fact Service Entity ${tag}`]
    );
    if (needsConsent) {
      await db.query(
        `insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`,
        [fixture.organizationId, fixture.contractorId, consentUserId]
      );
    }
    const rows: Array<{ input: ServiceArrangementInput; serviceCatalogId: string; priceVersionId: string }> = [];
    for (const service of services) {
      const catalog = await db.query<{ id: string }>(
        `insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,required_legal_approval,legal_approval_status,active,management_approved_by,management_approved_at,revenue_classification,synthetic)
         values($1,$2,$3,'other',$4,$5,false,'not_required',true,$6,timestamptz '2020-01-01 00:00:00+00','commercial_revenue',true) returning id`,
        [fixture.organizationId, service.serviceKey, `Synthetic ${service.serviceKey}`, `Synthetic service ${service.serviceKey}`, legalEntity.rows[0]!.id, consentUserId]
      );
      const price = await db.query<{ id: string }>(
        `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,contractor_price_cents,billing_frequency,cancellation_proration_method,terms_summary,version_hash,approved_by,approved_at)
         values($1,$2,1,date '2020-01-01','approved_for_modeling',3000,'usage','pro_rata_daily','Synthetic exact terms',$3,$4,timestamptz '2020-01-01 00:00:00+00') returning id`,
        [fixture.organizationId, catalog.rows[0]!.id, sha256Hex(`price-${tag}-${service.serviceKey}`), consentUserId]
      );
      rows.push({ input: service, serviceCatalogId: catalog.rows[0]!.id, priceVersionId: price.rows[0]!.id });
    }
    return rows;
  });

  const consentByServiceKey = new Map<string, Awaited<ReturnType<typeof insertDirectConsentEvidence>>>();
  if (needsConsent) {
    // Genuine contractor-portal session arrangement: a real auth_sessions binding row plus
    // the served raw cookie token — the exact shape production login mints before any
    // contractor-lane consent write.
    await arrangeAndActivateActorSession(fixture.organizationId, consentUserId);
  }
  try {
    for (const serviceRow of serviceRows) {
      if (serviceRow.input.status === 'elected_pending_activation' || serviceRow.input.status === 'active') {
        consentByServiceKey.set(serviceRow.input.serviceKey, await insertDirectConsentEvidence(fixture, serviceRow, consentUserId, `${tag}-${serviceRow.input.serviceKey}`));
      }
    }
  } finally {
    activateSessionHarnessToken(null);
  }

  await systemDb(async (db) => {
    for (const serviceRow of serviceRows) {
      const consent = consentByServiceKey.get(serviceRow.input.serviceKey) ?? null;
      await db.query(
        `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,elected_at,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
         values($1,$2,$3,$4,$5,$6,timestamptz '2020-01-02 00:00:00+00',$7,$8,$9::jsonb,$10,$11,true)`,
        [
          fixture.organizationId,
          fixture.contractorId,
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

const legalManifest = manifestJson as unknown as LegalManifest;


describe('C-1 applicability probes (spec section 2 pass conditions)', () => {
  it('APPLY-C1-ELECTED: a fixture with only a signed affirmative eld_service election yields exactly that slug; TP-LP-037 applicable; TP-LP-012/034 not applicable', async () => {
    const tag = suffix();
    const fixture = await createFactFixture(`c1elected-${tag}`, {
      applications: [{ businessEntityType: 'individual', submittedAt: '2022-01-01 00:00:00+00' }],
      contracts: [{
        createdAt: '2022-02-01 00:00:00+00',
        transactionType: 'accelerated_lease_purchase',
        programCode: 'B_STANDARD',
        payload: {
          transactionType: 'accelerated_lease_purchase',
          compensationProgramCode: 'B_STANDARD',
          financingProviderType: 'equipment_group_in_house',
          jurisdiction: 'Illinois',
          ancillaryServiceElections: []
        }
      }],
    });
    await arrangeServicesWithGenuineConsent(fixture, `c1elected-${tag}`, [
      { serviceKey: 'eld_service', status: 'active', affirmativeElection: true }
    ]);

    const derived = await systemDb(async (db) => deriveLegalTransactionFacts(db, fixture.organizationId, fixture.contractorId));
    expect(derived.facts.optionalServiceSlugs).toEqual(['eld_service']);

    const resolution = resolveLegalChecklist(legalManifest, derived.facts);
    const byId = new Map(resolution.documents.map((document) => [document.documentId, document]));
    expect(byId.get('TP-LP-037')!.applicabilityStatus).toBe('applicable');
    expect(byId.get('TP-LP-012')!.applicabilityStatus).toBe('not_applicable');
    expect(byId.get('TP-LP-034')!.applicabilityStatus).toBe('not_applicable');

    // Negative control: without the signed election the same document is not applicable.
    const emptyTag = suffix();
    const emptyFixture = await createFactFixture(`c1none-${emptyTag}`, {
      applications: [{ businessEntityType: 'individual', submittedAt: '2022-01-01 00:00:00+00' }],
      contracts: [{
        createdAt: '2022-02-01 00:00:00+00',
        transactionType: 'accelerated_lease_purchase',
        programCode: 'B_STANDARD',
        payload: {
          transactionType: 'accelerated_lease_purchase',
          compensationProgramCode: 'B_STANDARD',
          financingProviderType: 'equipment_group_in_house',
          jurisdiction: 'Illinois',
          ancillaryServiceElections: []
        }
      }]
    });
    const emptyDerived = await systemDb(async (db) => deriveLegalTransactionFacts(db, emptyFixture.organizationId, emptyFixture.contractorId));
    expect(emptyDerived.facts.optionalServiceSlugs).toEqual([]);
    const emptyResolution = resolveLegalChecklist(legalManifest, emptyDerived.facts);
    const emptyById = new Map(emptyResolution.documents.map((document) => [document.documentId, document]));
    expect(emptyById.get('TP-LP-037')!.applicabilityStatus).toBe('not_applicable');
  }, 60_000);

  it('APPLY-1: F-ACC with no signed ancillary rows derives exact canonical facts and document applicability', async () => {
    // Spec pass condition: fact values are exactly walkawaySelected:false,
    // maintenanceReserveRequired:true, tireReserveRequired:true, securityEscrowRequired:false,
    // optionalServiceSlugs:[]; TP-LP-004 absent; TP-LP-008/009 present as required; TP-LP-010
    // present as a non-signature reference artifact; TP-LP-034 absent.
    const tag = suffix();
    const fixture = await createFactFixture(`apply1-${tag}`, {
      applications: [{ businessEntityType: 'individual', submittedAt: '2022-01-01 00:00:00+00' }],
      contracts: [{
        createdAt: '2022-02-01 00:00:00+00',
        transactionType: 'accelerated_lease_purchase',
        programCode: 'B_STANDARD',
        payload: {
          transactionType: 'accelerated_lease_purchase',
          compensationProgramCode: 'B_STANDARD',
          financingProviderType: 'equipment_group_in_house',
          jurisdiction: 'Illinois',
          ancillaryServiceElections: []
        }
      }]
    });

    const derived = await systemDb(async (db) => deriveLegalTransactionFacts(db, fixture.organizationId, fixture.contractorId));
    expect(derived.facts.walkawaySelected).toBe(false);
    expect(derived.facts.maintenanceReserveRequired).toBe(true);
    expect(derived.facts.tireReserveRequired).toBe(true);
    expect(derived.facts.securityEscrowRequired).toBe(false);
    expect(derived.facts.optionalServiceSlugs).toEqual([]);
    expect(derived.facts.triggerEvents ?? []).toEqual([]);

    const resolution = resolveLegalChecklist(legalManifest, derived.facts);
    const byId = new Map(resolution.documents.map((document) => [document.documentId, document]));
    expect(byId.get('TP-LP-004')!.applicabilityStatus).toBe('not_applicable');
    expect(byId.get('TP-LP-008')!.applicabilityStatus).toBe('applicable');
    expect(byId.get('TP-LP-009')!.applicabilityStatus).toBe('applicable');
    expect(byId.get('TP-LP-034')!.applicabilityStatus).toBe('not_applicable');
    // TP-LP-010: unconditional reference-only retention — applicable but never signature-required or operative.
    const escrow = byId.get('TP-LP-010')!;
    expect(escrow.applicabilityStatus).toBe('applicable');
    expect(escrow.signatureRequirement).toBe('not_applicable');
  }, 60_000);

  it('APPLY-C1-CONGRUENCE + RESERVE-ELECT-1: generated package exactly matches authoritative resolution; canonical reserve rendering', async () => {
    const user = await migrationFixtureDb(async (db) => db.query<{ id: string }>(`select id from users where email='synthetic.owner@example.invalid'`));
    const result = await systemDb(async (db) => {
      const org = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
      const contractor = await db.query<{ id: string; legal_name: string; email: string | null }>(`select id,legal_name,email::text from contractors where organization_id=$1 and email is not null order by created_at limit 1`, [org.rows[0]!.id]);
      const program = await db.query<{ id: string; code: string; contractor_percent: string; gross_pool_percent: string; weekly_trailer_rent_cents: number; config_version_id: string }>(`select id,code,contractor_percent::text,gross_pool_percent::text,weekly_trailer_rent_cents,config_version_id from program_options where organization_id=$1 and code='B_STANDARD' limit 1`, [org.rows[0]!.id]);
      const tractor = await db.query<{ id: string; unit_number: string; vin: string; model_year: number; make: string; model: string }>(`select id,unit_number,vin,model_year,make,model from equipment_units where organization_id=$1 and unit_type='tractor' and vin is not null order by created_at limit 1`, [org.rows[0]!.id]);
      const trailer = await db.query<{ id: string; unit_number: string; vin: string; model_year: number; make: string; model: string }>(`select id,unit_number,vin,model_year,make,model from equipment_units where organization_id=$1 and unit_type='trailer' and vin is not null order by created_at limit 1`, [org.rows[0]!.id]);
      const contract = await db.query<{ id: string }>(
        `insert into contract_instances(organization_id,contractor_id,program_option_id,config_version_id,contract_package_version,transaction_type,status,input_hash,executable,synthetic)
         values($1,$2,$3,$4,'test-c1-congruence','counsel_unresolved','draft',repeat('c',64),false,true) returning id`,
        [org.rows[0]!.id, contractor.rows[0]!.id, program.rows[0]!.id, program.rows[0]!.config_version_id]
      );
      const contractId = contract.rows[0]!.id;
      await captureTemplateSnapshots(db, org.rows[0]!.id, contractId, user.rows[0]!.id);
      const payload = basePayload({
        contractorLegalName: contractor.rows[0]!.legal_name,
        contractorEmail: contractor.rows[0]!.email ?? 'contractor@example.invalid',
        tractorUnitId: tractor.rows[0]!.id,
        tractorUnitNumber: tractor.rows[0]!.unit_number,
        tractorVin: tractor.rows[0]!.vin,
        tractorYearMakeModel: `${tractor.rows[0]!.model_year} ${tractor.rows[0]!.make} ${tractor.rows[0]!.model}`,
        trailerUnitId: trailer.rows[0]!.id,
        trailerUnitNumber: trailer.rows[0]!.unit_number,
        trailerVin: trailer.rows[0]!.vin,
        trailerYearMakeModel: `${trailer.rows[0]!.model_year} ${trailer.rows[0]!.make} ${trailer.rows[0]!.model}`,
        compensationProgramCode: program.rows[0]!.code,
        contractorPercent: Number(program.rows[0]!.contractor_percent),
        carrierPercent: Number(program.rows[0]!.gross_pool_percent),
        weeklyTrailerRentCents: program.rows[0]!.weekly_trailer_rent_cents
      });
      expect(validateContractTransactionPayload(payload)).toEqual([]);
      await saveTransactionInput(db, { organizationId: org.rows[0]!.id, contractInstanceId: contractId, contractorId: contractor.rows[0]!.id, programOptionId: program.rows[0]!.id, tractorEquipmentUnitId: tractor.rows[0]!.id, trailerEquipmentUnitId: trailer.rows[0]!.id, payload, userId: user.rows[0]!.id });
      await createCanonicalFinancingArtifacts(db, { organizationId: org.rows[0]!.id, contractInstanceId: contractId, contractorId: contractor.rows[0]!.id, actorUserId: user.rows[0]!.id, structure: payload.financingProviderType === 'equipment_group_in_house' ? 'equipment_group_in_house' : 'independent_third_party_financing', providerLegalName: payload.lessorLegalName });
      const generated = await generatePopulatedContractPackage(db, { organizationId: org.rows[0]!.id, contractInstanceId: contractId, userId: user.rows[0]!.id });
      return { organizationId: org.rows[0]!.id, contractorId: contractor.rows[0]!.id, contractId, generatedDocumentCount: generated.documentCount };
    });

    await systemDb(async (db) => {
      // Independent authoritative resolution for the exact contract instance.
      const derived = await deriveLegalTransactionFacts(db, result.organizationId, result.contractorId, result.contractId);
      const resolution = resolveLegalChecklist(legalManifest, derived.facts);
      const rows = await db.query<{ slug: string; unresolved_fields: Array<{ classification: string }>; html_content: string }>(
        `select slug,unresolved_fields,html_content from contract_generated_documents where organization_id=$1 and contract_instance_id=$2`,
        [result.organizationId, result.contractId]
      );
      const generatedSlugs = rows.rows.map((row) => row.slug);
      const resolutionBySlug = new Map(resolution.documents.map((item) => [item.slug, item]));

      // 1. Every generated contractor-facing slug is applicable under authoritative resolution.
      for (const slug of generatedSlugs) {
        const item = resolutionBySlug.get(slug);
        expect(item, `generated slug ${slug} missing from authoritative resolution`).toBeTruthy();
        expect(item!.applicabilityStatus).toBe('applicable');
      }

      // 2. Every authoritative applicable contractor-facing required/conditional/optional/informational
      //    slug has exactly one generated document; nothing generates from a non-applicable row.
      const applicableExpected = resolution.documents.filter((item) =>
        item.applicabilityStatus === 'applicable' && ['required', 'conditionally_required', 'optional', 'informational'].includes(item.requiredStatus)
      );
      for (const item of applicableExpected) {
        expect(generatedSlugs.filter((slug) => slug === item.slug).length, `${item.documentId} (${item.slug}) generation count`).toBe(1);
      }
      for (const item of resolution.documents.filter((entry) => ['not_applicable', 'not_yet_applicable', 'awaiting_information'].includes(entry.applicabilityStatus))) {
        expect(generatedSlugs, `${item.documentId} must not generate from ${item.applicabilityStatus}`).not.toContain(item.slug);
      }
      expect(new Set(generatedSlugs).size).toBe(generatedSlugs.length);

      // RESERVE-ELECT-1: TP-LP-008 renders standard with no unresolved election marker.
      const maintenance = rows.rows.find((row) => row.slug === 'maintenance-reserve-agreement')!;
      expect(maintenance).toBeTruthy();
      expect(maintenance.html_content).not.toContain('[standard / optional]');
      expect(/standard/i.test(maintenance.html_content)).toBe(true);

      // RESERVE-ELECT-1: TP-LP-009 always included.
      expect(generatedSlugs).toContain('tire-reserve-agreement');

      // RESERVE-ELECT-1: TP-LP-010 exists only as nonoperative reference material, never a signature artifact.
      const escrowCopies = generatedSlugs.filter((slug) => slug === 'security-escrow-agreement');
      expect(escrowCopies.length).toBe(1);
      const escrow = rows.rows.find((row) => row.slug === 'security-escrow-agreement')!;
      expect(escrow.html_content).toContain('NOT USED — the program does not use a security escrow');
      const nonReferenceBlanks = escrow.unresolved_fields.filter((field) => !['reference_only_nonoperative', 'intentional_future_event'].includes(field.classification));
      expect(nonReferenceBlanks).toEqual([]);
      const escrowResolution = resolutionBySlug.get('security-escrow-agreement')!;
      expect(escrowResolution.requiredStatus).toBe('informational');
      const manifestEntry = legalManifest.documents.find((document) => document.slug === 'security-escrow-agreement')!;
      expect(manifestEntry.applicabilityRule.ruleType).toBe('security_escrow_reference_not_used');
    });
  }, 300_000);
});
