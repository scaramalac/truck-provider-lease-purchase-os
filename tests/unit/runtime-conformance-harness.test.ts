import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  classifyRuntimeConformanceWriteError,
  runtimeConformanceLanes,
  runtimeConformanceManagementReferenceTables,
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
    expect(source).not.toContain('dropped = true');
    expect(source.indexOf('template ${quoteIdentifier(positiveDatabase)}')).toBeLessThan(source.indexOf('await applyExternal0230'));
  });
});
