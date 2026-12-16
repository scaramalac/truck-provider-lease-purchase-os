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
import { mkdirSync, writeFileSync } from 'node:fs';
import { evaluatePhase12CiGateEvidence, type ChainLink, type RcCiRun } from '@/lib/phase12-ci-gate-evidence';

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
  jobs: { name: string; status: string; conclusion: string | null }[];
}

async function collectRunsForSha(repo: string, token: string, sha: string): Promise<RcCiRun[]> {
  const data = await apiJson<{ workflow_runs: RunRow[] }>(repo, token, `/actions/runs?head_sha=${sha}&per_page=50`);
  const ciRuns = (data.workflow_runs ?? []).filter((run) => run.name === 'ci');
  const collected: RcCiRun[] = [];
  for (const run of ciRuns) {
    const attempts = Math.max(1, run.run_attempt ?? 1);
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      let jobs: JobsRow['jobs'] = [];
      try {
        const jobsData = await apiJson<JobsRow>(repo, token, `/actions/runs/${run.id}/attempts/${attempt}/jobs?per_page=100`);
        jobs = jobsData.jobs ?? [];
      } catch {
        if (attempt === attempts) {
          try {
            const jobsData = await apiJson<JobsRow>(repo, token, `/actions/runs/${run.id}/jobs?per_page=100`);
            jobs = jobsData.jobs ?? [];
          } catch {
            jobs = [];
          }
        }
      }
      const validateJob = jobs.find((job) => job.name === 'validate');
      const validateJobExecuted = Boolean(validateJob && validateJob.status === 'completed');
      collected.push({
        runId: run.id,
        runAttempt: attempt,
        event: run.event,
        status: attempt === attempts ? run.status : 'completed',
        conclusion: attempt === attempts ? run.conclusion : (validateJobExecuted ? 'success' : run.conclusion),
        validateJobExecuted,
        validateJobConclusion: validateJob?.conclusion ?? null,
        changesGateRunHeavy: validateJob ? true : null
      });
    }
  }
  return collected;
}

async function collectChain(repo: string, token: string, sha: string, depth: number): Promise<ChainLink[]> {
  const ancestors = git(['rev-list', '--first-parent', sha]).split('\n').filter(Boolean).slice(0, depth + 1);
  const data = await apiJson<{ workflow_runs: RunRow[] }>(repo, token, '/actions/runs?per_page=100').catch(() => ({ workflow_runs: [] as RunRow[] }));
  const greenPushShas = new Map<string, RunRow>();
  const greenPushHeavyShas = new Set<string>();
  for (const run of data.workflow_runs ?? []) {
    if (run.name !== 'ci' || run.event !== 'push' || run.status !== 'completed' || run.conclusion !== 'success') continue;
    if (!greenPushShas.has(run.head_sha)) greenPushShas.set(run.head_sha, run);
  }
  for (const [runSha, run] of greenPushShas) {
    try {
      const jobsData = await apiJson<JobsRow>(repo, token, `/actions/runs/${run.id}/jobs?per_page=100`);
      if ((jobsData.jobs ?? []).some((job) => job.name === 'validate' && job.conclusion === 'success')) greenPushHeavyShas.add(runSha);
    } catch {
      // jobs unavailable — treat as unknown, the link degrades to null diff evidence
    }
  }
  const chain: ChainLink[] = [];
  const greenInWalk = ancestors.filter((ancestor) => greenPushShas.has(ancestor));
  for (const ancestor of ancestors) {
    if (!greenPushShas.has(ancestor)) continue;
    const skippedHeavy = !greenPushHeavyShas.has(ancestor);
    let cumulativeDiffFiles: string[] | null = null;
    if (skippedHeavy) {
      const baseline = greenInWalk.find((candidate) => candidate !== ancestor && ancestors.indexOf(candidate) > ancestors.indexOf(ancestor));
      if (baseline && baseline !== ancestor) {
        try {
          cumulativeDiffFiles = git(['diff', '--name-only', baseline, ancestor]).split('\n').filter((line) => line.trim().length > 0);
        } catch {
          cumulativeDiffFiles = null;
        }
      }
    }
    chain.push({ sha: ancestor, greenPushRunSkippedHeavy: skippedHeavy, cumulativeDiffFiles });
  }
  return chain;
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
  const [runs, chain] = await Promise.all([
    collectRunsForSha(args.repo, token, args.sha),
    collectChain(args.repo, token, args.sha, args.chainDepth ?? 25)
  ]);
  const rcCommitIsEmpty = commitIsEmpty(args.sha);
  const verdict = evaluatePhase12CiGateEvidence({
    rcCommitSha: args.sha,
    runs,
    rcCommitIsEmpty,
    chain
  });
  const artifact = {
    schema: 'phase12-ci-gate-evidence/v1',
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
    chainEvidence: chain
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
