import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createMigrationDirectoryWithoutFile } from '../../scripts/run-runtime-conformance-scratch';
import {
  classifyRuntimeConformanceWriteError,
  runtimeConformanceLanes,
  runtimeConformanceManagementReferenceTables,
  runtimeConformanceManagementSanctionedReadTables,
  runtimeConformanceTargetTables,
  validateRuntimeConformanceScratchUrls
} from '../../scripts/runtime-conformance-harness';

function config(databaseName = 'lpos_conformance_scratch_pos_test') {
  const make = (name: string) => `postgresql://runtime_role:redacted@localhost:5432/${name}`;
  return {
    scratchDatabaseName: databaseName,
    migrationDatabaseUrl: make(databaseName),
    laneDatabaseUrls: {
      anonymous: make(databaseName),
      contractor: make(databaseName),
      management: make(databaseName),
      system: make(databaseName)
    }
  };
}

describe('external runtime conformance harness machine contract', () => {
  it('pins the exact security-approved forced-RLS target table order and lanes', () => {
    expect([...runtimeConformanceTargetTables]).toEqual([
      'users',
      'auth_sessions',
      'auth_login_attempts',
      'mfa_enrollments',
      'password_reset_tokens',
      'roles',
      'permissions',
      'role_permissions'
    ]);
    expect([...runtimeConformanceLanes]).toEqual(['anonymous', 'contractor', 'management', 'system']);
    expect([...runtimeConformanceManagementReferenceTables]).toEqual(['roles', 'permissions', 'role_permissions']);
    expect([...runtimeConformanceManagementSanctionedReadTables]).toEqual(['roles']);
  });

  it('refuses integration-like database names before opening any connection', () => {
    expect(() => validateRuntimeConformanceScratchUrls(config('lpos_test'))).toThrow('scratch database name');
    expect(() => validateRuntimeConformanceScratchUrls({
      ...config(),
      migrationDatabaseUrl: 'postgresql://owner:redacted@localhost:5432/lpos_test'
    })).toThrow('refuses non-scratch database URLs');
  });

  it('accepts only matching explicit scratch URLs for migration and all runtime lanes', () => {
    expect(() => validateRuntimeConformanceScratchUrls(config())).not.toThrow();
  });

  it('distinguishes RLS write denial from same-SQLSTATE privilege denial', () => {
    expect(classifyRuntimeConformanceWriteError({ code: '42501', message: 'new row violates row-level security policy for table "users"' }, false)).toBe('rls_write_denial');
    expect(classifyRuntimeConformanceWriteError({ code: '42501', message: 'permission denied for table users' }, false)).toBe('privilege_acl_denial');
    expect(classifyRuntimeConformanceWriteError(null, true)).toBe('unexpected_success');
  });

  it('machine-pins the required evidence groups and fail-closed direct-read requirement', () => {
    const source = fs.readFileSync('scripts/runtime-conformance-harness.ts', 'utf8');
    for (const required of [
      'fixturePreconditions',
      'runtimeRoleIdentity',
      'governedRuntimeLaneExecutions',
      'negativeProjectionControls',
      'directVisibility',
      'directWrites',
      'managementRolesReferenceRead',
      'managementReferenceInventory',
      'managementReferenceInventory:inventory-mismatch',
      'sanctioned-read-not-nonzero',
      'environment',
      'minimum-one-genuine-zero-row-evaluated-missing',
      'oracleErrorLeaked',
      'everyReturnedRowExactlyCodeName',
      'registryLaneMatched',
      'Runtime Conformance Owner',
      'not-rls-42501-after-granted-insert'
    ]) {
      expect(source).toContain(required);
    }
    expect(source).toContain("privilege_acl_denial");
  });

  it('constructs a pre-0230 migration directory that preserves later migrations without the externally applied migration', () => {
    const sourceDir = fs.mkdtempSync(path.join(os.tmpdir(), 'runtime-conformance-migration-source-'));
    for (const [filename, sql] of Object.entries({
      '0001_foundation.sql': 'select 1;',
      '0230_auth_control_plane_forced_rls.sql': 'select 2;',
      '0231_enforcement_permission_resolvers_definer.sql': 'select 3;'
    })) {
      fs.writeFileSync(path.join(sourceDir, filename), sql);
    }
    const created = createMigrationDirectoryWithoutFile(sourceDir, '0230_auth_control_plane_forced_rls.sql');
    try {
      expect(created.excludedFilename).toBe('0230_auth_control_plane_forced_rls.sql');
      expect(created.copiedCount).toBe(2);
      expect(fs.readdirSync(created.directory).sort()).toEqual(['0001_foundation.sql', '0231_enforcement_permission_resolvers_definer.sql']);
      expect(fs.readFileSync(path.join(created.directory, '0231_enforcement_permission_resolvers_definer.sql'), 'utf8')).toBe('select 3;');
    } finally {
      fs.rmSync(created.directory, { recursive: true, force: true });
      fs.rmSync(sourceDir, { recursive: true, force: true });
    }
  });

  it('fail-closes when the externally applied migration is absent from the source migration directory', () => {
    const sourceDir = fs.mkdtempSync(path.join(os.tmpdir(), 'runtime-conformance-migration-source-'));
    fs.writeFileSync(path.join(sourceDir, '0001_foundation.sql'), 'select 1;');
    try {
      expect(() => createMigrationDirectoryWithoutFile(sourceDir, '0230_auth_control_plane_forced_rls.sql')).toThrow(/not present/);
    } finally {
      fs.rmSync(sourceDir, { recursive: true, force: true });
    }
  });

  it('machine-pins scratch orchestration positive/negative isolation', () => {
    const source = fs.readFileSync('scripts/run-runtime-conformance-scratch.ts', 'utf8');
    expect(source).toContain('templateCopyBefore0230: true');
    expect(source).toContain('appliedOnlyToPositiveScratch: true');
    expect(source).toContain('integrationBranchContact: false');
    expect(source).toContain('negative-control-no-forced-rls.json');
    expect(source).toContain('sensitivityProven');
    expect(source).toContain('pg_database');
    expect(source).toContain('cleanupProof');
    expect(source).toContain('presentAfterCleanup');
    expect(source).toContain('absentAfterCleanup');
    expect(source).toContain('allCreatedDatabasesAbsent');
    expect(source).toContain('createMigrationDirectoryWithoutFile');
    expect(source).toContain('--migration-dir');
    expect(source).toContain('node_modules');
    expect(source).toContain('tsx');
    expect(source).not.toContain('dropped = true');
    expect(source.indexOf('template ${quoteIdentifier(positiveDatabase)}')).toBeLessThan(source.indexOf('await applyExternal0230'));
  });
});
