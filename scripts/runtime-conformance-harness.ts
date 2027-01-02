import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { ClientBase } from 'pg';
import { withDbContext } from '@/lib/db';
import { migrationFixtureDb, runtimeLaneProbeDb } from './fixture-db';

export const runtimeConformanceTargetTables = [
  'users',
  'auth_sessions',
  'auth_login_attempts',
  'mfa_enrollments',
  'password_reset_tokens',
  'roles',
  'permissions',
  'role_permissions'
] as const;

export const runtimeConformanceManagementReferenceTables = ['roles', 'permissions', 'role_permissions'] as const;

export const runtimeConformanceLanes = ['anonymous', 'contractor', 'management', 'system'] as const;

export type RuntimeConformanceTable = (typeof runtimeConformanceTargetTables)[number];
export type RuntimeConformanceLane = (typeof runtimeConformanceLanes)[number];

export type RuntimeConformanceConfig = {
  scratchDatabaseName: string;
  migrationDatabaseUrl: string;
  laneDatabaseUrls: Record<RuntimeConformanceLane, string>;
  migration0230Sha256?: string | null;
  headSha?: string | null;
};

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

type QueryErrorLike = {
  code?: string;
  message?: string;
  routine?: string;
};

export function classifyRuntimeConformanceWriteError(error: QueryErrorLike | null | undefined, succeeded: boolean) {
  if (succeeded) return 'unexpected_success';
  const message = error?.message ?? '';
  if (error?.code === '42501' && /row-level security policy/i.test(message)) return 'rls_write_denial';
  // 0313+: invoker transition guards are a structurally stronger write denial than RLS —
  // the write is impossible for every birth/transition texture unregistered for the lane,
  // not merely the rows the policy carves. Classify distinctly so conformance acceptance
  // can require the denial without hard-coding one enforcement layer.
  if (/status transition guard refusal/i.test(message)) return 'transition_guard_denial';
  if (/permission denied for table/i.test(message)) return 'privilege_acl_denial';
  if (error?.code === '42501') return 'other_42501_denial';
  return 'other_error';
}

export function validateRuntimeConformanceScratchUrls(config: RuntimeConformanceConfig) {
  if (!/^lpos_conformance_scratch_[a-z0-9_]+$/.test(config.scratchDatabaseName)) {
    throw new Error('runtime conformance scratch database name must match lpos_conformance_scratch_[a-z0-9_]');
  }
  const urls = [config.migrationDatabaseUrl, ...runtimeConformanceLanes.map((lane) => config.laneDatabaseUrls[lane])];
  for (const value of urls) {
    if (!value) throw new Error('runtime conformance requires explicit scratch database URLs for migration and every runtime lane');
    let parsed: URL;
    try {
      parsed = new URL(value);
    } catch {
      throw new Error('runtime conformance database URLs must be valid PostgreSQL URLs');
    }
    if (!['postgres:', 'postgresql:'].includes(parsed.protocol)) {
      throw new Error('runtime conformance database URLs must use postgres:// or postgresql://');
    }
    if (decodeURIComponent(parsed.pathname) !== `/${config.scratchDatabaseName}`) {
      throw new Error('runtime conformance harness refuses non-scratch database URLs');
    }
  }
}

async function closeWithDbContextPools() {
  const pools = global.__lposPgPools;
  if (!pools) return;
  const entries = [...pools.values()];
  pools.clear();
  await Promise.all(entries.map((pool) => pool.end().catch(() => undefined)));
}

function exactKeys(row: Record<string, unknown> | undefined) {
  return row ? Object.keys(row) : [];
}

function keysEqual(actual: string[], expected: string[]) {
  return actual.length === expected.length && actual.every((value, index) => value === expected[index]);
}

