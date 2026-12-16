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
  // Release-ref provenance: the branch the run executed on. A same-SHA run on
  // a foreign branch never attests the integration-branch release candidate
  // (FID-1); null means the provenance was not collected and fails closed.
  headBranch: string | null;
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
  // Diagnostic nearest-green cumulative reconstruction only. Not authority for CIG-004.
  cumulativeDiffFiles: string[] | null;
  // Authority for the evidence-only fast path: reconstructed push boundary and diff.
  ownDiffBaseSha: string | null;
  ownDiffFiles: string[] | null;
}

// 1E — explicit chain termination provenance.
export type ChainTerminationStatus =
  | 'heavy_baseline_reached'
  | 'repository_root_reached'
  | 'depth_exhausted_before_heavy_baseline'
  | 'api_incomplete_before_heavy_baseline';

export interface ChainTermination {
  status: ChainTerminationStatus;
  complete: boolean;
  terminalSha: string | null;
  ancestorsInspected: number;
  depthRequested: number;
  detail: string;
}

// 1F — harness self-provenance.
export interface HarnessProvenance {
  schemaVersion: 'phase12-ci-gate-evidence/v2.1';
  evaluator: { path: 'lib/phase12-ci-gate-evidence.ts'; sha256: string };
  collector: { path: 'scripts/validate-phase12-ci-gate-evidence.ts'; sha256: string };
  gate: { path: 'scripts/ci-heavy-gate.py'; sha256: string };
  workflow: { path: '.github/workflows/ci.yml'; sha256: string };
  checkout: {
    sha: string;
    clean: boolean;
    shallowRepository: boolean;
    branch: string;
    candidateAncestorOfCheckout: boolean;
  };
}

