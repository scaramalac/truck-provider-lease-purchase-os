import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { runSyntheticIntegrationContractChecks } from '@/lib/integrations/contract-runner';
import type { MockProviderFixture } from '@/lib/integrations/mock-providers';

const fixture = JSON.parse(readFileSync('scripts/fixtures/phase14-integration-providers.json', 'utf8')) as MockProviderFixture;

describe('synthetic integration contract runner', () => {
  it('runs health, supported transfer, and reconciliation checks for every Phase 14 provider', async () => {
    const report = await runSyntheticIntegrationContractChecks(fixture);
    expect(report.production).toBe(false);
    expect(report.providers).toEqual(['datatruck','eld_provider','gps_provider','accounting_system','electronic_signature']);
    expect(report.passed).toBe(true);
    expect(report.checks.filter((check) => check.operation === 'health')).toHaveLength(5);
    expect(report.checks.some((check) => check.provider === 'datatruck' && check.operation === 'pull' && check.status === 'passed')).toBe(true);
    expect(report.checks.some((check) => check.provider === 'gps_provider' && check.operation === 'reconcile' && check.status === 'passed')).toBe(true);
    expect(report.checks.some((check) => check.provider === 'accounting_system' && check.operation === 'push' && check.status === 'passed')).toBe(true);
    expect(report.checks.some((check) => check.provider === 'electronic_signature' && check.operation === 'push' && check.status === 'passed')).toBe(true);
  });
});
