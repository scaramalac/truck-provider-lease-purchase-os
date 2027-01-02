import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { arrangeSessionBindingForLiteralHash, firstContractor, firstOrganization, firstUser, hash64, suffix } from './helpers';

async function performanceFixture() {
  const organizationId = await firstOrganization();
  const contractorId = await firstContractor(organizationId);
  const userId = await firstUser();
  const tag = suffix();
  const fixture = await systemDb(async (db) => {
    const driver = await db.query<{ id: string }>(
      `insert into performance_drivers(organization_id,contractor_id,driver_type,display_name,synthetic)
       values($1,$2,'lease_purchase_contractor',$3,true) returning id`,
      [organizationId, contractorId, `Synthetic Driver ${tag}`]
    );
    const policy = await db.query<{ id: string }>(
      `insert into performance_scorecard_policies(organization_id,code,name,population_type,status)
       values($1,$2,'Synthetic contractor scorecard','independent_contractor','approved_for_synthetic_modeling') returning id`,
      [organizationId, `P10-${tag}`]
    );
    const version = await db.query<{ id: string }>(
      `insert into performance_scorecard_policy_versions(
         organization_id,policy_id,version_number,status,effective_from,category_weights,safety_ceilings,exposure_requirements,recency_weights,data_quality_rules,prohibited_use_rules,config_hash,immutable
       ) values($1,$2,1,'approved_for_synthetic_modeling',date '2026-01-01',
         '{"safety":35,"compliance":15,"reliability":15,"equipment":10,"productivity":15,"financial":5,"conduct":5}'::jsonb,
         '{"none":100,"serious":79,"major":59,"critical":39}'::jsonb,
         '{"standardCoveragePercent":85,"provisionalCoveragePercent":70}'::jsonb,
         '{"0_30":1,"31_60":0.75,"61_90":0.5}'::jsonb,
         '{"missingData":"provisional_or_insufficient"}'::jsonb,
         '{"pspOngoingScoring":"prohibited","automaticAdverseAction":"prohibited"}'::jsonb,
         $3,true) returning id`,
      [organizationId, policy.rows[0]!.id, hash64(`policy-${tag}`)]
    );
    const contractorMapping = await db.query<{ user_id: string }>(
      `select user_id from contractor_users where organization_id=$1 and contractor_id=$2 and portal_status='active' order by created_at limit 1`,
      [organizationId, contractorId]
    );
    if (!contractorMapping.rows[0]) throw new Error('seed contractor portal mapping missing');
    return { organizationId, contractorId, userId, contractorUserId: contractorMapping.rows[0].user_id, driverId: driver.rows[0]!.id, policyId: policy.rows[0]!.id, versionId: version.rows[0]!.id };
  });
  // 0324 arrangement completion: protected contractor dispute submission is a
  // genuine portal-lane write and production always carries a server-side session.
  // The guard's diagnostic insert executes inside the invoker trigger, so arrange
  // that exact committed binding for the direct-SQL measurement lane.
  const contractorSessionTokenHash = `performance-contractor-session-${tag}`;
  await arrangeSessionBindingForLiteralHash(organizationId, fixture.contractorUserId, contractorSessionTokenHash);
  return { ...fixture, contractorSessionTokenHash };
}

