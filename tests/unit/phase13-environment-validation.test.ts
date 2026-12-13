import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const repoRoot = process.cwd();

function environment(overrides: Record<string, string> = {}): NodeJS.ProcessEnv {
  return {
    PATH: process.env.PATH ?? '',
    NODE_ENV: 'test',
    APP_ENV: 'staging',
    APP_URL: 'https://staging.example.com',
    APP_VERSION: 'test-commit',
    DATABASE_URL: 'postgresql://lpos_runtime_anonymous:anonymous-password@db.example.com:5432/lpos_staging',
    DATABASE_URL_MANAGEMENT: 'postgresql://lpos_runtime_management:management-password@db.example.com:5432/lpos_staging',
    DATABASE_URL_CONTRACTOR: 'postgresql://lpos_runtime_contractor:contractor-password@db.example.com:5432/lpos_staging',
    MIGRATION_DATABASE_URL: 'postgresql://lpos_migration:migration-password@db.example.com:5432/lpos_staging',
    BACKUP_DATABASE_URL: 'postgresql://lpos_backup:backup-password@db.example.com:5432/lpos_staging',
    AUTH_SECRET: 'a'.repeat(32),
    PRIVATE_STORAGE_ROOT: '/srv/lpos-private',
    CONFIRM_ENVIRONMENT: 'staging',
    ALLOW_PREVIEW_DEMO_MFA_BYPASS: 'false',
    ...overrides
  };
}

function requestEnvironment(overrides: Record<string, string> = {}): NodeJS.ProcessEnv {
  const env = environment();
  delete env.DATABASE_URL_SYSTEM;
  delete env.MIGRATION_DATABASE_URL;
  delete env.BACKUP_DATABASE_URL;
  return { ...env, ...overrides };
}

function runValidate(env: NodeJS.ProcessEnv, lane?: 'request-serving' | 'controlled-operations') {
  const args = ['deploy/scripts/validate-environment.sh', 'staging'];
  if (lane) args.push(lane);
  return spawnSync('bash', args, {
    cwd: repoRoot,
    env,
    encoding: 'utf8'
  });
}

function runBackup(env: NodeJS.ProcessEnv) {
  return spawnSync('bash', ['deploy/scripts/backup-database.sh', 'staging'], {
    cwd: repoRoot,
    env,
    encoding: 'utf8'
  });
}

function backupFixture(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  const root = mkdtempSync(path.join(tmpdir(), 'lpos-backup-test-'));
  const bin = path.join(root, 'bin');
  mkdirSync(bin);
  writeFileSync(
    path.join(bin, 'pg_dump'),
    '#!/usr/bin/env bash\nset -euo pipefail\nout=""\nfor arg in "$@"; do\n  if [[ "$arg" == --file=* ]]; then out="${arg#--file=}"; fi\ndone\n[[ -n "$out" ]] || exit 2\nprintf synthetic-dump > "$out"\n',
    { mode: 0o755 }
  );
  writeFileSync(
    path.join(bin, 'psql'),
    '#!/usr/bin/env bash\nif [[ "${LPOS_TEST_PSQL_FAIL:-}" == "1" ]]; then\n  echo registry unavailable >&2\n  exit 1\nfi\nprintf "%s\\n" lpos_runtime_anonymous lpos_runtime_contractor lpos_runtime_management lpos_runtime_system\n',
    { mode: 0o755 }
  );
  return {
    ...env,
    PATH: `${bin}:${env.PATH ?? ''}`,
    BACKUP_ROOT: path.join(root, 'backups')
  };
}