export interface CiGateEvidenceInput {
  rcCommitSha: string;
  integrationBranch: string;
  runs: RcCiRun[];
  rcCommitIsEmpty: boolean | null;
  chain: ChainLink[];
  chainEvidenceComplete: boolean | null;
  chainTermination: ChainTermination | null;
  harnessProvenance: HarnessProvenance | null;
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
  if (typeof input.integrationBranch !== 'string' || input.integrationBranch.length === 0) problems.push('integrationBranch release-ref provenance is missing');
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
    // FID-1 — release-ref binding: push runs must provably execute on the
    // declared integration branch; a same-sha run on a foreign branch attests
    // a different release ref. workflow_dispatch runs are ref-selected at
    // dispatch time and equally bound. Null provenance fails closed.
    if (run.headBranch === null || run.headBranch === undefined) problems.push(`${label} lacks head-branch release-ref provenance`);
    else if (typeof input.integrationBranch === 'string' && input.integrationBranch.length > 0 && run.headBranch !== input.integrationBranch) problems.push(`${label} head branch ${run.headBranch} does not match integration branch ${input.integrationBranch} — foreign-branch runs never attest the release candidate`);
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
    if (link.ownDiffFiles !== null && (!Array.isArray(link.ownDiffFiles) || link.ownDiffFiles.some((file) => typeof file !== 'string'))) {
      problems.push(`${label} has malformed own-push-diff evidence`);
    }
    if (link.ownDiffBaseSha !== null && !isFullCommitSha(link.ownDiffBaseSha)) {
      problems.push(`${label} has malformed own-push-diff base sha`);
    }
  }

  // 1E — chain termination provenance is required and fail-closed.
  const termination = input.chainTermination;
  if (!termination || typeof termination !== 'object') {
    problems.push('chain termination provenance is missing — the walk endpoint is undeclared, never a pass');
  } else {
    const terminalStatuses: ChainTerminationStatus[] = ['heavy_baseline_reached', 'repository_root_reached'];
    const allStatuses: ChainTerminationStatus[] = [...terminalStatuses, 'depth_exhausted_before_heavy_baseline', 'api_incomplete_before_heavy_baseline'];
    if (!allStatuses.includes(termination.status)) problems.push('chain termination status is malformed');
    if (termination.complete !== true) problems.push('chain termination is not complete — depth or api incompleteness never produces a passing verdict');
    if (!terminalStatuses.includes(termination.status)) problems.push(`chain termination status ${termination.status} is non-terminal — the walk never reached a declared endpoint`);
    if (termination.terminalSha !== null && !isFullCommitSha(termination.terminalSha)) problems.push('chain termination terminal sha is malformed');
    if (!Number.isInteger(termination.ancestorsInspected) || termination.ancestorsInspected < 0) problems.push('chain termination inspected count is malformed');
    if (!Number.isInteger(termination.depthRequested) || termination.depthRequested < 1) problems.push('chain termination requested depth is malformed');
    if (typeof termination.detail !== 'string') problems.push('chain termination detail is malformed');
  }

  // 1F — harness self-provenance is required and fail-closed.
  const provenance = input.harnessProvenance;
  const isFileHash = (value: unknown): boolean => typeof value === 'string' && /^[0-9a-f]{64}$/.test(value);
  if (!provenance || typeof provenance !== 'object') {
    problems.push('harness self-provenance is missing — the artifact cannot bind the evaluator/collector/gate/workflow that produced it');
  } else {
    if (provenance.schemaVersion !== 'phase12-ci-gate-evidence/v2.1') problems.push('harness provenance schema version is not phase12-ci-gate-evidence/v2.1');
    const files: [keyof HarnessProvenance, string][] = [
      ['evaluator', 'lib/phase12-ci-gate-evidence.ts'],
      ['collector', 'scripts/validate-phase12-ci-gate-evidence.ts'],
      ['gate', 'scripts/ci-heavy-gate.py'],
      ['workflow', '.github/workflows/ci.yml']
    ];
    for (const [key, expectedPath] of files) {
      const entry = provenance[key] as { path?: unknown; sha256?: unknown } | undefined;
      if (!entry || entry.path !== expectedPath) problems.push(`harness provenance ${key} path does not match ${expectedPath}`);
      if (!entry || !isFileHash(entry.sha256)) problems.push(`harness provenance ${key} lacks a lowercase sha256 binding`);
    }
    const checkout = provenance.checkout;
    if (!checkout || typeof checkout !== 'object') {
      problems.push('harness provenance checkout evidence is missing');
    } else {
      if (!isFullCommitSha(checkout.sha)) problems.push('harness provenance checkout sha is malformed');
      if (checkout.clean !== true) problems.push('harness provenance checkout is not clean — dirty-tree evidence never produces a passing verdict');
      if (checkout.shallowRepository !== false) problems.push('harness provenance checkout is shallow — truncated-history evidence never produces a passing verdict');
      if (typeof checkout.branch !== 'string' || checkout.branch.length === 0) problems.push('harness provenance branch label is missing');
      if (checkout.candidateAncestorOfCheckout !== true) problems.push('harness provenance candidate is not an ancestor of the checkout — the harness must run on a tree containing the release candidate');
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

// 1G — pure push-boundary helper. For linear direct-push history, the nearest
// older first-parent ancestor with any CI push run is the previous push
// boundary; intermediate commits that arrived in the same push have no run,
// so the boundary-to-candidate diff exactly reconstructs the multi-commit
// push diff. Missing boundaries return null and fail closed downstream.
export function nearestPushBoundary(
  ancestors: string[],
  pushRunShas: ReadonlySet<string>,
  sha: string
): string | null {
  const start = ancestors.indexOf(sha);
  if (start < 0) return null;
  for (let index = start + 1; index < ancestors.length; index += 1) {
    const candidate = ancestors[index]!;
    if (pushRunShas.has(candidate)) return candidate;
  }
  return null;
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
  // 1D — skip-validity authority is the own-push diff (the exact diff of the
  // push that produced the skip run), not the nearest-green cumulative
  // reconstruction. The cumulative diff is retained as a diagnostic only:
  // intermediate non-green commits in the walk can carry code into a
  // cumulative reconstruction for a genuinely docs-only push, so cumulative
  // content must never invalidate a skip whose own-push diff is evidence-only.
  for (const link of input.chain) {
    if (!link.greenPushRunSkippedHeavy) continue;
    if (link.ownDiffFiles === null || link.ownDiffBaseSha === null) {
      chainFailures += 1;
      checks.push({
        id: 'CIG-004',
        status: 'fail',
        detail: `chain link ${link.sha} skipped heavy validation but own-push-diff evidence is missing — unknown chain content never produces a passing verdict`
      });
      continue;
    }
    const files = link.ownDiffFiles.filter((file) => file.trim().length > 0);
    const nonDocs = files.filter((file) => !isDocsish(file));
    const machineRead = files.filter((file) => isMachineRead(file));
    if (files.length === 0 || nonDocs.length > 0 || machineRead.length > 0) {
      chainFailures += 1;
      const reason = files.length === 0
        ? 'empty own-push diff — the gate fails closed to heavy on empty diffs, so this skip is impossible under correct classification'
        : `own-push diff includes non-documentation or machine-read files: ${[...machineRead, ...nonDocs].slice(0, 5).join(', ')}`;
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
