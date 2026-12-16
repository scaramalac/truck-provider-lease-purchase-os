// Phase-12 release-candidate CI-gate evidence evaluation.
//
// Implements the heavy-validation forcing evidence requirements of
// docs/phase12-rc-validation-plan.md section 2.1: a release candidate is only
// authoritative when heavy validation (the `validate` job) demonstrably
// executed for the exact commit, and the forcing mechanism that produced it
// (commit selection, empty-commit forcing, or manual workflow_dispatch) is
// recorded. Manual re-run is retracted by the plan and never counts as a
// forcing mechanism. A push whose only completed runs skipped heavy validation
// through documentation-only gating is never release-candidate evidence.
//
// The evaluator is pure: callers inject structured CI and git evidence so the
// decision logic is testable without network access. Fail-closed throughout —
// missing or ambiguous provenance never produces a passing verdict.

export type HeavyValidationMechanism =
  | 'commit_selection'
  | 'empty_commit_forcing'
  | 'workflow_dispatch';

export interface RcCiRun {
  runId: number;
  runAttempt: number;
  event: string;
  status: string;
  conclusion: string | null;
  headSha: string;
  validateJobExecuted: boolean;
  validateJobConclusion: string | null;
  changesGateRunHeavy: boolean | null;
  changesGateEvidence?: {
    source: 'workflow_log' | 'unavailable' | 'conflicting' | 'fetch_failed';
    matchedLineCount: number;
    firstMatchedLine: string | null;
    logSha256: string | null;
  };
}

export interface ChainLink {
  sha: string;
  greenPushRunSkippedHeavy: boolean;
  cumulativeDiffFiles: string[] | null;
}

export interface CiGateEvidenceInput {
  rcCommitSha: string;
  runs: RcCiRun[];
  rcCommitIsEmpty: boolean | null;
  chain: ChainLink[];
  chainEvidenceComplete: boolean | null;
}

export interface CiGateEvidenceCheck {
  id: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
}

export interface CiGateEvidenceVerdict {
  verdict: 'pass' | 'fail';
  mechanism: HeavyValidationMechanism | null;
  qualifyingRunIds: number[];
  checks: CiGateEvidenceCheck[];
}

// Machine-read documentation carve-outs mirrored from scripts/ci-heavy-gate.py.
// A green skip-run whose cumulative diff touches any of these is a gate
// misclassification: the chain evidence is compromised fail-closed.
// Exported for the drift-guard test that proves this mirror exactly matches
// the canonical MACHINE_READ_DOC_PREFIXES tuple in scripts/ci-heavy-gate.py —
// the two classifiers must never diverge silently.
export const machineReadDocPrefixes = [
  'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',
  'docs/evidence/',
  'docs/PHASE13_RUNTIME_ACTOR_IDENTITY.md',
  'docs/CUT_CALL_PATH_INVENTORY.md',
  'docs/PHASE13_STAGING_DEPLOYMENT.md',
  'docs/signature-webhook-route-cutover-contract.md'
];

function isDocsish(file: string): boolean {
  return file.startsWith('lane-evidence/') || file.startsWith('docs/') || file.endsWith('.md');
}

function isMachineRead(file: string): boolean {
  return machineReadDocPrefixes.some((prefix) => file.startsWith(prefix));
}

function isFullCommitSha(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{40}$/.test(value);
}

