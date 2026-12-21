import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { sanitizeCutAuthReport } from '@/scripts/run-cut-auth-suite';

describe('CUT auth evidence sanitization', () => {
  it('emits relative test paths and omits raw failure text that may contain host paths or secrets', () => {
    const testFile = path.join(process.cwd(), 'tests', 'contracts', 'auth-cut-conformance.test.ts');
    const artifact = sanitizeCutAuthReport({
      success: true,
      numTotalTests: 1,
      numPassedTests: 1,
      numFailedTests: 0,
      testResults: [{
        name: testFile,
        status: 'passed',
        startTime: 100,
        endTime: 250,
        assertionResults: [{
          ancestorTitles: ['AUTH-A contract-first CUT consumer conformance'],
          fullName: 'AUTH-A contract-first CUT consumer conformance begins password login',
          title: 'begins password login',
          status: 'passed',
          duration: 150,
          failureMessages: [`postgresql://runtime:secret@example ${testFile}`]
        }]
      }]
    }, 0, '2026-12-15T00:00:00.000Z');

    expect(artifact.success).toBe(true);
    expect(artifact.counts).toMatchObject({ total: 1, passed: 1, failed: 0 });
    expect(artifact.testResults[0]?.file).toBe('tests/contracts/auth-cut-conformance.test.ts');
    expect(artifact.testResults[0]?.assertions[0]).not.toHaveProperty('failureMessages');
    const serialized = JSON.stringify(artifact);
    expect(serialized).not.toContain(process.cwd());
    expect(serialized).not.toContain('postgresql://');
    expect(serialized).not.toContain('/' + 'home/runner');
  });

  it('preserves failing exit state while marking artifacts synthetic-only and non-production', () => {
    const artifact = sanitizeCutAuthReport({ success: false, numTotalTests: 1, numPassedTests: 0, numFailedTests: 1, testResults: [] }, 1, '2026-12-15T00:00:00.000Z');
    expect(artifact.success).toBe(false);
    expect(artifact.exitCode).toBe(1);
    expect(artifact.syntheticOnly).toBe(true);
    expect(artifact.productionAuthorization).toBe(false);
  });
});
