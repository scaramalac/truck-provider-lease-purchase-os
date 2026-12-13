import '../load-env-helper';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { migrationFixtureDb, requireMigrationOwnerFixtureDatabaseUrl } from '@/scripts/fixture-db';
import { analyzeQueryText, analyzeRepository, evaluateGateCRepositoryScan, evaluateGateCScan, gateCTargetTables } from '@/scripts/gate-c-evidence-scan';

const migrationUrl = 'postgresql://migration_owner:secret@localhost:5432/fixtures';

function env(input: Record<string, string>): NodeJS.ProcessEnv {
  return { NODE_ENV: 'test', ...input };
}


function sourceFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...sourceFiles(file));
    else if (/\.tsx?$/.test(entry.name)) out.push(file);
  }
  return out;
}

function repoSourceFiles() {
  return ['app', 'lib', 'scripts', 'tests'].flatMap((dir) => sourceFiles(path.join(process.cwd(), dir))).map((file) => path.relative(process.cwd(), file).replace(/\\/g, '/'));
}

describe('non-production migration-owner fixture access', () => {
  it('requires an explicit migration database URL', () => {
    expect(() => requireMigrationOwnerFixtureDatabaseUrl(env({ APP_ENV: 'test' }))).toThrow(/MIGRATION_DATABASE_URL is required/);
  });

  it('rejects production use', () => {
    expect(() => requireMigrationOwnerFixtureDatabaseUrl(env({ APP_ENV: 'production', MIGRATION_DATABASE_URL: migrationUrl }))).toThrow(/non-production only/);
    expect(() => requireMigrationOwnerFixtureDatabaseUrl(env({ NODE_ENV: 'production', MIGRATION_DATABASE_URL: migrationUrl }))).toThrow(/non-production only/);
  });

  it('rejects migration credentials that reuse any configured runtime database role', () => {
    for (const variable of ['DATABASE_URL', 'DATABASE_URL_ANONYMOUS', 'DATABASE_URL_MANAGEMENT', 'DATABASE_URL_CONTRACTOR', 'DATABASE_URL_SYSTEM'] as const) {
      expect(() => requireMigrationOwnerFixtureDatabaseUrl(env({
        APP_ENV: 'test',
        MIGRATION_DATABASE_URL: migrationUrl,
        [variable]: 'postgresql://migration_owner:secret@localhost:5432/runtime'
      }))).toThrow(new RegExp(`distinct database role from ${variable}`));
    }
  });

  it('accepts role-separated non-production migration credentials', () => {
    expect(requireMigrationOwnerFixtureDatabaseUrl(env({
      APP_ENV: 'test',
      MIGRATION_DATABASE_URL: migrationUrl,
      DATABASE_URL_SYSTEM: 'postgresql://runtime_system:secret@localhost:5432/runtime'
    }))).toBe(migrationUrl);
  });


  it('machine-restricts migration-owner fixture helpers to non-production test seed and simulation paths', () => {
    const helperTokens = ['migrationFixtureDb', 'requireMigrationOwnerFixtureDatabaseUrl'];
    const allowedDefinitions = new Set(['scripts/fixture-db.ts', 'scripts/gate-c-evidence-scan.ts', 'scripts/gate-c-evidence-registry.ts', 'tests/unit/nonproduction-fixture-db.test.ts']);
    const allowedInvocation = (file: string) => file.startsWith('tests/') || [
      'scripts/seed.ts',
      'scripts/simulate-lifecycle.ts',
      'scripts/frontend-performance-audit.ts'
    ].includes(file);
    const violations: string[] = [];
    const runtimeViolations: string[] = [];
    for (const file of repoSourceFiles()) {
      const text = fs.readFileSync(path.join(process.cwd(), file), 'utf8');
      if (!helperTokens.some((token) => text.includes(token))) continue;
      if (file.startsWith('app/') || file.startsWith('lib/')) runtimeViolations.push(file);
      if (!allowedDefinitions.has(file) && !allowedInvocation(file)) violations.push(file);
    }
    expect(runtimeViolations).toEqual([]);
    expect(violations).toEqual([]);
  });

  it('does not implement fixture access through runtime-role grants', () => {
    const helperSource = fs.readFileSync(path.join(process.cwd(), 'scripts/fixture-db.ts'), 'utf8');
    expect(helperSource).not.toMatch(/\bgrant\b/i);
    expect(helperSource).toContain('requireMigrationDatabaseUrl');
    expect(helperSource).toContain('./migration-database-url');
    expect(helperSource).not.toContain("from './migrate'");
    expect(helperSource).toContain('databaseUrlsUseDistinctRoles');
  });

  it('machine-counts representative migration-owner fixture arrangement call sites', () => {
    const countCalls = (file: string) => (fs.readFileSync(path.join(process.cwd(), file), 'utf8').match(/migrationFixtureDb\(async/g) ?? []).length;
    expect(countCalls('scripts/seed.ts')).toBe(1);
    expect(countCalls('tests/unit/cut-core-auth-conformance.test.ts')).toBe(5);
    expect(countCalls('tests/unit/escrow-permission-boundary.test.ts')).toBe(2);
    const escrowSource = fs.readFileSync(path.join(process.cwd(), 'tests/unit/escrow-permission-boundary.test.ts'), 'utf8');
    expect(escrowSource).toContain('const actors = await migrationFixtureDb');
    expect(escrowSource).toContain('const actor = await migrationFixtureDb');
    expect(escrowSource).not.toContain('const actors = await systemDb');
    expect(escrowSource).not.toContain('const actor = await systemDb');
  });

  it('keeps controlled-system denial and audit assertions on their runtime probe lanes verbatim', () => {
    const controlPlane = fs.readFileSync(path.join(process.cwd(), 'tests/unit/auth-control-plane-foundation.test.ts'), 'utf8');
    expect(controlPlane).toContain('permission denied for table auth_login_challenges');
    expect(controlPlane).toContain('systemDb(async (db) =>');
    const databaseFoundation = fs.readFileSync(path.join(process.cwd(), 'tests/unit/database-foundation.test.ts'), 'utf8');
    expect(databaseFoundation).toContain('prevents audit event mutation');
    expect(databaseFoundation).toContain('update audit_events set action=\'tampered\' where id=$1');
  });

  it('machine-ratchets AUTH-B target-table access and makes sign-in ciphertext read-backs absolute', () => {
    const evaluation = evaluateGateCRepositoryScan(analyzeRepository({ root: process.cwd() }));
    expect({
      unresolved_sql_count: evaluation.counts.unresolved_sql_count,
      unresolved_interpolated_sql_count: evaluation.counts.unresolved_interpolated_sql_count,
      runtime_exact_target_dml_count: evaluation.counts.runtime_exact_target_dml_count,
      unclassified_exact_target_access_count: evaluation.counts.unclassified_exact_target_access_count,
      post_behavior_evidence_in_migration_fixture_count: evaluation.counts.post_behavior_evidence_in_migration_fixture_count,
      sign_in_arrangement_secret_ciphertext_readback_count: evaluation.counts.sign_in_arrangement_secret_ciphertext_readback_count,
      sensitive_conformance_oracle_output_count: evaluation.counts.sensitive_conformance_oracle_output_count,
      stale_or_unmatched_exemption_count: evaluation.counts.stale_or_unmatched_exemption_count,
      physical_wrapper_unproven_count: evaluation.counts.physical_wrapper_unproven_count,
      unjustified_target_free_migration_fixture_callback_count: evaluation.counts.unjustified_target_free_migration_fixture_callback_count
    }).toEqual({
      unresolved_sql_count: 0,
      unresolved_interpolated_sql_count: 0,
      runtime_exact_target_dml_count: 0,
      unclassified_exact_target_access_count: 0,
      post_behavior_evidence_in_migration_fixture_count: 0,
      sign_in_arrangement_secret_ciphertext_readback_count: 0,
      sensitive_conformance_oracle_output_count: 0,
      stale_or_unmatched_exemption_count: 0,
      physical_wrapper_unproven_count: 0,
      unjustified_target_free_migration_fixture_callback_count: 0
    });
    expect(evaluation.violations).toEqual([]);
  });

  it('positive-controls detect scanner evasion forms instead of producing vacuous green', () => {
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
      'tests/generated/oracle-outside-contracts.ts': `
        import { migrationDb } from '@/scripts/fixture-db';
        export async function notOracle() { await migrationDb(async (db) => db.query('select count(*) from auth_sessions')); }
      `
    };
    const analyses = Object.entries(files).map(([file, text]) => analyzeQueryText(file, text));
    const evaluation = evaluateGateCRepositoryScan(analyses, [{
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
    }]);
    expect(evaluation.counts.runtime_exact_target_dml_count).toBeGreaterThanOrEqual(gateCTargetTables.length * 3);
    expect(evaluation.counts.unclassified_exact_target_access_count).toBeGreaterThanOrEqual(gateCTargetTables.length + 3);
    expect(evaluation.counts.unresolved_sql_count).toBeGreaterThanOrEqual(2);
    expect(evaluation.counts.unresolved_interpolated_sql_count).toBeGreaterThanOrEqual(1);
    expect(evaluation.counts.post_behavior_evidence_in_migration_fixture_count).toBeGreaterThanOrEqual(1);
    expect(evaluation.counts.sign_in_arrangement_secret_ciphertext_readback_count).toBe(1);
    expect(evaluation.counts.unjustified_target_free_migration_fixture_callback_count).toBe(1);
    expect(evaluation.rows.some((row) => row.file === 'tests/generated/imported-constant-user.ts' && row.resolution === 'static' && row.targetTables.includes('users'))).toBe(true);
    expect(evaluation.rows.some((row) => row.file === 'tests/generated/schema-qualified-multiline.ts' && row.targetTables.includes('users') && row.targetTables.includes('auth_sessions'))).toBe(true);
    expect(evaluation.rows.some((row) => row.file === 'tests/generated/helper.ts' && row.callerAttribution.some((caller) => caller.includes('runtimeCaller')))).toBe(true);
    expect(evaluation.violations.some((violation) => violation.file === 'tests/generated/oracle-outside-contracts.ts')).toBe(true);
    expect(evaluation.violations.some((violation) => violation.file === 'tests/contracts/oracle-sensitive.ts' && violation.kind === 'sensitive_conformance_oracle_output')).toBe(true);
    expect(evaluation.violations.some((violation) => violation.file === 'tests/contracts/oracle-permitted.ts')).toBe(false);

    const stale = evaluateGateCScan([], [{
      id: 'stale-control',
      file: 'tests/generated/stale.ts',
      line: 1,
      sqlSha256: '0'.repeat(64),
      wrapper: 'systemDb',
      targetTables: ['users'],
      operation: 'select',
      classification: 'scan-control',
      disposition: 'positive-control stale registration',
      owner: 'Gate-C positive control',
      justification: 'Proves required registrations cannot drift silently.',
      dataClassification: 'synthetic',
      removalCondition: 'positive control only',
      approvalSource: 'Gate-C positive control',
      presence: 'required'
    }]);
    expect(stale.counts.stale_or_unmatched_exemption_count).toBe(1);
  });

  it('executes through the migration owner while preserving the database system actor context', async () => {
    const row = await migrationFixtureDb(async (db) => (await db.query<{ actor_type: string; current_role: string; lane: string }>(`select public.app_actor_type() actor_type,current_user current_role,(select lane from runtime_actor_role_policy where role_name=current_user) lane`)).rows[0]!);
    expect(row.actor_type).toBe('system');
    expect(row.lane).toBe('migration');
    const migrationUser = decodeURIComponent(new URL(process.env.MIGRATION_DATABASE_URL!).username);
    expect(row.current_role).toBe(migrationUser);
    for (const variable of ['DATABASE_URL', 'DATABASE_URL_ANONYMOUS', 'DATABASE_URL_MANAGEMENT', 'DATABASE_URL_CONTRACTOR', 'DATABASE_URL_SYSTEM'] as const) {
      const runtimeUrl = process.env[variable];
      if (!runtimeUrl) continue;
      expect(row.current_role).not.toBe(decodeURIComponent(new URL(runtimeUrl).username));
    }
  });
});
