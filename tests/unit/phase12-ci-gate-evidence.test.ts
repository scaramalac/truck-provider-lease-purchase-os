import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { evaluatePhase12CiGateEvidence, extractRunHeavyOutput, machineReadDocPrefixes, type RcCiRun, type ChainLink } from '@/lib/phase12-ci-gate-evidence';

const rcSha = 'a'.repeat(40);

function workflowLogEvidence(runHeavy: boolean): NonNullable<RcCiRun['changesGateEvidence']> {
  return {
    source: 'workflow_log',
    matchedLineCount: 1,
    firstMatchedLine: `run_heavy=${String(runHeavy)}: synthetic fixture`,
    logSha256: '0'.repeat(64)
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
    runs: [] as RcCiRun[],
    rcCommitIsEmpty: false,
    // Non-empty by default: an empty chain fails closed post-F2, so passing
    // fixtures carry one benign heavy-validated link needing no diff scrutiny.
    chain: [{ sha: 'a'.repeat(40), greenPushRunSkippedHeavy: false, cumulativeDiffFiles: null }] as ChainLink[],
    chainEvidenceComplete: true,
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

  it('coverage-chain integrity: a skip-run with non-documentation content in its cumulative diff is a gate misclassification', () => {
    const chain: ChainLink[] = [{
      sha: 'b'.repeat(40),
      greenPushRunSkippedHeavy: true,
      cumulativeDiffFiles: ['docs/some-doc.md', 'lib/integrations/mock-providers.ts']
    }];
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], chain }));
    expect(verdict.verdict).toBe('fail');
    const cig004 = verdict.checks.find((check) => check.id === 'CIG-004' && check.status === 'fail');
    expect(cig004?.detail).toMatch(/gate misclassification/);
    expect(cig004?.detail).toMatch(/mock-providers\.ts/);
  });

  it('coverage-chain integrity: machine-read documentation carve-outs invalidate a skip-run', () => {
    const chain: ChainLink[] = [{
      sha: 'c'.repeat(40),
      greenPushRunSkippedHeavy: true,
      cumulativeDiffFiles: ['docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv']
    }];
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], chain }));
    expect(verdict.verdict).toBe('fail');
  });

  it('coverage-chain integrity: empty cumulative diff on a skip-run is impossible under correct classification', () => {
    const chain: ChainLink[] = [{
      sha: 'd'.repeat(40),
      greenPushRunSkippedHeavy: true,
      cumulativeDiffFiles: []
    }];
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], chain }));
    expect(verdict.verdict).toBe('fail');
    expect(verdict.checks.find((check) => check.id === 'CIG-004')?.detail).toMatch(/empty cumulative diff/);
  });

  it('coverage-chain integrity: genuinely docs-only skip chain passes; heavy links need no diff scrutiny', () => {
    const chain: ChainLink[] = [
      { sha: 'e'.repeat(40), greenPushRunSkippedHeavy: true, cumulativeDiffFiles: ['docs/x.md', 'lane-evidence/arsen/heartbeat.md', 'README.md'] },
      { sha: 'f'.repeat(40), greenPushRunSkippedHeavy: false, cumulativeDiffFiles: null }
    ];
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], chain }));
    expect(verdict.verdict).toBe('pass');
    expect(verdict.checks.find((check) => check.id === 'CIG-004')?.status).toBe('pass');
  });

  it('coverage-chain integrity: missing diff evidence fails closed, never silent pass', () => {
    const chain: ChainLink[] = [{ sha: '0'.repeat(40), greenPushRunSkippedHeavy: true, cumulativeDiffFiles: null }];
    const verdict = evaluatePhase12CiGateEvidence(input({ runs: [heavyPushRun()], chain }));
    expect(verdict.verdict).toBe('fail');
    const cig004 = verdict.checks.find((check) => check.id === 'CIG-004');
    expect(cig004?.status).toBe('fail');
    expect(cig004?.detail).toMatch(/cumulative-diff evidence is missing/);
  });

  it('release-tester adversarial probe suite matches doctrine under the v2 provenance schema', () => {
    const artifact = JSON.parse(readFileSync(path.join(process.cwd(), 'lane-evidence/release-tester/adversarial-probes.json'), 'utf8')) as {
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
        runs: probe.input.runs.map((run) => ({
          ...run,
          headSha: run.headSha ?? probe.input.rcCommitSha,
          changesGateEvidence: run.changesGateEvidence ?? workflowLogEvidence(run.changesGateRunHeavy === true)
        })),
        chainEvidenceComplete: true,
        // The probe artifact predates the F2 empty-chain invariant; its empty
        // chains are incidental to the probed mechanism, so modernization
        // supplies a benign heavy-validated link. Probes targeting chain
        // semantics carry their own non-empty chains already.
        chain: probe.input.chain.length > 0 ? probe.input.chain : [{ sha: 'b'.repeat(40), greenPushRunSkippedHeavy: false, cumulativeDiffFiles: null }]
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
