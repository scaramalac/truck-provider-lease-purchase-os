import '../load-env-helper';
import { createHash } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import { systemDb, withDbContext, type ActorContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { arrangeSessionBindingForLiteralHash, firstOrganization, firstUser, suffix } from './helpers';

// Transition-guard rollout batch B5 atoms (migration 0318). Arrangement rows are made
// through the verified migration-owner fixture lane. Runtime evidence attempts are direct
// SQL at injection depth in the exact anonymous/contractor/management/system lanes. B5 is
// control-plane texture: contractor is already outside several internal tenant policies,
// so the contractor probe additionally proves the row is invisible before the guard plane.

const actorTypes = ['anonymous', 'contractor', 'management', 'system'] as const;
type ActorType = (typeof actorTypes)[number];

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

let managementUserId: string | null = null;
let managementSessionTokenHash: string | null = null;

beforeAll(async () => {
  // 0324 arrangement completion: the management lane in production always carries
  // a server-side auth_sessions binding. B5 direct-SQL probes pass that real hash
  // explicitly because they exercise injection-depth database texture rather than
  // the cookie/header application path.
  const organizationId = await firstOrganization();
  managementUserId = await firstUser();
  managementSessionTokenHash = `tg-b5-management-session-${suffix()}`;
  await arrangeSessionBindingForLiteralHash(organizationId, managementUserId, managementSessionTokenHash);
});

function laneContext(actorType: ActorContext['actorType'], organizationId: string): ActorContext {
  return {
    actorType,
    organizationId,
    userId: actorType === 'management' ? managementUserId : null,
    sessionTokenHash: actorType === 'management' ? managementSessionTokenHash : null
  };
}

async function arrangeScenario(organizationId: string, tag: string, status: 'active' | 'approved' | 'archived' | 'deleted' | 'superseded') {
  return migrationFixtureDb(async (db) => {
    const inserted = await db.query<{ id: string }>(
      `insert into financial_scenarios(organization_id,name,version,scenario_type,inputs,fleet_counts,scenario_hash,status)
       values($1,$2,1,'base','{}'::jsonb,'{}'::jsonb,$3,'active') returning id`,
      [organizationId, `b5-arranged-${status}-${tag}`, sha256(`b5-arranged-${status}-${tag}`)]
    );
    const id = inserted.rows[0]!.id;
    if (status === 'approved') {
      await db.query(`update financial_scenarios set status='approved' where organization_id=$1 and id=$2`, [organizationId, id]);
    } else if (status === 'archived') {
      await db.query(`update financial_scenarios set status='archived' where organization_id=$1 and id=$2`, [organizationId, id]);
    } else if (status === 'deleted') {
      await db.query(`update financial_scenarios set status='archived' where organization_id=$1 and id=$2`, [organizationId, id]);
      await db.query(`update financial_scenarios set status='deleted' where organization_id=$1 and id=$2`, [organizationId, id]);
    } else if (status === 'superseded') {
      await db.query(`update financial_scenarios set status='superseded' where organization_id=$1 and id=$2`, [organizationId, id]);
    }
    return id;
  });
}

async function arrangeLaunchApproval(organizationId: string, tag: string) {
  return migrationFixtureDb(async (db) => {
    const gate = await db.query<{ id: string }>(
      `insert into launch_gates(organization_id,code,name,status,evidence_requirements)
       values($1,$2,$3,'blocked_not_started','synthetic b5 launch approval evidence') returning id`,
      [organizationId, `b5_gate_${tag}`, `Synthetic B5 gate ${tag}`]
    );
    const approval = await db.query<{ id: string }>(
      `insert into launch_gate_approvals(organization_id,launch_gate_id,approver_role,status)
       values($1,$2,'business','approved') returning id`,
      [organizationId, gate.rows[0]!.id]
    );
    return approval.rows[0]!.id;
  });
}

async function arrangeCorrectiveAction(organizationId: string, tag: string) {
  return migrationFixtureDb(async (db) => {
    const row = await db.query<{ id: string }>(
      `insert into corrective_actions(organization_id,title,deficiency_description,corrective_plan,status,synthetic)
       values($1,$2,'synthetic deficiency','synthetic corrective plan','open',true) returning id`,
      [organizationId, `Synthetic B5 corrective ${tag}`]
    );
    return row.rows[0]!.id;
  });
}

async function expectFinancialInversionProbe(actorType: ActorType, organizationId: string, scenarioId: string) {
  const probe = withDbContext(laneContext(actorType, organizationId), async (db) => {
    const visible = await db.query<{ status: string }>(
      `select status from financial_scenarios where organization_id=$1 and id=$2`,
      [organizationId, scenarioId]
    );
    if (actorType === 'contractor') {
      expect(visible.rows).toEqual([]);
    } else {
      expect(visible.rows).toEqual([{ status: 'deleted' }]);
    }
    const result = await db.query(
      `update financial_scenarios set status='active' where organization_id=$1 and id=$2`,
      [organizationId, scenarioId]
    );
    return result.rowCount;
  });

  if (actorType === 'contractor') {
    await expect(probe).resolves.toBe(0);
  } else {
    await expect(probe).rejects.toThrow(new RegExp(`status transition guard refusal: financial_scenarios\\.status deleted -> active is not registered for actor class ${actorType}`));
  }
  const unchanged = await systemDb(async (db) => db.query<{ status: string }>(
    `select status from financial_scenarios where organization_id=$1 and id=$2`,
    [organizationId, scenarioId]
  ));
  expect(unchanged.rows).toEqual([{ status: 'deleted' }]);
}

async function expectLaunchApprovalInversionProbe(actorType: ActorType, organizationId: string, approvalId: string) {
  const probe = withDbContext(laneContext(actorType, organizationId), async (db) => {
    const visible = await db.query<{ status: string }>(
      `select status from launch_gate_approvals where organization_id=$1 and id=$2`,
      [organizationId, approvalId]
    );
    if (actorType === 'contractor') {
      expect(visible.rows).toEqual([]);
    } else {
      expect(visible.rows).toEqual([{ status: 'approved' }]);
    }
    const result = await db.query(
      `update launch_gate_approvals set status='rejected' where organization_id=$1 and id=$2`,
      [organizationId, approvalId]
    );
    return result.rowCount;
  });

  if (actorType === 'contractor') {
    await expect(probe).resolves.toBe(0);
  } else {
    await expect(probe).rejects.toThrow(new RegExp(`status transition guard refusal: launch_gate_approvals\\.status approved -> rejected is not registered for actor class ${actorType}`));
  }
  const unchanged = await systemDb(async (db) => db.query<{ status: string }>(
    `select status from launch_gate_approvals where organization_id=$1 and id=$2`,
    [organizationId, approvalId]
  ));
  expect(unchanged.rows).toEqual([{ status: 'approved' }]);
}

describe('transition guard batch B5 — positive byte-verified walks', () => {
  it('walks financial_scenarios active -> approved -> archived -> deleted and active -> superseded in the management lane', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const result = await withDbContext(laneContext('management', organizationId), async (db) => {
      const first = await db.query<{ id: string }>(
        `insert into financial_scenarios(organization_id,name,version,scenario_type,inputs,fleet_counts,scenario_hash)
         values($1,$2,1,'base','{}'::jsonb,'{}'::jsonb,$3) returning id`,
        [organizationId, `b5-positive-chain-${tag}`, sha256(`b5-positive-chain-${tag}`)]
      );
      const firstId = first.rows[0]!.id;
      await db.query(`update financial_scenarios set status='approved' where organization_id=$1 and id=$2`, [organizationId, firstId]);
      await db.query(`update financial_scenarios set status='archived' where organization_id=$1 and id=$2`, [organizationId, firstId]);
      await db.query(`update financial_scenarios set status='deleted' where organization_id=$1 and id=$2`, [organizationId, firstId]);
      const second = await db.query<{ id: string }>(
        `insert into financial_scenarios(organization_id,name,version,scenario_type,inputs,fleet_counts,scenario_hash)
         values($1,$2,1,'base','{}'::jsonb,'{}'::jsonb,$3) returning id`,
        [organizationId, `b5-positive-superseded-${tag}`, sha256(`b5-positive-superseded-${tag}`)]
      );
      const secondId = second.rows[0]!.id;
      await db.query(`update financial_scenarios set status='superseded' where organization_id=$1 and id=$2`, [organizationId, secondId]);
      const statuses = await db.query<{ id: string; status: string }>(
        `select id,status from financial_scenarios where organization_id=$1 and id in ($2,$3) order by id`,
        [organizationId, firstId, secondId]
      );
      return statuses.rows.map((row) => row.status).sort();
    });
    expect(result).toEqual(['deleted', 'superseded']);
  });

  it('walks the degenerate relocation lifecycle in_progress -> not_applicable in the management lane', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const taskId = await migrationFixtureDb(async (db) => {
      const row = await db.query<{ id: string }>(
        `insert into business_relocation_tasks(organization_id,category,jurisdiction,title,status,blocks_activation,synthetic)
         values($1,'counsel_review','Illinois',$2,'in_progress',false,true) returning id`,
        [organizationId, `Synthetic B5 relocation ${tag}`]
      );
      return row.rows[0]!.id;
    });
    const status = await withDbContext(laneContext('management', organizationId), async (db) => {
      await db.query(`update business_relocation_tasks set status='not_applicable' where organization_id=$1 and id=$2`, [organizationId, taskId]);
      const row = await db.query<{ status: string }>(`select status from business_relocation_tasks where organization_id=$1 and id=$2`, [organizationId, taskId]);
      return row.rows[0]?.status;
    });
    expect(status).toBe('not_applicable');
  });

  it('walks integration_connections disabled -> configured -> disabled in the management lane', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const connectionId = await migrationFixtureDb(async (db) => {
      const row = await db.query<{ id: string }>(
        `insert into integration_connections(organization_id,provider,environment,status)
         values($1,$2,'development','disabled') returning id`,
        [organizationId, `b5_provider_${tag}`]
      );
      return row.rows[0]!.id;
    });
    const status = await withDbContext(laneContext('management', organizationId), async (db) => {
      await db.query(`update integration_connections set status='configured' where organization_id=$1 and id=$2`, [organizationId, connectionId]);
      await db.query(`update integration_connections set status='disabled' where organization_id=$1 and id=$2`, [organizationId, connectionId]);
      const row = await db.query<{ status: string }>(`select status from integration_connections where organization_id=$1 and id=$2`, [organizationId, connectionId]);
      return row.rows[0]?.status;
    });
    expect(status).toBe('disabled');
  });

  it('walks integration_import_batches validated -> imported -> approved in the management lane', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const status = await withDbContext(laneContext('management', organizationId), async (db) => {
      const row = await db.query<{ id: string }>(
        `insert into integration_import_batches(organization_id,provider,environment,source_type,batch_reference,status)
         values($1,'datatruck','development','csv',$2,'validated') returning id`,
        [organizationId, `b5-batch-${tag}`]
      );
      const batchId = row.rows[0]!.id;
      await db.query(`update integration_import_batches set status='imported' where organization_id=$1 and id=$2`, [organizationId, batchId]);
      await db.query(`update integration_import_batches set status='approved' where organization_id=$1 and id=$2`, [organizationId, batchId]);
      const finalRow = await db.query<{ status: string }>(`select status from integration_import_batches where organization_id=$1 and id=$2`, [organizationId, batchId]);
      return finalRow.rows[0]?.status;
    });
    expect(status).toBe('approved');
  });

  it('walks kpi_alert_events open -> acknowledged in the management lane', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const alertId = await migrationFixtureDb(async (db) => {
      const metric = await db.query<{ id: string }>(
        `insert into kpi_metric_definitions(organization_id,metric_key,name,category,target_text,methodology)
         values($1,$2,$3,'operations','synthetic target','synthetic methodology') returning id`,
        [organizationId, `b5_metric_${tag}`, `Synthetic B5 metric ${tag}`]
      );
      const snapshot = await db.query<{ id: string }>(
        `insert into kpi_snapshots(organization_id,metric_definition_id,period_start,period_end,cohort_key,value_numeric,data_quality_status)
         values($1,$2,'2027-01-01','2027-01-31',$3,1,'complete_synthetic') returning id`,
        [organizationId, metric.rows[0]!.id, `b5-${tag}`]
      );
      const alert = await db.query<{ id: string }>(
        `insert into kpi_alert_events(organization_id,kpi_snapshot_id,severity,title,message,status)
         values($1,$2,'warning',$3,'synthetic b5 message','open') returning id`,
        [organizationId, snapshot.rows[0]!.id, `Synthetic B5 alert ${tag}`]
      );
      return alert.rows[0]!.id;
    });
    const status = await withDbContext(laneContext('management', organizationId), async (db) => {
      await db.query(`update kpi_alert_events set status='acknowledged' where organization_id=$1 and id=$2`, [organizationId, alertId]);
      const row = await db.query<{ status: string }>(`select status from kpi_alert_events where organization_id=$1 and id=$2`, [organizationId, alertId]);
      return row.rows[0]?.status;
    });
    expect(status).toBe('acknowledged');
  });

  it('allows launch_gate_approvals birth as approved evidence in the management lane', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const gateId = await migrationFixtureDb(async (db) => {
      const row = await db.query<{ id: string }>(
        `insert into launch_gates(organization_id,code,name,status,evidence_requirements)
         values($1,$2,$3,'blocked_not_started','synthetic b5 positive approval evidence') returning id`,
        [organizationId, `b5_positive_gate_${tag}`, `Synthetic B5 positive gate ${tag}`]
      );
      return row.rows[0]!.id;
    });
    const status = await withDbContext(laneContext('management', organizationId), async (db) => {
      const row = await db.query<{ id: string }>(
        `insert into launch_gate_approvals(organization_id,launch_gate_id,approver_role,status)
         values($1,$2,'business','approved') returning id`,
        [organizationId, gateId]
      );
      const finalRow = await db.query<{ status: string }>(`select status from launch_gate_approvals where organization_id=$1 and id=$2`, [organizationId, row.rows[0]!.id]);
      return finalRow.rows[0]?.status;
    });
    expect(status).toBe('approved');
  });
});