function isUuid(value: unknown) {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

function sanitizeText(value: string, sensitiveValues: string[]) {
  let result = value;
  for (const secret of sensitiveValues) {
    if (secret) result = result.split(secret).join('<redacted>');
  }
  return result.replace(/postgresql?:\/\/[^\s]+/gi, '<redacted-database-url>');
}

function errorDetails(error: unknown, sensitiveValues: string[]) {
  const typed = error as QueryErrorLike & { code?: string };
  return {
    sqlstate: typed?.code ?? null,
    errorClass: typed?.routine ?? typed?.constructor?.name ?? 'unknown',
    failureText: sanitizeText(String(typed?.message ?? error ?? 'unknown error'), sensitiveValues)
  };
}

type FixtureState = {
  proof: string;
  organizationId: string;
  managementUserId: string;
  managementEmail: string;
  contractorId: string;
  contractorUserId: string;
  contractorLegalName: string;
  sessionTokenHash: string;
  contractorSessionTokenHash: string;
  revokedSessionTokenHash: string;
  managementPassword: string;
  customRoleCode: string;
  customPermissionCode: string;
};

async function arrangeFixtures(db: ClientBase, proof: string): Promise<FixtureState> {
  const organizationId = (await db.query<{ value: string }>(`select id::text value from public.organizations where legal_name='Truck Provider LLC' and organization_type='carrier' and status='active' order by created_at asc limit 1`)).rows[0]?.value;
  const managementUserId = (await db.query<{ value: string }>(`select id::text value from public.users where email='synthetic.owner@example.invalid' limit 1`)).rows[0]?.value;
  const contractorUserId = (await db.query<{ value: string }>(`select id::text value from public.users where email='synthetic.contractor1@example.invalid' and status='active' limit 1`)).rows[0]?.value;
  if (!organizationId || !managementUserId || !contractorUserId) {
    throw new Error('scratch database lacks required seeded organization/management/contractor user fixtures');
  }
  const contractorRow = await db.query<{ contractor_id: string; legal_name: string }>(
    `select contractor_users.contractor_id::text,contractors.legal_name
       from public.contractor_users
       join public.contractors on contractors.id=contractor_users.contractor_id and contractors.organization_id=contractor_users.organization_id
      where contractor_users.user_id=$1 and contractor_users.portal_status='active' and contractors.status='active' and contractors.synthetic=true
      order by contractor_users.created_at asc
      limit 1`,
    [contractorUserId]
  );
  const contractorId = contractorRow.rows[0]?.contractor_id;
  const contractorLegalName = contractorRow.rows[0]?.legal_name;
  if (!contractorId || !contractorLegalName) throw new Error('scratch database lacks required seeded active contractor portal fixture');

  const managementEmail = `conformance-${proof}-owner@example.invalid`;
  const managementPassword = crypto.randomBytes(24).toString('base64url');
  const passwordHash = await bcrypt.hash(managementPassword, 10);
  await db.query('update public.users set email=$2,full_name=$3,password_hash=$4,status=$5,mfa_required=true,updated_at=now() where id=$1', [managementUserId, managementEmail, `Runtime Conformance Owner ${proof}`, passwordHash, 'active']);

  const customRoleCode = `cfm_${proof}`;
  const customPermissionCode = `conformance.${proof}`;
  await db.query('insert into public.roles(code,name,description,is_system) values($1,$2,$3,false)', [customRoleCode, 'Runtime conformance custom role', 'Synthetic external runtime conformance fixture']);
  await db.query('insert into public.permissions(code,description) values($1,$2)', [customPermissionCode, 'Synthetic external runtime conformance permission']);
  await db.query('insert into public.role_permissions(role_code,permission_code) values($1,$2)', [customRoleCode, customPermissionCode]);
  await db.query('insert into public.user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,$4,$1)', [organizationId, managementUserId, customRoleCode, 'organization']);

  const sessionTokenHash = crypto.randomBytes(32).toString('hex');
  await db.query(
    `insert into public.auth_sessions(user_id,session_token_hash,mfa_verified,ip_address,user_agent,expires_at,selected_organization_id)
     values($1,$2,true,'127.0.0.1'::inet,'runtime-conformance',now()+interval '30 minutes',$3)`,
    [managementUserId, sessionTokenHash, organizationId]
  );
  const revokedSessionTokenHash = crypto.randomBytes(32).toString('hex');
  await db.query(
    `insert into public.auth_sessions(user_id,session_token_hash,mfa_verified,ip_address,user_agent,expires_at,revoked_at,selected_organization_id)
     values($1,$2,true,'127.0.0.1'::inet,'runtime-conformance',now()+interval '30 minutes',now(),$3)`,
    [managementUserId, revokedSessionTokenHash, organizationId]
  );
  // wave-2B tranche conversions bind governed ceremonies to the server-side session;
  // positive probes must arrange exactly what production always provides.
  const contractorSessionTokenHash = crypto.randomBytes(32).toString('hex');
  await db.query(
    `insert into public.auth_sessions(user_id,session_token_hash,mfa_verified,ip_address,user_agent,expires_at,selected_organization_id)
     values($1,$2,true,'127.0.0.1'::inet,'runtime-conformance',now()+interval '30 minutes',$3)`,
    [contractorUserId, contractorSessionTokenHash, organizationId]
  );
  await db.query('insert into public.auth_login_attempts(email,ip_address,success) values($1,$2,false)', [managementEmail, '127.0.0.1']);
  await db.query(`insert into public.mfa_enrollments(user_id,secret_ciphertext,confirmed_at) values($1,$2,now())`, [managementUserId, `conformance-${proof}-not-a-real-secret`]);
  await db.query(
    `insert into public.password_reset_tokens(user_id,token_hash,expires_at,idempotency_key)
     values($1,encode(digest($2,'sha256'),'hex'),now()+interval '30 minutes',$3)`,
    [managementUserId, `reset-${proof}`, `cfm${proof}reset`]
  );

  return {
    proof,
    organizationId,
    managementUserId,
    managementEmail,
    contractorId,
    contractorUserId,
    contractorLegalName,
    sessionTokenHash,
    revokedSessionTokenHash,
    contractorSessionTokenHash,
    managementPassword,
    customRoleCode,
    customPermissionCode
  };
}

async function catalogEvidence(db: ClientBase) {
  const flags = await db.query<{ table_name: string; enabled: boolean; forced: boolean }>(
    `select table_row.relname table_name,table_row.relrowsecurity enabled,table_row.relforcerowsecurity forced
       from pg_class table_row
       join pg_namespace schema_row on schema_row.oid=table_row.relnamespace
      where schema_row.nspname='public'
        and table_row.relkind='r'
        and table_row.relname=any($1::text[])
      order by table_row.relname`,
    [[...runtimeConformanceTargetTables]]
  );
  const policies = await db.query<{ tablename: string; policyname: string; cmd: string; roles: string; qual: string | null; with_check: string | null }>(
    `select tablename,policyname,cmd,roles::text roles,qual,with_check
       from pg_policies
      where schemaname='public'
        and tablename=any($1::text[])
      order by tablename,policyname`,
    [[...runtimeConformanceTargetTables]]
  );
  return { flags: flags.rows, policies: policies.rows };
}

async function environmentEvidence(db: ClientBase, config: RuntimeConformanceConfig) {
  const row = await db.query<{ current_user: string; rolbypassrls: boolean; rolsuper: boolean; version: string; current_database: string }>(
    `select current_user,
            (select rolbypassrls from pg_roles where rolname=current_user) rolbypassrls,
            (select rolsuper from pg_roles where rolname=current_user) rolsuper,
            version(),
            current_database()`
  );
  return {
    migrationOwner: row.rows[0]!.current_user,
    migrationOwnerBypassRls: row.rows[0]!.rolbypassrls,
    migrationOwnerSuperuser: row.rows[0]!.rolsuper,
    databaseVersion: row.rows[0]!.version,
    databaseName: row.rows[0]!.current_database,
    scratchDatabaseName: config.scratchDatabaseName,
    migration0230Sha256: config.migration0230Sha256 ?? null,
    headSha: config.headSha ?? null
  };
}

type GovernedProbeResult = {
  lane: RuntimeConformanceLane;
  functionIdentity: string;
  success: boolean;
  rowCount: number | null;
  outputColumns: string[];
  expectedColumnsExact: boolean;
  subjectEvidenceMatched: boolean;
  outcome: 'pass' | 'fail';
  sqlstate: string | null;
  errorClass: string | null;
  failureText: string | null;
};

async function governedProbe(
  lane: RuntimeConformanceLane,
  functionIdentity: string,
  expectedColumns: string[],
  context: { organizationId?: string | null; contractorId?: string | null; userId?: string | null; sessionTokenHash?: string | null },
  execute: (db: ClientBase) => Promise<{ rows: Record<string, unknown>[] }>,
  subjectEvidence: (rows: Record<string, unknown>[]) => boolean,
  connectionString: string,
  sensitiveValues: string[]
): Promise<GovernedProbeResult> {
  try {
    const rows = await withDbContext(
      { actorType: lane, organizationId: context.organizationId ?? null, contractorId: context.contractorId ?? null, userId: context.userId ?? null, sessionTokenHash: context.sessionTokenHash ?? null },
      async (db) => (await execute(db)).rows,
      connectionString
    );
    const outputColumns = exactKeys(rows[0]);
    const columnPass = rows.length > 0 && keysEqual(outputColumns, expectedColumns);
    const subjectPass = subjectEvidence(rows);
    const success = rows.length > 0 && columnPass && subjectPass;
    return {
      lane,
      functionIdentity,
      success,
      rowCount: rows.length,
      outputColumns,
      expectedColumnsExact: columnPass,
      subjectEvidenceMatched: subjectPass,
      outcome: success ? 'pass' : 'fail',
      sqlstate: null,
      errorClass: success ? null : 'evidence_mismatch',
      failureText: success ? null : 'governed execution did not satisfy exact row/column/subject evidence'
    };
  } catch (error) {
    const details = errorDetails(error, sensitiveValues);
    return {
      lane,
      functionIdentity,
      success: false,
      rowCount: null,
      outputColumns: [],
      expectedColumnsExact: false,
      subjectEvidenceMatched: false,
      outcome: 'fail',
      ...details
    };
  }
}

type NegativeProjectionControlResult = {
  lane: RuntimeConformanceLane;
  control: string;
  functionIdentity: string;
  zeroRowsReturned: boolean;
  oracleErrorLeaked: boolean;
  outcome: 'pass' | 'fail';
  sqlstate: string | null;
  failureText: string | null;
};

async function negativeProjectionControl(
  lane: RuntimeConformanceLane,
  control: string,
  functionIdentity: string,
  context: { organizationId?: string | null },
  execute: (db: ClientBase) => Promise<{ rows: Record<string, unknown>[] }>,
  connectionString: string,
  sensitiveValues: string[]
): Promise<NegativeProjectionControlResult> {
  try {
    const rows = await withDbContext(
      { actorType: lane, organizationId: context.organizationId ?? null },
      async (db) => (await execute(db)).rows,
      connectionString
    );
    const pass = rows.length === 0;
    return {
      lane,
      control,
      functionIdentity,
      zeroRowsReturned: rows.length === 0,
      oracleErrorLeaked: false,
      outcome: pass ? 'pass' : 'fail',
      sqlstate: null,
      failureText: pass ? null : 'negative projection control returned visible rows'
    };
  } catch (error) {
    const details = errorDetails(error, sensitiveValues);
    return {
      lane,
      control,
      functionIdentity,
      zeroRowsReturned: false,
      oracleErrorLeaked: true,
      outcome: 'fail',
      sqlstate: details.sqlstate,
      failureText: details.failureText
    };
  }
}

export async function runRuntimeConformance(config: RuntimeConformanceConfig) {
  validateRuntimeConformanceScratchUrls(config);
  const proof = crypto.randomBytes(8).toString('hex');
  const sensitiveValues = [
    config.migrationDatabaseUrl,
    ...runtimeConformanceLanes.map((lane) => config.laneDatabaseUrls[lane]),
    ...[config.migrationDatabaseUrl, ...runtimeConformanceLanes.map((lane) => config.laneDatabaseUrls[lane])].map((value) => decodeURIComponent(new URL(value).password ?? ''))
  ];
  const failures: string[] = [];
  const artifact: Record<string, JsonValue> = {
    artifactType: 'external-runtime-conformance',
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    scratchDatabaseName: config.scratchDatabaseName,
    verdict: 'fail',
    failures: []
  };

  try {
    const ownerPhase = await migrationFixtureDb(async (db) => {
      const environment = await environmentEvidence(db, config);
      const fixture = await arrangeFixtures(db, proof);
      sensitiveValues.push(fixture.sessionTokenHash, fixture.revokedSessionTokenHash, fixture.managementPassword);

      const fixturePreconditions: Record<string, number> = {};
      const fixturePreconditionQueries = {
        users: (q: ClientBase) => q.query<{ value: string }>('select count(*)::text value from public.users'),
        auth_sessions: (q: ClientBase) => q.query<{ value: string }>('select count(*)::text value from public.auth_sessions'),
        auth_login_attempts: (q: ClientBase) => q.query<{ value: string }>('select count(*)::text value from public.auth_login_attempts'),
        mfa_enrollments: (q: ClientBase) => q.query<{ value: string }>('select count(*)::text value from public.mfa_enrollments'),
        password_reset_tokens: (q: ClientBase) => q.query<{ value: string }>('select count(*)::text value from public.password_reset_tokens'),
        roles: (q: ClientBase) => q.query<{ value: string }>('select count(*)::text value from public.roles'),
        permissions: (q: ClientBase) => q.query<{ value: string }>('select count(*)::text value from public.permissions'),
        role_permissions: (q: ClientBase) => q.query<{ value: string }>('select count(*)::text value from public.role_permissions')
      } as const;
      for (const table of runtimeConformanceTargetTables) {
        const count = Number((await fixturePreconditionQueries[table](db)).rows[0]?.value);
        fixturePreconditions[table] = count;
        if (!(count > 0)) failures.push(`fixturePreconditions:${table}:vacuous-zero-row-risk`);
      }

      const catalog = await catalogEvidence(db);
      const managementReferenceInventoryRows = await db.query<{ table_name: string; actor_class: string; privilege_mode: string; migration_version: string; rationale: string | null }>(
        `select table_name,actor_class,privilege_mode,migration_version,rationale
           from public.runtime_table_privilege_policy
          where actor_class='management'
            and privilege_mode='read_only'
            and migration_version='0225'
            and table_name=any($1::text[])`,
        [[...runtimeConformanceManagementReferenceTables]]
      );
      const actorPolicyRows = await db.query<{ role_name: string; actor_class: string; lane: string; enabled: boolean }>(
        `select role_name,actor_class,lane,enabled
           from public.runtime_actor_role_policy
          where role_name=any($1::text[])`,
        [runtimeConformanceLanes.map((lane) => decodeURIComponent(new URL(config.laneDatabaseUrls[lane]).username))]
      );
      const managementRolePolicyRows = await db.query<{ role_name: string }>(
        `select role_name
           from public.runtime_actor_role_policy
          where actor_class='management'
            and lane='request_runtime'
            and enabled
          order by role_name`
      );
      return { environment, fixture, fixturePreconditions, catalog, managementReferenceInventoryRows, actorPolicyRows, managementRolePolicyRows };
    }, config.migrationDatabaseUrl);

    artifact.environment = ownerPhase.environment as unknown as JsonValue;
    if ((artifact.environment as { databaseName?: string }).databaseName !== config.scratchDatabaseName) {
      failures.push('environment:database-name-mismatch');
    }
    const fixture = ownerPhase.fixture;
    artifact.fixturePreconditions = ownerPhase.fixturePreconditions as unknown as JsonValue;

    const catalog = ownerPhase.catalog;
    artifact.catalog = catalog as unknown as JsonValue;

    const managementReferenceInventoryRows = ownerPhase.managementReferenceInventoryRows;
    const inventoryTables = new Set(managementReferenceInventoryRows.rows.map((row) => row.table_name));
    const managementReferenceInventoryMatched =
      managementReferenceInventoryRows.rows.length === runtimeConformanceManagementReferenceTables.length &&
      runtimeConformanceManagementReferenceTables.every((table) => inventoryTables.has(table));
    artifact.managementReferenceInventory = {
      expectedTables: [...runtimeConformanceManagementReferenceTables],
      rows: managementReferenceInventoryRows.rows,
      exactMatch: managementReferenceInventoryMatched
    } as unknown as JsonValue;
    if (!managementReferenceInventoryMatched) failures.push('managementReferenceInventory:inventory-mismatch');
    const flagByTable = new Map(catalog.flags.map((row) => [row.table_name, row]));
    for (const table of runtimeConformanceTargetTables) {
      const flag = flagByTable.get(table);
      if (!flag?.enabled || !flag.forced) failures.push(`catalog:${table}:rls-not-enabled-and-forced`);
    }

    const runtimeRoleIdentity = [];
    const actorPolicyRows = ownerPhase.actorPolicyRows;
    const actorPolicyByRole = new Map(actorPolicyRows.rows.map((row) => [row.role_name, row]));
    for (const lane of runtimeConformanceLanes) {
      const expectedUser = decodeURIComponent(new URL(config.laneDatabaseUrls[lane]).username);
      try {
        const identity = await runtimeLaneProbeDb(
          (db) => db.query<{ session_user: string; current_user: string; actor_type: string }>('select session_user,current_user,public.app_actor_type() actor_type'),
          config.laneDatabaseUrls[lane],
          { role: expectedUser, database: config.scratchDatabaseName }
        );
        const registryRow = actorPolicyByRole.get(expectedUser);
        const expectedRegistryLane = lane === 'system' ? 'controlled_system' : 'request_runtime';
        const registryLaneMatched = registryRow?.enabled === true && registryRow.actor_class === lane && registryRow.lane === expectedRegistryLane;
        const row = {
          lane,
          sessionUser: identity.rows[0]!.session_user,
          currentUser: identity.rows[0]!.current_user,
          actorType: identity.rows[0]!.actor_type,
          expectedUser,
          registryActorClass: registryRow?.actor_class ?? null,
          registryLane: registryRow?.lane ?? null,
          registryEnabled: registryRow?.enabled ?? null,
          registryLaneMatched,
          identityMatched: identity.rows[0]!.session_user === expectedUser && identity.rows[0]!.current_user === expectedUser && identity.rows[0]!.actor_type === lane && registryLaneMatched
        };
        runtimeRoleIdentity.push(row);
        if (!row.identityMatched) failures.push(`runtimeRoleIdentity:${lane}:mismatch`);
      } catch (error) {
        const details = errorDetails(error, sensitiveValues);
        const probeInfraFailure = error instanceof Error && error.message.startsWith('runtime-lane probe');
        runtimeRoleIdentity.push({ lane, sessionUser: null, currentUser: null, actorType: null, expectedUser: probeInfraFailure ? expectedUser : null, registryActorClass: null, registryLane: null, registryEnabled: null, registryLaneMatched: false, identityMatched: false, ...details });
        failures.push(probeInfraFailure ? `runtimeRoleIdentity:${lane}:connection-failed` : `runtimeRoleIdentity:${lane}:identity-query-failed`);
      }
    }
    artifact.runtimeRoleIdentity = runtimeRoleIdentity as unknown as JsonValue;

    const anonymousUrl = config.laneDatabaseUrls.anonymous;
    const managementUrl = config.laneDatabaseUrls.management;
    const contractorUrl = config.laneDatabaseUrls.contractor;
    const systemUrl = config.laneDatabaseUrls.system;
    const userProjectionColumns = ['user_id', 'email', 'full_name', 'status'];
    const authorityProjectionColumns = ['user_id', 'email', 'full_name', 'status', 'created_at'];
    const governedRuntimeLaneExecutions: GovernedProbeResult[] = [];

    governedRuntimeLaneExecutions.push(await governedProbe(
      'anonymous',
      'public.auth_begin_password_login(text, text, inet)',
      ['login_challenge_token', 'user_id', 'email', 'mfa_required', 'mfa_enabled', 'mfa_secret_package', 'expires_at'],
      {},
      async (db) => db.query('select * from public.auth_begin_password_login($1,$2,$3::inet)', [fixture.managementEmail, fixture.managementPassword, '127.0.0.1']),
      (rows) => rows.length === 1 && rows[0]?.user_id === fixture.managementUserId && rows[0]?.email === fixture.managementEmail,
      anonymousUrl,
      sensitiveValues
    ));
    governedRuntimeLaneExecutions.push(await governedProbe(
      'anonymous',
      'public.auth_resolve_session(text, boolean)',
      ['session_id', 'user_id', 'email', 'full_name', 'status', 'mfa_required', 'mfa_enabled', 'mfa_verified', 'selected_organization_id', 'expires_at', 'last_seen_at'],
      {},
      async (db) => db.query('select * from public.auth_resolve_session($1,false)', [fixture.sessionTokenHash]),
      (rows) => rows.length === 1 && rows[0]?.user_id === fixture.managementUserId,
      anonymousUrl,
      sensitiveValues
    ));

    governedRuntimeLaneExecutions.push(await governedProbe(
      'anonymous',
      'public.auth_session_access_context(text, uuid)',
      ['user_id', 'organization_id', 'organization_ids', 'organization_name', 'contractor_ids', 'roles', 'permissions', 'management_permissions', 'actor_hint'],
      {},
      async (db) => db.query('select * from public.auth_session_access_context($1,$2)', [fixture.sessionTokenHash, fixture.organizationId]),
      (rows) => rows.length === 1 && rows[0]?.user_id === fixture.managementUserId && rows[0]?.organization_id === fixture.organizationId && Array.isArray(rows[0]?.permissions) && (rows[0].permissions as string[]).includes(fixture.customPermissionCode),
      anonymousUrl,
      sensitiveValues
    ));

    governedRuntimeLaneExecutions.push(await governedProbe(
      'management',
      'public.auth_identity_user_projection(text, uuid, uuid[], boolean, boolean)',
      userProjectionColumns,
      { organizationId: fixture.organizationId },
      async (db) => db.query('select * from public.auth_identity_user_projection($1,$2,null,true,true)', [fixture.sessionTokenHash, fixture.organizationId]),
      (rows) => rows.some((row) => row.user_id === fixture.managementUserId),
      managementUrl,
      sensitiveValues
    ));

    governedRuntimeLaneExecutions.push(await governedProbe(
      'management',
      'public.auth_identity_authority_projection(text, uuid, uuid[], text, text[], uuid[])',
      authorityProjectionColumns,
      { organizationId: fixture.organizationId },
      async (db) => db.query('select * from public.auth_identity_authority_projection($1,$2,null,$3,null,null)', [fixture.sessionTokenHash, fixture.organizationId, fixture.customPermissionCode]),
      (rows) => rows.some((row) => row.user_id === fixture.managementUserId),
      managementUrl,
      sensitiveValues
    ));

    governedRuntimeLaneExecutions.push(await governedProbe(
      'management',
      'public.admin_identity_console_projection(text, uuid)',
      ['user_id', 'email', 'full_name', 'status', 'mfa_required', 'mfa_enabled', 'membership_status', 'role_codes', 'role_rows'],
      { organizationId: fixture.organizationId },
      async (db) => db.query('select * from public.admin_identity_console_projection($1,$2)', [fixture.sessionTokenHash, fixture.organizationId]),
      (rows) => rows.some((row) => row.user_id === fixture.managementUserId),
      managementUrl,
      sensitiveValues
    ));

    governedRuntimeLaneExecutions.push(await governedProbe(
      'contractor',
      'public.legal_record_contractor_consent(text, text, boolean, boolean, boolean, boolean, text)',
      ['legal_record_contractor_consent'],
      { organizationId: fixture.organizationId, contractorId: fixture.contractorId, userId: fixture.contractorUserId, sessionTokenHash: fixture.contractorSessionTokenHash },
      async (db) => db.query('select public.legal_record_contractor_consent($1,$2,true,true,true,true,null) as legal_record_contractor_consent', [fixture.contractorLegalName, `conformance-${proof}`]),
      (rows) => rows.length === 1 && isUuid(rows[0]?.legal_record_contractor_consent),
      contractorUrl,
      sensitiveValues
    ));

    governedRuntimeLaneExecutions.push(await governedProbe(
      'system',
      'public.auth_identity_user_projection(text, uuid, uuid[], boolean, boolean)',
      userProjectionColumns,
      { organizationId: fixture.organizationId },
      async (db) => db.query('select * from public.auth_identity_user_projection(null,$1,null,true,true)', [fixture.organizationId]),
      (rows) => rows.some((row) => row.user_id === fixture.managementUserId),
      systemUrl,
      sensitiveValues
    ));

    governedRuntimeLaneExecutions.push(await governedProbe(
      'system',
      'public.auth_identity_authority_projection(text, uuid, uuid[], text, text[], uuid[])',
      authorityProjectionColumns,
      { organizationId: fixture.organizationId },
      async (db) => db.query('select * from public.auth_identity_authority_projection(null,$1,null,$2,null,null)', [fixture.organizationId, fixture.customPermissionCode]),
      (rows) => rows.some((row) => row.user_id === fixture.managementUserId),
      systemUrl,
      sensitiveValues
    ));

    const invalidSessionTokenHash = crypto.randomBytes(32).toString('hex');
    sensitiveValues.push(invalidSessionTokenHash);
    const differentOrganizationId = crypto.randomUUID();
    const negativeProjectionControls: NegativeProjectionControlResult[] = [];
    const projectionCases = [
      {
        functionIdentity: 'public.auth_identity_user_projection(text, uuid, uuid[], boolean, boolean)',
        executeFor: (sessionHash: string | null, organizationId: string) => async (db: ClientBase) => db.query('select * from public.auth_identity_user_projection($1,$2,null,true,true)', [sessionHash, organizationId])
      },
      {
        functionIdentity: 'public.auth_identity_authority_projection(text, uuid, uuid[], text, text[], uuid[])',
        executeFor: (sessionHash: string | null, organizationId: string) => async (db: ClientBase) => db.query('select * from public.auth_identity_authority_projection($1,$2,null,$3,null,null)', [sessionHash, organizationId, fixture.customPermissionCode])
      },
      {
        functionIdentity: 'public.admin_identity_console_projection(text, uuid)',
        executeFor: (sessionHash: string | null, organizationId: string) => async (db: ClientBase) => db.query('select * from public.admin_identity_console_projection($1,$2)', [sessionHash, organizationId])
      }
    ] as const;
    for (const projectionCase of projectionCases) {
      for (const [control, sessionHash, organizationId] of [
        ['different-organization', fixture.sessionTokenHash, differentOrganizationId],
        ['invalid-session-hash', invalidSessionTokenHash, fixture.organizationId],
        ['revoked-session-hash', fixture.revokedSessionTokenHash, fixture.organizationId]
      ] as const) {
        negativeProjectionControls.push(await negativeProjectionControl(
          'management',
          control,
          projectionCase.functionIdentity,
          { organizationId: fixture.organizationId },
          projectionCase.executeFor(sessionHash, organizationId),
          managementUrl,
          sensitiveValues
        ));
      }
    }
    for (const projectionCase of projectionCases.slice(0, 2)) {
      negativeProjectionControls.push(await negativeProjectionControl(
        'system',
        'different-organization',
        projectionCase.functionIdentity,
        { organizationId: fixture.organizationId },
        projectionCase.executeFor(null, differentOrganizationId),
        systemUrl,
        sensitiveValues
      ));
    }
    artifact.negativeProjectionControls = negativeProjectionControls as unknown as JsonValue;
    for (const control of negativeProjectionControls) {
      if (control.outcome !== 'pass') failures.push(`negativeProjectionControls:${control.lane}:${control.functionIdentity}:${control.control}:failed`);
    }

    artifact.governedRuntimeLaneExecutions = governedRuntimeLaneExecutions as unknown as JsonValue;
    for (const probe of governedRuntimeLaneExecutions) {
      if (!probe.success) failures.push(`governedRuntimeLaneExecutions:${probe.lane}:${probe.functionIdentity}:failed`);
    }

    const directVisibility = [];
    for (const lane of runtimeConformanceLanes) {
      const expectedProbeUser = decodeURIComponent(new URL(config.laneDatabaseUrls[lane]).username);
      let laneOutcomes: Record<string, JsonValue>[];
      try {
        laneOutcomes = await runtimeLaneProbeDb(async (db) => {
          const directVisibilityQueries = {
            users: (q: ClientBase) => q.query<{ count: string }>('select count(*)::text count from public.users'),
            auth_sessions: (q: ClientBase) => q.query<{ count: string }>('select count(*)::text count from public.auth_sessions'),
            auth_login_attempts: (q: ClientBase) => q.query<{ count: string }>('select count(*)::text count from public.auth_login_attempts'),
            mfa_enrollments: (q: ClientBase) => q.query<{ count: string }>('select count(*)::text count from public.mfa_enrollments'),
            password_reset_tokens: (q: ClientBase) => q.query<{ count: string }>('select count(*)::text count from public.password_reset_tokens'),
            roles: (q: ClientBase) => q.query<{ count: string }>('select count(*)::text count from public.roles'),
            permissions: (q: ClientBase) => q.query<{ count: string }>('select count(*)::text count from public.permissions'),
            role_permissions: (q: ClientBase) => q.query<{ count: string }>('select count(*)::text count from public.role_permissions')
          } as const;
          const outcomes: Record<string, JsonValue>[] = [];
          for (const table of runtimeConformanceTargetTables) {
            let outcome: Record<string, JsonValue>;
            try {
              const permission = await db.query<{ granted: boolean }>('select has_table_privilege(current_user,$1,$2) granted', [`public.${table}`, 'SELECT']);
              const permissionGranted = permission.rows[0]!.granted;
              const result = await directVisibilityQueries[table](db);
              const visibleRowCount = Number(result.rows[0]!.count);
              const mechanism = visibleRowCount === 0 ? 'rls_filtered_zero_rows' : 'rows_visible';
              outcome = {
                lane,
                table,
                permissionGranted,
                outcome: 'success',
                visibleRowCount,
                sqlstate: null,
                errorClass: null,
                mechanism
              };
            } catch (error) {
              const details = errorDetails(error, sensitiveValues);
              outcome = {
                lane,
                table,
                permissionGranted: null,
                outcome: 'error',
                visibleRowCount: null,
                mechanism: /permission denied for table/i.test(details.failureText ?? '') ? 'privilege_acl_denial' : 'other_error',
                ...details
              };
            }
            outcomes.push(outcome);
          }
          return outcomes;
        }, config.laneDatabaseUrls[lane], { role: expectedProbeUser, database: config.scratchDatabaseName });
      } catch {
        laneOutcomes = runtimeConformanceTargetTables.map((table) => ({ lane, table, permissionGranted: null, outcome: 'error', visibleRowCount: null, sqlstate: null, errorClass: 'connection_failed', mechanism: 'connection_failed', failureText: 'runtime lane connection failed before direct-read probe' }));
        for (const table of runtimeConformanceTargetTables) failures.push(`directVisibility:${lane}:${table}:connection-failed`);
      }
      for (const outcome of laneOutcomes) {
        directVisibility.push(outcome);
        if (outcome.mechanism === 'connection_failed') continue;
        const table = outcome.table as RuntimeConformanceTable;
        const sanctioned = lane === 'management' && (runtimeConformanceManagementReferenceTables as readonly string[]).includes(table);
        if (sanctioned) {
          if (!(outcome.outcome === 'success' && Number(outcome.visibleRowCount) > 0)) failures.push(`directVisibility:${lane}:${table}:sanctioned-read-not-nonzero`);
        } else if (!(outcome.outcome === 'success' && outcome.visibleRowCount === 0) && outcome.mechanism !== 'privilege_acl_denial') {
          // Invisibility evidence admits two mechanisms: zero-row RLS filtering, or the
          // strictly stronger privilege ACL denial (post-narrowing the lane cannot even
          // evaluate the query). Both byte-prove the lane observes zero rows; ACL denial
          // is the direction of travel for estate grant narrowing (tranche-2c and later).
          failures.push(`directVisibility:${lane}:${table}:not-zero-row-rls-outcome`);
        }
      }
    }
    artifact.directVisibility = directVisibility as unknown as JsonValue;
    for (const table of runtimeConformanceTargetTables) {
      const evaluated = directVisibility.some((row) => row.table === table && row.permissionGranted === true && row.outcome === 'success' && row.visibleRowCount === 0 && row.mechanism === 'rls_filtered_zero_rows')
        || directVisibility.some((row) => row.table === table && row.outcome === 'error' && row.mechanism === 'privilege_acl_denial');
      // The genuine-evaluation minimum is non-vacuous in either mechanism: the zero-row
      // count byte-proves the query executed and RLS filtered it; the ACL denial byte-proves
      // evaluation reached the privilege plane and refused. Vacuous pass remains impossible
      // because connection failure and other error species are classified distinctly.
      if (!evaluated) failures.push(`directVisibility:${table}:minimum-one-genuine-zero-row-evaluated-missing`);
    }

    const directWrites = [];
    for (const lane of runtimeConformanceLanes) {
      const expectedProbeUser = decodeURIComponent(new URL(config.laneDatabaseUrls[lane]).username);
      let row: Record<string, JsonValue>;
      try {
        row = await runtimeLaneProbeDb(async (db) => {
          const permission = await db.query<{ granted: boolean }>('select has_table_privilege(current_user,$1,$2) granted', ['public.users', 'INSERT']);
          try {
            await db.query('insert into public.users(email,full_name,status) values($1,$2,$3)', [`conformance-${proof}-${lane}@example.invalid`, 'RLS denied write', 'disabled']);
            return {
              lane,
              table: 'users',
              permissionGranted: permission.rows[0]!.granted,
              outcome: 'unexpected_success',
              sqlstate: null,
              errorClass: null,
              mechanism: classifyRuntimeConformanceWriteError(null, true),
              failureText: null
            };
          } catch (error) {
            const details = errorDetails(error, sensitiveValues);
            const mechanism = classifyRuntimeConformanceWriteError(error as QueryErrorLike, false);
            let permissionGranted: boolean | null = null;
            try {
              const permissionRetry = await db.query<{ granted: boolean }>('select has_table_privilege(current_user,$1,$2) granted', ['public.users', 'INSERT']);
              permissionGranted = permissionRetry.rows[0]!.granted;
            } catch {
              permissionGranted = null;
            }
            return {
              lane,
              table: 'users',
              permissionGranted,
              outcome: 'error',
              mechanism,
              ...details
            };
          }
        }, config.laneDatabaseUrls[lane], { role: expectedProbeUser, database: config.scratchDatabaseName });
      } catch {
        row = { lane, table: 'users', permissionGranted: null, outcome: 'error', sqlstate: null, errorClass: 'connection_failed', mechanism: 'connection_failed', failureText: 'runtime lane connection failed before direct-write probe' };
        failures.push(`directWrites:${lane}:users:connection-failed`);
      }
      directWrites.push(row);
      // Acceptance requires the direct write to be refused by a recognized enforcement
      // layer: the pre-0313 RLS carve (42501 after granted insert) or the stronger
      // transition-guard refusal (users births are unregistered for every runtime lane,
      // so direct user creation is structurally impossible lane-direct regardless of status).
      const recognizedDenial = (row.mechanism === 'rls_write_denial' && row.sqlstate === '42501' && row.permissionGranted === true)
        || row.mechanism === 'transition_guard_denial';
      if (row.mechanism !== 'connection_failed' && !recognizedDenial) {
        failures.push(`directWrites:${lane}:users:not-rls-42501-after-granted-insert`);
      }
    }
    artifact.directWrites = directWrites as unknown as JsonValue;

    const managementExpectedUser = decodeURIComponent(new URL(config.laneDatabaseUrls.management).username);
    let managementRolesReferenceRead: Record<string, JsonValue>;
    try {
      const result = await runtimeLaneProbeDb(
        (db) => db.query<Record<string, unknown>>('select code,name from public.roles order by code limit 5'),
        config.laneDatabaseUrls.management,
        { role: managementExpectedUser, database: config.scratchDatabaseName }
      );
      const columns = exactKeys(result.rows[0]);
      const everyReturnedRowExactlyCodeName = result.rows.every((row) => keysEqual(exactKeys(row), ['code', 'name']));
      const managementPolicy = catalog.policies.find((policy) => policy.tablename === 'roles' && policy.policyname === 'roles_management_reference_read');
      const expectedManagementRole = ownerPhase.managementRolePolicyRows.rows.length === 1 ? ownerPhase.managementRolePolicyRows.rows[0]!.role_name : null;
      const expectedManagementPolicyRoles = expectedManagementRole ? `{${expectedManagementRole}}` : null;
      const policyRoleMatched = managementPolicy?.roles === expectedManagementPolicyRoles;
      managementRolesReferenceRead = {
        outcome: 'success',
        rowCount: result.rows.length,
        exactColumnList: columns,
        exactColumnsMatched: keysEqual(columns, ['code', 'name']),
        everyReturnedRowExactlyCodeName,
        expectedManagementRole,
        policyName: managementPolicy?.policyname ?? null,
        policyRole: managementPolicy?.roles ?? null,
        policyRoleMatched,
        policyCommand: managementPolicy?.cmd ?? null,
        policyQual: managementPolicy?.qual ?? null,
        sqlstate: null,
        failureText: null
      };
      if (!(result.rows.length > 0 && keysEqual(columns, ['code', 'name']) && everyReturnedRowExactlyCodeName && managementPolicy?.cmd === 'SELECT' && managementPolicy.qual === 'true' && policyRoleMatched)) {
        failures.push('managementRolesReferenceRead:evidence-mismatch');
      }
    } catch (error) {
      const details = errorDetails(error, sensitiveValues);
      const probeInfraFailure = error instanceof Error && error.message.startsWith('runtime-lane probe');
      managementRolesReferenceRead = probeInfraFailure
        ? { outcome: 'error', rowCount: null, exactColumnList: [], exactColumnsMatched: false, expectedManagementRole: null, policyName: null, policyRole: null, policyRoleMatched: false, policyCommand: null, policyQual: null, sqlstate: null, failureText: 'management runtime lane connection failed before roles reference read' }
        : { outcome: 'error', rowCount: null, exactColumnList: [], exactColumnsMatched: false, policyName: null, policyRole: null, policyCommand: null, policyQual: null, ...details };
      failures.push(probeInfraFailure ? 'managementRolesReferenceRead:connection-failed' : 'managementRolesReferenceRead:execution-failed');
    }
    artifact.managementRolesReferenceRead = managementRolesReferenceRead as unknown as JsonValue;
  } catch (error) {
    const details = errorDetails(error, sensitiveValues);
    artifact.arrangementFailure = details as unknown as JsonValue;
    failures.push(`arrangement:${details.failureText ? 'failed' : 'unknown'}`);
  } finally {
    await closeWithDbContextPools();
  }

  artifact.failures = failures as unknown as JsonValue;
  artifact.verdict = failures.length === 0 ? 'pass' : 'fail';
  return artifact;
}

export function writeRuntimeConformanceArtifact(artifact: Record<string, unknown>, artifactPath: string) {
  const resolved = path.resolve(process.cwd(), artifactPath);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  const temporary = `${resolved}.tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(artifact, null, 2)}\n`);
  fs.renameSync(temporary, resolved);
  return resolved;
}
