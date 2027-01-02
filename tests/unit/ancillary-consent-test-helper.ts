import type { PoolClient } from 'pg';
import { ancillaryTermsCanonicalJson, ancillaryTermsDisclosureHash, ancillaryTermsPayload, ancillaryTermsSourceFromDb } from '@/lib/ancillary/terms';
import { withDbContext } from '@/lib/db';
import { hashToken } from '@/lib/crypto';
import { migrationFixtureDb } from '@/scripts/fixture-db';

export async function createAncillaryConsentFixture(db: PoolClient, input: { organizationId: string; contractorId: string; serviceId: string; priceVersionId: string; submittedBy: string; tag: string; effectiveStart?: string | null; sourceSystem?: string }) {
  const terms = await db.query(
    `select s.id service_id,s.service_key,s.name,s.category,s.revenue_classification,s.description,s.third_party_provider,s.inclusion_key,s.contractor_display_price_cents,s.contractor_display_billing_frequency,s.contractor_cancellation_summary,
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
  const insertEvidence = async (target: PoolClient, submittedBy: string, externalReference: string | null, sourceSystem: string) => target.query<{ id: string }>(
    `insert into evidence_references(organization_id,evidence_type,evidence_hash,subject_content_hash,evidence_payload_hash,purpose,effective_start,contractor_id,source_system,external_reference,idempotency_key,submitted_by)
     values($1,'contractor_consent',$2,$2,$2,$8,$6::date,$3,$7,$4,$9,$5) returning id`,
    [input.organizationId,termsHash,input.contractorId,externalReference,submittedBy,input.effectiveStart ?? null,sourceSystem,custodial ? 'Synthetic custodial consent artifact for exact ancillary terms' : 'Synthetic contractor affirmative consent for exact ancillary terms',requestKey]
  );

  let evidence;
  if (custodial) {
    evidence = await insertEvidence(db, input.submittedBy, requestKey, input.sourceSystem ?? 'management_intake');
  } else {
    const contractorUser = await db.query<{ user_id: string }>(
      `select user_id from contractor_users where organization_id=$1 and contractor_id=$2 and portal_status='active' order by created_at limit 1`,
      [input.organizationId, input.contractorId]
    );
    if (!contractorUser.rows[0]) throw new Error('ancillary direct-consent fixture requires a bound active contractor portal user');
    const submittedBy = contractorUser.rows[0].user_id;
    // 0320-genus harness completion: the consent evidence insert shares the
    // validate_controlled_actor_identity trigger, which derives the authenticated user
    // exclusively from the server-side session binding post-0320. Production always
    // carries a real auth_sessions row because login mints it; arrange exactly that
    // on a committed fixture connection (the outer arrangement transaction cannot
    // supply visibility to the inner context connection).
    const rawToken = `fixture-consent-session-${Math.random().toString(36).slice(2)}-${Date.now()}`;
    await migrationFixtureDb(async (fixtureDb) => {
      await fixtureDb.query(
        `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
         values ($1, $2, true, now() + interval '1 hour', $3)`,
        [submittedBy, hashToken(rawToken), input.organizationId]
      );
    });
    evidence = await withDbContext(
      { actorType: 'contractor', organizationId: input.organizationId, contractorId: input.contractorId, userId: submittedBy, sessionTokenHash: hashToken(rawToken) },
      async (contractorDb) => insertEvidence(contractorDb, submittedBy, null, input.sourceSystem ?? 'contractor_portal')
    );
  }
  return { evidenceReferenceId: evidence.rows[0]!.id, termsHash, termsPayload, termsCanonical, requestKey };
}
