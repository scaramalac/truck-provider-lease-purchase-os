// ARMAN independent git-evidence probes, 2026-12-18.
// Complement to witness-hardening-independent-probes-2026-12-17.mjs: these
// probes isolate mutable git ignore/evidence-input channels. CLOSED means the
// patched witness surfaces the residue or the mutable exclude mechanism itself.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const HARNESS = path.resolve('lane-evidence/atlas/uat-execution/harness');
const JOURNAL = path.join(HARNESS, 'freeze-journal.mjs');
const PIN_A = crypto.createHash('sha256').update('arman-git-evidence-pin').digest('hex').slice(0, 40);
const DB = `lease_purchase_os_rc_${PIN_A.slice(0, 8)}_aaaa1111bbbb`;
const RUN_ID = 'aaaa1111-bbbb-4111-8111-111111111111';
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'arman-git-evidence-'));
const results = [];

function record(status, id, detail) {
  results.push({ status, id, detail });
  console.log(`${status} ${id}: ${detail}`);
}
function run(script, args, opts = {}) {
  const env = { ...process.env, ...(opts.env || {}) };
  delete env.UAT_PSQL_BIN;
  const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', timeout: 120000, ...opts, env });
  return { status: r.status, stdout: r.stdout || '', stderr: r.stderr || '', error: r.error };
}
function git(repoRoot, args) {
  return spawnSync('git', ['-C', repoRoot, ...args], { encoding: 'utf8', timeout: 30000 });
}
function witnessEntry(file) {
  return (JSON.parse(fs.readFileSync(file, 'utf8')).entries || []).find((e) => e.key === 'checkoutCleanAtStart');
}
function dirtyFilesOf(entry) {
  return entry && entry.witness && entry.witness.observed && Array.isArray(entry.witness.observed.dirtyFiles) ? entry.witness.observed.dirtyFiles : [];
}

{
  // WIT-G6: repo-local core.excludesFile is operator-mutable git configuration.
  // The evidence helper must pin it empty; otherwise a configured exclude file
  // can hide residue even when inherited GIT_CONFIG_* is stripped.
  const repoRoot = process.cwd();
  const probeName = '000-arman-core-excludes-probe';
  const probePath = path.join(repoRoot, probeName);
  const excludesPath = path.join(scratch, 'arman-core-excludes').split(String.fromCharCode(92)).join('/');
  const f = path.join(scratch, 'g6-journal.json');
  const priorConfig = git(repoRoot, ['config', '--local', '--get', 'core.excludesFile']);
  fs.writeFileSync(probePath, 'untracked residue hidden by configured excludes\n');
  fs.writeFileSync(excludesPath, `${probeName}\n`);
  try {
    const set = git(repoRoot, ['config', 'core.excludesFile', excludesPath]);
    if (set.status !== 0) {
      record('ERROR', 'WIT-G6', `could not configure local core.excludesFile for probe: ${(set.stderr || '').slice(0, 160)}`);
    } else {
      const raw = git(repoRoot, ['status', '--porcelain=v1', '--untracked-files=all', '--ignore-submodules=none']);
      const rawHides = raw.status === 0 && !(raw.stdout || '').split('\n').some((line) => line.includes(probeName));
      if (!rawHides) {
        record('ERROR', 'WIT-G6', `non-vacuity setup failed: configured excludes did not hide probe from raw git status: ${(raw.stdout || '').slice(0, 180)}`);
      } else {
        run(JOURNAL, ['init', '--file', f, '--pin', PIN_A, '--db', DB, '--run-id', RUN_ID]);
        const r = run(JOURNAL, ['witness', '--file', f, '--kind', 'checkout-clean']);
        const entry = witnessEntry(f);
        const dirtyFiles = dirtyFilesOf(entry);
        if (r.status === 0 && dirtyFiles.some((line) => line.includes(probeName))) record('CLOSED', 'WIT-G6', 'core.excludesFile is pinned empty for evidence; repo-local configured excludes cannot hide the untracked residue probe');
        else if (r.status === 0) record('OPEN', 'WIT-G6', 'repo-local core.excludesFile hides untracked residue from the checkout-clean witness');
        else record('ERROR', 'WIT-G6', `witness execution failed; rc=${r.status}; ${(r.stderr + r.stdout).slice(0, 180).replace(/\n/g, ' | ')}`);
      }
    }
  } finally {
    if (priorConfig.status === 0) git(repoRoot, ['config', 'core.excludesFile', (priorConfig.stdout || '').trim()]);
    else git(repoRoot, ['config', '--unset', 'core.excludesFile']);
    fs.rmSync(probePath, { force: true });
  }
}

