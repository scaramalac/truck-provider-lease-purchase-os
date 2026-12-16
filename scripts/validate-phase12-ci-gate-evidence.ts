// Release-candidate CI-gate evidence validator.
//
// Gathers GitHub Actions and git evidence for an exact release-candidate
// commit and evaluates the heavy-validation forcing requirements of
// docs/phase12-rc-validation-plan.md section 2.1 through the pure evaluator
// in lib/phase12-ci-gate-evidence.ts. Writes a structured evidence artifact
// to .release-evidence/phase12-ci-gate-evidence.json and exits nonzero when
// the evidence does not support release-candidate use.
//
// Operator usage:
//   npx tsx scripts/validate-phase12-ci-gate-evidence.ts --sha <40-hex> [--repo owner/name] [--chain-depth 25]
//
// Requires: GITHUB_TOKEN or GH_TOKEN with actions read access; a local clone
// with full first-parent history for the candidate commit. This tool evaluates
// synthetic-development release evidence only and authorizes nothing.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { evaluatePhase12CiGateEvidence, extractRunHeavyOutput, type ChainLink, type RcCiRun } from '@/lib/phase12-ci-gate-evidence';

interface Args {
  sha: string;
  repo: string;
  chainDepth: number;
}

function parseArgs(argv: string[]): Args {
  const args: { sha?: string; repo?: string; chainDepth: number } = { chainDepth: 25 };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const value = argv[index + 1];
    if (arg === '--sha' && value) { args.sha = value; index += 1; }
    else if (arg === '--repo' && value) { args.repo = value; index += 1; }
    else if (arg === '--chain-depth' && value) { args.chainDepth = Number(value); index += 1; }
  }
  if (!args.sha || !/^[0-9a-f]{40}$/.test(args.sha)) {
    console.error('usage: --sha <full 40-hex commit> [--repo owner/name] [--chain-depth n]');
    process.exit(2);
  }
  if (!Number.isInteger(args.chainDepth) || args.chainDepth < 1) {
    console.error('usage: --chain-depth must be a positive integer; empty or nonnumeric chains fail closed');
    process.exit(2);
  }
  if (!args.repo) {
    const remote = execFileSync('git', ['remote', 'get-url', 'origin'], { encoding: 'utf8' }).trim();
    const match = remote.match(/github\.com[/:]([\w.-]+\/[\w.-]+?)(?:\.git)?$/);
    if (!match) {
      console.error('could not parse owner/name from origin remote; pass --repo explicitly');
      process.exit(2);
    }
    args.repo = match[1]!;
  }
  return args as Args;
}

function git(args: string[]): string {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).trim();
}

