import { validateGateCRegistry, type GateCRegistryEntry } from './gate-c-evidence-registry';
import { analyzeQueryText, evaluateGateCRepositoryScan, evaluateGateCScan, gateCTargetTables } from './gate-c-evidence-scan';

export type GateCPositiveControlResult = {
  controls: Array<{
    id: string;
    description: string;
    detected: boolean;
    detail: string;
  }>;
  passed: boolean;
  evaluation: ReturnType<typeof evaluateGateCRepositoryScan>;
  staleEvaluation: ReturnType<typeof evaluateGateCScan>;
};

export function runGateCPositiveControls(): GateCPositiveControlResult {
  const laneInfrastructure = {
    'lib/db.ts': `
      export function getPool() { return { connect: async () => ({ query: async () => ({ rows: [] }), release: () => undefined }) }; }
      export async function withDbContext(_options: unknown, work: (db: { query: (sql: string, params?: unknown[]) => Promise<unknown> }) => Promise<unknown>) { return work({ query: async () => ({ rows: [] }) }); }
      export async function systemDb<T>(work: (db: { query: (sql: string, params?: unknown[]) => Promise<unknown> }) => Promise<T>) { return withDbContext({ actorType: 'system' }, work) as Promise<T>; }
    `,
    'scripts/fixture-db.ts': `
      import { getPool, withDbContext } from '@/lib/db';
      export async function migrationDb<T>(work: (db: { query: (sql: string, params?: unknown[]) => Promise<unknown> }) => Promise<T>) { return withDbContext({ actorType: 'system' }, work) as Promise<T>; }
      export async function migrationFixtureDb<T>(work: (db: { query: (sql: string, params?: unknown[]) => Promise<unknown> }) => Promise<T>) { return withDbContext({ actorType: 'system' }, work) as Promise<T>; }
      export async function migrationOwnerDbClient<T>(work: (client: unknown) => Promise<T>) { const client = await getPool().connect(); try { return await work(client); } finally { client.release(); } }
      export async function runtimeLaneProbeDb<T>(work: (db: { query: (sql: string, params?: unknown[]) => Promise<unknown> }) => Promise<T>) { return withDbContext({ actorType: 'system' }, work) as Promise<T>; }
    `
  };
  const directCases = Object.fromEntries(gateCTargetTables.flatMap((table, tableIndex) => [
    [`tests/generated/direct-select-${table}.ts`, `import { systemDb } from '@/lib/db'; export async function s${tableIndex}() { await systemDb(async (db) => db.query('select id from ${table}')); }`],
    [`tests/generated/direct-insert-${table}.ts`, `import { systemDb } from '@/lib/db'; export async function i${tableIndex}() { await systemDb(async (db) => db.query('insert into ${table}(id) values ($1)', ['x'])); }`],
    [`tests/generated/direct-update-${table}.ts`, `import { systemDb } from '@/lib/db'; export async function u${tableIndex}() { await systemDb(async (db) => db.query('update ${table} set id=$1', ['x'])); }`],
    [`tests/generated/direct-delete-${table}.ts`, `import { systemDb } from '@/lib/db'; export async function d${tableIndex}() { await systemDb(async (db) => db.query('delete from ${table} where id=$1', ['x'])); }`]
  ]));
  const files = {
    ...laneInfrastructure,
    ...directCases,
    'tests/generated/schema-qualified-multiline.ts': `
      import { systemDb } from '@/lib/db';
      export async function shaped() {
        await systemDb(async (db) => db.query(\`
          select u.id
          from public.users u
          join auth_sessions s on s.user_id=u.id
        \`));
      }
    `,
    'tests/generated/imported-constant.ts': `export const importedUserSql = 'select id from users';`,
    'tests/generated/imported-constant-user.ts': `
      import { systemDb } from '@/lib/db';
      import { importedUserSql } from './imported-constant';
      export async function imported() { await systemDb(async (db) => db.query(importedUserSql)); }
    `,
    'tests/generated/interpolated.ts': `
      import { systemDb } from '@/lib/db';
      declare const column: string;
      export async function interpolated() { await systemDb(async (db) => db.query(\`select \${column} from users\`)); }
    `,
    'tests/generated/unresolved.ts': `
      import { systemDb } from '@/lib/db';
      declare const sql: string;
      export async function unresolved() { await systemDb(async (db) => db.query(sql)); }
    `,
    'tests/generated/migration-fixture-arrangement.ts': `
      import { migrationFixtureDb } from '@/scripts/fixture-db';
      export async function fixtureArrangement() { await migrationFixtureDb(async (db) => db.query('insert into users(id) values ($1)', ['u'])); }
    `,
    'tests/generated/migration-fixture-evidence.ts': `
      import { migrationFixtureDb } from '@/scripts/fixture-db';
      export async function fixtureEvidence() { await migrationFixtureDb(async (db) => db.query('select id from users')); }
    `,
    'tests/generated/sign-in-readback.ts': `
      import { migrationFixtureDb } from '@/scripts/fixture-db';
      export async function signInReadback() { await migrationFixtureDb(async (db) => db.query('select secret_ciphertext from mfa_enrollments where user_id=$1', ['u'])); }
    `,
    'tests/generated/target-free-callback.ts': `
      import { migrationFixtureDb } from '@/scripts/fixture-db';
      export async function targetFree() { await migrationFixtureDb(async (db) => db.query('select id from vehicles')); }
    `,
    'tests/generated/target-free-business.ts': `
      import { systemDb } from '@/lib/db';
      export async function business() { await systemDb(async (db) => db.query('select id from vehicles')); }
    `,
    'tests/generated/helper.ts': `
      export async function sharedHelper(db: { query: (sql: string) => Promise<unknown> }) { await db.query('select id from users'); }
    `,
    'tests/generated/mixed-callers.ts': `
      import { systemDb } from '@/lib/db';
      import { migrationFixtureDb } from '@/scripts/fixture-db';
      import { sharedHelper } from './helper';
      export async function migrationCaller() { await migrationFixtureDb(async (db) => sharedHelper(db)); }
      export async function runtimeCaller() { await systemDb(async (db) => sharedHelper(db)); }
    `,
    'tests/contracts/oracle-permitted.ts': `
      import { migrationDb } from '@/scripts/fixture-db';
      export async function oracle() { await migrationDb(async (db) => db.query('select count(*) from auth_sessions')); }
    `,
    'tests/contracts/oracle-sensitive.ts': `
      import { migrationDb } from '@/scripts/fixture-db';
      export async function sensitiveOracle() { await migrationDb(async (db) => db.query('select password_hash from users')); }
    `,
    'tests/contracts/oracle-local-lookalike.ts': `
      import { systemDb } from '@/lib/db';
      async function migrationDb<T>(work: (db: { query: (sql: string) => Promise<unknown> }) => Promise<T>) {
        return systemDb(work, process.env.MIGRATION_DATABASE_URL) as Promise<T>;
      }
      export async function localLookalikeOracle() { await migrationDb(async (db) => db.query('select count(*) from auth_sessions')); }
    `,
    'tests/contracts/oracle-type-only-lookalike.ts': `
      import type { migrationDb } from '@/scripts/fixture-db';
      import { systemDb } from '@/lib/db';
      async function migrationDb<T>(work: (db: { query: (sql: string) => Promise<unknown> }) => Promise<T>) {
        return systemDb(work, process.env.MIGRATION_DATABASE_URL) as Promise<T>;
      }
      export async function typeOnlyLookalikeOracle() { await migrationDb(async (db) => db.query('select count(*) from auth_sessions')); }
    `,
    'tests/generated/oracle-outside-contracts.ts': `
      import { migrationDb } from '@/scripts/fixture-db';
      export async function notOracle() { await migrationDb(async (db) => db.query('select count(*) from auth_sessions')); }
    `,
    'tests/contracts/oracle-valid-import-nested-shadow.ts': `
      import { migrationDb } from '@/scripts/fixture-db';
      import { systemDb } from '@/lib/db';
      export async function outer() {
        async function nested(migrationDb: typeof systemDb) {
          await migrationDb(async (db) => db.query('select count(*) from auth_sessions'));
        }
        return nested;
      }
    `,
    'tests/contracts/oracle-sensitive-cast-function.ts': `
      import { migrationDb } from '@/scripts/fixture-db';
      export async function sensitiveCastFunction() { await migrationDb(async (db) => db.query('select cast(password_hash as text) password_hash from users')); }
    `,
    'tests/contracts/oracle-sensitive-postgres-cast.ts': `
      import { migrationDb } from '@/scripts/fixture-db';
      export async function sensitivePostgresCast() { await migrationDb(async (db) => db.query('select password_hash::text password_hash from users')); }
    `,
    'tests/generated/multi-lane-helper.ts': `
      export async function multiLaneHelper(db: { query: (sql: string) => Promise<unknown> }) { await db.query('select id from users'); }
    `,
    'tests/generated/multi-lane-callers.ts': `
      import { migrationDb, migrationFixtureDb } from '@/scripts/fixture-db';
      import { multiLaneHelper } from './multi-lane-helper';
      export async function fixtureLaneCaller() { await migrationFixtureDb(async (db) => multiLaneHelper(db)); }
      export async function oracleLaneCaller() { await migrationDb(async (db) => multiLaneHelper(db)); }
    `,
    'tests/generated/arrangement-mixed-helper.ts': `
      export async function arrangementMixedHelper(db: { query: (sql: string) => Promise<unknown> }) { await db.query('select id from users'); }
    `,
    'tests/generated/arrangement-mixed-callers.ts': `
      import { migrationFixtureDb, migrationOwnerDbClient } from '@/scripts/fixture-db';
      import { arrangementMixedHelper } from './arrangement-mixed-helper';
      export async function fixtureArrangementCaller() { await migrationFixtureDb(async (db) => arrangementMixedHelper(db)); }
      export async function ownerArrangementCaller() { await migrationOwnerDbClient(async (db) => arrangementMixedHelper(db)); }
    `,
    'tests/generated/sql-comment-inline.ts': `
      import { systemDb } from '@/lib/db';
      export async function inlineComment() { await systemDb(async (db) => db.query('select id from /*x*/ users')); }
    `,
    'tests/generated/sql-comment-prefixed.ts': `
      import { systemDb } from '@/lib/db';
      export async function prefixedComment() { await systemDb(async (db) => db.query('/*x*/ select id from users')); }
    `,
    'tests/generated/sql-truncate.ts': `
      import { systemDb } from '@/lib/db';
      export async function truncateShape() { await systemDb(async (db) => db.query('truncate users')); }
    `,
    'tests/generated/sql-copy.ts': `
      import { systemDb } from '@/lib/db';
      export async function copyShape() { await systemDb(async (db) => db.query('copy users from stdin')); }
    `,
    'tests/contracts/oracle-dml-insert.ts': `
      import { migrationDb } from '@/scripts/fixture-db';
      export async function oracleInsert() { await migrationDb(async (db) => db.query('insert into users(id) values ($1)', ['u'])); }
    `,
    'tests/generated/oracle-dml-update.ts': `
      import { migrationDb } from '@/scripts/fixture-db';
      export async function oracleUpdate() { await migrationDb(async (db) => db.query('update users set id=$1 where id=$2', ['u','v'])); }
    `,
    'tests/contracts/oracle-dml-delete.ts': `
      import { migrationDb } from '@/scripts/fixture-db';
      export async function oracleDelete() { await migrationDb(async (db) => db.query('delete from users where id=$1', ['u'])); }
    `,
    'tests/generated/arrangement-dml-unregistered.ts': `
      import { migrationFixtureDb } from '@/scripts/fixture-db';
      export async function unregisteredArrangementDml() { await migrationFixtureDb(async (db) => db.query('insert into auth_sessions(id) values ($1)', ['s'])); }
    `,
    'tests/generated/probe-sensitive.ts': `
      import { runtimeLaneProbeDb } from '@/scripts/fixture-db';
      export async function probeSensitive() { await runtimeLaneProbeDb(async (db) => db.query('select password_hash from users')); }
    `,
    'tests/contracts/arrangement-sensitive.ts': `
      import { migrationFixtureDb } from '@/scripts/fixture-db';
      export async function arrangementSensitive() { await migrationFixtureDb(async (db) => db.query('select password_hash from users')); }
    `,
    'tests/generated/runtime-sensitive-negative.ts': `
      import { systemDb } from '@/lib/db';
      export async function runtimeSensitive() { await systemDb(async (db) => db.query('select password_hash from users')); }
    `,
    'tests/contracts/oracle-aggregate-negative.ts': `
      import { migrationDb } from '@/scripts/fixture-db';
      export async function oracleAggregate() { await migrationDb(async (db) => db.query('select count(*) from users')); }
    `,
    'tests/contracts/oracle-boolean-negative.ts': `
      import { migrationDb } from '@/scripts/fixture-db';
      export async function oracleBoolean() { await migrationDb(async (db) => db.query('select (password_hash = $1) matches from users', ['x'])); }
    `,
    'tests/contracts/oracle-returning-sensitive.ts': `
      import { migrationDb } from '@/scripts/fixture-db';
      export async function oracleReturning() { await migrationDb(async (db) => db.query('insert into users(id) values ($1) returning password_hash', ['u'])); }
    `,
    'tests/contracts/arrangement-returning-sensitive.ts': `
      import { migrationFixtureDb } from '@/scripts/fixture-db';
      export async function arrangementReturning() { await migrationFixtureDb(async (db) => db.query('update users set id=$1 returning token_hash', ['u'])); }
    `,
    'tests/generated/probe-returning-sensitive.ts': `
      import { runtimeLaneProbeDb } from '@/scripts/fixture-db';
      export async function probeReturning() { await runtimeLaneProbeDb(async (db) => db.query('delete from users where id=$1 returning secret_ciphertext', ['u'])); }
    `
  };
  const analyses = Object.entries(files).map(([file, text]) => analyzeQueryText(file, text));
  const oracleRegistration: GateCRegistryEntry = {
    id: 'positive-oracle-registration',
    file: 'tests/contracts/oracle-permitted.ts',
    line: 3,
    sqlSha256: '16c5a272741109edd51776b4e47c27666b844f15eca229107c5fc456c7062442',
    wrapper: 'migrationDb',
    targetTables: ['auth_sessions'],
    operation: 'select',
    classification: 'scan-control',
    disposition: 'positive-control exact oracle registration',
    owner: 'Gate-C positive control',
    justification: 'Proves physical migration-owner oracle reads inside conformance suites are exempt only when exactly registered.',
    dataClassification: 'synthetic nonsecret count',
    removalCondition: 'positive control only',
    approvalSource: 'Gate-C positive control',
    presence: 'required'
  };
  const discoveryEvaluation = evaluateGateCRepositoryScan(analyses, [oracleRegistration]);
  const arrangementRow = discoveryEvaluation.rows.find((row) => row.file === 'tests/generated/migration-fixture-arrangement.ts');
  const arrangementRegistration: GateCRegistryEntry = {
    id: 'positive-arrangement-registration',
    file: arrangementRow?.file ?? 'tests/generated/migration-fixture-arrangement.ts',
    line: arrangementRow?.line ?? 0,
    sqlSha256: arrangementRow?.sqlSha256 ?? '',
    wrapper: arrangementRow?.effectiveWrapper ?? 'migrationFixtureDb',
    targetTables: [...(arrangementRow?.targetTables ?? [])],
    operation: arrangementRow?.statementType ?? 'insert',
    classification: 'scan-control',
    disposition: 'positive-control exact arrangement registration',
    owner: 'Gate-C positive control',
    justification: 'Proves physically wrapped arrangement DML is exempt only when exactly registered.',
    dataClassification: 'synthetic fixture arrangement',
    removalCondition: 'positive control only',
    approvalSource: 'Gate-C positive control',
    presence: 'required'
  };
  const evaluation = evaluateGateCRepositoryScan(analyses, [oracleRegistration, arrangementRegistration]);
  const stale = evaluateGateCScan([], [{
    ...oracleRegistration,
    id: 'stale-control',
    file: 'tests/generated/stale.ts',
    line: 1,
    sqlSha256: '0'.repeat(64),
    disposition: 'positive-control stale registration',
    justification: 'Proves required registrations cannot drift silently.'
  }]);
  const forgedRow = evaluation.rows.find((row) => row.file === 'tests/contracts/oracle-dml-delete.ts');
  const forgedOracleDml: GateCRegistryEntry | null = forgedRow ? {
    id: 'forged-oracle-dml-registration',
    file: forgedRow.file,
    line: forgedRow.line,
    sqlSha256: forgedRow.sqlSha256,
    wrapper: 'migrationDb',
    targetTables: [...forgedRow.targetTables],
    operation: forgedRow.statementType,
    classification: 'scan-control',
    disposition: 'forged positive-control registration',
    owner: 'Gate-C positive control',
    justification: 'Proves non-select oracle-lane access cannot be legitimated by a registry entry.',
    dataClassification: 'synthetic nonsecret',
    removalCondition: 'positive control only',
    approvalSource: 'Gate-C positive control',
    presence: 'required'
  } : null;
  let forgedValidationRejected = false;
  let forgedScanStillFires = false;
  if (forgedOracleDml) {
    try {
      validateGateCRegistry([forgedOracleDml]);
    } catch {
      forgedValidationRejected = true;
    }
    const forgedEvaluation = evaluateGateCScan(evaluation.rows, [forgedOracleDml]);
    forgedScanStillFires = forgedEvaluation.violations.some((violation) => violation.file === 'tests/contracts/oracle-dml-delete.ts' && violation.kind === 'unregistered_conformance_oracle_access');
  }
  const directDmlTables = new Set(evaluation.rows.filter((row) => row.file.startsWith('tests/generated/direct-') && ['insert','update','delete'].includes(row.statementType)).flatMap((row) => row.targetTables));
  const directSelectTables = new Set(evaluation.rows.filter((row) => row.file.startsWith('tests/generated/direct-select-') && row.statementType === 'select').flatMap((row) => row.targetTables));
  const controls = [
    {
      id: 'direct-runtime-target-dml-all-eight',
      description: 'direct runtime insert/update/delete for every target table',
      detected: directDmlTables.size === gateCTargetTables.length && evaluation.counts.runtime_exact_target_dml_count >= gateCTargetTables.length * 3,
      detail: `${directDmlTables.size}/${gateCTargetTables.length} tables; ${evaluation.counts.runtime_exact_target_dml_count} DML violations`
    },
    {
      id: 'direct-runtime-target-select-all-eight',
      description: 'direct runtime select for every target table',
      detected: directSelectTables.size === gateCTargetTables.length,
      detail: `${directSelectTables.size}/${gateCTargetTables.length} tables`
    },
    {
      id: 'schema-qualified-multiline-shape',
      description: 'schema-qualified multiline mixed-table statement',
      detected: evaluation.rows.some((row) => row.file === 'tests/generated/schema-qualified-multiline.ts' && row.targetTables.includes('users') && row.targetTables.includes('auth_sessions')),
      detail: 'public.users join auth_sessions normalized'
    },
    {
      id: 'caller-aware-shared-helper',
      description: 'target access hidden behind shared helper with mixed callers',
      detected: evaluation.rows.some((row) => row.file === 'tests/generated/helper.ts' && row.callerAttribution.some((caller) => caller.includes('runtimeCaller'))),
      detail: 'runtime caller attribution required'
    },
    {
      id: 'imported-identifier-resolution',
      description: 'target access through imported identifier',
      detected: evaluation.rows.some((row) => row.file === 'tests/generated/imported-constant-user.ts' && row.resolution === 'static' && row.targetTables.includes('users')),
      detail: 'imported constant statically resolved'
    },
    {
      id: 'interpolation-conservatism',
      description: 'target SQL concealed by interpolation fails closed',
      detected: evaluation.counts.unresolved_interpolated_sql_count >= 1,
      detail: `${evaluation.counts.unresolved_interpolated_sql_count} unresolved interpolated violation(s)`
    },
    {
      id: 'unresolved-dynamic-sql',
      description: 'unresolved dynamic SQL fails closed',
      detected: evaluation.counts.unresolved_sql_count >= 1,
      detail: `${evaluation.counts.unresolved_sql_count} unresolved SQL violation(s)`
    },
    {
      id: 'migration-fixture-post-behavior-evidence',
      description: 'post-behavior evidence SQL inside migrationFixtureDb without exemption',
      detected: evaluation.counts.post_behavior_evidence_in_migration_fixture_count >= 1,
      detail: `${evaluation.counts.post_behavior_evidence_in_migration_fixture_count} fixture evidence violation(s)`
    },
    {
      id: 'sign-in-ciphertext-readback',
      description: 'select of mfa_enrollments.secret_ciphertext used as sign-in arrangement',
      detected: evaluation.counts.sign_in_arrangement_secret_ciphertext_readback_count === 1,
      detail: `${evaluation.counts.sign_in_arrangement_secret_ciphertext_readback_count} ciphertext read-back violation(s)`
    },
    {
      id: 'target-free-migration-fixture-callback',
      description: 'target-free migrationFixtureDb callback',
      detected: evaluation.counts.unjustified_target_free_migration_fixture_callback_count === 1,
      detail: `${evaluation.counts.unjustified_target_free_migration_fixture_callback_count} target-free callback violation(s)`
    },
    {
      id: 'stale-exact-exemption',
      description: 'stale file/line/SQL exemption registration is hard failure',
      detected: stale.counts.stale_or_unmatched_exemption_count === 1,
      detail: `${stale.counts.stale_or_unmatched_exemption_count} stale exemption violation(s)`
    },
    {
      id: 'oracle-wrapper-narrowing',
      description: 'migrationDb oracle outside conformance context is rejected',
      detected: evaluation.violations.some((violation) => violation.file === 'tests/generated/oracle-outside-contracts.ts'),
      detail: 'outside-conformance oracle violation required'
    },
    {
      id: 'sensitive-oracle-output',
      description: 'sensitive conformance-oracle output is rejected even when wrapper/context match',
      detected: evaluation.violations.some((violation) => violation.file === 'tests/contracts/oracle-sensitive.ts' && violation.kind === 'sensitive_evidence_output'),
      detail: 'password_hash oracle output violation required'
    },
    {
      id: 'sensitive-oracle-output-cast-function',
      description: 'CAST-wrapped sensitive conformance-oracle output is rejected',
      detected: evaluation.violations.some((violation) => violation.file === 'tests/contracts/oracle-sensitive-cast-function.ts' && violation.kind === 'sensitive_evidence_output'),
      detail: 'cast(password_hash as text) oracle output violation required'
    },
    {
      id: 'sensitive-oracle-output-postgres-cast',
      description: 'PostgreSQL cast-sensitive conformance-oracle output is rejected',
      detected: evaluation.violations.some((violation) => violation.file === 'tests/contracts/oracle-sensitive-postgres-cast.ts' && violation.kind === 'sensitive_evidence_output'),
      detail: 'password_hash::text oracle output violation required'
    },
    {
      id: 'valid-import-nested-shadowing-rejected',
      description: 'valid wrapper import does not prove a nested shadowed wrapper binding',
      detected: evaluation.rows.some((row) => row.file === 'tests/contracts/oracle-valid-import-nested-shadow.ts' && row.effectiveWrapper !== 'migrationDb' && evaluation.violations.some((violation) => violation.file === row.file && violation.line === row.line && violation.kind === 'physical_wrapper_unproven')),
      detail: 'nested shadowed migrationDb must be unwrapped and physically unproven'
    },
    {
      id: 'multi-lane-ambiguity-fails-closed',
      description: 'helper reachable through distinct migration oracle/fixture lanes is ambiguous rather than priority-collapsed',
      detected: evaluation.rows.some((row) => row.file === 'tests/generated/multi-lane-helper.ts' && row.effectiveWrapper === 'ambiguousMigration' && evaluation.violations.some((violation) => violation.file === row.file && violation.line === row.line)),
      detail: 'mixed oracle/fixture helper lane must fail closed as ambiguousMigration'
    },
    {
      id: 'multi-lane-arrangement-attributed',
      description: 'helper reachable through fixture and raw owner arrangement lanes is explicitly arrangement-mixed, not owner-priority-collapsed',
      detected: evaluation.rows.some((row) => row.file === 'tests/generated/arrangement-mixed-helper.ts' && row.effectiveWrapper === 'migrationArrangementMixed' && row.callerAttribution.some((caller) => caller.includes('migrationFixtureDb')) && row.callerAttribution.some((caller) => caller.includes('migrationOwnerDbClient'))),
      detail: 'arrangement-only mixed lanes must retain per-caller migrationFixtureDb and migrationOwnerDbClient attribution'
    },
    {
      id: 'sql-shape-comment-inline-select',
      description: 'inline SQL comments do not hide select target-table extraction',
      detected: evaluation.rows.some((row) => row.file === 'tests/generated/sql-comment-inline.ts' && row.statementType === 'select' && row.targetTables.includes('users') && evaluation.violations.some((violation) => violation.file === row.file && violation.line === row.line)),
      detail: 'select id from /*x*/ users must classify select and target users'
    },
    {
      id: 'sql-shape-comment-prefixed-select',
      description: 'leading SQL comments do not alter statement classification',
      detected: evaluation.rows.some((row) => row.file === 'tests/generated/sql-comment-prefixed.ts' && row.statementType === 'select' && row.targetTables.includes('users') && evaluation.violations.some((violation) => violation.file === row.file && violation.line === row.line)),
      detail: '/*x*/ select id from users must classify select and target users'
    },
    {
      id: 'sql-shape-truncate-target',
      description: 'truncate target-table shape is extracted and violation-scanned',
      detected: evaluation.rows.some((row) => row.file === 'tests/generated/sql-truncate.ts' && row.statementType === 'truncate' && row.targetTables.includes('users') && evaluation.violations.some((violation) => violation.file === row.file && violation.line === row.line)),
      detail: 'truncate users must classify truncate and target users'
    },
    {
      id: 'sql-shape-copy-target',
      description: 'copy target-table shape is extracted and violation-scanned',
      detected: evaluation.rows.some((row) => row.file === 'tests/generated/sql-copy.ts' && row.statementType === 'copy' && row.targetTables.includes('users') && evaluation.violations.some((violation) => violation.file === row.file && violation.line === row.line)),
      detail: 'copy users from stdin must classify copy and target users'
    },
    {
      id: 'local-oracle-lookalike-rejected',
      description: 'local migrationDb lookalike never counts as physical proof',
      detected: evaluation.violations.some((violation) => violation.file === 'tests/contracts/oracle-local-lookalike.ts' && violation.kind === 'physical_wrapper_unproven'),
      detail: 'physical_wrapper_unproven violation required for local migrationDb function'
    },
    {
      id: 'type-only-oracle-import-rejected',
      description: 'type-only migrationDb imports never count as physical proof',
      detected: evaluation.violations.some((violation) => violation.file === 'tests/contracts/oracle-type-only-lookalike.ts' && violation.kind === 'physical_wrapper_unproven'),
      detail: 'physical_wrapper_unproven violation required for type-only migrationDb import'
    },
    {
      id: 'registered-oracle-negative-control',
      description: 'exactly registered physical migrationDb conformance oracle is accepted',
      detected: !evaluation.violations.some((violation) => violation.file === 'tests/contracts/oracle-permitted.ts'),
      detail: 'registered oracle must have no violation'
    },
    {
      id: 'target-free-business-negative-control',
      description: 'target-free business SQL is not a target violation',
      detected: !evaluation.violations.some((violation) => violation.file === 'tests/generated/target-free-business.ts'),
      detail: 'target-free runtime business SQL must have no target violation'
    },
    {
      id: 'migration-arrangement-negative-control',
      description: 'physically migration-wrapped fixture arrangement DML is not a runtime violation',
      detected: !evaluation.violations.some((violation) => violation.file === 'tests/generated/migration-fixture-arrangement.ts' && violation.kind === 'unregistered_runtime_exact_target_access'),
      detail: 'migration arrangement insert must not count as runtime DML'
    },
    {
      id: 'oracle-dml-ineligible-registration',
      description: 'migrationDb non-select access inside the conformance suite is ineligible for registration',
      detected: evaluation.violations.some((violation) => violation.file === 'tests/contracts/oracle-dml-insert.ts' && violation.kind === 'unregistered_conformance_oracle_access'),
      detail: 'non-select oracle-lane access violation required'
    },
    {
      id: 'oracle-dml-outside-conformance',
      description: 'migrationDb non-select access outside the conformance suite fires access and suite violations',
      detected: evaluation.violations.some((violation) => violation.file === 'tests/generated/oracle-dml-update.ts' && violation.kind === 'unregistered_conformance_oracle_access')
        && evaluation.violations.some((violation) => violation.file === 'tests/generated/oracle-dml-update.ts' && violation.kind === 'oracle_outside_conformance_suite'),
      detail: 'oracle access plus outside-conformance violations required'
    },
    {
      id: 'oracle-nonselect-registry-validation',
      description: 'registry validation rejects non-select migrationDb registrations fail-closed',
      detected: forgedValidationRejected,
      detail: 'validateGateCRegistry must throw on a forged non-select oracle entry'
    },
    {
      id: 'oracle-nonselect-forged-match-still-fires',
      description: 'a forged non-select oracle registration cannot legitimate access even when scan-time matching is bypassed',
      detected: forgedScanStillFires,
      detail: 'unregistered_conformance_oracle_access must fire despite an exact registry match'
    },
    {
      id: 'arrangement-dml-unregistered-fails',
      description: 'unregistered arrangement-lane DML violates symmetrically to unregistered reads',
      detected: evaluation.violations.some((violation) => violation.file === 'tests/generated/arrangement-dml-unregistered.ts' && violation.kind === 'unregistered_migration_fixture_access'),
      detail: 'unregistered arrangement insert must fire fixture access violation'
    },
    {
      id: 'registered-arrangement-dml-negative',
      description: 'exactly registered arrangement-lane DML is accepted',
      detected: !evaluation.violations.some((violation) => violation.file === 'tests/generated/migration-fixture-arrangement.ts' && violation.kind === 'unregistered_migration_fixture_access'),
      detail: 'registered arrangement insert must not fire fixture access violation'
    },
    {
      id: 'sensitive-evidence-probe-lane',
      description: 'runtime lane probe sensitive output is rejected',
      detected: evaluation.violations.some((violation) => violation.file === 'tests/generated/probe-sensitive.ts' && violation.kind === 'sensitive_evidence_output'),
      detail: 'probe-lane password_hash output violation required'
    },
    {
      id: 'sensitive-evidence-arrangement-lane',
      description: 'arrangement-lane sensitive output is rejected',
      detected: evaluation.violations.some((violation) => violation.file === 'tests/contracts/arrangement-sensitive.ts' && violation.kind === 'sensitive_evidence_output'),
      detail: 'arrangement-lane password_hash output violation required'
    },
    {
      id: 'sensitive-evidence-runtime-lane-excluded',
      description: 'runtime application lanes are outside sensitive-evidence scope',
      detected: !evaluation.violations.some((violation) => violation.file === 'tests/generated/runtime-sensitive-negative.ts' && violation.kind === 'sensitive_evidence_output'),
      detail: 'systemDb password_hash select must not fire sensitive_evidence_output'
    },
    {
      id: 'sensitive-evidence-aggregate-exception',
      description: 'aggregate and boolean-only oracle output shapes remain allowed',
      detected: !evaluation.violations.some((violation) => (violation.file === 'tests/contracts/oracle-aggregate-negative.ts' || violation.file === 'tests/contracts/oracle-boolean-negative.ts') && violation.kind === 'sensitive_evidence_output'),
      detail: 'count(*) and boolean-comparison oracle output must not fire sensitive_evidence_output'
    },
    {
      id: 'conformance-oracle-dml-count',
      description: 'oracle-lane DML is counted under conformance_oracle_dml_count',
      detected: evaluation.counts.conformance_oracle_dml_count >= 3
        && evaluation.counts.conformance_oracle_dml_count === evaluation.violations.filter((violation) => violation.kind === 'unregistered_conformance_oracle_access' && violation.operation !== 'select').length,
      detail: `${evaluation.counts.conformance_oracle_dml_count} oracle DML violation(s)`
    },
    {
      id: 'sensitive-evidence-returning-oracle',
      description: 'oracle-lane insert returning a sensitive column violates on output reachability',
      detected: evaluation.violations.some((violation) => violation.file === 'tests/contracts/oracle-returning-sensitive.ts' && violation.kind === 'sensitive_evidence_output'),
      detail: 'insert returning password_hash must fire sensitive_evidence_output'
    },
    {
      id: 'sensitive-evidence-returning-arrangement',
      description: 'arrangement-lane update returning a sensitive column violates on output reachability',
      detected: evaluation.violations.some((violation) => violation.file === 'tests/contracts/arrangement-returning-sensitive.ts' && violation.kind === 'sensitive_evidence_output'),
      detail: 'update returning token_hash must fire sensitive_evidence_output'
    },
    {
      id: 'sensitive-evidence-returning-probe',
      description: 'probe-lane delete returning a sensitive column violates on output reachability',
      detected: evaluation.violations.some((violation) => violation.file === 'tests/generated/probe-returning-sensitive.ts' && violation.kind === 'sensitive_evidence_output'),
      detail: 'delete returning secret_ciphertext must fire sensitive_evidence_output'
    },
    {
      id: 'arrangement-dml-no-returning-negative',
      description: 'arrangement DML without RETURNING stays arrangement-eligible and fires no sensitive-output violation',
      detected: evaluation.violations.some((violation) => violation.file === 'tests/generated/arrangement-dml-unregistered.ts' && violation.kind === 'unregistered_migration_fixture_access')
        && !evaluation.violations.some((violation) => violation.file === 'tests/generated/arrangement-dml-unregistered.ts' && violation.kind === 'sensitive_evidence_output'),
      detail: 'unregistered arrangement insert must fire fixture access but not sensitive output'
    }
  ];
  return { controls, passed: controls.every((control) => control.detected), evaluation, staleEvaluation: stale };
}