{
  // WIT-G7: .git/info/exclude is mutable git metadata outside the pin and cannot
  // be disabled by command-line config. It must itself be surfaced as dirty
  // evidence; otherwise it is a residue-hiding channel.
  const repoRoot = process.cwd();
  const probeName = '000-arman-info-exclude-probe';
  const probePath = path.join(repoRoot, probeName);
  const f = path.join(scratch, 'g7-journal.json');
  const gitDirResult = git(repoRoot, ['rev-parse', '--git-dir']);
  if (gitDirResult.status !== 0) {
    record('ERROR', 'WIT-G7', `could not resolve git dir: ${(gitDirResult.stderr || '').slice(0, 160)}`);
  } else {
    const gitDirText = (gitDirResult.stdout || '').trim();
    const gitDir = path.isAbsolute(gitDirText) ? gitDirText : path.resolve(repoRoot, gitDirText);
    const excludePath = path.join(gitDir, 'info', 'exclude');
    const priorExclude = fs.existsSync(excludePath) ? fs.readFileSync(excludePath) : null;
    fs.writeFileSync(probePath, 'untracked residue hidden by info exclude\n');
    try {
      fs.writeFileSync(excludePath, Buffer.concat([priorExclude || Buffer.alloc(0), Buffer.from(`\n${probeName}\n`)]));
      const raw = git(repoRoot, ['status', '--porcelain=v1', '--untracked-files=all', '--ignore-submodules=none']);
      const rawHides = raw.status === 0 && !(raw.stdout || '').split('\n').some((line) => line.includes(probeName));
      if (!rawHides) {
        record('ERROR', 'WIT-G7', `non-vacuity setup failed: info exclude did not hide probe from raw git status: ${(raw.stdout || '').slice(0, 180)}`);
      } else {
        run(JOURNAL, ['init', '--file', f, '--pin', PIN_A, '--db', DB, '--run-id', RUN_ID]);
        const r = run(JOURNAL, ['witness', '--file', f, '--kind', 'checkout-clean']);
        const entry = witnessEntry(f);
        const dirtyFiles = dirtyFilesOf(entry);
        if (r.status === 0 && dirtyFiles.some((line) => line.includes('MUTABLE-EXCLUDE') && line.includes(probeName))) record('CLOSED', 'WIT-G7', 'active .git/info/exclude directives are surfaced as dirty evidence and name the residue-hiding directive');
        else if (r.status === 0) record('OPEN', 'WIT-G7', '.git/info/exclude hides untracked residue without itself appearing in checkout-clean evidence');
        else record('ERROR', 'WIT-G7', `witness execution failed; rc=${r.status}; ${(r.stderr + r.stdout).slice(0, 180).replace(/\n/g, ' | ')}`);
      }
    } finally {
      if (priorExclude === null) fs.rmSync(excludePath, { force: true }); else fs.writeFileSync(excludePath, priorExclude);
      fs.rmSync(probePath, { force: true });
    }
  }
}

const counts = results.reduce((acc, r) => { acc[r.status] = (acc[r.status] || 0) + 1; return acc; }, {});
console.log(`\nsummary: CLOSED=${counts.CLOSED || 0} OPEN=${counts.OPEN || 0} ERROR=${counts.ERROR || 0} scratch=${scratch}`);
fs.rmSync(scratch, { recursive: true, force: true });
process.exit((counts.OPEN || counts.ERROR) ? 1 : 0);
