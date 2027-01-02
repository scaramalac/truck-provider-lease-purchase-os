import '../load-env-helper';
import { beforeAll, describe, expect, it } from 'vitest';
import { systemDb, withDbContext, type ActorContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { arrangeSessionBindingForLiteralHash, firstContractor, firstOrganization, firstUser, suffix } from './helpers';

// Transition-guard batch B6 atoms (migration 0319). Runtime lanes execute direct SQL at
// injection depth with real RLS context. migrationFixtureDb is arrangement-only: it mints
// synthetic performance subjects and walks policy-version fixtures through legal system-lane
// edges; it is never used as runtime behavior evidence.

let managementUserId: string | null = null;
let contractorUserId: string | null = null;
let managementSessionTokenHash: string | null = null;
let contractorSessionTokenHash: string | null = null;

beforeAll(async () => {
  // 0324 arrangement completion: B6 measures both management and contractor
  // shadow-sink writes. Those inserts execute inside the SECURITY INVOKER guard
  // trigger in the invoking runtime lane, so each direct-SQL lane carries the
  // real server-side session binding production login always establishes.
  const organizationId = await firstOrganization();
  const contractorId = await firstContractor(organizationId);
  managementUserId = await firstUser();
  const contractorMapping = await migrationFixtureDb(async (db) => db.query<{ user_id: string }>(
    `select user_id from contractor_users where organization_id=$1 and contractor_id=$2 and portal_status='active' order by created_at limit 1`,
    [organizationId, contractorId]
  ));
  if (!contractorMapping.rows[0]) throw new Error('seed contractor portal mapping missing');
  contractorUserId = contractorMapping.rows[0].user_id;
  managementSessionTokenHash = `tg-b6-management-session-${suffix()}`;
  contractorSessionTokenHash = `tg-b6-contractor-session-${suffix()}`;
  await arrangeSessionBindingForLiteralHash(organizationId, managementUserId, managementSessionTokenHash);
  await arrangeSessionBindingForLiteralHash(organizationId, contractorUserId, contractorSessionTokenHash);
});

type Fixture = {
  organizationId: string;
  contractorId: string;
  driverId: string;
  policyId: string;
  approvedVersionId: string;
  rejectedVersionId: string;
  qualifiedStatusId: string;
  ineligibleStatusId: string;
};

async function arrangePerformanceGuardFixture(tag: string): Promise<Fixture> {
  const organizationId = await firstOrganization();
  const contractorId = await firstContractor(organizationId);
  return migrationFixtureDb(async (db) => {
    const driver = await db.query<{ id: string }>(
      `insert into performance_drivers(organization_id,contractor_id,driver_type,display_name,status,synthetic)
       values($1,$2,'lease_purchase_contractor',$3,'active',true) returning id`,
      [organizationId, contractorId, `Synthetic B6 Driver ${tag}`]
    );
    const policy = await db.query<{ id: string }>(
      `insert into performance_scorecard_policies(organization_id,code,name,population_type,status)
       values($1,$2,'Synthetic B6 transition guard policy','independent_contractor','approved_for_synthetic_modeling') returning id`,
      [organizationId, `B6-${tag}`]
    );
    const policyId = policy.rows[0]!.id;

    const insertDraftVersion = async (versionNumber: number) => {
      const version = await db.query<{ id: string }>(
        `insert into performance_scorecard_policy_versions(
           organization_id,policy_id,version_number,status,effective_from,category_weights,safety_ceilings,exposure_requirements,recency_weights,data_quality_rules,prohibited_use_rules,config_hash
         ) values($1,$2,$3,'draft',date '2026-01-01','{}'::jsonb,'{}'::jsonb,'{}'::jsonb,'{}'::jsonb,'{}'::jsonb,'{}'::jsonb,$4) returning id`,
        [organizationId, policyId, versionNumber, `b6-arrangement-${tag}-${versionNumber}`]
      );
      return version.rows[0]!.id;
    };

    const approvedVersionId = await insertDraftVersion(1);
    await db.query(`update performance_scorecard_policy_versions set status='pending_management_approval' where organization_id=$1 and id=$2`, [organizationId, approvedVersionId]);
    await db.query(`update performance_scorecard_policy_versions set status='approved_for_synthetic_modeling',immutable=true where organization_id=$1 and id=$2`, [organizationId, approvedVersionId]);

    const rejectedVersionId = await insertDraftVersion(2);
    await db.query(`update performance_scorecard_policy_versions set status='rejected' where organization_id=$1 and id=$2`, [organizationId, rejectedVersionId]);

    const qualified = await db.query<{ id: string }>(
      `insert into performance_qualification_statuses(organization_id,driver_id,status,effective_from,reason,synthetic)
       values($1,$2,'qualified',date '2026-01-01','synthetic B6 qualification fixture',true) returning id`,
      [organizationId, driver.rows[0]!.id]
    );
    const ineligible = await db.query<{ id: string }>(
      `insert into performance_qualification_statuses(organization_id,driver_id,status,effective_from,reason,synthetic)
       values($1,$2,'legally_ineligible_to_operate',date '2026-01-02','synthetic B6 ineligibility fixture',true) returning id`,
      [organizationId, driver.rows[0]!.id]
    );

    return {
      organizationId,
      contractorId,
      driverId: driver.rows[0]!.id,
      policyId,
      approvedVersionId,
      rejectedVersionId,
      qualifiedStatusId: qualified.rows[0]!.id,
      ineligibleStatusId: ineligible.rows[0]!.id
    };
  });
}

function laneContext(actorType: ActorContext['actorType'], fixture: Fixture): ActorContext {
  return {
    actorType,
    organizationId: fixture.organizationId,
    contractorId: actorType === 'contractor' ? fixture.contractorId : null,
    userId: actorType === 'management' ? managementUserId : actorType === 'contractor' ? contractorUserId : null,
    sessionTokenHash: actorType === 'management' ? managementSessionTokenHash : actorType === 'contractor' ? contractorSessionTokenHash : null
  };
}

async function insertDraftPolicyVersion(actorType: 'management' | 'system', fixture: Fixture, versionNumber: number) {
  return withDbContext(laneContext(actorType, fixture), async (db) => {
    const version = await db.query<{ id: string }>(
      `insert into performance_scorecard_policy_versions(
         organization_id,policy_id,version_number,status,effective_from,category_weights,safety_ceilings,exposure_requirements,recency_weights,data_quality_rules,prohibited_use_rules,config_hash
       ) values($1,$2,$3,'draft',date '2026-02-01','{}'::jsonb,'{}'::jsonb,'{}'::jsonb,'{}'::jsonb,'{}'::jsonb,'{}'::jsonb,$4) returning id`,
      [fixture.organizationId, fixture.policyId, versionNumber, `b6-positive-${actorType}-${versionNumber}-${suffix()}`]
    );
    return version.rows[0]!.id;
  });
}

describe('transition guard B6 — performance_scorecard_policy_versions enforced lifecycle', () => {
  it.each(['management', 'system'] as const)('allows the byte-exact draft -> pending -> approved positive walk in the %s lane', async (actorType) => {
    const fixture = await arrangePerformanceGuardFixture(suffix());
    const versionId = await insertDraftPolicyVersion(actorType, fixture, actorType === 'management' ? 10 : 11);

    const result = await withDbContext(laneContext(actorType, fixture), async (db) => {
      await db.query(`update performance_scorecard_policy_versions set status='pending_management_approval' where organization_id=$1 and id=$2`, [fixture.organizationId, versionId]);
      await db.query(`update performance_scorecard_policy_versions set status='approved_for_synthetic_modeling',immutable=true where organization_id=$1 and id=$2`, [fixture.organizationId, versionId]);
      const row = await db.query<{ status: string }>(`select status from performance_scorecard_policy_versions where organization_id=$1 and id=$2`, [fixture.organizationId, versionId]);
      return row.rows[0]?.status;
    });

    expect(result).toBe('approved_for_synthetic_modeling');
  });

  it.each(['management', 'system'] as const)('refuses approved_for_synthetic_modeling -> draft lifecycle inversion at injection depth in the %s lane', async (actorType) => {
    const fixture = await arrangePerformanceGuardFixture(suffix());

    await expect(withDbContext(laneContext(actorType, fixture), async (db) => {
      const visible = await db.query<{ status: string }>(`select status from performance_scorecard_policy_versions where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.approvedVersionId]);
      expect(visible.rows).toEqual([{ status: 'approved_for_synthetic_modeling' }]);
      await db.query(`update performance_scorecard_policy_versions set status='draft' where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.approvedVersionId]);
    })).rejects.toThrow(new RegExp(`status transition guard refusal: performance_scorecard_policy_versions\\.status approved_for_synthetic_modeling -> draft is not registered for actor class ${actorType}`));
  });

  it.each(['management', 'system'] as const)('refuses rejected -> pending_management_approval terminal resurrection at injection depth in the %s lane', async (actorType) => {
    const fixture = await arrangePerformanceGuardFixture(suffix());

    await expect(withDbContext(laneContext(actorType, fixture), async (db) => {
      const visible = await db.query<{ status: string }>(`select status from performance_scorecard_policy_versions where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.rejectedVersionId]);
      expect(visible.rows).toEqual([{ status: 'rejected' }]);
      await db.query(`update performance_scorecard_policy_versions set status='pending_management_approval' where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.rejectedVersionId]);
    })).rejects.toThrow(new RegExp(`status transition guard refusal: performance_scorecard_policy_versions\\.status rejected -> pending_management_approval is not registered for actor class ${actorType}`));
  });
});

