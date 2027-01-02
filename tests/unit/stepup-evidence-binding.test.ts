import '../load-env-helper';
import type { PoolClient } from 'pg';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, firstUser, suffix } from './helpers';

type Db = Pick<PoolClient, 'query'>;

// Tranche C+D regression atoms (migration 0322), made permanent from
// lane-evidence/cto/audit-direct-write-probe-2027-01-02.md. Probe S1 execution-proved
// cross-tenant disclosure of privileged_step_up_verifications through the mutable
// organization GUC. The repaired boundary must read only the server-side session
// binding while preserving the system-only write check and the audit-chain hygiene
// posture exactly.

type StepupFixture = {
  organizationId: string;
  userId: string;
  foreignOrgId: string;
  victimUserId: string;
  ownVerificationId: string;
  foreignVerificationId: string;
  tokenHash: string;
};

async function arrangeStepupFixture(tag: string): Promise<StepupFixture> {
  const organizationId = await firstOrganization();
  const userId = await firstUser();
  const tokenHash = `trc0322-${tag}`;
  return migrationFixtureDb(async (db) => {
    const foreignOrg = await db.query<{ id: string }>(
      `insert into organizations(legal_name, organization_type) values($1, 'carrier') returning id`,
      [`Tranche C victim tenant ${tag}`]
    );
    const foreignOrgId = foreignOrg.rows[0]!.id;
    const victimUser = await db.query<{ id: string }>(
      `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
      [`tranche-c-victim-${tag}@example.invalid`, `Tranche C Victim ${tag}`]
    );
    const victimUserId = victimUser.rows[0]!.id;
    await db.query(
      `insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active')`,
      [foreignOrgId, victimUserId]
    );
    const verifications = await db.query<{ id: string; organization_id: string }>(
      `insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method)
       values ($1,$2,'financial_approval','totp'),($3,$4,'financial_approval','totp')
       returning id, organization_id::text`,
      [organizationId, userId, foreignOrgId, victimUserId]
    );
    const ownVerificationId = verifications.rows.find((row) => row.organization_id === organizationId)?.id;
    const foreignVerificationId = verifications.rows.find((row) => row.organization_id === foreignOrgId)?.id;
    if (!ownVerificationId || !foreignVerificationId) throw new Error('step-up fixture verification rows missing');
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3)`,
      [userId, tokenHash, organizationId]
    );
    return { organizationId, userId, foreignOrgId, victimUserId, ownVerificationId, foreignVerificationId, tokenHash };
  });
}

describe('tranche C privileged_step_up_verifications session-bound read binding (0322)', () => {
  it('positive: a genuine management session reads same-org step-up verification evidence', async () => {
    const fixture = await arrangeStepupFixture(suffix());
    const rows = await withDbContext(
      { actorType: 'management', organizationId: fixture.organizationId, userId: fixture.userId, sessionTokenHash: fixture.tokenHash },
      async (db: Db) => db.query<{ id: string; organization_id: string; user_id: string }>(
        `select id, organization_id::text, user_id::text from privileged_step_up_verifications where id=$1`,
        [fixture.ownVerificationId]
      )
    );
    expect(rows.rows).toHaveLength(1);
    expect(rows.rows[0]!).toMatchObject({
      id: fixture.ownVerificationId,
      organization_id: fixture.organizationId,
      user_id: fixture.userId
    });
  });

  it('cross-org zero-row atom: a genuine org-A session cannot read victim org-B evidence even with victim GUCs asserted', async () => {
    const fixture = await arrangeStepupFixture(suffix());
    const rows = await withDbContext(
      { actorType: 'management', organizationId: fixture.foreignOrgId, userId: fixture.victimUserId, sessionTokenHash: fixture.tokenHash },
      async (db: Db) => db.query<{ id: string }>(
        `select id from privileged_step_up_verifications where id=$1`,
        [fixture.foreignVerificationId]
      )
    );
    expect(rows.rows, 'victim-org step-up evidence must be invisible when only mutable GUCs assert that tenant').toHaveLength(0);
  });

  it('no-session refusal: forged organization/user GUCs without a session binding expose zero rows', async () => {
    const fixture = await arrangeStepupFixture(suffix());
    const rows = await withDbContext(
      { actorType: 'management', organizationId: fixture.organizationId, userId: fixture.userId, sessionTokenHash: '' },
      async (db: Db) => db.query<{ id: string }>(
        `select id from privileged_step_up_verifications where id=$1`,
        [fixture.ownVerificationId]
      )
    );
    expect(rows.rows).toHaveLength(0);
  });

  it('victim-user direct-write impersonation remains refused: 0322 does not widen runtime writes', async () => {
    const fixture = await arrangeStepupFixture(suffix());
    await expect(
      withDbContext(
        { actorType: 'management', organizationId: fixture.organizationId, userId: fixture.userId, sessionTokenHash: fixture.tokenHash },
        async (db: Db) => db.query(
          `insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method)
           values ($1,$2,'financial_approval','totp')`,
          [fixture.organizationId, fixture.victimUserId]
        )
      )
    ).rejects.toThrow(/permission denied|row-level security/);
  });

  it('system-arm regression: controlled system reads remain able to audit both tenants', async () => {
    const fixture = await arrangeStepupFixture(suffix());
    const rows = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from privileged_step_up_verifications where id in ($1,$2)`,
      [fixture.ownVerificationId, fixture.foreignVerificationId]
    ));
    expect(rows.rows).toHaveLength(2);
  });

  it('catalog-pins the repaired policy shape and preserves WITH CHECK system-only exactly', async () => {
    const policy = await systemDb(async (db) => db.query<{ qual: string; check_expr: string }>(
      `select pg_get_expr(polqual, polrelid) as qual, pg_get_expr(polwithcheck, polrelid) as check_expr
         from pg_policy
        where polname = 'privileged_step_up_verifications_tenant_isolation'
          and polrelid = 'public.privileged_step_up_verifications'::regclass`
    ));
    expect(policy.rows).toHaveLength(1);
    expect(policy.rows[0]!.qual).toContain('app_session_bound_organization_id');
    expect(policy.rows[0]!.qual).not.toContain('app_current_organization_id');
    expect(policy.rows[0]!.qual).toContain('management');
    expect(policy.rows[0]!.check_expr).toContain('app_actor_type');
    expect(policy.rows[0]!.check_expr).toContain('system');
    expect(policy.rows[0]!.check_expr).not.toContain('management');
    expect(policy.rows[0]!.check_expr).not.toContain('app_session_bound_organization_id');
  });
});