function evidenceSchemaProblems(input: CiGateEvidenceInput): string[] {
  const problems: string[] = [];
  if (!isFullCommitSha(input.rcCommitSha)) problems.push('rcCommitSha is not a lowercase 40-hex commit sha');
  if (input.rcCommitIsEmpty !== true && input.rcCommitIsEmpty !== false) problems.push('rcCommitIsEmpty provenance is missing or malformed');
  if (input.chainEvidenceComplete !== true) problems.push('coverage-chain evidence is incomplete or its completeness is unknown');
  if (!Array.isArray(input.runs)) problems.push('runs evidence is not an array');
  if (!Array.isArray(input.chain)) problems.push('coverage-chain evidence is not an array');

  for (const [index, run] of (Array.isArray(input.runs) ? input.runs : []).entries()) {
    const label = `run[${index}]`;
    if (!Number.isInteger(run.runId) || run.runId <= 0) problems.push(`${label} has malformed runId`);
    if (!Number.isInteger(run.runAttempt) || run.runAttempt < 1) problems.push(`${label} has malformed runAttempt`);
    if (typeof run.event !== 'string' || run.event.length === 0) problems.push(`${label} has malformed event`);
    if (typeof run.status !== 'string' || run.status.length === 0) problems.push(`${label} has malformed status`);
    if (run.conclusion !== null && typeof run.conclusion !== 'string') problems.push(`${label} has malformed conclusion`);
    if (!isFullCommitSha(run.headSha)) problems.push(`${label} lacks lowercase 40-hex head-sha provenance`);
    else if (isFullCommitSha(input.rcCommitSha) && run.headSha !== input.rcCommitSha) problems.push(`${label} head sha ${run.headSha} does not match release candidate ${input.rcCommitSha}`);
    if (typeof run.validateJobExecuted !== 'boolean') problems.push(`${label} has malformed validateJobExecuted`);
    if (run.validateJobConclusion !== null && typeof run.validateJobConclusion !== 'string') problems.push(`${label} has malformed validateJobConclusion`);
    if (run.changesGateRunHeavy !== null && typeof run.changesGateRunHeavy !== 'boolean') problems.push(`${label} has malformed changesGateRunHeavy`);

    const terminalValidateConclusion = typeof run.validateJobConclusion === 'string'
      && run.validateJobConclusion.length > 0
      && run.validateJobConclusion !== 'skipped';
    if (run.validateJobExecuted !== terminalValidateConclusion) {
      problems.push(`${label} validate execution provenance is internally inconsistent`);
    }
    if (run.event === 'push') {
      if (run.changesGateRunHeavy === null) problems.push(`${label} lacks changes-gate heavy/light provenance`);
      if (run.validateJobConclusion === 'skipped' && run.changesGateRunHeavy === true) problems.push(`${label} claims heavy gating while the validate job was skipped`);
      if (run.validateJobConclusion === 'success' && run.changesGateRunHeavy !== true) problems.push(`${label} claims successful validation without heavy-gate provenance`);
      const gateEvidence = run.changesGateEvidence;
      if (!gateEvidence || gateEvidence.source !== 'workflow_log') {
        problems.push(`${label} lacks workflow-log evidence for the changes-gate output`);
      } else {
        if (!Number.isInteger(gateEvidence.matchedLineCount) || gateEvidence.matchedLineCount < 1) problems.push(`${label} changes-gate log evidence has no matched output line`);
        const corroboratedValue = typeof gateEvidence.firstMatchedLine === 'string'
          ? /run_heavy=(true|false)(?=\s|:|$)/i.exec(gateEvidence.firstMatchedLine)?.[1]?.toLowerCase()
          : undefined;
        if (corroboratedValue !== (run.changesGateRunHeavy === null ? 'null' : String(run.changesGateRunHeavy))) problems.push(`${label} changes-gate log evidence does not corroborate the recorded output`);
        if (typeof gateEvidence.logSha256 !== 'string' || !/^[0-9a-f]{64}$/.test(gateEvidence.logSha256)) problems.push(`${label} changes-gate log evidence lacks a lowercase sha256 binding`);
      }
    }
  }

  for (const [index, link] of (Array.isArray(input.chain) ? input.chain : []).entries()) {
    const label = `chain[${index}]`;
    if (!isFullCommitSha(link.sha)) problems.push(`${label} lacks lowercase 40-hex sha provenance`);
    if (typeof link.greenPushRunSkippedHeavy !== 'boolean') problems.push(`${label} has malformed skip provenance`);
    if (link.cumulativeDiffFiles !== null && (!Array.isArray(link.cumulativeDiffFiles) || link.cumulativeDiffFiles.some((file) => typeof file !== 'string'))) {
      problems.push(`${label} has malformed cumulative-diff evidence`);
    }
  }
  return problems;
}

export function extractRunHeavyOutput(text: string): {
  value: boolean | null;
  matchCount: number;
  conflicting: boolean;
  firstMatchedLine: string | null;
} {
  // Case-insensitive: historical gate logs carry Python-capitalized
  // run_heavy=True/False (pre-bbce932 output), current output is lowercase.
  const matchedLines = text.split(/\r?\n/).filter((line) => /run_heavy=(true|false)(?=\s|:|$)/i.test(line));
  const values = matchedLines.map((line) => /run_heavy=(true|false)(?=\s|:|$)/i.exec(line)?.[1]?.toLowerCase() === 'true');
  const conflicting = values.some((value) => value !== values[0]);
  return {
    value: values.length > 0 && !conflicting ? values[0]! : null,
    matchCount: matchedLines.length,
    conflicting,
    firstMatchedLine: matchedLines[0]?.trim() ?? null
  };
}