describe('transition guard batch B5 — inversion and terminal-state probes', () => {
  it.each(actorTypes)('refuses deleted -> active financial scenario inversion in the %s lane', async (actorType) => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const scenarioId = await arrangeScenario(organizationId, tag, 'deleted');
    await expectFinancialInversionProbe(actorType, organizationId, scenarioId);
  });

  it.each(actorTypes)('refuses approved -> rejected mutation of birth-only launch approval evidence in the %s lane', async (actorType) => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const approvalId = await arrangeLaunchApproval(organizationId, tag);
    await expectLaunchApprovalInversionProbe(actorType, organizationId, approvalId);
  });

  it('refuses not_applicable relocation reopening in the management lane', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const taskId = await migrationFixtureDb(async (db) => {
      const row = await db.query<{ id: string }>(
        `insert into business_relocation_tasks(organization_id,category,jurisdiction,title,status,blocks_activation,synthetic)
         values($1,'counsel_review','Illinois',$2,'in_progress',false,true) returning id`,
        [organizationId, `Synthetic B5 terminal relocation ${tag}`]
      );
      await db.query(`update business_relocation_tasks set status='not_applicable' where organization_id=$1 and id=$2`, [organizationId, row.rows[0]!.id]);
      return row.rows[0]!.id;
    });
    await expect(withDbContext(laneContext('management', organizationId), async (db) => {
      await db.query(`update business_relocation_tasks set status='in_progress' where organization_id=$1 and id=$2`, [organizationId, taskId]);
    })).rejects.toThrow(/status transition guard refusal: business_relocation_tasks\.status not_applicable -> in_progress is not registered for actor class management/);
  });
});