describe('transition guard B6 — performance_qualification_statuses event-sourced birth-only enforcement', () => {
  it('allows all four byte-verified management-lane birth statuses as independent event rows', async () => {
    const fixture = await arrangePerformanceGuardFixture(suffix());

    const statuses = await withDbContext(laneContext('management', fixture), async (db) => {
      const inserted: string[] = [];
      for (const status of ['qualified', 'qualification_review_required', 'temporarily_restricted', 'legally_ineligible_to_operate'] as const) {
        const row = await db.query<{ status: string }>(
          `insert into performance_qualification_statuses(organization_id,driver_id,status,effective_from,reason,synthetic)
           values($1,$2,$3,date '2026-02-01','synthetic B6 positive birth',true) returning status`,
          [fixture.organizationId, fixture.driverId, status]
        );
        inserted.push(row.rows[0]!.status);
      }
      return inserted;
    });

    expect(statuses).toEqual(['qualified', 'qualification_review_required', 'temporarily_restricted', 'legally_ineligible_to_operate']);
  });

  it.each(['management', 'system'] as const)('refuses qualified -> temporarily_restricted mutation of event evidence at injection depth in the %s lane', async (actorType) => {
    const fixture = await arrangePerformanceGuardFixture(suffix());

    await expect(withDbContext(laneContext(actorType, fixture), async (db) => {
      const visible = await db.query<{ status: string }>(`select status from performance_qualification_statuses where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.qualifiedStatusId]);
      expect(visible.rows).toEqual([{ status: 'qualified' }]);
      await db.query(`update performance_qualification_statuses set status='temporarily_restricted' where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.qualifiedStatusId]);
    })).rejects.toThrow(new RegExp(`status transition guard refusal: performance_qualification_statuses\\.status qualified -> temporarily_restricted is not registered for actor class ${actorType}`));
  });

  it.each(['management', 'system'] as const)('refuses legally_ineligible_to_operate -> qualified terminal/inversion mutation at injection depth in the %s lane', async (actorType) => {
    const fixture = await arrangePerformanceGuardFixture(suffix());

    await expect(withDbContext(laneContext(actorType, fixture), async (db) => {
      const visible = await db.query<{ status: string }>(`select status from performance_qualification_statuses where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.ineligibleStatusId]);
      expect(visible.rows).toEqual([{ status: 'legally_ineligible_to_operate' }]);
      await db.query(`update performance_qualification_statuses set status='qualified' where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.ineligibleStatusId]);
    })).rejects.toThrow(new RegExp(`status transition guard refusal: performance_qualification_statuses\\.status legally_ineligible_to_operate -> qualified is not registered for actor class ${actorType}`));
  });
});

