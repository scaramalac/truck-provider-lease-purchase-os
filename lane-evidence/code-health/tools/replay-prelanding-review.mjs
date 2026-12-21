#!/usr/bin/env node
/**
 * replay-prelanding-review.mjs — one-command replay of the code-health scanner
 * hardening prelanding proposals, mirroring the established independent-review
 * procedure (pluto v3..v10 pattern): patch sha256 verify → clean apply in a
 * detached worktree → git diff --check → tsc --noEmit → focused vitest → live
 * scans → evasion reprobe hints.
 *
 * Usage (from the integration repo root):
 *   node lane-evidence/code-health/tools/replay-prelanding-review.mjs [--proposal hash-only|matrix-gmr3|both]
 *
 * Exit 0 = all mechanical checks pass; nonzero = first failing step. Output is
 * a machine-readable JSON report on stdout; progress on stderr.
 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PROPOSALS = {
  'hash-only': {
    patch: 'lane-evidence/code-health/hash-only-matching-v1.patch',
    sha256: '078e9c6612aec554c614c06341eb05b721d055d4b5fc2fedf5791518e12a7862',
    focusedTests: ['tests/unit/nonproduction-fixture-db.test.ts'],
    testGrep: 'positive-controls'
  },
  'matrix-gmr3': {
    patch: 'lane-evidence/code-health/matrix-gmr3-v1.patch',
    sha256: 'dc7ce8ff2de2101a8566cb641ee4d8cdd7d2e6ec71d6c2cec2769e24917e587a',
    focusedTests: ['tests/unit/gate-c-parameter-matrix.test.ts'],
    testGrep: null
  }
};

const args = process.argv.slice(2);
const selection = args.includes('--proposal') ? args[args.indexOf('--proposal') + 1] : 'both';
const names = selection === 'both' ? Object.keys(PROPOSALS) : [selection];

function run(cmd, argv, options = {}) {
  try {
    const out = execFileSync(cmd, argv, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024, ...options });
    return { ok: true, out };
  } catch (error) {
    return { ok: false, out: String(error.stdout ?? ''), err: String(error.stderr ?? error.message) };
  }
}

const report = { proposals: {}, generated: new Date().toISOString() };
const root = process.cwd();
let failed = false;

for (const name of names) {
  const proposal = PROPOSALS[name];
  const steps = [];
  const record = (step, ok, detail) => {
    steps.push({ step, ok, detail });
    process.stderr.write(`[${name}] ${ok ? 'PASS' : 'FAIL'} ${step}${detail ? ` — ${detail}` : ''}\n`);
    if (!ok) failed = true;
    return ok;
  };

  const patchPath = path.join(root, proposal.patch);
  // Canonical artifact content is the committed git BLOB, not the working-tree
  // checkout: core.autocrlf=true on Windows rewrites LF→CRLF on checkout, which
  // changes bytes without changing the artifact. Verify the blob hash; extract
  // blob content to a byte-exact temp file for application.
  const blob = run('git', ['show', `HEAD:${proposal.patch.replace(/\\/g, '/')}`]);
  const patchText = blob.ok ? blob.out : fs.readFileSync(patchPath, 'utf8');
  const actualSha = createHash('sha256').update(patchText).digest('hex');
  const byteExactPatch = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'patch-exact-')), 'proposal.patch');
  fs.writeFileSync(byteExactPatch, patchText);
  if (!record('patch-sha256', actualSha === proposal.sha256, actualSha.slice(0, 16))) {
    report.proposals[name] = { steps, verdict: 'fail-artifact-integrity' };
    continue;
  }

  const worktree = fs.mkdtempSync(path.join(os.tmpdir(), `prelanding-${name}-`));
  const headSha = run('git', ['rev-parse', 'HEAD']).out.trim();
  const add = run('git', ['worktree', 'add', '--detach', worktree, headSha]);
  if (!record('worktree-add', add.ok, worktree)) {
    report.proposals[name] = { steps, verdict: 'fail-worktree' };
    continue;
  }

  const apply = run('git', ['-C', worktree, 'apply', '--check', byteExactPatch]);
  record('git-apply-check', apply.ok, apply.err?.slice(0, 120));
  const applied = run('git', ['-C', worktree, 'apply', byteExactPatch]);
  record('git-apply', applied.ok, applied.err?.slice(0, 120));
  const diffCheck = run('git', ['-C', worktree, 'diff', '--check']);
  record('git-diff-check', diffCheck.ok && diffCheck.out.trim() === '', diffCheck.out.slice(0, 120));

  // symlink node_modules for tsc/vitest resolution in the detached worktree
  const nmSrc = path.join(root, 'node_modules');
  const nmDst = path.join(worktree, 'node_modules');
  try {
    fs.symlinkSync(nmSrc, nmDst, 'junction');
    record('node-modules-link', true, 'junction');
  } catch (error) {
    record('node-modules-link', false, String(error).slice(0, 120));
  }

  const tsc = run('node', [path.join(nmSrc, 'typescript', 'bin', 'tsc'), '--noEmit'], { cwd: worktree });
  record('tsc-noEmit', tsc.ok, tsc.err?.split('\n')[0]?.slice(0, 120));

  for (const testFile of proposal.focusedTests) {
    const vitestArgs = [path.join(nmSrc, 'vitest', 'vitest.mjs'), 'run', testFile];
    if (proposal.testGrep) vitestArgs.push('-t', proposal.testGrep);
    const vit = run('node', vitestArgs, { cwd: worktree });
    const summary = vit.out.match(/Tests\s+(.+)/)?.[0]?.trim() ?? vit.err?.split('\n').find((l) => l.includes('Tests')) ?? '';
    record(`vitest-${path.basename(testFile)}`, vit.ok, summary.slice(0, 120));
  }

  if (name === 'hash-only') {
    const scan = run('node', [path.join(nmSrc, 'tsx', 'dist', 'cli.mjs'), 'scripts/generate-gate-c-scan-artifact.ts', '--scan-core', '--root', worktree], { cwd: worktree });
    let detail = 'scan error';
    let ok = scan.ok;
    if (scan.ok) {
      try {
        const evaluation = JSON.parse(scan.out).evaluation;
        const stale = evaluation.stale_or_unmatched_exemption_count;
        const unresolved = evaluation.unresolved_sql_count;
        detail = `stale=${stale} unresolved=${unresolved}`;
        ok = true;
      } catch { ok = false; }
    }
    record('live-scan-core-hash-only', ok, detail);
  }
  if (name === 'matrix-gmr3') {
    const matrix = run('node', [path.join(nmSrc, 'vitest', 'vitest.mjs'), 'run', 'tests/unit/gate-c-parameter-matrix.test.ts', '-t', 'holds with zero violations'], { cwd: worktree });
    record('live-matrix-zero-violations', matrix.ok, matrix.ok ? 'zero violations at replayed tree' : 'see output');
  }

  run('git', ['worktree', 'remove', '--force', worktree]);
  const stepsFailed = steps.filter((step) => !step.ok).length;
  report.proposals[name] = {
    steps,
    verdict: stepsFailed === 0 ? 'mechanical-replay-pass' : `fail-${stepsFailed}-steps`,
    note: 'mechanical replay only — evasion reprobe and semantic adjudication remain human reviewer tasks'
  };
}

process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
process.exit(failed ? 1 : 0);
