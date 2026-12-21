import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Load-bearing invariant pin (Security review of 42fe9e0, relayed 1586a78):
// the evidence-only heavy-gate fast path is sound ONLY while push runs are
// grouped per-sha and never cancelled in progress — every code-affecting push's
// heavy run must be guaranteed to COMPLETE so the newest completed run is a
// valid transitive attestation of the cumulative tree. If the concurrency
// shape ever reverts to per-ref grouping or push cancel-in-progress, evidence
// skips silently lose coverage. This ratchet makes that coupling explicit.

describe('ci.yml concurrency invariant for the heavy-gate fast path', () => {
  const ci = readFileSync('.github/workflows/ci.yml', 'utf8');

  it('groups push runs per-sha so every code-affecting run completes independently', () => {
    expect(ci).toContain('group: ci-${{ github.event.pull_request.head.ref || github.sha }}');
    expect(ci).not.toMatch(/group:\s*ci-\$\{\{\s*github\.ref\s*\}\}/);
  });

  it('never cancels in-progress push runs', () => {
    expect(ci).toContain("cancel-in-progress: ${{ github.event_name == 'pull_request' }}");
    expect(ci).not.toMatch(/cancel-in-progress:\s*true/);
  });

  it('keeps the heavy-gate evidence fast path present', () => {
    const gate = readFileSync('scripts/ci-heavy-gate.py', 'utf8');
    expect(gate).toContain('evidence-only push diff');
    expect(gate).toContain('machine-read input changed in push');
  });
});