describe('transition guard B6 — shadow measurement remains non-ratifying for uncertain performance lifecycles', () => {
  it('measures but does not enforce a completed -> open coaching-plan inversion while the table is shadow', async () => {
    const fixture = await arrangePerformanceGuardFixture(suffix());

    const coachingPlanId = await withDbContext(laneContext('management', fixture), async (db) => {
      const inserted = await db.query<{ id: string }>(
        `insert into performance_coaching_plans(organization_id,contractor_id,driver_id,coaching_type,plan_classification,identified_issue,evidence_summary,applicable_standard,agreed_corrective_action,status)
         values($1,$2,$3,'safety','voluntary_business_development','synthetic B6 coaching issue evidence','synthetic B6 evidence summary','synthetic standard','synthetic corrective action','open') returning id`,
        [fixture.organizationId, fixture.contractorId, fixture.driverId]
      );
      const id = inserted.rows[0]!.id;
      await db.query(`update performance_coaching_plans set status='in_progress' where organization_id=$1 and id=$2`, [fixture.organizationId, id]);
      await db.query(`update performance_coaching_plans set status='completed' where organization_id=$1 and id=$2`, [fixture.organizationId, id]);
      await db.query(`update performance_coaching_plans set status='open' where organization_id=$1 and id=$2`, [fixture.organizationId, id]);
      const finalRow = await db.query<{ status: string }>(`select status from performance_coaching_plans where organization_id=$1 and id=$2`, [fixture.organizationId, id]);
      expect(finalRow.rows).toEqual([{ status: 'open' }]);
      return id;
    });

    const events = await systemDb(async (db) => db.query<{ from_status: string | null; to_status: string; edge_enforcement_mode: string | null; table_enforcement_mode: string }>(
      `select from_status,to_status,edge_enforcement_mode,table_enforcement_mode
         from status_transition_shadow_events
        where table_name='performance_coaching_plans' and row_key=$1
        order by created_at,id`,
      [coachingPlanId]
    ));
    expect(events.rows.length).toBeGreaterThanOrEqual(4);
    expect(events.rows.every((row) => row.table_enforcement_mode === 'shadow')).toBe(true);
    expect(events.rows).toContainEqual(expect.objectContaining({ from_status: 'completed', to_status: 'open', edge_enforcement_mode: null }));
  });

  it('measures contractor dispute birth, management forward review, and acknowledged -> submitted inversion without ratifying the uncertain graph', async () => {
    const fixture = await arrangePerformanceGuardFixture(suffix());

    const disputeId = await withDbContext(laneContext('contractor', fixture), async (db) => {
      const inserted = await db.query<{ id: string }>(
        `insert into performance_score_disputes(organization_id,contractor_id,driver_id,disagreement_text,supporting_evidence)
         values($1,$2,$3,'synthetic B6 protected dispute text','synthetic evidence') returning id`,
        [fixture.organizationId, fixture.contractorId, fixture.driverId]
      );
      return inserted.rows[0]!.id;
    });

    await withDbContext(laneContext('management', fixture), async (db) => {
      await db.query(`update performance_score_disputes set status='acknowledged' where organization_id=$1 and id=$2`, [fixture.organizationId, disputeId]);
      await db.query(`update performance_score_disputes set status='submitted' where organization_id=$1 and id=$2`, [fixture.organizationId, disputeId]);
      const finalRow = await db.query<{ status: string }>(`select status from performance_score_disputes where organization_id=$1 and id=$2`, [fixture.organizationId, disputeId]);
      expect(finalRow.rows).toEqual([{ status: 'submitted' }]);
    });

    const events = await systemDb(async (db) => db.query<{ operation: string; from_status: string | null; to_status: string; actor_class: string; edge_enforcement_mode: string | null; table_enforcement_mode: string }>(
      `select operation,from_status,to_status,actor_class,edge_enforcement_mode,table_enforcement_mode
         from status_transition_shadow_events
        where table_name='performance_score_disputes' and row_key=$1
        order by created_at,id`,
      [disputeId]
    ));
    expect(events.rows).toContainEqual(expect.objectContaining({ operation: 'INSERT', from_status: null, to_status: 'submitted', actor_class: 'contractor', table_enforcement_mode: 'shadow' }));
    expect(events.rows).toContainEqual(expect.objectContaining({ operation: 'UPDATE', from_status: 'submitted', to_status: 'acknowledged', actor_class: 'management', edge_enforcement_mode: 'shadow', table_enforcement_mode: 'shadow' }));
    expect(events.rows).toContainEqual(expect.objectContaining({ operation: 'UPDATE', from_status: 'acknowledged', to_status: 'submitted', actor_class: 'management', edge_enforcement_mode: null, table_enforcement_mode: 'shadow' }));
  });
});

