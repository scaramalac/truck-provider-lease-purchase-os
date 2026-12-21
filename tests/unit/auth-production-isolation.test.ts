import { afterEach, describe, expect, it } from 'vitest';
import '../load-env-helper';
import { readFileSync } from 'node:fs';
import { assertProductionAuthenticationIsolation, previewDemoMfaBypassEnabled, PREVIEW_DEMO_OWNER_EMAIL } from '@/lib/auth/production-isolation';

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
});

describe('production demo authentication isolation', () => {
  it('allows the explicitly scoped preview exception only outside production', () => {
    process.env.APP_ENV = 'development';
    process.env.ALLOW_PREVIEW_DEMO_MFA_BYPASS = 'true';
    expect(previewDemoMfaBypassEnabled(PREVIEW_DEMO_OWNER_EMAIL)).toBe(true);
    expect(previewDemoMfaBypassEnabled('synthetic.owner@example.invalid')).toBe(false);
  });

  it('rejects inherited preview exceptions and synthetic seed users in production', async () => {
    process.env.APP_ENV = 'production';
    process.env.ALLOW_PREVIEW_DEMO_MFA_BYPASS = 'true';
    await expect(assertProductionAuthenticationIsolation()).rejects.toThrow(/preview demo MFA bypass/);

    process.env.ALLOW_PREVIEW_DEMO_MFA_BYPASS = 'false';
    await expect(assertProductionAuthenticationIsolation()).rejects.toThrow(/production authentication isolation check failed/);
    expect(previewDemoMfaBypassEnabled(PREVIEW_DEMO_OWNER_EMAIL)).toBe(false);
  });

  it('delegates synthetic identity detection to the governed attestation function', () => {
    const source = readFileSync('lib/auth/production-isolation.ts', 'utf8');
    expect(source).toContain('select auth_assert_production_isolation()');
    expect(source).not.toContain('from users');
    expect(source).not.toContain('%@example.invalid');
    expect(source).not.toContain('synthetic %');
  });

  it('registers the production fail-closed guard as a server startup dependency', () => {
    const source = readFileSync('instrumentation.ts', 'utf8');
    expect(source).toContain("process.env.NEXT_RUNTIME !== 'nodejs'");
    expect(source).toContain('assertProductionAuthenticationIsolation');
  });

  it('does not block development synthetic preview authentication', async () => {
    process.env.APP_ENV = 'development';
    process.env.ALLOW_PREVIEW_DEMO_MFA_BYPASS = 'true';
    await expect(assertProductionAuthenticationIsolation()).resolves.toBeUndefined();
  });
});