async function apiJson<T>(repo: string, token: string, path: string): Promise<T> {
  const response = await fetch(`https://api.github.com/repos/${repo}${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'phase12-ci-gate-evidence'
    }
  });
  if (!response.ok) throw new Error(`github api ${path} -> ${response.status}`);
  return await response.json() as T;
}

async function apiBuffer(repo: string, token: string, path: string): Promise<Buffer> {
  const response = await fetch(`https://api.github.com/repos/${repo}${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'phase12-ci-gate-evidence'
    }
  });
  if (!response.ok) throw new Error(`github api ${path} -> ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

interface RunRow {
  id: number;
  run_attempt: number;
  event: string;
  status: string;
  conclusion: string | null;
  head_sha: string;
  name: string;
}

interface JobsRow {
  jobs: { id: number; name: string; status: string; conclusion: string | null }[];
}

type ChangesGateEvidence = NonNullable<RcCiRun['changesGateEvidence']>;

async function collectWorkflowRunsForSha(repo: string, token: string, sha: string): Promise<RunRow[]> {
  const runs: RunRow[] = [];
  for (let page = 1; page <= 10; page += 1) {
    const data = await apiJson<{ total_count?: number; workflow_runs: RunRow[] }>(repo, token, `/actions/runs?head_sha=${sha}&per_page=100&page=${page}`);
    const rows = data.workflow_runs ?? [];
    runs.push(...rows);
    if (rows.length < 100 || runs.length >= (data.total_count ?? runs.length)) return runs;
  }
  throw new Error(`more than 1000 workflow runs found for exact sha ${sha}; evidence collection bounded fail-closed`);
}

async function collectChangesGateEvidence(repo: string, token: string, changesJobId: number | null): Promise<{ value: boolean | null; evidence: ChangesGateEvidence }> {
  if (changesJobId === null) {
    return {
      value: null,
      evidence: { source: 'unavailable', matchedLineCount: 0, firstMatchedLine: null, logSha256: null }
    };
  }
  try {
    const logBytes = await apiBuffer(repo, token, `/actions/jobs/${changesJobId}/logs`);
    const logSha256 = createHash('sha256').update(logBytes).digest('hex');
    const extracted = extractRunHeavyOutput(logBytes.toString('utf8'));
    return {
      value: extracted.value,
      evidence: {
        source: extracted.conflicting ? 'conflicting' : extracted.value === null ? 'unavailable' : 'workflow_log',
        matchedLineCount: extracted.matchCount,
        firstMatchedLine: extracted.firstMatchedLine,
        logSha256: logSha256
      }
    };
  } catch {
    return {
      value: null,
      evidence: {
        source: 'fetch_failed',
        matchedLineCount: 0,
        firstMatchedLine: null,
        logSha256: null
      }
    };
  }
}

async function collectRunsForSha(repo: string, token: string, sha: string): Promise<RcCiRun[]> {
  const ciRuns = (await collectWorkflowRunsForSha(repo, token, sha)).filter((run) => run.name === 'ci');
  const collected: RcCiRun[] = [];
  for (const run of ciRuns) {
    const attempts = Math.max(1, run.run_attempt ?? 1);
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      const attemptMeta = await apiJson<RunRow>(repo, token, `/actions/runs/${run.id}/attempts/${attempt}`);
      const jobsData = await apiJson<JobsRow>(repo, token, `/actions/runs/${run.id}/attempts/${attempt}/jobs?per_page=100`);
      const jobs = jobsData.jobs ?? [];
      const validateJob = jobs.find((job) => job.name === 'validate');
      const validateJobExecuted = Boolean(validateJob
        && validateJob.status === 'completed'
        && validateJob.conclusion !== null
        && validateJob.conclusion !== 'skipped');
      const changesJob = jobs.find((job) => job.name === 'changes');
      const gateEvidence = await collectChangesGateEvidence(repo, token, changesJob?.id ?? null);
      collected.push({
        runId: run.id,
        runAttempt: attempt,
        event: attemptMeta.event,
        status: attemptMeta.status,
        conclusion: attemptMeta.conclusion,
        headSha: run.head_sha,
        validateJobExecuted,
        validateJobConclusion: validateJob?.conclusion ?? null,
        changesGateRunHeavy: gateEvidence.value,
        changesGateEvidence: gateEvidence.evidence
      });
    }
  }
  return collected;
}

async function collectChain(repo: string, token: string, sha: string, depth: number): Promise<{ chain: ChainLink[]; complete: boolean }> {
  const ancestors = git(['rev-list', '--first-parent', sha]).split('\n').filter(Boolean).slice(0, depth + 1);
  const greenPushShas = new Map<string, RunRow>();
  const greenPushHeavyShas = new Set<string>();
  const unknownHeavyShas = new Set<string>();
  let complete = true;
  for (const ancestor of ancestors) {
    try {
      const runs = await collectWorkflowRunsForSha(repo, token, ancestor);
      const greenPush = runs.find((run) => run.name === 'ci'
        && run.event === 'push'
        && run.status === 'completed'
        && run.conclusion === 'success'
        && run.head_sha === ancestor);
      if (!greenPush) continue;
      greenPushShas.set(ancestor, greenPush);
      try {
        const jobsData = await apiJson<JobsRow>(repo, token, `/actions/runs/${greenPush.id}/jobs?per_page=100`);
        if ((jobsData.jobs ?? []).some((job) => job.name === 'validate' && job.conclusion === 'success')) greenPushHeavyShas.add(ancestor);
      } catch {
        unknownHeavyShas.add(ancestor);
        complete = false;
      }
    } catch {
      complete = false;
    }
  }
  const chain: ChainLink[] = [];
  const greenInWalk = ancestors.filter((ancestor) => greenPushShas.has(ancestor));
  for (const [ancestorIndex, ancestor] of ancestors.entries()) {
    if (!greenPushShas.has(ancestor)) continue;
    const heavyUnknown = unknownHeavyShas.has(ancestor);
    const skippedHeavy = heavyUnknown || !greenPushHeavyShas.has(ancestor);
    let cumulativeDiffFiles: string[] | null = null;
    if (skippedHeavy && !heavyUnknown) {
      const baseline = greenInWalk.find((candidate) => candidate !== ancestor && ancestors.indexOf(candidate) > ancestorIndex);
      if (baseline) {
        try {
          cumulativeDiffFiles = git(['diff', '--name-only', baseline, ancestor]).split('\n').filter((line) => line.trim().length > 0);
        } catch {
          cumulativeDiffFiles = null;
          complete = false;
        }
      } else {
        complete = false;
      }
    }
    chain.push({ sha: ancestor, greenPushRunSkippedHeavy: skippedHeavy, cumulativeDiffFiles });
  }
  return { chain, complete };
}

function commitIsEmpty(sha: string): boolean | null {
  try {
    const parents = git(['rev-list', '--parents', '-n', '1', sha]).split(/\s+/);
    if (parents.length < 2) return null;
    const diff = git(['diff', '--name-only', parents[1]!, sha]);
    return diff.trim().length === 0;
  } catch {
    return null;
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN ?? '';
  if (!token) {
    console.error('GITHUB_TOKEN or GH_TOKEN is required to gather authoritative ci evidence');
    process.exit(2);
  }
  const [runs, chainCollection] = await Promise.all([
    collectRunsForSha(args.repo, token, args.sha),
    collectChain(args.repo, token, args.sha, args.chainDepth ?? 25)
  ]);
  const rcCommitIsEmpty = commitIsEmpty(args.sha);
  const verdict = evaluatePhase12CiGateEvidence({
    rcCommitSha: args.sha,
    runs,
    rcCommitIsEmpty,
    chain: chainCollection.chain,
    chainEvidenceComplete: chainCollection.complete
  });
  const artifact = {
    schema: 'phase12-ci-gate-evidence/v2',
    evaluatedAt: new Date().toISOString(),
    syntheticDevelopmentEvidenceOnly: true,
    productionAuthorization: false,
    repo: args.repo,
    rcCommitSha: args.sha,
    rcCommitIsEmpty,
    verdict: verdict.verdict,
    mechanism: verdict.mechanism,
    qualifyingRunIds: verdict.qualifyingRunIds,
    checks: verdict.checks,
    runEvidence: runs,
    chainEvidence: chainCollection.chain,
    chainEvidenceComplete: chainCollection.complete,
    chainDepth: args.chainDepth
  };
  mkdirSync('.release-evidence', { recursive: true });
  writeFileSync('.release-evidence/phase12-ci-gate-evidence.json', `${JSON.stringify(artifact, null, 2)}\n`, 'utf8');
  for (const check of verdict.checks) {
    console.log(`${check.status.toUpperCase()} ${check.id}: ${check.detail}`);
  }
  console.log(`verdict: ${verdict.verdict}${verdict.mechanism ? ` (mechanism: ${verdict.mechanism})` : ''} — artifact .release-evidence/phase12-ci-gate-evidence.json`);
  if (verdict.verdict !== 'pass') process.exit(1);
}

main().catch((error) => {
  console.error(`ci-gate evidence validation failed closed: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
