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
  const requestKey = `test-consent-${input.tag}`;
  const custodial = input.sourceSystem === 'management_intake';
  let submittedBy = input.submittedBy;
  let externalReference: string | null = requestKey;
  let sourceSystem = input.sourceSystem ?? 'management_intake';
  let restoreContext: { actorType: string; organizationId: string; contractorId: string; userId: string } | null = null;
  if (!custodial) {
    const contractorUser = await db.query<{ user_id: string }>(
      `select user_id from contractor_users where organization_id=$1 and contractor_id=$2 and portal_status='active' order by created_at limit 1`,
      [input.organizationId, input.contractorId]
    );
    if (!contractorUser.rows[0]) throw new Error('ancillary direct-consent fixture requires a bound active contractor portal user');
    const current = await db.query<{ actor_type: string | null; organization_id: string | null; contractor_id: string | null; user_id: string | null }>(
      `select current_setting('app.actor_type',true) actor_type,current_setting('app.organization_id',true) organization_id,current_setting('app.contractor_id',true) contractor_id,current_setting('app.user_id',true) user_id`
    );
    restoreContext = { actorType: current.rows[0]!.actor_type ?? '', organizationId: current.rows[0]!.organization_id ?? '', contractorId: current.rows[0]!.contractor_id ?? '', userId: current.rows[0]!.user_id ?? '' };
    submittedBy = contractorUser.rows[0].user_id;
    externalReference = null;
    sourceSystem = input.sourceSystem ?? 'contractor_portal';
    await db.query(`select set_config('app.actor_type','contractor',true),set_config('app.organization_id',$1,true),set_config('app.contractor_id',$2,true),set_config('app.user_id',$3,true)`, [input.organizationId, input.contractorId, submittedBy]);
  }
  let evidence;
  try {
    evidence = await db.query<{ id: string }>(
      `insert into evidence_references(organization_id,evidence_type,evidence_hash,subject_content_hash,evidence_payload_hash,purpose,effective_start,contractor_id,source_system,external_reference,idempotency_key,submitted_by)
       values($1,'contractor_consent',$2,$2,$2,$8,$6::date,$3,$7,$4,$9,$5) returning id`,
      [input.organizationId,termsHash,input.contractorId,externalReference,submittedBy,input.effectiveStart ?? null,sourceSystem,custodial ? 'Synthetic custodial consent artifact for exact ancillary terms' : 'Synthetic contractor affirmative consent for exact ancillary terms',requestKey]
    );
  } finally {
    if (restoreContext) {
      try {
        await db.query(`select set_config('app.actor_type',$1,true),set_config('app.organization_id',$2,true),set_config('app.contractor_id',$3,true),set_config('app.user_id',$4,true)`, [restoreContext.actorType, restoreContext.organizationId, restoreContext.contractorId, restoreContext.userId]);
      } catch {
        // Preserve the original insert error when the surrounding transaction is already aborted.
      }
    }
  }
  return { evidenceReferenceId: evidence.rows[0]!.id, termsHash, termsPayload, termsCanonical, requestKey };
}
