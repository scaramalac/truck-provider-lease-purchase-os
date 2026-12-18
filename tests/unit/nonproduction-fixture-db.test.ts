import '../load-env-helper';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { PoolClient } from 'pg';
import { migrationFixtureDb, requireMigrationOwnerFixtureDatabaseUrl, runtimeLaneProbeDb, verifyMigrationOwnerExecutionAuthority } from '@/scripts/fixture-db';
import { analyzeRepository, evaluateGateCRepositoryScan, gateCFinalClosureReady } from '@/scripts/gate-c-evidence-scan';
import { runGateCPositiveControls } from '@/scripts/gate-c-positive-controls';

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
    const helperTokens = ['migrationFixtureDb', 'requireMigrationOwnerFixtureDatabaseUrl', 'runtimeLaneProbeDb'];
    const allowedDefinitions = new Set(['scripts/fixture-db.ts', 'scripts/gate-c-evidence-scan.ts', 'scripts/gate-c-evidence-registry.ts', 'scripts/gate-c-positive-controls.ts', 'scripts/gate-c-reanchor.ts', 'tests/unit/nonproduction-fixture-db.test.ts']);
    const allowedInvocation = (file: string) => file.startsWith('tests/') || [
      'scripts/seed.ts',
      'scripts/simulate-lifecycle.ts',
      'scripts/frontend-performance-audit.ts',
      'scripts/runtime-conformance-harness.ts'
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
      sensitive_evidence_output_count: evaluation.counts.sensitive_evidence_output_count, conformance_oracle_dml_count: evaluation.counts.conformance_oracle_dml_count,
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
      sensitive_evidence_output_count: 0, conformance_oracle_dml_count: 0,
      stale_or_unmatched_exemption_count: 0,
      physical_wrapper_unproven_count: 0,
      unjustified_target_free_migration_fixture_callback_count: 0
    });
    expect(evaluation.violations).toEqual([]);
  }, 120_000);

  it('final closure readiness requires nonvacuous scan success and pinned immutable input', () => {
    const passing = {
      violationCount: 0,
      externallyPendingCount: 0,
      positiveControlsPassed: true,
      inputCommitTreePinned: true
    };
    expect(gateCFinalClosureReady(passing)).toBe(true);
    expect(gateCFinalClosureReady({ ...passing, violationCount: 1 })).toBe(false);
    expect(gateCFinalClosureReady({ ...passing, externallyPendingCount: 1 })).toBe(false);
    expect(gateCFinalClosureReady({ ...passing, positiveControlsPassed: false })).toBe(false);
    expect(gateCFinalClosureReady({ ...passing, inputCommitTreePinned: false })).toBe(false);
  });

  it('positive-controls detect scanner evasion forms instead of producing vacuous green', () => {
    const positive = runGateCPositiveControls();
    expect(positive.passed).toBe(true);
    expect(positive.controls.every((control) => control.detected)).toBe(true);
    expect(positive.controls.map((control) => control.id)).toEqual(expect.arrayContaining([
      'direct-runtime-target-dml-all-eight',
      'direct-runtime-target-select-all-eight',
      'schema-qualified-multiline-shape',
      'caller-aware-shared-helper',
      'imported-identifier-resolution',
      'interpolation-conservatism',
      'unresolved-dynamic-sql',
      'migration-fixture-post-behavior-evidence',
      'sign-in-ciphertext-readback',
      'target-free-migration-fixture-callback',
      'stale-exact-exemption',
      'hash-only-line-drift-tolerance',
      'hash-mismatch-exemption-fails',
      'duplicate-identical-hash-cardinality',
      'fixture-callback-line-drift-tolerance',
      'duplicate-identical-callback-cardinality',
      'malformed-fixture-callback-registration-rejected',
      'conflicting-duplicate-registry-semantics',
      'oracle-wrapper-narrowing',
      'sensitive-oracle-output',
      'sensitive-oracle-output-cast-function',
      'sensitive-oracle-output-postgres-cast',
      'valid-import-nested-shadowing-rejected',
      'multi-lane-ambiguity-fails-closed',
      'multi-lane-arrangement-attributed',
      'sql-shape-comment-inline-select',
      'sql-shape-comment-prefixed-select',
      'sql-shape-truncate-target',
      'sql-shape-copy-target',
      'registered-oracle-negative-control', 'oracle-dml-ineligible-registration', 'oracle-dml-outside-conformance', 'oracle-nonselect-registry-validation', 'oracle-nonselect-forged-match-still-fires',
      'target-free-business-negative-control', 'arrangement-dml-unregistered-fails', 'registered-arrangement-dml-negative', 'sensitive-evidence-probe-lane', 'sensitive-evidence-arrangement-lane',
      'migration-arrangement-negative-control', 'sensitive-evidence-runtime-lane-excluded', 'sensitive-evidence-aggregate-exception', 'conformance-oracle-dml-count', 'sensitive-evidence-returning-oracle', 'sensitive-evidence-returning-arrangement', 'sensitive-evidence-returning-probe', 'arrangement-dml-no-returning-negative'
    ]));
  });

  it('machine-verifies migration-owner execution authority fail-closed', async () => {
    const authorityEnv = env({
      APP_ENV: 'test',
      MIGRATION_DATABASE_URL: migrationUrl,
      DATABASE_URL_SYSTEM: 'postgresql://runtime_system:secret@localhost:5432/runtime'
    });
    const clientFor = (row: { database_name: string; current_role: string }) => ({
      query: async () => ({ rows: [row] })
    }) as unknown as PoolClient;
    await expect(verifyMigrationOwnerExecutionAuthority(clientFor({ database_name: 'fixtures', current_role: 'migration_owner' }), authorityEnv)).resolves.toEqual({
      databaseName: 'fixtures',
      migrationRole: 'migration_owner'
    });
    await expect(verifyMigrationOwnerExecutionAuthority(clientFor({ database_name: 'other_fixture_db', current_role: 'migration_owner' }), authorityEnv)).rejects.toThrow(/database does not match/);
    const productionLikeEnv = env({
      APP_ENV: 'test',
      MIGRATION_DATABASE_URL: 'postgresql://migration_owner:secret@localhost:5432/fixtures_prod',
      DATABASE_URL_SYSTEM: 'postgresql://runtime_system:secret@localhost:5432/runtime'
    });
    await expect(verifyMigrationOwnerExecutionAuthority(clientFor({ database_name: 'fixtures_prod', current_role: 'migration_owner' }), productionLikeEnv)).rejects.toThrow(/production-like/);
    await expect(verifyMigrationOwnerExecutionAuthority(clientFor({ database_name: 'fixtures', current_role: 'runtime_system' }), authorityEnv)).rejects.toThrow(/does not exactly match/);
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

  it('runtimeLaneProbeDb refuses production environments before connecting', async () => {
    const previousAppEnv = process.env.APP_ENV;
    let workInvoked = false;
    try {
      process.env.APP_ENV = 'production';
      await expect(runtimeLaneProbeDb(async () => { workInvoked = true; }, 'postgresql://probe_role:secret@localhost:5432/lpos_conformance_scratch_test', { role: 'probe_role', database: 'lpos_conformance_scratch_test' })).rejects.toThrow(/non-production only/);
      expect(workInvoked).toBe(false);
    } finally {
      if (previousAppEnv === undefined) delete process.env.APP_ENV; else process.env.APP_ENV = previousAppEnv;
    }
  });

  it('runtimeLaneProbeDb refuses production-like and mismatched probe databases before connecting', async () => {
    let workInvoked = false;
    const work = async () => { workInvoked = true; };
    await expect(runtimeLaneProbeDb(work, 'postgresql://probe_role:secret@localhost:5432/app_prod', { role: 'probe_role', database: 'app_prod' })).rejects.toThrow(/exactly match the declared non-production probe database/);
    await expect(runtimeLaneProbeDb(work, 'postgresql://probe_role:secret@localhost:5432/lpos_conformance_scratch_other', { role: 'probe_role', database: 'lpos_conformance_scratch_test' })).rejects.toThrow(/exactly match the declared non-production probe database/);
    await expect(runtimeLaneProbeDb(work, 'postgresql://probe_role:secret@localhost:5432/', { role: 'probe_role', database: 'lpos_conformance_scratch_test' })).rejects.toThrow(/exactly match the declared non-production probe database/);
    expect(workInvoked).toBe(false);
  });

  it('runtimeLaneProbeDb surfaces connection failure before invoking work', async () => {
    let workInvoked = false;
    await expect(runtimeLaneProbeDb(async () => { workInvoked = true; }, 'postgresql://probe_role:secret@127.0.0.1:1/lpos_conformance_scratch_test', { role: 'probe_role', database: 'lpos_conformance_scratch_test' })).rejects.toThrow(/runtime-lane probe connection failed/);
    expect(workInvoked).toBe(false);
  });

  it('runtimeLaneProbeDb preserves bare-role semantics with zero set_config calls', () => {
    const source = fs.readFileSync(path.join(process.cwd(), 'scripts/fixture-db.ts'), 'utf8');
    const start = source.indexOf('export async function runtimeLaneProbeDb');
    expect(start).toBeGreaterThan(-1);
    const body = source.slice(start);
    expect(body).not.toContain('set_config');
    expect(body).not.toContain('withDbContext');
    expect(body).not.toContain('app_actor_type');
    expect(body).toContain('session_user,current_user,current_database()');
    expect(body).toContain('client.end()');
  });
});
