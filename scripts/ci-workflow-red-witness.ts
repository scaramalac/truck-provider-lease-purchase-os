// ci-workflow-red-witness — CI-signal witness proposed in ci-doctor's
// detection-chain closure evidence (2026-12-29). Polls the GitHub Actions API
// for the integration branch's gating workflow runs and exits nonzero when any
// concluding run is a failure — converting red-CI from discovered-late to
// announced-immediately for any lane or monitor loop that executes it.
//
// Design notes:
// - unauthenticated public API: 60 requests/hour per IP — a 5-minute monitor
//   cadence uses 12/hour, comfortable; rate-limit exhaustion fails loud, never silent
// - cancelled and in-progress (conclusion null) runs are not findings; only
//   concluded failures fire
// - the witness reports the failing step names when the jobs API discloses
//   them, so the first responder knows which gate is red before opening a browser

import { execFileSync } from 'node:child_process';

const REPO = 'scaramalac/truck-provider-lease-purchase-os';
const BRANCH = process.argv.includes('--branch') ? process.argv[process.argv.indexOf('--branch') + 1]! : 'devin/phase11-ancillary-election-consent';
const SAMPLE = process.argv.includes('--sample') ? Number(process.argv[process.argv.indexOf('--sample') + 1]) : 10;

interface Run { id: number; name: string; conclusion: string | null; head_sha: string; display_title: string; created_at: string; jobs_url: string }

async function api(url: string): Promise<unknown> {
  const response = await fetch(url, { headers: { 'User-Agent': 'ci-workflow-red-witness' } });
  if (!response.ok) {
    throw new Error(`GitHub API ${response.status} for ${url} — witness refuses to report vacuous green (fail-loud)`);
  }
  return response.json();
}

async function main() {
  const data = await api(`https://api.github.com/repos/${REPO}/actions/runs?per_page=${SAMPLE}&branch=${BRANCH}`) as { workflow_runs?: Run[] };
  const runs = data.workflow_runs ?? [];
  if (!runs.length) throw new Error('zero runs returned — refusing vacuous witness (fail-loud)');
  const failures = runs.filter((run) => run.conclusion === 'failure');
  if (!failures.length) {
    const green = runs.filter((run) => run.conclusion === 'success').length;
    console.log(`ci-workflow-red-witness PASS: ${green}/${runs.length} concluding-success in sample, zero failures on ${BRANCH}`);
    return;
  }
  console.error(`ci-workflow-red-witness FAIL: ${failures.length} failing run(s) on ${BRANCH}:`);
  for (const run of failures.slice(0, 5)) {
    console.error(`  ${run.name} ${run.head_sha.slice(0, 9)} — ${run.display_title.slice(0, 80)} (${run.created_at})`);
    try {
      const jobs = await api(`${run.jobs_url}?per_page=10`) as { jobs?: Array<{ conclusion: string | null; steps?: Array<{ name: string; conclusion: string | null }> }> };
      for (const job of jobs.jobs ?? []) {
        if (job.conclusion !== 'failure') continue;
        for (const step of job.steps ?? []) {
          if (step.conclusion === 'failure') console.error(`    failing step: ${step.name}`);
        }
      }
    } catch {
      console.error('    (step detail unavailable — run-level failure stands)');
    }
  }
  process.exitCode = 1;
}

main().catch((error) => {
  console.error(`ci-workflow-red-witness ERROR: ${String((error as Error)?.message ?? error).slice(0, 300)}`);
  process.exitCode = 1;
});