describe('performance intelligence schema controls', () => {
  it('creates separated driver/policy/score records and enforces immutable snapshots and policy versions', async () => {
    const fixture = await performanceFixture();
    const snapshotId = await systemDb(async (db) => {
      const snapshot = await db.query<{ id: string }>(
        `insert into performance_score_snapshots(
           organization_id,contractor_id,driver_id,subject_type,policy_version_id,period_type,period_start,period_end,raw_score,final_score,grade,classification,safety_ceiling,coverage_percent,rating_status,calculation_hash,explanation,synthetic
         ) values($1,$2,$3,'driver',$4,'rolling_90',date '2026-01-01',date '2026-03-31',95.05,95.05,'A+','elite_performance',100,100,'standard',$5,'{"test":true}'::jsonb,true) returning id`,
        [fixture.organizationId, fixture.contractorId, fixture.driverId, fixture.versionId, hash64(`snapshot-${suffix()}`)]
      );
      return snapshot.rows[0]!.id;
    });
    expect(snapshotId).toBeTruthy();
    await expect(systemDb(async (db) => db.query(`update performance_score_snapshots set final_score=100 where id=$1`, [snapshotId]))).rejects.toThrow(/append-only|immutable|permission denied for table performance_score_snapshots/i);
    await expect(systemDb(async (db) => db.query(`update performance_scorecard_policy_versions set category_weights='{}'::jsonb where id=$1`, [fixture.versionId]))).rejects.toThrow(/append-only|immutable|permission denied for table performance_scorecard_policy_versions/i);
    await systemDb(async (db) => db.query(`update performance_scorecard_policy_versions set management_approved_by=$1,management_approved_at=now(),status='approved_for_synthetic_modeling' where id=$2`, [fixture.userId, fixture.versionId]));
  });

  it('enforces protected events, safety ceiling mappings and preexisting-equipment exclusions', async () => {
    const fixture = await performanceFixture();
    await expect(systemDb(async (db) => db.query(
      `insert into performance_canonical_events(organization_id,contractor_id,driver_id,canonical_key,event_type,event_category,occurred_at,severity,attribution_status,scoring_included,description,synthetic)
       values($1,$2,$3,$4,'unsafe_load_refusal','protected',now(),'minor','protected_or_excluded',true,'protected refusal must not score',true)`,
      [fixture.organizationId, fixture.contractorId, fixture.driverId, `prot-${suffix()}`]
    ))).rejects.toThrow(/check constraint/i);

    await expect(systemDb(async (db) => db.query(
      `insert into performance_safety_gates(organization_id,contractor_id,driver_id,gate_level,ceiling_score,activation_criteria,evidence_summary,synthetic)
       values($1,$2,$3,'critical',59,'invalid mapping','test',true)`,
      [fixture.organizationId, fixture.contractorId, fixture.driverId]
    ))).rejects.toThrow(/check constraint/i);

    const unitId = await systemDb(async (db) => {
      const unit = await db.query<{ id: string }>(`insert into equipment_units(organization_id,unit_type,unit_number,synthetic) values($1,'trailer',$2,true) returning id`, [fixture.organizationId, `P10T-${suffix()}`]);
      return unit.rows[0]!.id;
    });
    await expect(systemDb(async (db) => db.query(
      `insert into performance_equipment_incidents(organization_id,contractor_id,driver_id,equipment_unit_id,incident_date,equipment_area,damage_category,internal_severity,internal_severity_weight,prior_documented_damage,scoring_excluded,synthetic)
       values($1,$2,$3,$4,date '2026-01-10','brakes','preexisting defect','critical',10,true,false,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.driverId, unitId]
    ))).rejects.toThrow(/check constraint/i);
  });

  it('blocks restricted pre-employment screening records from ongoing event scoring', async () => {
    const fixture = await performanceFixture();
    const eventId = await systemDb(async (db) => {
      const event = await db.query<{ id: string }>(
        `insert into performance_canonical_events(organization_id,contractor_id,driver_id,canonical_key,event_type,event_category,occurred_at,severity,attribution_status,scoring_included,description,synthetic)
         values($1,$2,$3,$4,'speeding','safety',now(),'moderate','pending_investigation',false,'synthetic pending event',true) returning id`,
        [fixture.organizationId, fixture.contractorId, fixture.driverId, `event-${suffix()}`]
      );
      return event.rows[0]!.id;
    });
    await expect(systemDb(async (db) => db.query(
      `insert into performance_event_source_records(organization_id,contractor_id,canonical_event_id,source_type,source_identifier,payload_hash,permissible_use_status,restricted,synthetic)
       values($1,$2,$3,'manual_review',$4,$5,'restricted_preemployment_only',true,true)`,
      [fixture.organizationId, fixture.contractorId, eventId, `psp-like-${suffix()}`, hash64(`source-${suffix()}`)]
    ))).rejects.toThrow(/restricted pre-employment/i);
  });

  it('enforces organization/contractor RLS and management-only qualification status visibility', async () => {
    const fixture = await performanceFixture();
    const ownVisible = await withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, contractorId: fixture.contractorId }, async (db) =>
      db.query(`select id from performance_drivers where id=$1`, [fixture.driverId])
    );
    expect(ownVisible.rows).toHaveLength(1);
    const otherVisible = await withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, contractorId: fixture.versionId }, async (db) =>
      db.query(`select id from performance_drivers where id=$1`, [fixture.driverId])
    );
    expect(otherVisible.rows).toHaveLength(0);

    await systemDb(async (db) => db.query(
      `insert into performance_qualification_statuses(organization_id,driver_id,status,effective_from,reason,synthetic)
       values($1,$2,'qualification_review_required',date '2026-01-01','synthetic qualification review',true)`,
      [fixture.organizationId, fixture.driverId]
    ));
    const managementVisible = await withDbContext({ actorType: 'management', organizationId: fixture.organizationId }, async (db) =>
      db.query(`select id from performance_qualification_statuses where driver_id=$1`, [fixture.driverId])
    );
    expect(managementVisible.rows.length).toBeGreaterThan(0);
    const contractorVisible = await withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, contractorId: fixture.contractorId }, async (db) =>
      db.query(`select id from performance_qualification_statuses where driver_id=$1`, [fixture.driverId])
    );
    expect(contractorVisible.rows).toHaveLength(0);
  });

  it('excludes disputed/deferred/improper financial obligations and unsubstantiated complaints by database constraint', async () => {
    const fixture = await performanceFixture();
    await expect(systemDb(async (db) => db.query(
      `insert into performance_financial_obligations(organization_id,contractor_id,obligation_type,due_date,amount_due_cents,status,scoring_included,synthetic)
       values($1,$2,'equipment_installment',date '2026-01-15',50000,'disputed',true,true)`,
      [fixture.organizationId, fixture.contractorId]
    ))).rejects.toThrow(/check constraint/i);

    await expect(systemDb(async (db) => db.query(
      `insert into performance_complaints(organization_id,contractor_id,driver_id,complaint_direction,complaint_source,complaint_date,category,allegation,investigation_status,scoring_included,synthetic)
       values($1,$2,$3,'against_contractor','customer',date '2026-01-15','communication','unverified complaint','open',true,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.driverId]
    ))).rejects.toThrow(/check constraint/i);
  });



  it('blocks contractor manipulation of scores and source evidence while preserving protected dispute submission', async () => {
    const fixture = await performanceFixture();
    await expect(withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, contractorId: fixture.contractorId }, async (db) => db.query(
      `insert into performance_score_snapshots(organization_id,contractor_id,driver_id,subject_type,policy_version_id,period_type,period_start,period_end,coverage_percent,rating_status,calculation_hash,explanation,synthetic)
       values($1,$2,$3,'driver',$4,'calendar_month',date '2026-02-01',date '2026-02-28',100,'standard',$5,'{}'::jsonb,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.driverId, fixture.versionId, hash64(`blocked-${suffix()}`)]
    ))).rejects.toThrow(/row-level security|permission denied/i);
    await expect(withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, contractorId: fixture.contractorId }, async (db) => db.query(
      `insert into performance_canonical_events(organization_id,contractor_id,driver_id,canonical_key,event_type,event_category,occurred_at,severity,attribution_status,scoring_included,description,synthetic)
       values($1,$2,$3,$4,'speeding','safety',now(),'minor','pending_investigation',false,'contractor manipulation attempt',true)`,
      [fixture.organizationId, fixture.contractorId, fixture.driverId, `blocked-${suffix()}`]
    ))).rejects.toThrow(/row-level security|permission denied/i);
    await expect(withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, contractorId: fixture.contractorId }, async (db) => db.query(
      `insert into performance_metric_observations(organization_id,contractor_id,driver_id,subject_type,metric_code,period_type,period_start,period_end,numerator,denominator,confidence_status,source_references,derivation_method,derivation_hash,synthetic)
       values($1,$2,$3,'driver','speeding_events_weighted','calendar_month',date '2026-02-01',date '2026-02-28',0,100,'complete','[]'::jsonb,'contractor_manipulation_attempt',$4,true)`,
      [fixture.organizationId, fixture.contractorId, fixture.driverId, hash64(`blocked-observation-${suffix()}`)]
    ))).rejects.toThrow(/row-level security|permission denied/i);
    const dispute = await withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, contractorId: fixture.contractorId, userId: fixture.contractorUserId, sessionTokenHash: fixture.contractorSessionTokenHash }, async (db) => db.query(
      `insert into performance_score_disputes(organization_id,contractor_id,driver_id,submitted_by_user_id,disagreement_text,supporting_evidence)
       values($1,$2,$3,$4,'protected dispute submission','synthetic evidence') returning id`,
      [fixture.organizationId, fixture.contractorId, fixture.driverId, fixture.contractorUserId]
    ));
    expect(dispute.rows).toHaveLength(1);
  });

  it('grants performance UI permissions without broad contractor management access', async () => {
    await migrationFixtureDb(async (db) => {
      const permissions = await db.query<{ code: string }>(`select code from permissions where code like 'performance.%'`);
      expect(permissions.rows.map((row) => row.code).sort()).toEqual(['performance.analytics.read','performance.coach','performance.dispute.review','performance.manage','performance.read','performance.read_self','performance.screening.review'].sort());
      const contractorPermissions = await db.query<{ code: string }>(`select permission_code code from role_permissions where role_code='contractor' and permission_code like 'performance.%'`);
      expect(contractorPermissions.rows.map((row) => row.code)).toEqual(['performance.read_self']);
      const ownerPermissions = await db.query<{ count: string }>(`select count(*)::text count from role_permissions where role_code='company_owner' and permission_code in ('performance.read','performance.analytics.read','performance.manage','performance.coach','performance.dispute.review','performance.screening.review')`);
      // 0280 segregation: company_owner retains manage/coach execution but loses dispute.review
      // (adjudicator independence — CTO adjudication 2026-12-27); count drops 6 -> 5.
      expect(Number(ownerPermissions.rows[0]?.count)).toBe(5);
      const disputeReviewHolders = await db.query<{ role_code: string }>(`select role_code from role_permissions where permission_code='performance.dispute.review'`);
      expect(disputeReviewHolders.rows.map((row) => row.role_code)).toEqual(['executive_management']);
      const emStripped = await db.query<{ count: string }>(`select count(*)::text count from role_permissions where role_code='executive_management' and permission_code in ('performance.manage','performance.coach')`);
      expect(Number(emStripped.rows[0]?.count)).toBe(0);
      await expect(db.query(`insert into role_permissions(role_code,permission_code) values ('executive_management','performance.manage')`)).rejects.toThrow(/incompatible permission pairing/i);
    });
  });

});