function isQualifyingHeavyRun(run: RcCiRun): boolean {
  // Only push and workflow_dispatch runs attest the exact head tree.
  // pull_request runs check out the ephemeral merge commit while head_sha
  // records the PR head, so their validation never attests the exact release
  // candidate tree (same merge-tree distinction as the baseline-anchoring
  // doctrine); every other event fails closed for the same reason.
  const treeExactEvent = run.event === 'push' || run.event === 'workflow_dispatch';
  return treeExactEvent
    && run.status === 'completed'
    && run.conclusion === 'success'
    && run.validateJobExecuted
    && run.validateJobConclusion === 'success';
}

export function evaluatePhase12CiGateEvidence(input: CiGateEvidenceInput): CiGateEvidenceVerdict {
  const checks: CiGateEvidenceCheck[] = [];
  const schemaProblems = evidenceSchemaProblems(input);
  if (schemaProblems.length > 0) {
    checks.push({
      id: 'CIG-000',
      status: 'fail',
      detail: `ci evidence provenance is malformed, incomplete, or contradictory — fail closed (${schemaProblems.slice(0, 5).join('; ')}${schemaProblems.length > 5 ? `; +${schemaProblems.length - 5} more` : ''})`
    });
    return { verdict: 'fail', mechanism: null, qualifyingRunIds: [], checks };
  }
  const sha = input.rcCommitSha;
  const originalAttemptExecutedHeavy = (run: RcCiRun) => input.runs.some((candidate) => candidate.runId === run.runId
    && candidate.runAttempt === 1
    && candidate.event === 'push'
    && candidate.changesGateRunHeavy === true
    && candidate.validateJobExecuted);
  const isUsableHeavyRun = (run: RcCiRun) => isQualifyingHeavyRun(run)
    && !(run.event === 'push' && run.runAttempt > 1 && !originalAttemptExecutedHeavy(run));
  const retractedManualReruns = input.runs.filter((run) => run.event === 'push' && run.runAttempt > 1 && isQualifyingHeavyRun(run) && !originalAttemptExecutedHeavy(run));
  const qualifying = input.runs.filter(isUsableHeavyRun);

  // CIG-001 — exact-commit heavy validation must exist. The positive-control
  // rejection: completed-successful runs that all skipped heavy validation are
  // documentation-gated skips, never release-candidate evidence.
  if (qualifying.length === 0) {
    const completedSuccessful = input.runs.filter((run) => run.status === 'completed' && run.conclusion === 'success');
    const skippedHeavy = completedSuccessful.filter((run) => !run.validateJobExecuted);
    const detail = input.runs.length === 0
      ? `no ci runs found for exact commit ${sha} — no heavy-validation evidence exists`
      : skippedHeavy.length > 0 && skippedHeavy.length === completedSuccessful.length
        ? `commit ${sha} has ${skippedHeavy.length} completed-successful ci run(s) but every one skipped the validate job through documentation-only gating — a docs-only-skipped CI run is not release-candidate evidence`
        : `commit ${sha} has no completed successful ci run executing the validate job — heavy-validation evidence missing or incomplete`;
    checks.push({ id: 'CIG-001', status: 'fail', detail });
  } else {
    checks.push({
      id: 'CIG-001',
      status: 'pass',
      detail: `${qualifying.length} ci run attempt(s) for exact commit ${sha} executed the validate job successfully`
    });
  }

  // CIG-002 — the forcing mechanism must be identifiable and recordable.
  let mechanism: HeavyValidationMechanism | null = null;
  if (qualifying.length > 0) {
    const dispatch = qualifying.find((run) => run.event === 'workflow_dispatch');
    const pushHeavy = qualifying.find((run) => run.event === 'push');
    if (dispatch) {
      mechanism = 'workflow_dispatch';
    } else if (pushHeavy && input.rcCommitIsEmpty === true) {
      mechanism = 'empty_commit_forcing';
    } else if (pushHeavy) {
      mechanism = 'commit_selection';
    }
    if (mechanism) {
      const label = {
        commit_selection: 'commit selection — the commit was heavy-classified at push time',
        empty_commit_forcing: 'empty-commit forcing — the tree-identical empty commit failed closed to heavy validation',
        workflow_dispatch: 'manual dispatch — workflow_dispatch forced heavy validation on the exact commit'
      }[mechanism];
      checks.push({ id: 'CIG-002', status: 'pass', detail: `heavy-validation forcing mechanism recorded: ${label}` });
    } else {
      checks.push({
        id: 'CIG-002',
        status: 'fail',
        detail: `heavy validation executed for ${sha} but no forcing mechanism from plan section 2.1 explains it — evidence provenance is not recordable`
      });
    }
  }

  // CIG-003 — manual re-run is a retracted mechanism. A heavy-looking later
  // attempt of a push run cannot rescue a docs-only original push because the
  // re-run does not force heavy validation under the gate semantics documented
  // in plan section 2.1. It is recorded as explicit invalid provenance, while
  // an independently qualifying first-run or workflow_dispatch remains valid.
  if (retractedManualReruns.length > 0 && qualifying.length === 0) {
    checks.push({
      id: 'CIG-003',
      status: 'fail',
      detail: `manual re-run is retracted and cannot qualify as heavy-validation forcing evidence (run(s): ${retractedManualReruns.map((run) => `${run.runId}#${run.runAttempt}`).join(', ')})`
    });
  }

  // CIG-004 — coverage-chain integrity. Every green push run in the chain that
  // skipped heavy validation must have been genuinely docs-only against its own
  // green baseline; any non-documentation content in its cumulative diff is a
  // gate misclassification propagating inductively forward.
  let chainFailures = 0;
  // An empty chain cannot verify anything: vacuous coverage verification is a
  // failure, never a pass, regardless of the completeness flag (Viktor probe
  // V1 — depth-0/NaN collection can produce a zero-link chain marked complete).
  // An empty chain — or one containing only the release candidate's own
  // self-link, which attests no ancestor coverage (Viktor round-2 residual:
  // depth-0 collection shape) — verifies nothing and never passes.
  const ancestorLinks = input.chain.filter((link) => link.sha !== input.rcCommitSha);
  if (ancestorLinks.length === 0) {
    chainFailures += 1;
    checks.push({
      id: 'CIG-004',
      status: 'fail',
      detail: input.chain.length === 0
        ? 'coverage chain is empty — zero links verify zero coverage, which never produces a passing verdict'
        : 'coverage chain contains only the release-candidate self-link — zero ancestor coverage verified, which never produces a passing verdict'
    });
  }
  for (const link of input.chain) {
    if (!link.greenPushRunSkippedHeavy) continue;
    if (link.cumulativeDiffFiles === null) {
      chainFailures += 1;
      checks.push({
        id: 'CIG-004',
        status: 'fail',
        detail: `chain link ${link.sha} skipped heavy validation but cumulative-diff evidence is missing — unknown chain content never produces a passing verdict`
      });
      continue;
    }
    const files = link.cumulativeDiffFiles.filter((file) => file.trim().length > 0);
    const nonDocs = files.filter((file) => !isDocsish(file));
    const machineRead = files.filter((file) => isMachineRead(file));
    if (files.length === 0 || nonDocs.length > 0 || machineRead.length > 0) {
      chainFailures += 1;
      const reason = files.length === 0
        ? 'empty cumulative diff — the gate fails closed to heavy on empty diffs, so this skip is impossible under correct classification'
        : `cumulative diff includes non-documentation or machine-read files: ${[...machineRead, ...nonDocs].slice(0, 5).join(', ')}`;
      checks.push({
        id: 'CIG-004',
        status: 'fail',
        detail: `chain link ${link.sha} skipped heavy validation despite ${reason} — gate misclassification compromises the inductive coverage chain`
      });
    }
  }
  if (chainFailures === 0) {
    const skippedLinks = input.chain.filter((link) => link.greenPushRunSkippedHeavy).length;
    checks.push({
      id: 'CIG-004',
      status: 'pass',
      detail: skippedLinks > 0
        ? `${skippedLinks} documentation-only skip-run(s) in the coverage chain verified genuinely docs-only`
        : 'no heavy-skipping green runs in the verified coverage chain'
    });
  }

  const verdict = checks.some((check) => check.status === 'fail') ? 'fail' as const : 'pass' as const;
  return {
    verdict,
    mechanism,
    qualifyingRunIds: qualifying.map((run) => run.runId),
    checks
  };
}
