import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { migrationOwnerDbClient } from '@/scripts/fixture-db';
import { calculatePerformanceSnapshots } from '@/lib/performance/calculation-service';

// METRIC-EDGE-1 contract regression — CTO adjudication `1c148df` (Security-countersigned):
// calculatePerformanceSnapshots is point-in-time. An arbitrary requested periodEnd with NO
// exact source observation end synthesizes a trailing-window aggregate; observations after
// the requested end are excluded. Binding requirements pinned here:
//   1. fixed fixture observations, no exact observation at the requested end
//   2. observations both BEFORE and AFTER the requested end (post-end exclusion proof)
//   3. exact synthesized output values asserted
//   4. non-vacuous positive control — mutation of one input changes output exactly as predicted
//
// Window math for rolling_90 @ 2026-12-15 (lookbackMonths = ceil(90/30) = 3, endMonth = Dec 2026):
//   Sep 2026 observation → month age 3 ≥ 3        → excluded (pre-window)
//   Oct 2026 observation → age 2, recency × 0.5   → 4×0.5=2 num, 8000×0.5=4000 den
//   Nov 2026 observation → age 1, recency × 0.75  → 2×0.75=1.5 num, 8000×0.75=6000 den
//   Dec 2026             → no observation exists (the as-of gap under test)
//   Jan 2027 observation → age -1 < 0             → excluded (post-end)
//   expected synthesis: numerator 3.5, denominator 10000 — exactly.
// Mutated contractor B: Nov numerator 4 instead of 2 → numerator 2 + 4×0.75 = 5 — exactly.

const tag = `twc${Date.now().toString(36)}`;

async function insertFixture(client: { query: (text: string, values?: unknown[]) => Promise<{ rows: Array<{ id: string }> }> }) {
  const organizationId = (await client.query(
    `insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`,
    [`EDGE1 Contract Org ${tag}`]
  )).rows[0]!.id;
  const ownerId = (await client.query(
    `insert into users(email,full_name,password_hash,status,mfa_required) values($1,'EDGE1 Contract Owner','x','active',false) returning id`,
    [`edge1-contract-${tag}@example.invalid`]
  )).rows[0]!.id;
  await client.query(`insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing`, [organizationId, ownerId]);
  const contractorA = (await client.query(
    `insert into contractors(organization_id,legal_name,email,status,activated_at,synthetic) values($1,$2,$3,'active',timestamptz '2025-06-01 12:00:00Z',true) returning id`,
    [organizationId, `EDGE1 Contract A ${tag} LLC`, `edge1-a-${tag}@example.invalid`]
  )).rows[0]!.id;
  const contractorB = (await client.query(
    `insert into contractors(organization_id,legal_name,email,status,activated_at,synthetic) values($1,$2,$3,'active',timestamptz '2025-06-01 12:00:00Z',true) returning id`,
    [organizationId, `EDGE1 Contract B ${tag} LLC`, `edge1-b-${tag}@example.invalid`]
  )).rows[0]!.id;

  const policyId = (await client.query(
    `insert into performance_scorecard_policies(organization_id,code,name,population_type,status)
     values($1,$2,'EDGE1 contract policy','independent_contractor','approved_for_synthetic_modeling') returning id`,
    [organizationId, `edge1-contract-${tag}`]
  )).rows[0]!.id;
  const version = (await client.query(
    `insert into performance_scorecard_policy_versions(
       organization_id,policy_id,version_number,status,effective_from,category_weights,safety_ceilings,exposure_requirements,recency_weights,data_quality_rules,prohibited_use_rules,config_hash,management_approved_by,management_approved_at,immutable,created_by
     ) values($1,$2,1,'approved_for_synthetic_modeling',date '2025-12-01',$3::jsonb,$4::jsonb,$5::jsonb,$6::jsonb,$7::jsonb,$8::jsonb,$9,$10,now(),true,$10) returning id`,
    [
      organizationId,
      policyId,
      JSON.stringify({ safety: 100 }),
      JSON.stringify({ none: 100, serious: 79, major: 59, critical: 39 }),
      JSON.stringify({ minimumElapsedDays: 21, standardCoveragePercent: 85, provisionalCoveragePercent: 70 }),
      JSON.stringify({ lookbackDays: 90, days0To30: 1, days31To60: 0.75, days61To90: 0.5, days91Plus: 0.25 }),
      JSON.stringify({ missingData: 'provisional_or_insufficient', noPerfectScoreForOutages: true, outageExposureHandling: 'exclude_unverified_numerator_and_denominator', duplicateEventHandling: 'merge_canonical_before_scoring', protectedEventHandling: 'exclude_from_score' }),
      JSON.stringify({ pspOngoingScoring: 'prohibited', automaticAdverseAction: 'prohibited', revenueCannotOffsetSafety: true }),
      `edge1-contract-${tag}`,
      ownerId
    ]
  )).rows[0]!.id;
  await client.query(`update performance_scorecard_policies set current_version_id=$1 where id=$2`, [version, policyId]);
  await client.query(
    `insert into performance_metric_definitions(organization_id,policy_version_id,category_code,metric_code,display_name,max_points,direction,exposure_type,standard_exposure_unit,target_rate,zero_threshold,minimum_exposure,severity_weight_map,enabled,display_order)
     values($1,$2,'safety','speeding_events_weighted','Weighted speeding events',6,'lower_is_better','monitored_miles',1000,0,5,5000,'{"minor":1,"moderate":3,"serious":6,"critical":10}'::jsonb,true,1)`,
    [organizationId, version]
  );

  const observations: Array<{ contractor: string; start: string; end: string; num: number; den: number }> = [];
  for (const [contractor, novNum] of [[contractorA, 2], [contractorB, 4]] as const) {
    observations.push(
      { contractor, start: '2026-09-01', end: '2026-09-30', num: 1000, den: 1000 }, // pre-window — must be excluded
      { contractor, start: '2026-10-01', end: '2026-10-31', num: 4, den: 8000 },
      { contractor, start: '2026-11-01', end: '2026-11-30', num: novNum, den: 8000 }, // the mutated input for B
      { contractor, start: '2027-01-01', end: '2027-01-31', num: 1000, den: 1000 } // post-end — must be excluded
    );
  }
  for (const o of observations) {
    await client.query(
      `insert into performance_metric_observations(organization_id,contractor_id,driver_id,subject_type,metric_code,period_type,period_start,period_end,numerator,denominator,confidence_status,applicable,source_references,derivation_method,derivation_hash,synthetic)
       values($1,$2,null,'contractor','speeding_events_weighted','calendar_month',$3::date,$4::date,$5,$6,'complete',true,'[]'::jsonb,'edge1_contract_test',$7,true)`,
      [organizationId, o.contractor, o.start, o.end, o.num, o.den, `edge1-${tag}`]
    );
  }
  return { organizationId, contractorA, contractorB };
}

