import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  assertRequestServerEnvironmentIsolated,
  presentControlledRequestCredentialKeys,
  withoutControlledRequestCredentials
} from '@/lib/request-server-environment';
import { loadOperationsEnv } from '../../scripts/env-files';

describe('request server environment isolation', () => {
  it('accepts a process environment without controlled system or migration credentials', () => {
    expect(() => assertRequestServerEnvironmentIsolated({
      DATABASE_URL: 'postgresql://runtime:runtime-password@db.example.com/app'
    })).not.toThrow();
    expect(presentControlledRequestCredentialKeys({ DATABASE_URL: 'postgresql://runtime/db' })).toEqual([]);
  });

  it.each([
    ['DATABASE_URL_SYSTEM', 'postgresql://system:system-password@db.example.com/app'],
    ['MIGRATION_DATABASE_URL', 'postgresql://migration:migration-password@db.example.com/app']
  ])('hard-fails when %s is present without exposing its value', (key, value) => {
    expect(() => assertRequestServerEnvironmentIsolated({ [key]: value })).toThrowError(new RegExp(key));
    try {
      assertRequestServerEnvironmentIsolated({ [key]: value });
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(Error);
      expect((error as Error).message).not.toContain(value);
      expect((error as Error).message).not.toContain('system-password');
      expect((error as Error).message).not.toContain('migration-password');
    }
  });

  it.each(['DATABASE_URL_SYSTEM', 'MIGRATION_DATABASE_URL'])('hard-fails when %s is present with an empty value', (key) => {
    expect(() => assertRequestServerEnvironmentIsolated({ [key]: '' })).toThrowError(new RegExp(key));
  });

  it('reports both controlled credential variables when both are present', () => {
    expect(presentControlledRequestCredentialKeys({ DATABASE_URL_SYSTEM: '', MIGRATION_DATABASE_URL: '' })).toEqual([
      'DATABASE_URL_SYSTEM',
      'MIGRATION_DATABASE_URL'
    ]);
  });

  it('scrubs controlled credentials from spawned request-server environments while preserving runtime values', () => {
    const isolated = withoutControlledRequestCredentials({
      PATH: '/bin',
      DATABASE_URL: 'postgresql://runtime:runtime-password@db.example.com/app',
      DATABASE_URL_SYSTEM: 'postgresql://system:system-password@db.example.com/app',
      MIGRATION_DATABASE_URL: '',
      OPTIONAL_UNDEFINED: undefined
    });
    expect(isolated.PATH).toBe('/bin');
    expect(isolated.DATABASE_URL).toContain('postgresql://runtime');
    expect(isolated).not.toHaveProperty('DATABASE_URL_SYSTEM');
    expect(isolated).not.toHaveProperty('MIGRATION_DATABASE_URL');
    expect(isolated).not.toHaveProperty('OPTIONAL_UNDEFINED');
  });

  it('loads .env operations only through the operations/test loader after the request-safe .env', () => {
    const root = mkdtempSync(path.join(tmpdir(), 'lpos-env-split-'));
    writeFileSync(path.join(root, '.env'), 'DATABASE_URL=postgresql://runtime/db\n');
    writeFileSync(path.join(root, '.env.operations'), 'DATABASE_URL_SYSTEM=postgresql://system/db\nMIGRATION_DATABASE_URL=\n');
    const env: Record<string, string | undefined> = {};
    expect(loadOperationsEnv(root, env)).toEqual([
      'DATABASE_URL',
      'DATABASE_URL_SYSTEM',
      'MIGRATION_DATABASE_URL'
    ]);
    expect(env.DATABASE_URL).toBe('postgresql://runtime/db');
    expect(env.DATABASE_URL_SYSTEM).toBe('postgresql://system/db');
    expect(env.MIGRATION_DATABASE_URL).toBe('');
  });

  it('keeps controlled credential examples out of the request-safe .env example', () => {
    const requestExample = readFileSync('.env.example', 'utf8');
    const operationsExample = readFileSync('.env.operations.example', 'utf8');
    expect(requestExample).not.toMatch(/^DATABASE_URL_SYSTEM=/m);
    expect(requestExample).not.toMatch(/^MIGRATION_DATABASE_URL=/m);
    expect(operationsExample).toMatch(/^DATABASE_URL_SYSTEM=/m);
    expect(operationsExample).toMatch(/^MIGRATION_DATABASE_URL=/m);
  });

  it('registers the fail-closed guard in server instrumentation before runtime-specific hooks', () => {
    const source = readFileSync('instrumentation.ts', 'utf8');
    expect(source.indexOf('assertRequestServerEnvironmentIsolated')).toBeGreaterThanOrEqual(0);
    expect(source.indexOf('assertRequestServerEnvironmentIsolated')).toBeLessThan(source.indexOf("process.env.NEXT_RUNTIME !== 'nodejs'"));
  });

  it('scrubs spawned Playwright request-server processes and does not reuse unmanaged servers in CI', () => {
    const source = readFileSync('playwright.config.ts', 'utf8');
    // Independent contains-checks (durable shape per CTO gate-register diagnosis):
    // the scrubbing semantics this test pins are the two -u flags and the explicit
    // storage-backend selection, not the exact byte ordering of one command string.
    expect(source).toContain('-u DATABASE_URL_SYSTEM');
    expect(source).toContain('-u MIGRATION_DATABASE_URL');
    expect(source).toContain('PRIVATE_OBJECT_STORAGE_BACKEND=local_private_development');
    expect(source).toContain('npm run start');
    expect(source).toContain('reuseExistingServer: !process.env.CI');
  });

  it('splits CI controlled operations credentials into .env.operations', () => {
    const ci = readFileSync('.github/workflows/ci.yml', 'utf8');
    expect(ci).toContain('MIGRATION_DATABASE_URL=postgresql://lpos_ci:ci-local-only@localhost:5432/lease_purchase_os" > .env.operations');
    expect(ci).toContain("grep '^MIGRATION_DATABASE_URL=' .env.operations");
    expect(ci).toContain('if [[ "$variable" == "DATABASE_URL_SYSTEM" ]]; then env_file=".env.operations"; fi');
    expect(readFileSync('deploy/scripts/provision-runtime-roles.py', 'utf8')).toContain('load_env_file(root / ".env.operations")');
    expect(ci).toContain('run: npm run test:request-server-env');
  });
});
