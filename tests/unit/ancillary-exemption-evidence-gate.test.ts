import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { firstContractor, firstOrganization, firstUser, hash64, suffix } from './helpers';
import { createAncillaryConsentFixture } from './ancillary-consent-test-helper';

// Dual-layer verification for the not_applicable exemption evidence gate (migration 0284,
// CTO not-applicable-bypass adjudication 2026-12-28). Atom NA-1 shape: the database layer
// itself must refuse evidence-free exemption activation - gating only the form re-opens
// the bypass at direct-insert altitude.

async function seedService(tag: string) {
  const organizationId = await firstOrganization();
  return systemDb(async (db) => {
    const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 limit 1`, [organizationId]);
    const service = await db.query<{ id: string }>(`insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,inclusion_key,legal_approval_status,active,contractor_display_price_cents,contractor_display_billing_frequency,revenue_classification,synthetic) values($1,$2,$3,'compliance_permit','synthetic exemption-gate test service',$4,$5,'pending',false,3000,'per_transaction','commercial_revenue',true) returning id`, [organizationId, `exemption-gate-service-${tag}`, `Exemption Gate Service ${tag}`, entity.rows[0]!.id, `exinc-${tag}`]);
    const version = await db.query<{ id: string }>(`insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,actual_cost_cents,contractor_price_cents,billing_frequency,terms_summary,version_hash,approved_by,approved_at) values($1,$2,1,current_date,'approved_for_modeling',1000,3000,'per_transaction','synthetic test',$3,$4,now()) returning id`, [organizationId, service.rows[0]!.id, hash64(tag), await firstUser()]);
    await db.query(`update ancillary_service_catalog set required_legal_approval=false,legal_approval_status='not_required',active=true,management_approved_by=$3,management_approved_at=now() where id=$1 and organization_id=$2`, [service.rows[0]!.id, organizationId, await firstUser()]);
    return { organizationId, serviceId: service.rows[0]!.id, versionId: version.rows[0]!.id };
  });
}

type Queryable = { query: (text: string, params?: unknown[]) => Promise<{ rows: { id: string }[] }> };

async function seedEvidenceDocument(db: Queryable, organizationId: string, contractorId: string, uploaderId: string, tag: string) {
  const sha256 = hash64(`exemption-characterization-${tag}`);
  const document = await db.query(
    `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,uploaded_by,malware_scan_status,malware_scan_completed_at,scan_evidence_reference,contractor_visible,contractor_shared_purpose)
     values($1,$2,'contractor',$2,$3,$4,'text/plain',100,$5,'internal',$6,'clean',now(),$7,false,'synthetic exemption characterization') returning id`,
    [organizationId, contractorId, `test/exemption/${tag}-${randomUUID()}.txt`, `exemption-characterization-${tag}.txt`, sha256, uploaderId, `synthetic-exemption-scan-${tag}`]
  );
  return document.rows[0]!.id as string;
}

describe('ancillary exemption evidence gate (migration 0284)', () => {
  it('REFUSES direct-insert active birth with not_applicable and null evidence - the one-click lattice void', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    const contractorId = await firstContractor(setup.organizationId);
    const ownerId = await firstUser();
    await expect(systemDb(async (db) => {
      const consent = await createAncillaryConsentFixture(db, { organizationId: setup.organizationId, contractorId, serviceId: setup.serviceId, priceVersionId: setup.versionId, submittedBy: ownerId, tag });
      await db.query(
        `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,inclusion_key,status,affirmative_election,eligibility_status,eligibility_evidence_document_id,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic) values($1,$2,$3,$4,$5,'active',true,'not_applicable',null,$6,$7,$8::jsonb,$9,$10,true)`,
        [setup.organizationId, contractorId, setup.serviceId, setup.versionId, `exinc-${tag}`, consent.evidenceReferenceId, consent.termsHash, JSON.stringify(consent.termsPayload), consent.termsCanonical, consent.requestKey]
      );
    })).rejects.toThrow(/documented legal characterization/);
  });

  it('ADMITTED: active birth with not_applicable AND documented characterization evidence succeeds (positive control)', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    const contractorId = await firstContractor(setup.organizationId);
    const ownerId = await firstUser();
    const electionId = await systemDb(async (db) => {
      const consent = await createAncillaryConsentFixture(db, { organizationId: setup.organizationId, contractorId, serviceId: setup.serviceId, priceVersionId: setup.versionId, submittedBy: ownerId, tag });
      const evidenceDocumentId = await seedEvidenceDocument(db, setup.organizationId, contractorId, ownerId, tag);
      const result = await db.query(
        `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,inclusion_key,status,affirmative_election,eligibility_status,eligibility_evidence_document_id,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic) values($1,$2,$3,$4,$5,'active',true,'not_applicable',$11,$6,$7,$8::jsonb,$9,$10,true) returning id`,
        [setup.organizationId, contractorId, setup.serviceId, setup.versionId, `exinc-${tag}`, consent.evidenceReferenceId, consent.termsHash, JSON.stringify(consent.termsPayload), consent.termsCanonical, consent.requestKey, evidenceDocumentId]
      );
      return result.rows[0]!.id;
    });
    expect(electionId).toBeTruthy();
  });

  it('UNAFFECTED: pending-activation birth with not_applicable and null evidence is not the bypass surface', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    const contractorId = await firstContractor(setup.organizationId);
    const ownerId = await firstUser();
    const electionId = await systemDb(async (db) => {
      const consent = await createAncillaryConsentFixture(db, { organizationId: setup.organizationId, contractorId, serviceId: setup.serviceId, priceVersionId: setup.versionId, submittedBy: ownerId, tag });
      const result = await db.query(
        `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,inclusion_key,status,affirmative_election,eligibility_status,eligibility_evidence_document_id,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic) values($1,$2,$3,$4,$5,'elected_pending_activation',true,'not_applicable',null,$6,$7,$8::jsonb,$9,$10,true) returning id`,
        [setup.organizationId, contractorId, setup.serviceId, setup.versionId, `exinc-${tag}`, consent.evidenceReferenceId, consent.termsHash, JSON.stringify(consent.termsPayload), consent.termsCanonical, consent.requestKey]
      );
      return result.rows[0]?.id ?? null;
    });
    expect(electionId).toBeTruthy();
  });

  it('REFUSES update stripping evidence while active with not_applicable', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    const contractorId = await firstContractor(setup.organizationId);
    const ownerId = await firstUser();
    await systemDb(async (db) => {
      const consent = await createAncillaryConsentFixture(db, { organizationId: setup.organizationId, contractorId, serviceId: setup.serviceId, priceVersionId: setup.versionId, submittedBy: ownerId, tag });
      const evidenceDocumentId = await seedEvidenceDocument(db, setup.organizationId, contractorId, ownerId, tag);
      await db.query(
        `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,inclusion_key,status,affirmative_election,eligibility_status,eligibility_evidence_document_id,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic) values($1,$2,$3,$4,$5,'active',true,'not_applicable',$11,$6,$7,$8::jsonb,$9,$10,true)`,
        [setup.organizationId, contractorId, setup.serviceId, setup.versionId, `exinc-${tag}`, consent.evidenceReferenceId, consent.termsHash, JSON.stringify(consent.termsPayload), consent.termsCanonical, consent.requestKey, evidenceDocumentId]
      );
      await expect(
        db.query(`update contractor_service_elections set eligibility_evidence_document_id=null where organization_id=$1 and contractor_id=$2 and service_catalog_id=$3`, [setup.organizationId, contractorId, setup.serviceId])
      ).rejects.toThrow(/documented legal characterization/);
    });
  });
});
