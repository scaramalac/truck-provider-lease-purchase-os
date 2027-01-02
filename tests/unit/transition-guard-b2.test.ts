import '../load-env-helper';
import { describe, expect, it, vi } from 'vitest';
import { systemDb, withDbContext, type ActorContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { createAncillaryConsentFixture } from './ancillary-consent-test-helper';
import { hashToken } from '@/lib/crypto';
import { activateSessionHarnessToken, arrangeRequestSessionToken, createIsolatedContractor, firstOrganization, firstUser, hash64, suffix } from './helpers';

vi.mock('next/headers', async () => (await import('./helpers')).sessionHarnessNextHeadersMock());

// Transition-guard batch B2 atoms (migration 0315). Arrangement rows are synthetic and are
// inserted through the migration-owner fixture lane; execution polarities are measured in the
// exact runtime lane named by each probe. The SQL is deliberately direct-table injection-depth
// texture: these atoms prove the database guard, not application-plane validation.

const actorTypes = ['anonymous', 'contractor', 'management', 'system'] as const;

type BaseFixture = {
  organizationId: string;
  contractorId: string;
  ownerId: string;
  entityId: string;
  documentId: string;
  serviceId: string;
  priceVersionId: string;
  consent: Awaited<ReturnType<typeof createAncillaryConsentFixture>>;
};

function laneContext(actorType: ActorContext['actorType'], fixture: { organizationId: string; contractorId?: string; ownerId?: string; contractorUserId?: string; managementSessionTokenHash?: string; contractorSessionTokenHash?: string }): ActorContext {
  const sessionBoundLane = actorType === 'management' || actorType === 'contractor';
  return {
    actorType,
    organizationId: fixture.organizationId,
    contractorId: actorType === 'contractor' ? fixture.contractorId ?? null : null,
    userId: actorType === 'contractor' ? fixture.contractorUserId ?? null : sessionBoundLane ? fixture.ownerId ?? null : null,
    sessionTokenHash: actorType === 'contractor'
      ? fixture.contractorSessionTokenHash ?? null
      : sessionBoundLane ? fixture.managementSessionTokenHash ?? null : null
  };
}

async function arrangeIsolatedContractor(tag: string) {
  const organizationId = await firstOrganization();
  const managementOwnerId = await firstUser();
  const contractorUser = await migrationFixtureDb(async (db) => db.query<{ id: string }>(
    `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
    [`synthetic.transition-guard-b2.${tag}@example.invalid`, `Synthetic transition guard B2 contractor user ${tag}`]
  ));
  const contractorUserId = contractorUser.rows[0]!.id;
  // Keep the pre-existing scan-609 callback byte-texture intact: inside that callback
  // ownerId is the dedicated contractor portal user binding input. The returned object
  // below re-binds ownerId to the distinct management owner before any probe lane runs.
  const ownerId = contractorUserId;
  const arranged = await migrationFixtureDb(async (db) => {
    const contractorId = await createIsolatedContractor(db, organizationId, tag, 'transition guard B2', ownerId);
    return { organizationId, ownerId, contractorId };
  });
  // 0307-0320 session-binding adaptation: runtime request lanes only reach the
  // session-bound source-table and controlled-evidence policies when a real server-side
  // auth_sessions row resolves the exact token hash carried in the transaction context.
  // Management and contractor principals are distinct production identities. The nested
  // consent-arrangement lane derives the contractor hash through the production cookie
  // path, so arrange the genuine login shape for both lanes: real auth_sessions rows
  // plus the served raw contractor cookie token. Direct-SQL probes carry the same real
  // hashes explicitly. The contractor user is unique per isolated contractor because
  // app_session_bound_contractor_id deliberately resolves the session user's first
  // contractor mapping; reusing one user across isolated contractors would arrange an
  // ambiguity production never uses for a contractor portal session.
  const rawManagementSessionToken = await arrangeRequestSessionToken(organizationId, managementOwnerId);
  const rawContractorSessionToken = await arrangeRequestSessionToken(organizationId, contractorUserId);
  activateSessionHarnessToken(rawContractorSessionToken);
  return {
    ...arranged,
    ownerId: managementOwnerId,
    contractorUserId,
    managementSessionTokenHash: hashToken(rawManagementSessionToken),
    contractorSessionTokenHash: hashToken(rawContractorSessionToken)
  };
}

async function arrangeAncillaryBase(tag: string): Promise<BaseFixture> {
  const principal = await arrangeIsolatedContractor(tag);
  return migrationFixtureDb(async (db) => {
    const entity = await db.query<{ id: string }>(
      `select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`,
      [principal.organizationId]
    );
    if (!entity.rows[0]) throw new Error('seed legal entity missing');
    const document = await db.query<{ id: string }>(
      `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256)
       values($1,$2,'contractor',$2,$3,$4,'text/plain',20,$5) returning id`,
      [principal.organizationId, principal.contractorId, `transition-guard-b2/${tag}/service-approval.txt`, `service-approval-${tag}.txt`, hash64(`b2-service-doc-${tag}`)]
    );
    const service = await db.query<{ id: string }>(
      `insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,required_legal_approval,legal_approval_status,active,legal_evidence_document_id,management_approved_by,management_approved_at,contractor_display_price_cents,contractor_display_billing_frequency,revenue_classification,synthetic)
       values($1,$2,$3,'compliance_permit','Synthetic transition guard service',$4,true,'approved',true,$5,$6,now(),1000,'per_transaction','commercial_revenue',true) returning id`,
      [principal.organizationId, `transition-guard-b2-${tag}`, `Transition guard B2 ${tag}`, entity.rows[0]!.id, document.rows[0]!.id, principal.ownerId]
    );
    const priceVersion = await db.query<{ id: string }>(
      `insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,actual_cost_cents,contractor_price_cents,billing_frequency,pricing_mode,terms_summary,version_hash,approved_by,approved_at)
       values($1,$2,1,date '2026-01-01','approved_for_modeling',100,1000,'per_transaction','fixed_selling_price','synthetic transition guard terms',$3,$4,now()) returning id`,
      [principal.organizationId, service.rows[0]!.id, hash64(`b2-version-${tag}`), principal.ownerId]
    );
    const consent = await createAncillaryConsentFixture(db, {
      organizationId: principal.organizationId,
      contractorId: principal.contractorId,
      serviceId: service.rows[0]!.id,
      priceVersionId: priceVersion.rows[0]!.id,
      submittedBy: principal.ownerId,
      tag: `b2-${tag}`
    });
    return {
      ...principal,
      entityId: entity.rows[0]!.id,
      documentId: document.rows[0]!.id,
      serviceId: service.rows[0]!.id,
      priceVersionId: priceVersion.rows[0]!.id,
      consent
    };
  });
}

async function arrangeElection(base: BaseFixture, tag: string, activate: boolean) {
  return migrationFixtureDb(async (db) => {
    const election = await db.query<{ id: string }>(
      `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,eligibility_status,eligibility_evidence_document_id,eligibility_verified_at,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
       values($1,$2,$3,$4,'elected_pending_activation',true,'verified',$5,now(),$6,$7,$8::jsonb,$9,$10,true) returning id`,
      [base.organizationId, base.contractorId, base.serviceId, base.priceVersionId, base.documentId, base.consent.evidenceReferenceId, base.consent.termsHash, JSON.stringify(base.consent.termsPayload), base.consent.termsCanonical, base.consent.requestKey]
    );
    const electionId = election.rows[0]!.id;
    if (activate) {
      await db.query(`update contractor_service_elections set status='active' where organization_id=$1 and id=$2`, [base.organizationId, electionId]);
    }
    return electionId;
  });
}

async function arrangeCharge(base: BaseFixture, tag: string) {
  const electionId = await arrangeElection(base, tag, true);
  return migrationFixtureDb(async (db) => {
    const charge = await db.query<{ id: string }>(
      `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,commercial_revenue_cents,status,contractual_basis,synthetic)
       values($1,$2,$3,$4,$5,$6,current_date,1000,1000,'pending_authorization','synthetic transition guard authorization',true) returning id`,
      [base.organizationId, electionId, base.contractorId, base.serviceId, base.entityId, `B2-${tag}`]
    );
    return { electionId, chargeId: charge.rows[0]!.id };
  });
}

async function arrangeSettledCharge(tag: string) {
  const base = await arrangeAncillaryBase(tag);
  const ids = await arrangeCharge(base, tag);
  await migrationFixtureDb(async (db) => {
    await db.query(`update ancillary_service_charge_events set status='authorized' where organization_id=$1 and id=$2`, [base.organizationId, ids.chargeId]);
    await db.query(`update ancillary_service_charge_events set status='invoiced' where organization_id=$1 and id=$2`, [base.organizationId, ids.chargeId]);
    await db.query(`update ancillary_service_charge_events set status='settled' where organization_id=$1 and id=$2`, [base.organizationId, ids.chargeId]);
  });
  return { ...base, ...ids };
}

async function arrangeCancelledElection(tag: string) {
  const base = await arrangeAncillaryBase(tag);
  const electionId = await arrangeElection(base, tag, true);
  await migrationFixtureDb(async (db) => {
    await db.query(`update contractor_service_elections set status='cancelled',cancelled_at=now() where organization_id=$1 and id=$2`, [base.organizationId, electionId]);
  });
  return { ...base, electionId };
}

async function arrangeInsurance(tag: string, status: 'active_synthetic' | 'cancelled' = 'active_synthetic') {
  const principal = await arrangeIsolatedContractor(tag);
  return migrationFixtureDb(async (db) => {
    const enrollment = await db.query<{ id: string }>(
      `insert into supplemental_insurance_enrollments(organization_id,contractor_id,coverage_type,status,compensation_model,effective_date,synthetic)
       values($1,$2,'occupational_accident',$3,'no_compensation',date '2026-01-01',true) returning id`,
      [principal.organizationId, principal.contractorId, status]
    );
    return { ...principal, enrollmentId: enrollment.rows[0]!.id };
  });
}

describe('transition guard batch B2 — ancillary charge and election enforcement', () => {
  it('allows the byte-verified management election lifecycle pending -> active -> suspended -> active -> cancelled', async () => {
    const tag = suffix();
    const base = await arrangeAncillaryBase(tag);
    const electionId = await arrangeElection(base, tag, false);

    const status = await withDbContext(laneContext('management', base), async (db) => {
      await db.query(`update contractor_service_elections set status='active' where organization_id=$1 and id=$2`, [base.organizationId, electionId]);
      await db.query(`update contractor_service_elections set status='suspended' where organization_id=$1 and id=$2`, [base.organizationId, electionId]);
      await db.query(`update contractor_service_elections set status='active' where organization_id=$1 and id=$2`, [base.organizationId, electionId]);
      await db.query(`update contractor_service_elections set status='cancelled',cancelled_at=now() where organization_id=$1 and id=$2`, [base.organizationId, electionId]);
      const row = await db.query<{ status: string }>(`select status from contractor_service_elections where organization_id=$1 and id=$2`, [base.organizationId, electionId]);
      return row.rows[0]?.status;
    });

    expect(status).toBe('cancelled');
  });

  it('allows contractor birth only into elected_pending_activation and refuses contractor active birth', async () => {
    const tag = suffix();
    const base = await arrangeAncillaryBase(tag);

    const electionId = await withDbContext(laneContext('contractor', base), async (db) => {
      const inserted = await db.query<{ id: string }>(
        `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
         values($1,$2,$3,$4,'elected_pending_activation',true,$5,$6,$7::jsonb,$8,$9,true) returning id`,
        [base.organizationId, base.contractorId, base.serviceId, base.priceVersionId, base.consent.evidenceReferenceId, base.consent.termsHash, JSON.stringify(base.consent.termsPayload), base.consent.termsCanonical, base.consent.requestKey]
      );
      return inserted.rows[0]!.id;
    });
    expect(electionId).toBeTruthy();

    const activeBirthBase = await arrangeAncillaryBase(suffix());
    await expect(withDbContext(laneContext('contractor', activeBirthBase), async (db) => db.query(
      `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
       values($1,$2,$3,$4,'active',true,$5,$6,$7::jsonb,$8,$9,true)`,
      [activeBirthBase.organizationId, activeBirthBase.contractorId, activeBirthBase.serviceId, activeBirthBase.priceVersionId, activeBirthBase.consent.evidenceReferenceId, activeBirthBase.consent.termsHash, JSON.stringify(activeBirthBase.consent.termsPayload), activeBirthBase.consent.termsCanonical, activeBirthBase.consent.requestKey]
    ))).rejects.toThrow(/status transition guard refusal: contractor_service_elections\.status birth -> active is not registered for actor class contractor|contractor-directed ancillary elections cannot initially use active status/);
  });

  it('allows the management charge settlement walk pending -> authorized -> invoiced -> settled', async () => {
    const tag = suffix();
    const base = await arrangeAncillaryBase(tag);
    const ids = await arrangeCharge(base, tag);

    const status = await withDbContext(laneContext('management', base), async (db) => {
      await db.query(`update ancillary_service_charge_events set status='authorized' where organization_id=$1 and id=$2`, [base.organizationId, ids.chargeId]);
      await db.query(`update ancillary_service_charge_events set status='invoiced' where organization_id=$1 and id=$2`, [base.organizationId, ids.chargeId]);
      await db.query(`update ancillary_service_charge_events set status='settled' where organization_id=$1 and id=$2`, [base.organizationId, ids.chargeId]);
      const row = await db.query<{ status: string }>(`select status from ancillary_service_charge_events where organization_id=$1 and id=$2`, [base.organizationId, ids.chargeId]);
      return row.rows[0]?.status;
    });

    expect(status).toBe('settled');
  });

  it('allows the byte-verified correction chain invoiced -> refunded -> reversed with immutable evidence', async () => {
    const tag = suffix();
    const base = await arrangeAncillaryBase(tag);
    const ids = await arrangeCharge(base, tag);

    const status = await withDbContext(laneContext('management', base), async (db) => {
      await db.query(`update ancillary_service_charge_events set status='authorized' where organization_id=$1 and id=$2`, [base.organizationId, ids.chargeId]);
      await db.query(`update ancillary_service_charge_events set status='invoiced' where organization_id=$1 and id=$2`, [base.organizationId, ids.chargeId]);
      await db.query(
        `insert into ancillary_service_financial_events(organization_id,charge_event_id,event_type,amount_cents,responsible_legal_entity_id,event_date,status,notes,synthetic)
         values($1,$2,'refund',500,$3,current_date,'recorded','transition guard refund evidence',true)`,
        [base.organizationId, ids.chargeId, base.entityId]
      );
      await db.query(`update ancillary_service_charge_events set refund_cents=500,status='refunded' where organization_id=$1 and id=$2`, [base.organizationId, ids.chargeId]);
      await db.query(
        `insert into ancillary_service_financial_events(organization_id,charge_event_id,event_type,amount_cents,responsible_legal_entity_id,event_date,status,notes,synthetic)
         values($1,$2,'reversal',1000,$3,current_date,'recorded','transition guard reversal evidence',true)`,
        [base.organizationId, ids.chargeId, base.entityId]
      );
      await db.query(`update ancillary_service_charge_events set status='reversed' where organization_id=$1 and id=$2`, [base.organizationId, ids.chargeId]);
      const row = await db.query<{ status: string }>(`select status from ancillary_service_charge_events where organization_id=$1 and id=$2`, [base.organizationId, ids.chargeId]);
      return row.rows[0]?.status;
    });

    expect(status).toBe('reversed');
  });

  // The internal charge table is not contractor-visible even for the owning contractor
  // (contractors receive the derived disclosure projection instead), so the contractor lane
  // is already RLS-denied before transition evaluation. Election terminal probes below carry
  // the per-actor contractor inversion measurement; charge inversion is lane-probed where
  // row visibility permits the trigger plane to be reached.
  it.each(['anonymous', 'management', 'system'] as const)('refuses settled -> pending_authorization charge lifecycle inversion in the %s lane', async (actorType) => {
    const tag = suffix();
    const fixture = await arrangeSettledCharge(tag);

    const probe = withDbContext(laneContext(actorType, fixture), async (db) => {
      if (actorType !== 'anonymous') {
        const visible = await db.query<{ status: string }>(
          `select status from ancillary_service_charge_events where organization_id=$1 and id=$2`,
          [fixture.organizationId, fixture.chargeId]
        );
        expect(visible.rows).toEqual([{ status: 'settled' }]);
      }
      await db.query(`update ancillary_service_charge_events set status='pending_authorization' where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.chargeId]);
    });
    // 0309 deliberately revoked the anonymous grant plane before trigger evaluation. That
    // permission refusal is strictly stronger than the transition refusal and preserves the
    // probe's verification value: the inversion write is still refused. Session-bound
    // management and system lanes reach the trigger plane and must carry the exact guard message.
    await expect(probe).rejects.toThrow(actorType === 'anonymous'
      ? /permission denied for table ancillary_service_charge_events/
      : new RegExp(`status transition guard refusal: ancillary_service_charge_events\\.status settled -> pending_authorization is not registered for actor class ${actorType}`));
  });

  it.each(actorTypes)('refuses cancelled -> active election terminal inversion in the %s lane', async (actorType) => {
    const tag = suffix();
    const fixture = await arrangeCancelledElection(tag);

    await expect(withDbContext(laneContext(actorType, fixture), async (db) => {
      const visible = await db.query<{ status: string }>(
        `select status from contractor_service_elections where organization_id=$1 and id=$2`,
        [fixture.organizationId, fixture.electionId]
      );
      expect(visible.rows).toEqual([{ status: 'cancelled' }]);
      await db.query(`update contractor_service_elections set status='active' where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.electionId]);
    })).rejects.toThrow(new RegExp(`status transition guard refusal: contractor_service_elections\\.status cancelled -> active is not registered for actor class ${actorType}`));
  });
});

describe('transition guard batch B2 — price, rental, insurance, and shadow posture', () => {
  it('allows approved price-version supersession and refuses superseded resurrection', async () => {
    const tag = suffix();
    const base = await arrangeAncillaryBase(tag);

    const finalStatus = await withDbContext(laneContext('management', base), async (db) => {
      await db.query(`update ancillary_service_price_versions set status='superseded' where organization_id=$1 and id=$2`, [base.organizationId, base.priceVersionId]);
      const row = await db.query<{ status: string }>(`select status from ancillary_service_price_versions where organization_id=$1 and id=$2`, [base.organizationId, base.priceVersionId]);
      return row.rows[0]?.status;
    });
    expect(finalStatus).toBe('superseded');

    await expect(withDbContext(laneContext('management', base), async (db) => db.query(
      `update ancillary_service_price_versions set status='approved_for_modeling' where organization_id=$1 and id=$2`,
      [base.organizationId, base.priceVersionId]
    ))).rejects.toThrow(/status transition guard refusal: ancillary_service_price_versions\.status superseded -> approved_for_modeling is not registered for actor class management/);
  });

  it('allows the byte-verified rental assignment/item walk and refuses returned assignment reactivation in every lane', async () => {
    const tag = suffix();
    const principal = await arrangeIsolatedContractor(tag);
    const arranged = await migrationFixtureDb(async (db) => {
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [principal.organizationId]);
      const item = await db.query<{ id: string }>(
        `insert into rental_equipment_items(organization_id,item_type,inventory_tag,description,owning_legal_entity_id,synthetic)
         values($1,'tarps',$2,'Transition guard positive rental item',$3,true) returning id`,
        [principal.organizationId, `B2-POS-${tag}`, entity.rows[0]!.id]
      );
      return { itemId: item.rows[0]!.id };
    });

    const result = await withDbContext(laneContext('management', principal), async (db) => {
      const assignment = await db.query<{ id: string }>(
        `insert into rental_equipment_assignments(organization_id,rental_equipment_item_id,contractor_id,status,rental_start,weekly_charge_cents,synthetic)
         values($1,$2,$3,'active',current_date,1000,true) returning id`,
        [principal.organizationId, arranged.itemId, principal.contractorId]
      );
      await db.query(`update rental_equipment_items set status='assigned' where organization_id=$1 and id=$2`, [principal.organizationId, arranged.itemId]);
      await db.query(`update rental_equipment_assignments set status='returned',ended_at=now() where organization_id=$1 and id=$2`, [principal.organizationId, assignment.rows[0]!.id]);
      await db.query(`update rental_equipment_items set status='available' where organization_id=$1 and id=$2`, [principal.organizationId, arranged.itemId]);
      const row = await db.query<{ assignment_status: string; item_status: string }>(
        `select (select status from rental_equipment_assignments where organization_id=$1 and id=$2) assignment_status,
                (select status from rental_equipment_items where organization_id=$1 and id=$3) item_status`,
        [principal.organizationId, assignment.rows[0]!.id, arranged.itemId]
      );
      return { ...row.rows[0], assignmentId: assignment.rows[0]!.id };
    });
    expect(result).toMatchObject({ assignment_status: 'returned', item_status: 'available' });

    for (const actorType of actorTypes) {
      // 0309 removes the anonymous/contractor grant plane for rental source tables, so
      // those lanes refuse before trigger evaluation; management/system still measure the
      // exact transition-guard inversion refusal. Either way the resurrection write is impossible.
      const noDirectGrantLane = actorType === 'anonymous' || actorType === 'contractor';
      await expect(withDbContext(laneContext(actorType, principal), async (db) => db.query(
        `update rental_equipment_assignments set status='active' where organization_id=$1 and id=$2`,
        [principal.organizationId, result.assignmentId]
      ))).rejects.toThrow(noDirectGrantLane
        ? /permission denied for table rental_equipment_assignments/
        : new RegExp(`status transition guard refusal: rental_equipment_assignments\\.status returned -> active is not registered for actor class ${actorType}`));
    }
  });

  it('allows supplemental insurance cancellation and refuses cancelled enrollment resurrection in every lane', async () => {
    const tag = suffix();
    const fixture = await arrangeInsurance(tag);

    const cancelled = await withDbContext(laneContext('management', fixture), async (db) => {
      await db.query(`update supplemental_insurance_enrollments set status='cancelled',cancellation_date=current_date where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.enrollmentId]);
      const row = await db.query<{ status: string }>(`select status from supplemental_insurance_enrollments where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.enrollmentId]);
      return row.rows[0]?.status;
    });
    expect(cancelled).toBe('cancelled');

    for (const actorType of actorTypes) {
      await expect(withDbContext(laneContext(actorType, fixture), async (db) => db.query(
        `update supplemental_insurance_enrollments set status='active_synthetic' where organization_id=$1 and id=$2`,
        [fixture.organizationId, fixture.enrollmentId]
      ))).rejects.toThrow(new RegExp(`status transition guard refusal: supplemental_insurance_enrollments\\.status cancelled -> active_synthetic is not registered for actor class ${actorType}`));
    }
  });

  it('keeps census-uncertain IFTA advancement shadow-mode: allowed, measured, and not ratified', async () => {
    const tag = suffix();
    const principal = await arrangeIsolatedContractor(tag);
    const enrollmentId = await migrationFixtureDb(async (db) => {
      const enrollment = await db.query<{ id: string }>(
        `insert into ifta_service_enrollments(organization_id,contractor_id,status,effective_date,synthetic)
         values($1,$2,'approved_for_modeling',date '2026-01-01',true) returning id`,
        [principal.organizationId, principal.contractorId]
      );
      return enrollment.rows[0]!.id;
    });

    const measurement = await withDbContext(laneContext('management', principal), async (db) => {
      await db.query(`update ifta_service_enrollments set status='cancelled',cancellation_date=current_date where organization_id=$1 and id=$2`, [principal.organizationId, enrollmentId]);
      const row = await db.query<{ status: string; shadow_count: string }>(
        `select (select status from ifta_service_enrollments where organization_id=$1 and id=$2) status,
                (select count(*)::text from status_transition_shadow_events where organization_id=$1 and table_name='ifta_service_enrollments' and row_key=$2::text and from_status='approved_for_modeling' and to_status='cancelled' and actor_class='management') shadow_count`,
        [principal.organizationId, enrollmentId]
      );
      return row.rows[0];
    });

    expect(measurement).toMatchObject({ status: 'cancelled', shadow_count: '1' });
  });

  it('catalog-pins batch shape, invoker posture, terminal edges, actor discrimination, and derived-exempt omissions', async () => {
    // Post-0323 partition: ifta_compliance_events is adjudicated-promoted to enforce, so the
    // enforce pin widens to 8 and the census-uncertain shadow pin narrows to ifta_service_enrollments
    // plus tax_compliance_filings (2).
    await systemDb(async (db) => {
      const catalog = await db.query<{
        guard_count: string;
        enforce_count: string;
        shadow_count: string;
        derived_guard_count: string;
        terminal_outgoing_count: string;
        anonymous_or_any_count: string;
        contractor_edge_count: string;
        prosecdef: boolean;
      }>(
        `select (select count(*)::text from status_transition_guard_tables where table_name in (
                  'ancillary_service_charge_events','ancillary_service_financial_events','ancillary_service_price_versions','contractor_service_elections',
                  'rental_equipment_assignments','rental_equipment_items','supplemental_insurance_enrollments','ifta_service_enrollments','ifta_compliance_events','tax_compliance_filings'
                ) and column_name='status' and attachment_validation_state='validated') guard_count,
                (select count(*)::text from status_transition_guard_tables where table_name in (
                  'ancillary_service_charge_events','ancillary_service_financial_events','ancillary_service_price_versions','contractor_service_elections',
                  'rental_equipment_assignments','rental_equipment_items','supplemental_insurance_enrollments','ifta_compliance_events'
                ) and column_name='status' and enforcement_mode='enforce') enforce_count,
                (select count(*)::text from status_transition_guard_tables where table_name in ('ifta_service_enrollments','ifta_compliance_events','tax_compliance_filings') and column_name='status' and enforcement_mode='shadow') shadow_count,
                (select count(*)::text from status_transition_guard_tables where table_name in ('contractor_ancillary_charge_disclosures','contractor_rental_equipment_disclosures')) derived_guard_count,
                (select count(*)::text from status_transition_registry where (
                  (table_name='ancillary_service_charge_events' and from_status in ('cancelled','reversed')) or
                  (table_name='contractor_service_elections' and from_status in ('cancelled','rejected','legacy_evidence_required')) or
                  (table_name='ancillary_service_financial_events' and from_status is not null) or
                  (table_name='supplemental_insurance_enrollments' and from_status in ('cancelled','rejected'))
                )) terminal_outgoing_count,
                (select count(*)::text from status_transition_registry where table_name in (
                  'ancillary_service_charge_events','ancillary_service_financial_events','ancillary_service_price_versions','contractor_service_elections',
                  'rental_equipment_assignments','rental_equipment_items','supplemental_insurance_enrollments','ifta_service_enrollments','ifta_compliance_events','tax_compliance_filings'
                ) and actor_class in ('anonymous','any')) anonymous_or_any_count,
                (select count(*)::text from status_transition_registry where table_name='contractor_service_elections' and actor_class='contractor') contractor_edge_count,
                p.prosecdef
           from pg_proc p join pg_namespace n on n.oid=p.pronamespace
          where n.nspname='public' and p.proname='enforce_status_transition' and oidvectortypes(p.proargtypes)=''`
      );
      expect(catalog.rows[0]).toMatchObject({
        guard_count: '10',
        enforce_count: '8',
        shadow_count: '2',
        derived_guard_count: '0',
        terminal_outgoing_count: '0',
        anonymous_or_any_count: '0',
        contractor_edge_count: '1',
        prosecdef: false
      });
    });
  });
});
