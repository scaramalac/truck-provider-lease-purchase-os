import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { evaluatePhase12CiGateEvidence, extractRunHeavyOutput, machineReadDocPrefixes, nearestPushBoundary, type RcCiRun, type ChainLink, type ChainTermination, type HarnessProvenance } from '@/lib/phase12-ci-gate-evidence';

const rcSha = 'a'.repeat(40);

// 3A — production-shaped line, parameterized by casing. Python capitalization
// is the default deliberately: it is the historical production shape that
// exposed the extraction vacuity.
function workflowLogEvidence(runHeavy: boolean, casing: 'lower' | 'python' = 'python'): NonNullable<RcCiRun['changesGateEvidence']> {
  const token = casing === 'python'
    ? (runHeavy ? 'True' : 'False')
    : (runHeavy ? 'true' : 'false');
  return {
    source: 'workflow_log',
    matchedLineCount: 1,
    firstMatchedLine: `2026-12-16T08:56:49.5497616Z run_heavy=${token}: non-documentation changes since baseline 84312d84: scripts/gate-c-evidence-registry.ts (+0 more)`,
    logSha256: '0'.repeat(64)
  };
}

// 3B — default passing provenance helpers. Malformed-provenance tests override
// one field at a time so the pass path is always demonstrated.
function passingTermination(overrides: Partial<ChainTermination> = {}): ChainTermination {
  return {
    status: 'heavy_baseline_reached',
    complete: true,
    terminalSha: 'c'.repeat(40),
    ancestorsInspected: 3,
    depthRequested: 25,
    detail: 'synthetic fixture termination',
    ...overrides
  };
}

function passingHarnessProvenance(overrides: Partial<HarnessProvenance> = {}): HarnessProvenance {
  return {
    schemaVersion: 'phase12-ci-gate-evidence/v2.1',
    evaluator: { path: 'lib/phase12-ci-gate-evidence.ts', sha256: '1'.repeat(64) },
    collector: { path: 'scripts/validate-phase12-ci-gate-evidence.ts', sha256: '2'.repeat(64) },
    gate: { path: 'scripts/ci-heavy-gate.py', sha256: '3'.repeat(64) },
    workflow: { path: '.github/workflows/ci.yml', sha256: '4'.repeat(64) },
    checkout: {
      sha: rcSha,
      clean: true,
      shallowRepository: false,
      branch: 'devin/phase11-ancillary-election-consent',
      candidateAncestorOfCheckout: true
    },
    ...overrides
  };
}

// 3C — every synthetic chain link carries own-push-diff evidence. Benign
// heavy-validated links need no diff scrutiny so their own-diff fields are null.
function benignHeavyLink(sha: string): ChainLink {
  return { sha, greenPushRunSkippedHeavy: false, cumulativeDiffFiles: null, ownDiffBaseSha: null, ownDiffFiles: null };
}
function skippedLink(sha: string, ownDiffFiles: string[] | null, overrides: Partial<ChainLink> = {}): ChainLink {
  return {
    sha,
    greenPushRunSkippedHeavy: true,
    cumulativeDiffFiles: ownDiffFiles,
    ownDiffBaseSha: '9'.repeat(40),
    ownDiffFiles,
    ...overrides
  };
}

function heavyPushRun(overrides: Partial<RcCiRun> = {}): RcCiRun {
  return {
    runId: 1001,
    runAttempt: 1,
    event: 'push',
    status: 'completed',
    conclusion: 'success',
    headSha: rcSha,
    headBranch: 'devin/phase11-ancillary-election-consent',
    validateJobExecuted: true,
    validateJobConclusion: 'success',
    changesGateRunHeavy: true,
    changesGateEvidence: workflowLogEvidence(true),
    ...overrides
  };
}

function docsOnlySkipRun(overrides: Partial<RcCiRun> = {}): RcCiRun {
  return {
    runId: 1002,
    runAttempt: 1,
    event: 'push',
    status: 'completed',
    conclusion: 'success',
    headSha: rcSha,
    headBranch: 'devin/phase11-ancillary-election-consent',
    validateJobExecuted: false,
    validateJobConclusion: null,
    changesGateRunHeavy: false,
    changesGateEvidence: workflowLogEvidence(false),
    ...overrides
  };
}

