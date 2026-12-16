import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { ciConcurrencyScanEntrypoint, ciConcurrencyWorkflowFindings, runCiConcurrencyPositiveControls } from '@/scripts/ci-concurrency-scan';

const conformant = `name: ci
concurrency:
  group: ci-\${{ github.event.pull_request.head.ref || github.sha }}
  cancel-in-progress: \${{ github.event_name == 'pull_request' }}
jobs:
`;

describe('ci concurrency scanner', () => {
  it('accepts per-SHA grouping with pull-request-only or absent cancellation', () => {
    expect(ciConcurrencyWorkflowFindings(conformant)).toEqual([]);
    expect(ciConcurrencyWorkflowFindings(conformant.replace('  cancel-in-progress: ${{ github.event_name == \'pull_request\' }}\n', ''))).toEqual([]);
  });

  it('rejects branch-level grouping and push cancellation', () => {
    expect(ciConcurrencyWorkflowFindings(conformant.replace('github.event.pull_request.head.ref || github.sha', 'github.ref'))[0]?.reason).toBe('non-per-sha-group');
    expect(ciConcurrencyWorkflowFindings(conformant.replace("${{ github.event_name == 'pull_request' }}", 'true'))[0]?.reason).toBe('unsafe-push-cancel-in-progress');
  });

  it('fails closed when concurrency is missing', () => {
    expect(ciConcurrencyWorkflowFindings('name: ci\njobs:\n')[0]?.reason).toBe('missing-concurrency');
  });

  it('normalizes relative invocation paths for the CLI entry gate', () => {
    const script = 'scripts/ci-concurrency-scan.ts';
    expect(ciConcurrencyScanEntrypoint(script)).toBe(pathToFileURL(path.resolve(script)).href);
    expect(ciConcurrencyScanEntrypoint(undefined)).toBeUndefined();
  });

  it('passes committed non-vacuity positive controls', () => {
    expect(runCiConcurrencyPositiveControls()).toEqual({ passed: true, failures: [] });
  });
});