describe('trailing-window synthesis contract (METRIC-EDGE-1, CTO adjudication 1c148df)', () => {
  it('synthesizes exact trailing-window values at an unobserved arbitrary periodEnd, excluding post-end and pre-window observations, with mutation positive control', async () => {
    await migrationOwnerDbClient(async (client) => {
      try {
        await client.query('begin');
        const fixture = await insertFixture(client);

        const summary = await calculatePerformanceSnapshots(client, fixture.organizationId, { periodType: 'rolling_90', periodEnd: '2026-12-15' });
        expect(summary.snapshotsInserted).toBe(2); // one per contractor — synthesis DOES materialize rows at the unobserved end

        const rows = await client.query<{
          contractor_id: string; period_end: string; numerator: string; denominator: string; confidence_status: string;
        }>(
          `select ss.contractor_id::text, ss.period_end::text, mr.numerator::text, mr.denominator::text, mr.confidence_status
             from performance_metric_results mr
             join performance_score_snapshots ss on ss.id=mr.snapshot_id and ss.organization_id=mr.organization_id
            where mr.organization_id=$1 and ss.period_type='rolling_90' and mr.metric_code='speeding_events_weighted'
            order by ss.contractor_id`,
          [fixture.organizationId]
        );
        expect(rows.rows.length).toBe(2);
        for (const row of rows.rows) {
          expect(row.period_end.startsWith('2026-12-15')).toBe(true); // stamped at the requested as-of end, not an observed end
        }
        const a = rows.rows.find((r) => r.contractor_id === fixture.contractorA)!;
        const b = rows.rows.find((r) => r.contractor_id === fixture.contractorB)!;

        // exact synthesized values: 4×0.5 + 2×0.75 = 3.5 num, 8000×0.5 + 8000×0.75 = 10000 den.
        // the 1000/1000 pre-window (Sep) and post-end (Jan) rows would dominate if wrongly included.
        expect(Number(a.numerator)).toBe(3.5);
        expect(Number(a.denominator)).toBe(10000);

        // positive control: the single mutated input (Nov numerator 2 → 4) changes output exactly as predicted
        expect(Number(b.numerator)).toBe(5);
        expect(Number(b.denominator)).toBe(10000);
        expect(Number(b.numerator)).not.toBe(Number(a.numerator));

        // exact-observed-end requests remain bit-consistent: 2026-11-30 is an observed end
        const control = await calculatePerformanceSnapshots(client, fixture.organizationId, { periodType: 'rolling_90', periodEnd: '2026-11-30' });
        expect(control.snapshotsInserted).toBe(2);
        const controlRows = await client.query<{ numerator: string; denominator: string }>(
          `select mr.numerator::text, mr.denominator::text
             from performance_metric_results mr
             join performance_score_snapshots ss on ss.id=mr.snapshot_id and ss.organization_id=mr.organization_id
            where mr.organization_id=$1 and ss.period_type='rolling_90' and ss.period_end=date '2026-11-30'
              and ss.contractor_id=$2 and mr.metric_code='speeding_events_weighted'`,
          [fixture.organizationId, fixture.contractorA]
        );
        // @2026-11-30 window: Sep age 2 ×0.5, Oct age 1 ×0.75, Nov age 0 ×1 → num 1000×0.5+4×0.75+2×1 = 505, den 1000×0.5+8000×0.75+8000×1 = 14500.
        // NOTE: this control deliberately includes the Sep 1000/1000 row inside its window — proving inclusion is window-driven, not noise.
        expect(Number(controlRows.rows[0]!.numerator)).toBe(505);
        expect(Number(controlRows.rows[0]!.denominator)).toBe(14500);
      } finally {
        await client.query('rollback').catch(() => undefined);
      }
    });
  }, 120000);
});