function input(overrides: Partial<Parameters<typeof evaluatePhase12CiGateEvidence>[0]> = {}) {
  return {
    rcCommitSha: rcSha,
    integrationBranch: 'devin/phase11-ancillary-election-consent',
    runs: [] as RcCiRun[],
    rcCommitIsEmpty: false,
    // Non-empty by default: an empty chain fails closed post-F2, so passing
    // fixtures carry one benign heavy-validated link needing no diff scrutiny.
    chain: [benignHeavyLink('c'.repeat(40))] as ChainLink[],
    chainEvidenceComplete: true,
    chainTermination: passingTermination(),
    harnessProvenance: passingHarnessProvenance(),
    ...overrides
  };
}

describe('phase12 CI-gate evidence evaluation', () => {
  it('positive control: a docs-only-skipped ci run is REJECTED as release-candidate evidence', () => {
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [docsOnlySkipRun()] }));
    expect(verdict.verdict).toBe('fail');
    expect(verdict.mechanism).toBeNull();
    const cig001 = verdict.checks.find((check) => check.id === 'CIG-001');
    expect(cig001?.status).toBe('fail');
    expect(cig001?.detail).toMatch(/skipped the validate job through documentation-only gating/);
    expect(cig001?.detail).toMatch(/not release-candidate evidence/);
  });

  it('no ci runs at all is rejected', () => {
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [] }));
    expect(verdict.verdict).toBe('fail');
    expect(verdict.checks.find((check) => check.id === 'CIG-001')?.detail).toMatch(/no ci runs found/);
  });

  it('mechanism 1 commit selection: heavy-classified push run passes with mechanism recorded', () => {
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()] }));
    expect(verdict.verdict).toBe('pass');
    expect(verdict.mechanism).toBe('commit_selection');
    expect(verdict.qualifyingRunIds).toEqual([1001]);
    expect(verdict.checks.find((check) => check.id === 'CIG-002')?.detail).toMatch(/commit selection/);
  });

  it('mechanism 2 empty-commit forcing: heavy push run on a tree-identical empty commit', () => {
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], rcCommitIsEmpty: true }));
    expect(verdict.verdict).toBe('pass');
    expect(verdict.mechanism).toBe('empty_commit_forcing');
  });

  it('mechanism 3 workflow dispatch: dispatch-event heavy run classifies correctly', () => {
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun({ event: 'workflow_dispatch' })] }));
    expect(verdict.verdict).toBe('pass');
    expect(verdict.mechanism).toBe('workflow_dispatch');
  });

  it('retracted manual re-run never qualifies as a heavy-validation forcing mechanism', () => {
    const originalAttempt = docsOnlySkipRun({ runId: 2001, runAttempt: 1 });
    const heavyRerun = heavyPushRun({ runId: 2001, runAttempt: 2 });
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [originalAttempt, heavyRerun] }));
    expect(verdict.verdict).toBe('fail');
    expect(verdict.mechanism).toBeNull();
    const cig003 = verdict.checks.find((check) => check.id === 'CIG-003');
    expect(cig003?.status).toBe('fail');
    expect(cig003?.detail).toMatch(/manual re-run is retracted/);
  });

  it('allows a successful re-run only when the original push attempt already executed heavy validation', () => {
    const originalHeavyFailure = heavyPushRun({ runId: 2002, runAttempt: 1, conclusion: 'failure', validateJobConclusion: 'failure' });
    const successfulRerun = heavyPushRun({ runId: 2002, runAttempt: 2 });
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [originalHeavyFailure, successfulRerun] }));
    expect(verdict.verdict).toBe('pass');
    expect(verdict.mechanism).toBe('commit_selection');
    expect(verdict.qualifyingRunIds).toEqual([2002]);
  });

  it('mixed evidence: a docs-only skip alongside a qualifying heavy run passes — the skip is not evidence but does not poison heavy evidence', () => {
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [docsOnlySkipRun(), heavyPushRun()] }));
    expect(verdict.verdict).toBe('pass');
    expect(verdict.mechanism).toBe('commit_selection');
  });

  it('failed or incomplete validate jobs never qualify as heavy evidence', () => {
    const failed = heavyPushRun({ validateJobConclusion: 'failure' });
    const cancelled = heavyPushRun({ conclusion: 'cancelled' });
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [failed, cancelled] }));
    expect(verdict.verdict).toBe('fail');
  });

  it('N-CHAIN-1: a skip-run with non-documentation content in its own-push diff is a gate misclassification', () => {
    const chain: ChainLink[] = [skippedLink('b'.repeat(40), ['docs/some-doc.md', 'lib/integrations/mock-providers.ts'])];
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], chain }));
    expect(verdict.verdict).toBe('fail');
    const cig004 = verdict.checks.find((check) => check.id === 'CIG-004' && check.status === 'fail');
    expect(cig004?.detail).toMatch(/gate misclassification/);
    expect(cig004?.detail).toMatch(/mock-providers\.ts/);
  });

  it('N-CHAIN-2: machine-read documentation carve-outs in the own-push diff invalidate a skip-run', () => {
    const chain: ChainLink[] = [skippedLink('c'.repeat(40), ['docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv'])];
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], chain }));
    expect(verdict.verdict).toBe('fail');
  });

  it('N-CHAIN-3: empty own-push diff on a skip-run is impossible under correct classification', () => {
    const chain: ChainLink[] = [skippedLink('d'.repeat(40), [])];
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], chain }));
    expect(verdict.verdict).toBe('fail');
    expect(verdict.checks.find((check) => check.id === 'CIG-004')?.detail).toMatch(/empty own-push diff/);
  });

  it('N-CHAIN-4: null own-diff or missing base sha fails closed, never silent pass', () => {
    const nullDiff: ChainLink[] = [skippedLink('0'.repeat(40), null)];
    const verdictNull = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], chain: nullDiff }));
    expect(verdictNull.verdict).toBe('fail');
    expect(verdictNull.checks.find((check) => check.id === 'CIG-004')?.detail).toMatch(/own-push-diff evidence is missing/);
    const nullBase: ChainLink[] = [skippedLink('0'.repeat(40), ['docs/x.md'], { ownDiffBaseSha: null })];
    expect(evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], chain: nullBase })).verdict).toBe('fail');
  });

  it('P-CHAIN-1: own-push diff docs-only passes even when the cumulative diagnostic contains code — fast-path semantics', () => {
    // The post-42fe9e0 evidence-only fast-path case: intermediate non-green
    // commits carry code into the nearest-green cumulative reconstruction, but
    // the own-push diff that the gate actually classified is evidence-only.
    // Cumulative content must never invalidate a genuinely docs-only skip.
    const chain: ChainLink[] = [{
      sha: 'e'.repeat(40),
      greenPushRunSkippedHeavy: true,
      cumulativeDiffFiles: ['docs/x.md', 'lib/some-code.ts', 'db/migrations/0001_foundation.sql'],
      ownDiffBaseSha: '9'.repeat(40),
      ownDiffFiles: ['docs/x.md', 'lane-evidence/viktor/heartbeat.md', 'README.md']
    }];
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], chain }));
    expect(verdict.verdict).toBe('pass');
    expect(verdict.checks.find((check) => check.id === 'CIG-004')?.status).toBe('pass');
  });

  it('N-CHAIN-inverse: own-push diff contains code even when the cumulative diagnostic is docs-only — fail', () => {
    const chain: ChainLink[] = [{
      sha: 'e'.repeat(40),
      greenPushRunSkippedHeavy: true,
      cumulativeDiffFiles: ['docs/x.md'],
      ownDiffBaseSha: '9'.repeat(40),
      ownDiffFiles: ['docs/x.md', 'lib/phase12-ci-gate-evidence.ts']
    }];
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], chain }));
    expect(verdict.verdict).toBe('fail');
  });

  it('P-CHAIN-2: genuinely docs-only skip chain passes; heavy links need no diff scrutiny', () => {
    const chain: ChainLink[] = [
      skippedLink('e'.repeat(40), ['docs/x.md', 'lane-evidence/arsen/heartbeat.md', 'README.md']),
      benignHeavyLink('f'.repeat(40))
    ];
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], chain }));
    expect(verdict.verdict).toBe('pass');
    expect(verdict.checks.find((check) => check.id === 'CIG-004')?.status).toBe('pass');
  });

  it('release-tester adversarial probe suite matches doctrine under the v2 provenance schema', () => {
    const artifact = JSON.parse(readFileSync(path.join(process.cwd(), 'tests/fixtures/certification/adversarial-probes.json'), 'utf8')) as {
      results: {
        id: string;
        expectedVerdict: 'pass' | 'fail';
        input: Omit<Parameters<typeof evaluatePhase12CiGateEvidence>[0], 'chainEvidenceComplete'> & { runs: (Omit<RcCiRun, 'headSha'> & { headSha?: string })[] };
      }[];
    };
    const mismatches: string[] = [];
    for (const probe of artifact.results) {
      const modernizedInput = {
        ...probe.input,
        integrationBranch: 'devin/phase11-ancillary-election-consent',
        runs: probe.input.runs.map((run) => ({
          ...run,
          headSha: run.headSha ?? probe.input.rcCommitSha,
          headBranch: run.headBranch ?? 'devin/phase11-ancillary-election-consent',
          changesGateEvidence: run.changesGateEvidence ?? workflowLogEvidence(run.changesGateRunHeavy === true)
        })),
        chainEvidenceComplete: true,
        // The probe artifact predates the F2 empty-chain invariant; its empty
        // chains are incidental to the probed mechanism, so modernization
        // supplies a benign heavy-validated link. Probes targeting chain
        // semantics carry their own non-empty chains already.
        chain: probe.input.chain.length > 0
          ? probe.input.chain.map((link) => ({
            ...link,
            // Regression shim: the probe artifact predates own-push-diff
            // authority, so its cumulative content maps into the authoritative
            // fields to preserve the original probe classes as inputs.
            ownDiffBaseSha: link.ownDiffBaseSha ?? (link.greenPushRunSkippedHeavy ? '9'.repeat(40) : null),
            ownDiffFiles: link.ownDiffFiles ?? (link.greenPushRunSkippedHeavy ? link.cumulativeDiffFiles : null)
          }))
          : [benignHeavyLink('b'.repeat(40))],
        chainTermination: passingTermination(),
        harnessProvenance: passingHarnessProvenance()
      } as Parameters<typeof evaluatePhase12CiGateEvidence>[0];
      const verdict = evaluatePhase12CiGateEvidence(modernizedInput);
      if (verdict.verdict !== probe.expectedVerdict) mismatches.push(`${probe.id}: expected ${probe.expectedVerdict}, got ${verdict.verdict}`);
    }
    expect(mismatches).toEqual([]);
  });

  it('missing exact head-sha or incomplete chain provenance fails closed even when a run otherwise looks heavy', () => {
    const missingHead = heavyPushRun();
    delete (missingHead as Partial<RcCiRun>).headSha;
    expect(evaluatePhase12CiGateEvidence(input({ runs: [missingHead] })).verdict).toBe('fail');
    const missingGateEvidence = heavyPushRun();
    delete (missingGateEvidence as Partial<RcCiRun>).changesGateEvidence;
    expect(evaluatePhase12CiGateEvidence(input({ runs: [missingGateEvidence] })).verdict).toBe('fail');
    expect(evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun({ changesGateEvidence: workflowLogEvidence(false) })] })).verdict).toBe('fail');
    expect(evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], chainEvidenceComplete: null })).checks[0]?.id).toBe('CIG-000');
    expect(evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], chainEvidenceComplete: false })).verdict).toBe('fail');
  });

  it('run_heavy log extraction accepts a consistent output and rejects absence or conflict', () => {
    expect(extractRunHeavyOutput('2026-12-16T00:00:00Z run_heavy=true: non-push event always heavy')).toMatchObject({ value: true, matchCount: 1, conflicting: false });
    expect(extractRunHeavyOutput('run_heavy=false: evidence-only push diff')).toMatchObject({ value: false, matchCount: 1, conflicting: false });
    expect(extractRunHeavyOutput('run_heavy=True: historical Python bool output')).toMatchObject({ value: true, matchCount: 1, conflicting: false });
    expect(extractRunHeavyOutput('run_heavy=False: historical Python bool output')).toMatchObject({ value: false, matchCount: 1, conflicting: false });
    expect(extractRunHeavyOutput('run_heavy=true: one\nrun_heavy=false: conflict')).toMatchObject({ value: null, matchCount: 2, conflicting: true });
    expect(extractRunHeavyOutput('no gate output')).toMatchObject({ value: null, matchCount: 0, conflicting: false });
  });

  it('historical Python-capitalized workflow-log evidence corroborates the parsed run_heavy value', () => {
    const historicalEvidence = {
      ...workflowLogEvidence(true),
      firstMatchedLine: 'run_heavy=True: non-documentation changes since baseline eed060d0: scripts/ci-heavy-gate.py'
    };
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun({ changesGateEvidence: historicalEvidence })] }));
    expect(verdict.verdict).toBe('pass');
  });

  it('Python-capitalized workflow-log evidence with the wrong boolean still fails corroboration', () => {
    const contradictoryEvidence = {
      ...workflowLogEvidence(true),
      firstMatchedLine: 'run_heavy=False: evidence-only push diff'
    };
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun({ changesGateEvidence: contradictoryEvidence })] }));
    expect(verdict.verdict).toBe('fail');
    expect(verdict.checks[0]?.id).toBe('CIG-000');
  });

  it('pull_request runs never qualify — their green attests the ephemeral merge tree, not the exact head tree', () => {
    const prRun = heavyPushRun({ event: 'pull_request' });
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [prRun] }));
    expect(verdict.verdict).toBe('fail');
    expect(verdict.checks.find((check) => check.id === 'CIG-001')?.status).toBe('fail');
  });

  it('non-tree-exact events (schedule and any future event) never qualify as exact-commit evidence', () => {
    const orphan = heavyPushRun({ event: 'schedule' });
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [orphan] }));
    expect(verdict.verdict).toBe('fail');
    expect(verdict.checks.find((check) => check.id === 'CIG-001')?.status).toBe('fail');
  });

  it('P-BOUND/N-BOUND: nearestPushBoundary reconstructs multi-commit push boundaries and fails closed', () => {
    const ancestors = ['a'.repeat(40), 'b'.repeat(40), 'c'.repeat(40), 'd'.repeat(40), 'e'.repeat(40)];
    // P-BOUND-1: immediate parent has a push run
    expect(nearestPushBoundary(ancestors, new Set(['b'.repeat(40)]), 'a'.repeat(40))).toBe('b'.repeat(40));
    // P-BOUND-2: intermediate batched commits lack runs — boundary is nearest older push-run head
    expect(nearestPushBoundary(ancestors, new Set(['d'.repeat(40)]), 'a'.repeat(40))).toBe('d'.repeat(40));
    // N-BOUND-1: no older push-run head
    expect(nearestPushBoundary(ancestors, new Set(), 'a'.repeat(40))).toBeNull();
    // N-BOUND-2: candidate absent from ancestor list
    expect(nearestPushBoundary(ancestors, new Set(['b'.repeat(40)]), 'f'.repeat(40))).toBeNull();
  });

  it('P-TERM: terminal chain-termination provenance passes; missing or non-terminal provenance fails closed', () => {
    const passing = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()] }));
    expect(passing.verdict).toBe('pass');
    // P-TERM-2: untruncated repository root is an accepted terminal endpoint
    const rootReached = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], chainTermination: passingTermination({ status: 'repository_root_reached', terminalSha: 'c'.repeat(40) }) }));
    expect(rootReached.verdict).toBe('pass');
    // N-TERM-1: depth exhaustion never passes even when individual links look valid
    const depthExhausted = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], chainTermination: passingTermination({ status: 'depth_exhausted_before_heavy_baseline', complete: false, terminalSha: null }) }));
    expect(depthExhausted.verdict).toBe('fail');
    expect(depthExhausted.checks[0]?.id).toBe('CIG-000');
    // N-TERM-2: api incompleteness never passes
    const apiIncomplete = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], chainTermination: passingTermination({ status: 'api_incomplete_before_heavy_baseline', complete: false, terminalSha: null }) }));
    expect(apiIncomplete.verdict).toBe('fail');
    // missing termination provenance
    expect(evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], chainTermination: null })).verdict).toBe('fail');
    // complete=false even with terminal status
    expect(evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], chainTermination: passingTermination({ complete: false }) })).verdict).toBe('fail');
  });

  it('P-PROV/N-PROV: harness self-provenance is required and malformed provenance fails closed', () => {
    // P-PROV-1 covered by every passing fixture; explicit single-mutation controls:
    // N-PROV-1 missing provenance
    expect(evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], harnessProvenance: null })).verdict).toBe('fail');
    // N-PROV-2 dirty checkout
    const dirty = passingHarnessProvenance();
    dirty.checkout = { ...dirty.checkout, clean: false };
    expect(evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], harnessProvenance: dirty })).verdict).toBe('fail');
    // N-PROV-3 shallow checkout
    const shallow = passingHarnessProvenance();
    shallow.checkout = { ...shallow.checkout, shallowRepository: true };
    expect(evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], harnessProvenance: shallow })).verdict).toBe('fail');
    // N-PROV-4 candidate not ancestor of checkout
    const nonAncestor = passingHarnessProvenance();
    nonAncestor.checkout = { ...nonAncestor.checkout, candidateAncestorOfCheckout: false };
    expect(evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], harnessProvenance: nonAncestor })).verdict).toBe('fail');
    // N-PROV-5 malformed file hash and wrong schema version
    const badHash = passingHarnessProvenance();
    badHash.evaluator = { ...badHash.evaluator, sha256: 'ZZZ-not-hex' };
    expect(evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], harnessProvenance: badHash })).verdict).toBe('fail');
    const wrongVersion = passingHarnessProvenance();
    (wrongVersion as { schemaVersion: string }).schemaVersion = 'phase12-ci-gate-evidence/v2';
    expect(evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], harnessProvenance: wrongVersion })).verdict).toBe('fail');
    // wrong path binding
    const wrongPath = passingHarnessProvenance();
    (wrongPath.collector as { path: string }).path = 'scripts/other.ts';
    expect(evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], harnessProvenance: wrongPath })).verdict).toBe('fail');
  });

  it('non-vacuity control: mutating exactly one provenance field flips a passing verdict to fail', () => {
    const passingInput = input({ runs: [heavyPushRun()] });
    expect(evaluatePhase12CiGateEvidence(passingInput).verdict).toBe('pass');
    const mutated = input({ runs: [heavyPushRun()] });
    mutated.harnessProvenance = passingHarnessProvenance();
    mutated.harnessProvenance.checkout = { ...mutated.harnessProvenance.checkout, clean: false };
    expect(evaluatePhase12CiGateEvidence(mutated).verdict).toBe('fail');
  });

  it('P-LOG-3: post-bbce932 lowercase production-forward output is accepted', () => {
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun({ changesGateEvidence: workflowLogEvidence(true, 'lower') })] }));
    expect(verdict.verdict).toBe('pass');
  });

  it('FID-1: foreign-branch or missing-branch run provenance never attests the release candidate', () => {
    // Positive control: integration-branch run passes.
    expect(evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()] })).verdict).toBe('pass');
    // Foreign-branch same-sha run fails closed.
    const foreign = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun({ headBranch: 'some-foreign-branch' })] }));
    expect(foreign.verdict).toBe('fail');
    expect(foreign.checks[0]?.id).toBe('CIG-000');
    expect(foreign.checks[0]?.detail).toMatch(/foreign-branch runs never attest/);
    // Null branch provenance fails closed.
    expect(evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun({ headBranch: null })] })).verdict).toBe('fail');
    // Missing integration-branch declaration fails closed.
    expect(evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], integrationBranch: '' })).verdict).toBe('fail');
  });

  it('drift guard: machineReadDocPrefixes exactly matches the canonical tuple parsed from scripts/ci-heavy-gate.py', () => {
    // The evaluator mirrors the gate script's machine-read documentation
    // carve-outs. If either side drifts — a carve-out added to the gate but
    // not the evaluator, or vice versa — chain-integrity classification
    // diverges silently from actual gate behavior. This guard parses the
    // canonical python tuple and pins exact order-and-content equality.
    const parseCanonicalPrefixes = (source: string): string[] => {
      const block = source.match(/MACHINE_READ_DOC_PREFIXES\s*=\s*\(([^)]*)\)/);
      const tupleBody = block?.[1];
      if (!tupleBody) throw new Error('MACHINE_READ_DOC_PREFIXES tuple not found in ci-heavy-gate.py — parse failure fails closed');
      const entries = [...tupleBody.matchAll(/"([^"]+)"/g)].map((match) => match[1]).filter((entry): entry is string => typeof entry === 'string');
      if (entries.length === 0) throw new Error('MACHINE_READ_DOC_PREFIXES parsed empty — parse failure fails closed');
      return entries;
    };

    const gateSource = readFileSync(path.join(process.cwd(), 'scripts/ci-heavy-gate.py'), 'utf8');
    const canonical = parseCanonicalPrefixes(gateSource);
    expect([...machineReadDocPrefixes]).toEqual(canonical);

    // Negative control against vacuity: the parser must detect drift rather
    // than trivially agreeing with whatever it reads. A mutated canonical
    // tuple (entries added, removed, reordered, or altered) never compares
    // equal to the evaluator mirror.
    const mutatedAddition = gateSource.replace('"docs/evidence/"', '"docs/evidence/",\n    "docs/EVIDENCE-DRIFT-INJECTED.md"');
    expect(parseCanonicalPrefixes(mutatedAddition)).not.toEqual([...machineReadDocPrefixes]);
    const reordered = [...canonical].reverse();
    if (reordered.join() !== canonical.join()) {
      expect(reordered).not.toEqual([...machineReadDocPrefixes]);
    }
    expect(canonical.length).toBeGreaterThanOrEqual(2);
  });
});