describe('transition guard batch B5 — shadow-only uncertainty and catalog posture', () => {
  it('measures but does not enforce an uncertain complete-graph corrective action transition', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const actionId = await arrangeCorrectiveAction(organizationId, tag);
    const status = await withDbContext(laneContext('management', organizationId), async (db) => {
      await db.query(`update corrective_actions set status='closed' where organization_id=$1 and id=$2`, [organizationId, actionId]);
      const row = await db.query<{ status: string }>(`select status from corrective_actions where organization_id=$1 and id=$2`, [organizationId, actionId]);
      return row.rows[0]?.status;
    });
    expect(status).toBe('closed');
    const shadow = await withDbContext(laneContext('management', organizationId), async (db) => db.query<{ edge_mode: string | null; table_mode: string }>(
      `select edge_enforcement_mode edge_mode,table_enforcement_mode table_mode
         from status_transition_shadow_events
        where organization_id=$1 and table_name='corrective_actions' and row_key=$2 and from_status='open' and to_status='closed'
        order by created_at desc limit 1`,
      [organizationId, actionId]
    ));
    expect(shadow.rows[0]).toMatchObject({ edge_mode: 'shadow', table_mode: 'shadow' });
  });

  it('catalog-pins all 21 B5 attachments, enforce/shadow partition, invoker posture, and terminal edge shape', async () => {
    await systemDb(async (db) => {
      const posture = await db.query<Record<string, string | boolean>>(`
        select p.prosecdef,
               (select count(*)::text from status_transition_guard_tables where table_name in ('business_config_versions','business_relocation_tasks','chart_of_accounts','company_location_records','conflict_of_interest_register','corrective_actions','entity_jurisdiction_records','financial_scenarios','integration_connections','integration_import_batches','kpi_alert_events','launch_gate_approvals','launch_gates','ledger_accounts','legal_entities','management_decisions','organizations','regulatory_change_register','risk_register','users','workflow_instances') and column_name='status') total_guards,
               (select count(*)::text from status_transition_guard_tables where table_name in ('business_config_versions','business_relocation_tasks','chart_of_accounts','company_location_records','conflict_of_interest_register','corrective_actions','entity_jurisdiction_records','financial_scenarios','integration_connections','integration_import_batches','kpi_alert_events','launch_gate_approvals','launch_gates','ledger_accounts','legal_entities','management_decisions','organizations','regulatory_change_register','risk_register','users','workflow_instances') and column_name='status' and enforcement_mode='enforce') enforce_guards,
               (select count(*)::text from status_transition_guard_tables where table_name in ('business_config_versions','business_relocation_tasks','chart_of_accounts','company_location_records','conflict_of_interest_register','corrective_actions','entity_jurisdiction_records','financial_scenarios','integration_connections','integration_import_batches','kpi_alert_events','launch_gate_approvals','launch_gates','ledger_accounts','legal_entities','management_decisions','organizations','regulatory_change_register','risk_register','users','workflow_instances') and column_name='status' and enforcement_mode='shadow') shadow_guards,
               (select count(*)::text from status_transition_guard_tables where table_name in ('business_config_versions','business_relocation_tasks','chart_of_accounts','company_location_records','conflict_of_interest_register','corrective_actions','entity_jurisdiction_records','financial_scenarios','integration_connections','integration_import_batches','kpi_alert_events','launch_gate_approvals','launch_gates','ledger_accounts','legal_entities','management_decisions','organizations','regulatory_change_register','risk_register','users','workflow_instances') and column_name='status' and attachment_validation_state='validated') validated_guards,
               (select count(*)::text from status_transition_registry where migration_version='0318' and enforcement_mode='enforce' and table_name in ('business_config_versions','chart_of_accounts','company_location_records','conflict_of_interest_register','corrective_actions','entity_jurisdiction_records','launch_gates','ledger_accounts','legal_entities','management_decisions','organizations','regulatory_change_register','risk_register','workflow_instances')) uncertain_enforce_edges,
               (select count(*)::text from status_transition_registry where table_name='business_relocation_tasks' and from_status='not_applicable') relocation_terminal_outgoing,
               (select count(*)::text from status_transition_registry where table_name='financial_scenarios' and from_status in ('superseded','deleted')) scenario_terminal_outgoing,
               (select count(*)::text from status_transition_registry where table_name='integration_import_batches' and from_status='approved') batch_terminal_outgoing,
               (select count(*)::text from status_transition_registry where table_name='launch_gate_approvals' and from_status is not null) approval_update_edges,
               (select count(*)::text from status_transition_registry where migration_version='0318' and enforcement_mode='enforce' and actor_class in ('contractor','anonymous','any')) convenience_enforce_edges
          from pg_proc p
          join pg_namespace n on n.oid=p.pronamespace
         where n.nspname='public'
           and p.proname='enforce_status_transition'
           and oidvectortypes(p.proargtypes)=''`
      );
      expect(posture.rows[0]).toMatchObject({
        prosecdef: false,
        total_guards: '21',
        enforce_guards: '8',
        shadow_guards: '13',
        validated_guards: '21',
        uncertain_enforce_edges: '0',
        relocation_terminal_outgoing: '0',
        scenario_terminal_outgoing: '0',
        batch_terminal_outgoing: '0',
        approval_update_edges: '0',
        convenience_enforce_edges: '0'
      });
    });
  });
});
