// METRIC-EDGE-1 mechanical repro on a MINIMAL disposable fixture:
// does calculatePerformanceSnapshots synthesize a rolling snapshot for a
// requested periodEnd with zero source observations (trailing-window
// synthesis) or restrict to observed ends?
// Exact commands: VERIFY_DATABASE_URL=... npx tsx verify-edge1.ts
import crypto from 'node:crypto';
import { Pool } from 'pg';
import { calculatePerformanceSnapshots } from './lib/performance/calculation-service';
import { defaultPerformanceMetricDefinitions, stableStringify } from './lib/performance/scoring';

function sha256(value: unknown) {
  return crypto.createHash('sha256').update(typeof value === 'string' ? value : stableStringify(value)).digest('hex');
}

async function main() {
  const pool = new Pool({ connectionString: process.env.VERIFY_DATABASE_URL });
  const client = await pool.connect();
  try {
    // --- minimal fixture: org + owner + one contractor + policy + 3 months of observations
    const org = await client.query<{ id: string }>(`insert into organizations(legal_name,organization_type) values('EDGE1 Fixture Org ${Date.now()}','carrier') returning id`);
    const organizationId = org.rows[0]!.id;
    const owner = await client.query<{ id: string }>(`insert into users(email,full_name,password_hash,status,mfa_required) values('edge1-owner-${Date.now()}@example.invalid','EDGE1 Owner','x','active',false) returning id`);
    const ownerId = owner.rows[0]!.id;
    await client.query(`insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing`, [organizationId, ownerId]);
    const contractor = await client.query<{ id: string }>(`insert into contractors(organization_id,legal_name,email,status,activated_at,synthetic) values($1,'EDGE1 Contractor LLC','edge1-c@example.invalid','active',timestamptz '2025-06-01 12:00:00Z',true) returning id`, [organizationId]);
    const contractorId = contractor.rows[0]!.id;

    const policy = await client.query<{ id: string }>(
      `insert into performance_scorecard_policies(organization_id,code,name,population_type,status)
       values($1,'edge1-policy','EDGE1 policy','independent_contractor','approved_for_synthetic_modeling')
       on conflict(organization_id,code) do update set status='approved_for_synthetic_modeling' returning id`,
      [organizationId]
    );
    const policyId = policy.rows[0]!.id;
    const config = { categoryWeights: { safety: 35, compliance: 15, reliability: 15, equipment: 10, productivity: 15, financial: 5, conduct: 5 } };
    const version = await client.query<{ id: string }>(
      `insert into performance_scorecard_policy_versions(
         organization_id,policy_id,version_number,status,effective_from,category_weights,safety_ceilings,exposure_requirements,recency_weights,data_quality_rules,prohibited_use_rules,config_hash,management_approved_by,management_approved_at,immutable,created_by
       ) values($1,$2,1,'approved_for_synthetic_modeling',date '2025-12-01',$3::jsonb,$4::jsonb,$5::jsonb,$6::jsonb,$7::jsonb,$8::jsonb,$9,$10,now(),true,$10) returning id`,
      [
        organizationId,
        policyId,
        JSON.stringify(config.categoryWeights),
        JSON.stringify({ none: 100, serious: 79, major: 59, critical: 39 }),
        JSON.stringify({ minimumElapsedDays: 21, standardCoveragePercent: 85, provisionalCoveragePercent: 70 }),
        JSON.stringify({ lookbackDays: 90, days0To30: 1, days31To60: 0.75, days61To90: 0.5, days91Plus: 0.25 }),
        JSON.stringify({ missingData: 'provisional_or_insufficient', noPerfectScoreForOutages: true, outageExposureHandling: 'exclude_unverified_numerator_and_denominator', duplicateEventHandling: 'merge_canonical_before_scoring', protectedEventHandling: 'exclude_from_score' }),
        JSON.stringify({ pspOngoingScoring: 'prohibited', automaticAdverseAction: 'prohibited', revenueCannotOffsetSafety: true }),
        sha256(config),
        ownerId
      ]
    );
    const policyVersionId = version.rows[0]!.id;
    await client.query(`update performance_scorecard_policies set current_version_id=$1 where id=$2`, [policyVersionId, policyId]);
    for (const [index, definition] of defaultPerformanceMetricDefinitions.entries()) {
      await client.query(
        `insert into performance_metric_definitions(organization_id,policy_version_id,category_code,metric_code,display_name,max_points,direction,exposure_type,standard_exposure_unit,target_rate,zero_threshold,minimum_exposure,severity_weight_map,enabled,display_order)
         values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb,true,$14)`,
        [organizationId, policyVersionId, definition.category, definition.code, definition.displayName, definition.maxPoints, definition.direction, definition.exposureType,
          definition.standardExposureUnit, definition.targetRate, definition.zeroThreshold, definition.minimumExposure, JSON.stringify({ minor: 1, moderate: 3, serious: 6, critical: 10 }), index + 1]
      );
    }

    // calendar_month observations for 2026-09, 2026-10, 2026-11 — NO 2026-12.
    const months = [
      { start: '2026-09-01', end: '2026-09-30' },
      { start: '2026-10-01', end: '2026-10-31' },
      { start: '2026-11-01', end: '2026-11-30' }
    ];
    for (const m of months) {
      await client.query(
        `insert into performance_metric_observations(organization_id,contractor_id,driver_id,subject_type,metric_code,period_type,period_start,period_end,numerator,denominator,confidence_status,applicable,source_references,derivation_method,derivation_hash,synthetic)
         values($1,$2,null,'contractor','speeding_events_weighted','calendar_month',$3::date,$4::date,4,8000,'complete',true,'[]'::jsonb,'edge1_fixture','edge1',true)`,
        [organizationId, contractorId, m.start, m.end]
      );
    }

    const observedEnds = await client.query<{ period_end: string }>(
      `select distinct period_end::text from performance_metric_observations where organization_id=$1 order by 1`, [organizationId]);
    console.log('fixture observed ends:', observedEnds.rows.map((r) => r.period_end));

    // exact-observed-end control: observed end 2026-11-30
    const control = await calculatePerformanceSnapshots(client, organizationId, { periodType: 'rolling_90', periodEnd: '2026-11-30' });
    console.log('control @observed 2026-11-30:', JSON.stringify(control));

    // repro: unobserved end 2026-12-31 — zero source observations exist for December
    const repro = await calculatePerformanceSnapshots(client, organizationId, { periodType: 'rolling_90', periodEnd: '2026-12-31' });
    console.log('repro @unobserved 2026-12-31:', JSON.stringify(repro));

    const rows = await client.query<{ period_end: string; c: string }>(
      `select period_end::text, count(*)::text c from performance_score_snapshots where organization_id=$1 and period_type='rolling_90' group by 1 order by 1`, [organizationId]);
    console.log('rolling_90 snapshot ends materialized:', JSON.stringify(rows.rows));
    const synthesized = rows.rows.some((r) => r.period_end.startsWith('2026-12-31'));
    console.log(synthesized
      ? 'VERDICT: TRAILING-WINDOW SYNTHESIS confirmed — snapshots materialized at an end with zero source observations (pre-P1 behavior: enumerate observed ends only)'
      : 'VERDICT: exact-observed-end — no snapshot synthesized for unobserved end');
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
