import '../load-env-helper';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { PoolClient } from 'pg';
import { migrationFixtureDb, requireMigrationOwnerFixtureDatabaseUrl, verifyMigrationOwnerExecutionAuthority } from '@/scripts/fixture-db';
import { analyzeRepository, evaluateGateCRepositoryScan, gateCFinalClosureReady } from '@/scripts/gate-c-evidence-scan';
import { runGateCPositiveControls } from '@/scripts/gate-c-positive-controls';

const migrationUrl = 'postgresql://migration_owner:secret@localhost:5432/fixtures';

function env(input: Record<string, string>): NodeJS.ProcessEnv {
  return { NODE_ENV: 'test', ...input };
}

const RATCHET_BASELINE_PATH = 'tests/fixtures/gate-c-ratchet-baseline.json';
const AUTH_B_MARKER_PATH = 'tests/fixtures/auth-b-acceptance.json';

function gateCViolationFingerprint(violation: { kind: string; file: string; sqlSha256: string; lane: string; operation: string; targetTables?: string[] }) {
  return createHash('sha256')
    .update([violation.kind, violation.file, violation.sqlSha256, violation.lane, violation.operation, [...(violation.targetTables ?? [])].sort().join(',')].join('|'))
    .digest('hex');
}

function authBAcceptanceState(): 'accepted' | 'pending' | 'invalid' {
  if (!fs.existsSync(path.join(process.cwd(), AUTH_B_MARKER_PATH))) return 'pending';
  try {
    const marker = JSON.parse(fs.readFileSync(path.join(process.cwd(), AUTH_B_MARKER_PATH), 'utf8'));
    if (marker?.accepted !== true || typeof marker.evidence !== 'string') return 'invalid';
    const evidence = JSON.parse(fs.readFileSync(path.join(process.cwd(), marker.evidence), 'utf8'));
    return evidence?.scan_stage?.final_closure_ready === true ? 'accepted' : 'invalid';
  } catch {
    return 'invalid';
  }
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
    const allowedDefinitions = new Set(['scripts/fixture-db.ts', 'scripts/gate-c-evidence-scan.ts', 'scripts/gate-c-evidence-registry.ts', 'scripts/gate-c-positive-controls.ts', 'tests/unit/nonproduction-fixture-db.test.ts']);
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
    const counts = {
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
    };
    const zeroCounts = {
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
    };
    const acceptance = authBAcceptanceState();
    expect(acceptance, 'auth-b-acceptance marker present but invalid or evidence not closure-ready').not.toBe('invalid');
    if (acceptance === 'accepted') {
      expect(counts).toEqual(zeroCounts);
      expect(evaluation.violations).toEqual([]);
      return;
    }
    const baseline = JSON.parse(fs.readFileSync(path.join(process.cwd(), RATCHET_BASELINE_PATH), 'utf8')) as {
      counts: Record<string, number>;
      violationFingerprints: Array<{ hash: string; count: number }>;
    };
    for (const [key, ceiling] of Object.entries(baseline.counts)) {
      expect(evaluation.counts[key as keyof typeof evaluation.counts]).toBeLessThanOrEqual(ceiling);
    }
    const remaining = new Map(baseline.violationFingerprints.map((entry) => [entry.hash, entry.count]));
    const offenders = evaluation.violations.filter((violation) => {
      const hash = gateCViolationFingerprint(violation);
      const left = remaining.get(hash) ?? 0;
      if (left > 0) {
        remaining.set(hash, left - 1);
        return false;
      }
      return true;
    });
    expect(offenders.map((violation) => `${violation.kind}@${violation.file}:${violation.line}`)).toEqual([]);
  });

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
      'registered-oracle-negative-control',
      'target-free-business-negative-control',
      'migration-arrangement-negative-control'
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
});
