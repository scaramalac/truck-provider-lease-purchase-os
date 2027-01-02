import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstContractor, firstOrganization, firstUser, hash64, suffix } from './helpers';

// Tranche-B regression atoms (migration 0321): legal_workflow_events and the lineage
// family sharing legal_management_all are bound to server-side session truth. Pre-repair
// the execution probe returned forged victim-org/victim-user legal_workflow_events bytes
// because the policy compared only mutable GUCs. These atoms arrange real auth_sessions
// rows exactly as tests/unit/helpers.ts documents, then measure the direct lane plane.

async function arrangeSession(organizationId: string, userId: string, tokenHash: string) {
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3)`,
      [userId, tokenHash, organizationId]
    );
  });
}

async function secondOrganization(excludeOrganizationId: string) {
  const rows = await migrationFixtureDb(async (db) => db.query<{ id: string }>(
    `select id from organizations where id <> $1 order by created_at limit 1`,
    [excludeOrganizationId]
  ));
  return rows.rows[0]!.id;
}

async function secondUser(excludeUserId: string) {
  const rows = await migrationFixtureDb(async (db) => db.query<{ id: string }>(
    `select id from users where id <> $1 and status='active' order by created_at limit 1`,
    [excludeUserId]
  ));
  return rows.rows[0]!.id;
}

async function firstContractorMapping() {
  const rows = await migrationFixtureDb(async (db) => db.query<{ organization_id: string; contractor_id: string; user_id: string }>(
    `select organization_id, contractor_id, user_id from contractor_users order by created_at limit 1`
  ));
  return rows.rows[0]!;
}

async function arrangeLineageThroughSessionBoundManagement(organizationId: string, userId: string, contractorId: string, tokenHash: string) {
  const tag = suffix();
  return withDbContext({ actorType: 'management', organizationId, userId, sessionTokenHash: tokenHash }, async (db) => {
    const definition = await db.query<{ id: string }>(
      `insert into legal_workflow_definitions(organization_id,code,name,status)
       values($1,$2,'Tranche B session binding atom','approved_for_synthetic_modeling') returning id`,
      [organizationId, `TRB_SESSION_BINDING_${tag}`]
    );
    const definitionId = definition.rows[0]!.id;
    const version = await db.query<{ id: string }>(
      `insert into legal_workflow_versions(organization_id,workflow_definition_id,version_number,status,lifecycle_stages,stage_gate_configuration,config_hash,immutable,created_by)
       values($1,$2,1,'approved_for_synthetic_modeling',$3::jsonb,'{}'::jsonb,$4,true,$5) returning id`,
      [organizationId, definitionId, JSON.stringify(['application_initial_disclosures']), hash64(`trb-config-${tag}`), userId]
    );
    const versionId = version.rows[0]!.id;
    await db.query(
      `update legal_workflow_definitions set current_version_id=$3,updated_at=now() where organization_id=$1 and id=$2`,
      [organizationId, definitionId, versionId]
    );
    const instance = await db.query<{ id: string }>(
      `insert into legal_workflow_instances(organization_id,contractor_id,contract_instance_id,workflow_version_id,status,current_stage,transaction_facts,transaction_facts_hash,fact_provenance,missing_fact_sources,created_by)
       values($1,$2,null,$3,'blocked','application_initial_disclosures',$4::jsonb,$5,'[]'::jsonb,'[]'::jsonb,$6) returning id`,
      [organizationId, contractorId, versionId, JSON.stringify({ atom: 'trb', tag }), hash64(`trb-facts-${tag}`), userId]
    );
    const instanceId = instance.rows[0]!.id;
    const stage = await db.query<{ id: string }>(
      `insert into legal_workflow_stage_instances(organization_id,workflow_instance_id,stage_code,status,blocking_reasons)
       values($1,$2,'application_initial_disclosures','blocked','[]'::jsonb) returning id`,
      [organizationId, instanceId]
    );
    const event = await db.query<{ id: string }>(
      `insert into legal_workflow_events(organization_id,workflow_instance_id,event_type,actor_user_id,actor_type,event_payload)
       values($1,$2,'trb_positive_session_bound',$3,'management',$4::jsonb) returning id`,
      [organizationId, instanceId, userId, JSON.stringify({ tag })]
    );
    return { definitionId, versionId, instanceId, stageInstanceId: stage.rows[0]!.id, eventId: event.rows[0]!.id };
  });
}

const eventInsertSql = `insert into legal_workflow_events(organization_id,event_type,actor_user_id,actor_type,event_payload)
       values ($1, 'trb_negative_probe', $2, 'management', '{}'::jsonb)`;

describe('tranche-B legal workflow session binding (migration 0321)', () => {
  it('positive session-bound management direct lineage and event writes succeed', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const contractorId = await firstContractor(organizationId);
    const tokenHash = `trb-positive-${Math.random().toString(36).slice(2)}`;
    await arrangeSession(organizationId, userId, tokenHash);

    const arranged = await arrangeLineageThroughSessionBoundManagement(organizationId, userId, contractorId, tokenHash);
    expect(arranged.definitionId).toBeTruthy();
    expect(arranged.versionId).toBeTruthy();
    expect(arranged.instanceId).toBeTruthy();
    expect(arranged.stageInstanceId).toBeTruthy();
    expect(arranged.eventId).toBeTruthy();

    const readback = await systemDb(async (db) => db.query<{ actor_user_id: string; actor_type: string }>(
      `select actor_user_id::text, actor_type from legal_workflow_events where id=$1`,
      [arranged.eventId]
    ));
    expect(readback.rows[0]).toEqual({ actor_user_id: userId, actor_type: 'management' });
  });

  it('no-session management direct event insert refuses even with fully asserted mutable GUCs', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();

    await expect(
      withDbContext({ actorType: 'management', organizationId, userId }, async (db) =>
        db.query(eventInsertSql, [organizationId, userId])
      )
    ).rejects.toThrow(/row-level security/);

    const visible = await withDbContext({ actorType: 'management', organizationId, userId }, async (db) =>
      db.query<{ n: number }>(`select count(*)::int n from legal_workflow_events where organization_id=$1`, [organizationId])
    );
    expect(visible.rows[0]!.n).toBe(0);
  });

  it('valid org-A session cannot forge org-B event or lineage rows', async () => {
    const organizationId = await firstOrganization();
    const victimOrganizationId = await secondOrganization(organizationId);
    const userId = await firstUser();
    const victimUserId = await secondUser(userId);
    const tokenHash = `trb-cross-${Math.random().toString(36).slice(2)}`;
    await arrangeSession(organizationId, userId, tokenHash);

    await expect(
      withDbContext({ actorType: 'management', organizationId: victimOrganizationId, userId: victimUserId, sessionTokenHash: tokenHash }, async (db) =>
        db.query(eventInsertSql, [victimOrganizationId, victimUserId])
      )
    ).rejects.toThrow(/row-level security/);

    await expect(
      withDbContext({ actorType: 'management', organizationId: victimOrganizationId, userId, sessionTokenHash: tokenHash }, async (db) =>
        db.query(
          `insert into legal_workflow_definitions(organization_id,code,name,status)
           values($1,$2,'Cross-org lineage forgery probe','approved_for_synthetic_modeling')`,
          [victimOrganizationId, `TRB_CROSS_ORG_${suffix()}`]
        )
      )
    ).rejects.toThrow(/row-level security/);
  });

  it('valid session cannot impersonate a victim user on same-org management event writes', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const victimUserId = await secondUser(userId);
    const tokenHash = `trb-victim-${Math.random().toString(36).slice(2)}`;
    await arrangeSession(organizationId, userId, tokenHash);

    await expect(
      withDbContext({ actorType: 'management', organizationId, userId, sessionTokenHash: tokenHash }, async (db) =>
        db.query(eventInsertSql, [organizationId, victimUserId])
      )
    ).rejects.toThrow(/row-level security/);

    await expect(
      withDbContext({ actorType: 'management', organizationId, userId, sessionTokenHash: tokenHash }, async (db) =>
        db.query(
          `insert into legal_workflow_events(organization_id,event_type,actor_user_id,actor_type,event_payload)
           values ($1,'trb_system_label_victim_probe',$2,'system','{}'::jsonb)`,
          [organizationId, victimUserId]
        )
      )
    ).rejects.toThrow(/row-level security/);
  });

  it('system-arm direct event insert remains undisturbed with null actor attribution', async () => {
    const organizationId = await firstOrganization();
    const inserted = await systemDb(async (db) => db.query<{ id: string }>(
      `insert into legal_workflow_events(organization_id,event_type,actor_user_id,actor_type,event_payload)
       values($1,'trb_system_arm_regression',null,'system','{}'::jsonb) returning id`,
      [organizationId]
    ));
    expect(inserted.rows[0]!.id).toBeTruthy();
  });

  it('contractor same-org workflow and stage reads keep working through the existing contractor read arms', async () => {
    const mapping = await firstContractorMapping();
    const managementUserId = await firstUser();
    const managementTokenHash = `trb-arrange-${Math.random().toString(36).slice(2)}`;
    await arrangeSession(mapping.organization_id, managementUserId, managementTokenHash);
    const arranged = await arrangeLineageThroughSessionBoundManagement(mapping.organization_id, managementUserId, mapping.contractor_id, managementTokenHash);

    const contractorTokenHash = `trb-contractor-${Math.random().toString(36).slice(2)}`;
    await arrangeSession(mapping.organization_id, mapping.user_id, contractorTokenHash);
    const visible = await withDbContext(
      { actorType: 'contractor', organizationId: mapping.organization_id, contractorId: mapping.contractor_id, userId: mapping.user_id, sessionTokenHash: contractorTokenHash },
      async (db) => db.query<{ instance_id: string; stage_id: string }>(
        `select wi.id::text instance_id, si.id::text stage_id
           from legal_workflow_instances wi
           join legal_workflow_stage_instances si on si.workflow_instance_id=wi.id and si.organization_id=wi.organization_id
          where wi.organization_id=$1 and wi.id=$2`,
        [mapping.organization_id, arranged.instanceId]
      )
    );
    expect(visible.rows).toEqual([{ instance_id: arranged.instanceId, stage_id: arranged.stageInstanceId }]);

    await expect(
      withDbContext(
        { actorType: 'contractor', organizationId: mapping.organization_id, contractorId: mapping.contractor_id, userId: mapping.user_id, sessionTokenHash: contractorTokenHash },
        async (db) => db.query(
          `insert into legal_workflow_events(organization_id,workflow_instance_id,event_type,actor_type,event_payload)
           values($1,$2,'trb_contractor_direct_write_probe','contractor','{}'::jsonb)`,
          [mapping.organization_id, arranged.instanceId]
        )
      )
    ).rejects.toThrow(/permission denied|row-level security/);
  });

  it('catalog-pins session-bound policies and byte-census privilege narrowing across the lineage family', async () => {
    const policies = await systemDb(async (db) => db.query<{ table_name: string; using_expr: string; check_expr: string }>(
      `select c.relname table_name, pg_get_expr(p.polqual,p.polrelid) using_expr, pg_get_expr(p.polwithcheck,p.polrelid) check_expr
         from pg_policy p join pg_class c on c.oid=p.polrelid
        where p.polname='legal_management_all'
          and c.relname in ('legal_workflow_events','legal_workflow_definitions','legal_workflow_versions','legal_workflow_instances','legal_workflow_stage_instances')
        order by c.relname`
    ));
    expect(policies.rows).toHaveLength(5);
    for (const row of policies.rows) {
      expect(row.using_expr).toContain('app_session_bound_organization_id');
      expect(row.check_expr).toContain('app_session_bound_organization_id');
      expect(row.using_expr).not.toContain('app_current_organization_id');
      expect(row.check_expr).not.toContain('app_current_organization_id');
    }
    expect(policies.rows.find((row) => row.table_name === 'legal_workflow_events')!.check_expr).toContain('app_session_bound_user_id');

    const grants = await systemDb(async (db) => db.query<{ table_name: string; actor_class: string; privilege_mode: string }>(
      `select table_name, actor_class, privilege_mode from runtime_table_privilege_policy
        where table_name in ('legal_workflow_definitions','legal_workflow_versions','legal_workflow_instances','legal_workflow_stage_instances')
        order by table_name, actor_class`
    ));
    const mode = (table: string, actor: string) => grants.rows.find((row) => row.table_name === table && row.actor_class === actor)?.privilege_mode;
    expect(mode('legal_workflow_definitions', 'management')).toBe('mutable_no_delete');
    expect(mode('legal_workflow_versions', 'management')).toBe('append_only');
    expect(mode('legal_workflow_instances', 'management')).toBe('mutable_no_delete');
    expect(mode('legal_workflow_stage_instances', 'management')).toBe('append_only');
    expect(mode('legal_workflow_definitions', 'contractor')).toBe('no_access');
    expect(mode('legal_workflow_versions', 'contractor')).toBe('no_access');
    expect(mode('legal_workflow_definitions', 'anonymous')).toBe('no_access');
    expect(mode('legal_workflow_versions', 'anonymous')).toBe('no_access');
    expect(mode('legal_workflow_instances', 'contractor')).toBe('read_only');
    expect(mode('legal_workflow_stage_instances', 'contractor')).toBe('read_only');
  });
});
