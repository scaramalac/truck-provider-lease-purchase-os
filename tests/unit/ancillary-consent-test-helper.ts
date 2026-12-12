import type { PoolClient } from 'pg';
import { ancillaryTermsCanonicalJson, ancillaryTermsDisclosureHash, ancillaryTermsPayload, ancillaryTermsSourceFromDb } from '@/lib/ancillary/terms';

export async function createAncillaryConsentFixture(db: PoolClient, input: { organizationId: string; contractorId: string; serviceId: string; priceVersionId: string; submittedBy: string; tag: string; effectiveStart?: string | null; sourceSystem?: string }) {
  const terms = await db.query(
    `select s.id service_id,s.service_key,s.name,s.category,s.description,s.third_party_provider,s.inclusion_key,s.contractor_display_price_cents,s.contractor_display_billing_frequency,s.contractor_cancellation_summary,
            v.id price_version_id,v.version,v.contractor_price_cents,v.billing_frequency,v.cancellation_proration_method,v.terms_summary,v.effective_from::text,v.effective_to::text,v.version_hash
       from ancillary_service_catalog s
       join ancillary_service_price_versions v on v.organization_id=s.organization_id and v.service_catalog_id=s.id
      where s.id=$1 and s.organization_id=$2 and v.id=$3`,
    [input.serviceId, input.organizationId, input.priceVersionId]
  );
  if (!terms.rows[0]) throw new Error('ancillary consent fixture terms missing');
  const termsSource = ancillaryTermsSourceFromDb(terms.rows[0]);
  const termsHash = ancillaryTermsDisclosureHash(termsSource);
  const termsPayload = ancillaryTermsPayload(termsSource);
  const termsCanonical = ancillaryTermsCanonicalJson(termsSource);
  const evidence = await db.query<{ id: string }>(
    `insert into evidence_references(organization_id,evidence_type,evidence_hash,subject_content_hash,evidence_payload_hash,purpose,effective_start,contractor_id,source_system,external_reference,idempotency_key,submitted_by)
     values($1,'contractor_consent',$2,$2,$2,'Synthetic custodial consent artifact for exact ancillary terms',$6::date,$3,$7,$4,$4,$5) returning id`,
    [input.organizationId,termsHash,input.contractorId,`test-consent-${input.tag}`,input.submittedBy,input.effectiveStart ?? null,input.sourceSystem ?? 'unit-test']
  );
  return { evidenceReferenceId: evidence.rows[0]!.id, termsHash, termsPayload, termsCanonical, requestKey: `test-consent-${input.tag}` };
}
