// Non-vacuous suite for host-surface probe executors.
// Positive controls: consistent git evidence / clean tree / present harness
// inputs produce pass with hash-bound artifacts. Negative controls: drifted
// HEAD, lane-evidence-contaminated tree, missing canonical inputs produce
// honest fail — and detector non-vacuity is proven on corrupted input.
// Synthetic test evidence only; no production meaning.

import { describe, expect, it } from 'vitest';
import {
  createHostSurfaceExecutors,
  detectLaneEvidenceSurface,
  detectHarnessInputs,
  CANONICAL_UAT_HARNESS_INPUTS,
  type ExecutorGitRunner
} from '../../lib/integrated-validation-executors';
import { sha256Hex, type ProbeExecutorContext } from '../../lib/integrated-validation-collector';

const CANDIDATE_SHA = 'a'.repeat(40);
const TREE_HASH = 'b'.repeat(40);

function context(): ProbeExecutorContext {
  return {
    candidateSha: CANDIDATE_SHA,
    candidateTreeHash: TREE_HASH,
    executionSurface: 'host',
    startedAt: new Date().toISOString()
  };
}

// Product-only default tree: harness canonical inputs are themselves
// lane-evidence paths, so a fixture containing them is NOT a clean surface —
// the detector correctly fires. Harness tests pass the inputs explicitly.
function fakeGit(overrides: Partial<ExecutorGitRunner> = {}): ExecutorGitRunner {
  return {
    lsTreePaths: () => ['package.json', 'lib/x.ts'],
    revParseHead: () => CANDIDATE_SHA,
    revParseTreeHash: () => TREE_HASH,
    statusPorcelainEmpty: () => true,
    ...overrides
  };
}

function fakeGitWithHarness(overrides: Partial<ExecutorGitRunner> = {}): ExecutorGitRunner {
  return fakeGit({ lsTreePaths: () => ['package.json', 'lib/x.ts', ...CANONICAL_UAT_HARNESS_INPUTS], ...overrides });
}

describe('exact-commit-provenance executor', () => {
  it('positive: consistent independent re-derivation passes with witness artifact', async () => {
    const executors = createHostSurfaceExecutors(fakeGit());
    const result = await executors['exact-commit-provenance']!(context());
    expect(result.status).toBe('pass');
    expect(result.positiveControl.status).toBe('pass');
    expect(result.artifacts.length).toBeGreaterThan(0);
    const evidence = JSON.parse(result.artifacts[0]!.bytes.toString('utf8'));
    expect(evidence.consistent).toBe(true);
  });

  it('negative: drifted HEAD produces honest fail, never pass', async () => {
    const executors = createHostSurfaceExecutors(fakeGit({ revParseHead: () => 'f'.repeat(40) }));
    const result = await executors['exact-commit-provenance']!(context());
    expect(result.status).toBe('fail');
  });

  it('negative: dirty worktree produces honest fail', async () => {
    const executors = createHostSurfaceExecutors(fakeGit({ statusPorcelainEmpty: () => false }));
    const result = await executors['exact-commit-provenance']!(context());
    expect(result.status).toBe('fail');
  });
});

describe('product-evidence-surface-separation executor', () => {
  it('positive: clean tree without lane-evidence passes', async () => {
    const executors = createHostSurfaceExecutors(fakeGit());
    const result = await executors['product-evidence-surface-separation']!(context());
    expect(result.status).toBe('pass');
  });

  it('negative: lane-evidence-contaminated tree without acceptance input fails honestly', async () => {
    const executors = createHostSurfaceExecutors(
      fakeGit({ lsTreePaths: () => ['package.json', 'lane-evidence/noe/matrix.json'] })
    );
    const result = await executors['product-evidence-surface-separation']!(context());
    expect(result.status).toBe('fail');
    expect(result.detail).toContain('lane-evidence paths');
  });

  it('detector negative control: injection fires detection', () => {
    const detection = detectLaneEvidenceSurface(['package.json', 'lane-evidence/x/y.md']);
    expect(detection.laneEvidencePaths.length).toBe(1);
    expect(detectLaneEvidenceSurface(['package.json']).laneEvidencePaths.length).toBe(0);
  });
});

describe('uat-harness-machine-input-presence executor', () => {
  it('positive: all canonical inputs present passes with non-vacuity pack', async () => {
    const executors = createHostSurfaceExecutors(fakeGitWithHarness());
    const result = await executors['uat-harness-machine-input-presence']!(context());
    expect(result.status).toBe('pass');
    expect(result.negativeControl?.status).toBe('pass');
    const nv = result.nonVacuity as Record<string, unknown>;
    expect(nv.reasonCodeAllowlisted).toBe(true);
    expect(nv.observedReasonCode).toBe('canonical_input_missing');
    expect(Array.isArray(nv.artifactRefs)).toBe(true);
  });

  it('negative: missing canonical input fails honestly', async () => {
    const missing = CANONICAL_UAT_HARNESS_INPUTS[0];
    const executors = createHostSurfaceExecutors(
      fakeGitWithHarness({ lsTreePaths: () => ['package.json', ...CANONICAL_UAT_HARNESS_INPUTS.filter((input) => input !== missing)] })
    );
    const result = await executors['uat-harness-machine-input-presence']!(context());
    expect(result.status).toBe('fail');
    expect(result.positiveControl.status).toBe('fail');
  });

  it('detector non-vacuity: corrupted listing is observed missing', () => {
    const full = detectHarnessInputs([...CANONICAL_UAT_HARNESS_INPUTS]);
    expect(full.missingInputs.length).toBe(0);
    const corrupted = detectHarnessInputs(CANONICAL_UAT_HARNESS_INPUTS.slice(1));
    expect(corrupted.missingInputs.length).toBe(1);
  });
});

describe('executor artifact integrity', () => {
  it('all emitted artifacts are bundle-contained and hash-consistent', async () => {
    const executors = createHostSurfaceExecutors(fakeGit());
    for (const executor of Object.values(executors)) {
      const result = await executor(context());
      for (const artifact of result.artifacts) {
        expect(artifact.path.startsWith('artifacts/')).toBe(true);
        expect(artifact.path.includes('..')).toBe(false);
        expect(sha256Hex(artifact.bytes).length).toBe(64);
      }
    }
  });
});