describe('Phase 13 database role isolation validation', () => {
  it('accepts distinct runtime, migration, and backup database roles in controlled-operations validation', () => {
    const result = runValidate(environment(), 'controlled-operations');
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('environment validation passed');
  });

  it('validates a request-serving environment without controlled system or migration credentials', () => {
    const result = runValidate(requestEnvironment(), 'request-serving');
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('environment validation passed for staging request-serving');
  });

  it('hard-fails when DATABASE_URL_SYSTEM is present in a default request-serving environment', () => {
    const result = runValidate(requestEnvironment({
      DATABASE_URL_SYSTEM: 'postgresql://lpos_runtime_system:system-password@db.example.com:5432/lpos_staging'
    }));
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('DATABASE_URL_SYSTEM must not be present in a request-serving environment');
    expect(result.stderr).not.toContain('MIGRATION_DATABASE_URL must not be present');
    expect(result.stderr).not.toContain('system-password');
  });

  it('hard-fails when DATABASE_URL_SYSTEM is present even with an empty value in an explicit request-serving environment', () => {
    const result = runValidate(requestEnvironment({
      DATABASE_URL_SYSTEM: ''
    }), 'request-serving');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('DATABASE_URL_SYSTEM must not be present in a request-serving environment');
    expect(result.stderr).not.toContain('MIGRATION_DATABASE_URL must not be present');
  });

  it('hard-fails when MIGRATION_DATABASE_URL is present in a default request-serving environment', () => {
    const result = runValidate(requestEnvironment({
      MIGRATION_DATABASE_URL: 'postgresql://lpos_migration:migration-password@db.example.com:5432/lpos_staging'
    }));
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('MIGRATION_DATABASE_URL must not be present in a request-serving environment');
    expect(result.stderr).not.toContain('migration-password');
  });

  it('hard-fails when MIGRATION_DATABASE_URL is present even with an empty value in an explicit request-serving environment', () => {
    const result = runValidate(requestEnvironment({
      MIGRATION_DATABASE_URL: ''
    }), 'request-serving');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('MIGRATION_DATABASE_URL must not be present in a request-serving environment');
    expect(result.stderr).not.toContain('DATABASE_URL_SYSTEM must not be present');
  });

  it('allows a distinct DATABASE_URL_SYSTEM only in controlled-operations validation', () => {
    const result = runValidate(environment({
      DATABASE_URL_SYSTEM: 'postgresql://lpos_runtime_system:system-password@db.example.com:5432/lpos_staging'
    }), 'controlled-operations');
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('environment validation passed for staging controlled-operations');
  });

  it('still rejects shared controlled-system and request runtime database roles in controlled-operations validation', () => {
    const result = runValidate(environment({
      DATABASE_URL_SYSTEM: 'postgresql://lpos_runtime_management:system-password@db.example.com:5432/lpos_staging'
    }), 'controlled-operations');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('DATABASE_URL_MANAGEMENT and DATABASE_URL_SYSTEM must use distinct database roles');
  });

  it('rejects runtime and migration URLs with the same user but different passwords', () => {
    const result = runValidate(environment({
      MIGRATION_DATABASE_URL: 'postgresql://lpos_runtime_anonymous:migration-password@db.example.com:5432/lpos_staging'
    }), 'controlled-operations');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('DATABASE_URL and MIGRATION_DATABASE_URL must use distinct database roles');
  });

  it('rejects runtime and backup URLs with the same user but different passwords', () => {
    const result = runValidate(environment({
      BACKUP_DATABASE_URL: 'postgresql://lpos_runtime_anonymous:backup-password@db.example.com:5432/lpos_staging'
    }));
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('DATABASE_URL and BACKUP_DATABASE_URL must use distinct database roles');
  });

  it('rejects migration and backup URLs with the same user but different passwords', () => {
    const result = runValidate(environment({
      MIGRATION_DATABASE_URL: 'postgresql://lpos_backup:migration-password@db.example.com:5432/lpos_staging',
      BACKUP_DATABASE_URL: 'postgresql://lpos_backup:backup-password@db.example.com:5432/lpos_staging'
    }), 'controlled-operations');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('MIGRATION_DATABASE_URL and BACKUP_DATABASE_URL must use distinct database roles');
  });

  it('accepts unrelated connection parameters while comparing role identities', () => {
    const result = runValidate(environment({
      DATABASE_URL: 'postgresql://lpos_runtime_anonymous:runtime-password@db.example.com:5432/lpos_staging?ssl=true',
      MIGRATION_DATABASE_URL: 'postgresql://lpos_migration:migration-password@db.example.com:5432/lpos_staging?ssl=true',
      BACKUP_DATABASE_URL: 'postgresql://lpos_backup:backup-password@db.example.com:5432/lpos_staging?ssl=true'
    }), 'controlled-operations');
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('environment validation passed');
  });

  it('allows a direct backup when the backup role is distinct from registered actor roles', () => {
    const result = runBackup(backupFixture(environment()));
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('backup complete');
  });

  it('rejects a direct backup whose role matches any registered runtime actor role', () => {
    const result = runBackup(backupFixture(environment({
      BACKUP_DATABASE_URL: 'postgresql://lpos_runtime_management:backup-password@db.example.com:5432/lpos_staging'
    })));
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('BACKUP_DATABASE_URL must use a distinct database role from registered runtime actor roles');
    expect(result.stdout).not.toContain('backup complete');
  });

  it('fails closed when the actor role registry cannot be read', () => {
    const result = runBackup(backupFixture(environment({ LPOS_TEST_PSQL_FAIL: '1' })));
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('unable to read migration-maintained runtime actor role registry');
  });

  it('requires migration credentials to prove backup actor-role separation', () => {
    const env = backupFixture(environment());
    delete env.MIGRATION_DATABASE_URL;
    const result = runBackup(env);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('MIGRATION_DATABASE_URL is required');
  });
});