describe('transition guard B6 catalog posture', () => {
  it('catalog-pins thirteen attachments, exact table modes, invoker posture, terminal shape, and actor discrimination', async () => {
    await systemDb(async (db) => {
      const posture = await db.query<{
        prosecdef: boolean;
        guarded_tables: string;
        validated_tables: string;
        enforce_tables: string;
        shadow_tables: string;
        qualification_update_edges: string;
        policy_terminal_outgoing_edges: string;
        enforced_table_contractor_anonymous_any_edges: string;
        any_edges: string;
      }>(
        `select p.prosecdef,
                (select count(*)::text from status_transition_guard_tables where migration_version='0319' and column_name='status') guarded_tables,
                (select count(*)::text from status_transition_guard_tables where migration_version='0319' and column_name='status' and attachment_validation_state='validated') validated_tables,
                (select count(*)::text from status_transition_guard_tables where migration_version='0319' and column_name='status' and enforcement_mode='enforce') enforce_tables,
                (select count(*)::text from status_transition_guard_tables where migration_version='0319' and column_name='status' and enforcement_mode='shadow') shadow_tables,
                (select count(*)::text from status_transition_registry where migration_version='0319' and table_name='performance_qualification_statuses' and from_status is not null) qualification_update_edges,
                (select count(*)::text from status_transition_registry where migration_version='0319' and table_name='performance_scorecard_policy_versions' and from_status in ('approved_for_synthetic_modeling','rejected')) policy_terminal_outgoing_edges,
                (select count(*)::text from status_transition_registry where migration_version='0319' and table_name in ('performance_qualification_statuses','performance_scorecard_policy_versions') and actor_class in ('contractor','anonymous','any')) enforced_table_contractor_anonymous_any_edges,
                (select count(*)::text from status_transition_registry where migration_version='0319' and actor_class='any') any_edges
           from pg_proc p
           join pg_namespace n on n.oid=p.pronamespace
          where n.nspname='public'
            and p.proname='enforce_status_transition'
            and oidvectortypes(p.proargtypes)=''`
      );
      expect(posture.rows[0]).toMatchObject({
        prosecdef: false,
        guarded_tables: '13',
        validated_tables: '13',
        enforce_tables: '2',
        shadow_tables: '11',
        qualification_update_edges: '0',
        policy_terminal_outgoing_edges: '0',
        enforced_table_contractor_anonymous_any_edges: '0',
        any_edges: '0'
      });

      const modes = await db.query<{ table_name: string; enforcement_mode: string }>(
        `select table_name,enforcement_mode
           from status_transition_guard_tables
          where migration_version='0319'
          order by table_name`
      );
      expect(Object.fromEntries(modes.rows.map((row) => [row.table_name, row.enforcement_mode]))).toEqual({
        performance_alert_events: 'shadow',
        performance_availability_records: 'shadow',
        performance_coaching_plans: 'shadow',
        performance_compliance_records: 'shadow',
        performance_data_quality_assessments: 'shadow',
        performance_drivers: 'shadow',
        performance_financial_obligations: 'shadow',
        performance_ingestion_runs: 'shadow',
        performance_qualification_statuses: 'enforce',
        performance_safety_gates: 'shadow',
        performance_score_disputes: 'shadow',
        performance_scorecard_policies: 'shadow',
        performance_scorecard_policy_versions: 'enforce'
      });
    });
  });
});
