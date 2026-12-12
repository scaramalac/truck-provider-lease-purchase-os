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
    DATABASE_URL: 'postgresql://lpos_runtime:runtime-password@db.example.com:5432/lpos_staging',
    MIGRATION_DATABASE_URL: 'postgresql://lpos_migration:migration-password@db.example.com:5432/lpos_staging',
    BACKUP_DATABASE_URL: 'postgresql://lpos_backup:backup-password@db.example.com:5432/lpos_staging',
    AUTH_SECRET: 'a'.repeat(32),
    PRIVATE_STORAGE_ROOT: '/srv/lpos-private',
    CONFIRM_ENVIRONMENT: 'staging',
    ALLOW_PREVIEW_DEMO_MFA_BYPASS: 'false',
    ...overrides
  };
}

function runValidate(env: NodeJS.ProcessEnv) {
  return spawnSync('bash', ['deploy/scripts/validate-environment.sh', 'staging'], {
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
  return {
    ...env,
    PATH: `${bin}:${env.PATH ?? ''}`,
    BACKUP_ROOT: path.join(root, 'backups')
  };
}

describe('Phase 13 database role isolation validation', () => {
  it('accepts distinct runtime, migration, and backup database roles', () => {
    const result = runValidate(environment());
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('environment validation passed');
  });

  it('rejects runtime and migration URLs with the same user but different passwords', () => {
    const result = runValidate(environment({
      DATABASE_URL: 'postgresql://lpos_runtime:runtime-password@db.example.com:5432/lpos_staging',
      MIGRATION_DATABASE_URL: 'postgresql://lpos_runtime:migration-password@db.example.com:5432/lpos_staging'
    }));
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('DATABASE_URL and MIGRATION_DATABASE_URL must use distinct database roles');
  });

  it('rejects runtime and backup URLs with the same user but different passwords', () => {
    const result = runValidate(environment({
      DATABASE_URL: 'postgresql://lpos_runtime:runtime-password@db.example.com:5432/lpos_staging',
      BACKUP_DATABASE_URL: 'postgresql://lpos_runtime:backup-password@db.example.com:5432/lpos_staging'
    }));
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('DATABASE_URL and BACKUP_DATABASE_URL must use distinct database roles');
  });

  it('rejects migration and backup URLs with the same user but different passwords', () => {
    const result = runValidate(environment({
      MIGRATION_DATABASE_URL: 'postgresql://lpos_backup:migration-password@db.example.com:5432/lpos_staging',
      BACKUP_DATABASE_URL: 'postgresql://lpos_backup:backup-password@db.example.com:5432/lpos_staging'
    }));
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('MIGRATION_DATABASE_URL and BACKUP_DATABASE_URL must use distinct database roles');
  });

  it('accepts unrelated connection parameters while comparing role identities', () => {
    const result = runValidate(environment({
      DATABASE_URL: 'postgresql://lpos_runtime:runtime-password@db.example.com:5432/lpos_staging?ssl=true',
      MIGRATION_DATABASE_URL: 'postgresql://lpos_migration:migration-password@db.example.com:5432/lpos_staging?ssl=true',
      BACKUP_DATABASE_URL: 'postgresql://lpos_backup:backup-password@db.example.com:5432/lpos_staging?ssl=true'
    }));
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('environment validation passed');
  });

  it('allows a direct backup when runtime and backup roles are distinct', () => {
    const env = backupFixture(environment({ RUNTIME_DATABASE_USER: 'lpos_runtime' }));
    delete env.DATABASE_URL;
    const result = runBackup(env);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('backup complete');
  });

  it('uses DATABASE_URL over the RUNTIME_DATABASE_USER fallback when both are present', () => {
    const result = runBackup(backupFixture(environment({ RUNTIME_DATABASE_USER: 'lpos_backup' })));
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('backup complete');
  });

  it('rejects a direct backup with the same user but different passwords', () => {
    const result = runBackup(backupFixture(environment({
      DATABASE_URL: 'postgresql://lpos_runtime:runtime-password@db.example.com:5432/lpos_staging',
      BACKUP_DATABASE_URL: 'postgresql://lpos_runtime:backup-password@db.example.com:5432/lpos_staging'
    })));
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('BACKUP_DATABASE_URL must use a distinct database role from the runtime database role');
    expect(result.stdout).not.toContain('backup complete');
  });

  it('fails closed when a direct backup cannot prove runtime role separation', () => {
    const env = backupFixture(environment());
    delete env.DATABASE_URL;
    delete env.RUNTIME_DATABASE_USER;
    const result = runBackup(env);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('DATABASE_URL or RUNTIME_DATABASE_USER is required');
  });
});