describe('tranche D audit-chain and audit-events mutation-tripwire hygiene (0322)', () => {
  it('positive audit_events regression: a session-bound legitimate management append still succeeds', async () => {
    const fixture = await arrangeStepupFixture(suffix());
    const result = await withDbContext(
      { actorType: 'management', organizationId: fixture.organizationId, userId: fixture.userId, sessionTokenHash: fixture.tokenHash },
      async (db: Db) => db.query(
        `insert into audit_events(organization_id, contractor_id, actor_user_id, actor_type, action, entity_type)
         values ($1,null,$2,'management',$3,'tranche_c_regression')`,
        [fixture.organizationId, fixture.userId, `tranche-c-positive-${suffix()}`]
      )
    );
    expect(result.rowCount).toBe(1);
  });

  it('narrows audit_chain_verification_state runtime privileges while preserving controlled-system reads', async () => {
    const fixture = await arrangeStepupFixture(suffix());
    const modes = await systemDb(async (db) => db.query<{ actor_class: string; privilege_mode: string }>(
      `select actor_class, privilege_mode
         from runtime_table_privilege_policy
        where table_name='audit_chain_verification_state'
          and actor_class in ('anonymous','contractor','management','system')`
    ));
    expect(Object.fromEntries(modes.rows.map((row) => [row.actor_class, row.privilege_mode]))).toEqual({
      anonymous: 'no_access',
      contractor: 'no_access',
      management: 'no_access',
      system: 'read_only'
    });

    const systemRead = await systemDb(async (db) => db.query<{ n: number }>(
      `select count(*)::int n from audit_chain_verification_state`
    ));
    expect(systemRead.rows[0]!.n).toBeGreaterThanOrEqual(0);

    await expect(
      withDbContext(
        { actorType: 'management', organizationId: fixture.organizationId, userId: fixture.userId, sessionTokenHash: fixture.tokenHash },
        async (db: Db) => db.query(
          `insert into audit_chain_verification_state(organization_key, strict_after_sequence) values($1,1)`,
          [`tranche-c-denied-${suffix()}`]
        )
      )
    ).rejects.toThrow(/permission denied|row-level security/);
  });

  it('audit_events UPDATE/DELETE tripwire catalog no longer references the mutable organization GUC', async () => {
    const policies = await systemDb(async (db) => db.query<{ polname: string; qual: string; check_expr: string | null }>(
      `select polname, pg_get_expr(polqual, polrelid) as qual, pg_get_expr(polwithcheck, polrelid) as check_expr
         from pg_policy
        where polname in ('audit_events_update_append_only_tripwire','audit_events_delete_append_only_tripwire')
          and polrelid = 'public.audit_events'::regclass
        order by polname`
    ));
    expect(policies.rows).toHaveLength(2);
    for (const policy of policies.rows) {
      expect(policy.qual).toContain('app_session_bound_organization_id');
      expect(policy.qual).not.toContain('app_current_organization_id');
      expect(policy.qual).toContain('system');
    }
    expect(policies.rows.find((row) => row.polname === 'audit_events_update_append_only_tripwire')?.check_expr).toContain('false');
  });
});
