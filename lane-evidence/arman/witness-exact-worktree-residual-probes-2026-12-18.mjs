// ARMAN exact-worktree residual probes, 2026-12-18.
// These probes test boundaries explicitly outside the v2 witness-hardening
// closure claim. They build synthetic minimal git repos and copy the patched
// freeze-journal/git-evidence bytes from the current working tree harness.
// Vocabulary: CLOSED = expected hardening/control behavior; OPEN = reproduced residual; ERROR = inconclusive.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const SOURCE_HARNESS = path.resolve('lane-evidence/atlas/uat-execution/harness');
const PIN_A = crypto.createHash('sha256').update('arman-exact-worktree-pin').digest('hex').slice(0, 40);
const DB = `lease_purchase_os_rc_${PIN_A.slice(0, 8)}_aaaa1111bbbb`;
const RUN_ID = 'aaaa1111-bbbb-4111-8111-111111111111';
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'arman-exact-worktree-'));
const results = [];

function record(status, id, detail) {
  results.push({ status, id, detail });
  console.log(`${status} ${id}: ${detail}`);
}
function runNode(script, args, opts = {}) {
  const env = { ...process.env, ...(opts.env || {}) };
  const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', timeout: 120000, ...opts, env });
  return { status: r.status, stdout: r.stdout || '', stderr: r.stderr || '', error: r.error };
}
function git(repo, args, opts = {}) {
  return spawnSync('git', ['-C', repo, ...args], { encoding: 'utf8', timeout: 30000, ...opts });
}
function requireGit(result, label) {
  if (result.status !== 0) throw new Error(`${label} failed: ${(result.stderr || result.stdout || '').slice(0, 180)}`);
}
function copyPatchedWitnessHarness(repo) {
  const target = path.join(repo, 'lane-evidence', 'atlas', 'uat-execution', 'harness');
  fs.mkdirSync(target, { recursive: true });
  for (const file of ['freeze-journal.mjs', 'git-evidence.mjs', 'witness-server-app-env-ui.mjs']) {
    const source = path.join(SOURCE_HARNESS, file);
    if (!fs.existsSync(source)) throw new Error(`patched harness source missing: ${source}`);
    fs.copyFileSync(source, path.join(target, file));
  }
  return path.join(target, 'freeze-journal.mjs');
}
function makeRepo(name, { gitignore = null, critical = false } = {}) {
  const repo = path.join(scratch, name);
  fs.mkdirSync(repo, { recursive: true });
  const journal = copyPatchedWitnessHarness(repo);
  if (gitignore !== null) fs.writeFileSync(path.join(repo, '.gitignore'), gitignore);
  if (critical) {
    fs.mkdirSync(path.join(repo, 'critical'), { recursive: true });
    fs.writeFileSync(path.join(repo, 'critical', 'critical.txt'), 'tracked content required for an exact pin checkout\n');
  }
  requireGit(spawnSync('git', ['init'], { cwd: repo, encoding: 'utf8', timeout: 30000 }), 'git init');
  requireGit(git(repo, ['config', 'user.name', 'Arman Probe']), 'git config user.name');
  requireGit(git(repo, ['config', 'user.email', 'arman-probe@example.invalid']), 'git config user.email');
  requireGit(git(repo, ['add', '.']), 'git add');
  requireGit(git(repo, ['commit', '-m', 'init']), 'git commit');
  return { repo, journal };
}
function witnessCheckout(repo, journal, env = {}) {
  const file = path.join(scratch, `journal-${crypto.randomBytes(4).toString('hex')}.json`);
  runNode(journal, ['init', '--file', file, '--pin', PIN_A, '--db', DB, '--run-id', RUN_ID]);
  const r = runNode(journal, ['witness', '--file', file, '--kind', 'checkout-clean'], { env });
  const entry = fs.existsSync(file)
    ? (JSON.parse(fs.readFileSync(file, 'utf8')).entries || []).find((e) => e.key === 'checkoutCleanAtStart')
    : null;
  return { r, entry };
}
function dirtyFiles(entry) {
  return entry && entry.witness && entry.witness.observed && Array.isArray(entry.witness.observed.dirtyFiles) ? entry.witness.observed.dirtyFiles : [];
}

// Positive control: a genuinely clean synthetic checkout must witness true,
// proving the fixture is not vacuously false.
try {
  const { repo, journal } = makeRepo('clean-control');
  const raw = git(repo, ['status', '--porcelain=v1', '--untracked-files=all', '--ignore-submodules=none']);
  const { r, entry } = witnessCheckout(repo, journal);
  if (r.status === 0 && entry && entry.value === true && raw.status === 0 && !(raw.stdout || '').trim()) {
    record('CLOSED', 'XW-C0', 'positive control: clean synthetic checkout witnesses true');
  } else {
    record('ERROR', 'XW-C0', `clean control inconclusive rc=${r.status} entry=${JSON.stringify(entry).slice(0, 160)} raw=${(raw.stdout || '').slice(0, 160)}`);
  }
} catch (e) {
  record('ERROR', 'XW-C0', `clean control setup failed: ${e.message}`);
}

// XW-G1: pin-bound .gitignore residue remains outside the git-status-derived
// cleanliness invariant. The repository intentionally ignores *.log at the pin.
try {
  const { repo, journal } = makeRepo('pinbound-ignore', { gitignore: '*.log\n' });
  const residue = 'residue-hidden-by-pinbound-ignore.log';
  fs.writeFileSync(path.join(repo, residue), 'certification-relevant residue ignored by pin-bound rule\n');
  const raw = git(repo, ['status', '--porcelain=v1', '--untracked-files=all', '--ignore-submodules=none']);
  const rawEmpty = raw.status === 0 && !(raw.stdout || '').trim();
  const { r, entry } = witnessCheckout(repo, journal);
  const files = dirtyFiles(entry);
  if (!rawEmpty) {
    record('ERROR', 'XW-G1', `non-vacuity setup failed: raw git status did not hide pin-bound ignored residue: ${raw.stdout}`);
  } else if (r.status === 0 && entry && entry.value === true) {
    record('OPEN', 'XW-G1', 'pin-bound .gitignore hides *.log residue; checkout-clean witness records true even though extra bytes exist in the worktree');
  } else if (r.status === 0 && entry && entry.value === false && files.some((line) => line.includes(residue))) {
    record('CLOSED', 'XW-G1', 'pin-bound ignored residue is surfaced as dirty evidence');
  } else {
    record('ERROR', 'XW-G1', `inconclusive rc=${r.status} entry=${JSON.stringify(entry).slice(0, 180)}`);
  }
} catch (e) {
  record('ERROR', 'XW-G1', `setup failed: ${e.message}`);
}

// XW-G2: sparse checkout can omit tracked pin content while git status remains
// clean. A cleanliness witness derived only from status does not prove exact
// full-worktree checkout completeness.
try {
  const { repo, journal } = makeRepo('sparse-checkout', { critical: true });
  requireGit(git(repo, ['sparse-checkout', 'init', '--cone']), 'sparse-checkout init');
  requireGit(git(repo, ['sparse-checkout', 'set', 'lane-evidence']), 'sparse-checkout set');
  const omitted = !fs.existsSync(path.join(repo, 'critical', 'critical.txt'));
  const sparseConfig = git(repo, ['config', '--get', 'core.sparseCheckout']);
  const sparseEnabled = sparseConfig.status === 0 && (sparseConfig.stdout || '').trim() === 'true';
  const raw = git(repo, ['status', '--porcelain=v1', '--untracked-files=all', '--ignore-submodules=none']);
  const rawEmpty = raw.status === 0 && !(raw.stdout || '').trim();
  const { r, entry } = witnessCheckout(repo, journal);
  if (!omitted || !sparseEnabled || !rawEmpty) {
    record('ERROR', 'XW-G2', `non-vacuity setup failed omitted=${omitted} sparse=${sparseEnabled} rawEmpty=${rawEmpty} raw=${raw.stdout}`);
  } else if (r.status === 0 && entry && entry.value === true) {
    record('OPEN', 'XW-G2', 'sparse checkout omits tracked pin content but status-derived checkout-clean witness records true');
  } else if (r.status === 0 && entry && entry.value === false) {
    record('CLOSED', 'XW-G2', 'sparse checkout state makes checkout-clean witness false');
  } else {
    record('ERROR', 'XW-G2', `inconclusive rc=${r.status} entry=${JSON.stringify(entry).slice(0, 180)}`);
  }
} catch (e) {
  record('ERROR', 'XW-G2', `setup failed: ${e.message}`);
}

// XW-G3: the evidence helper intentionally inherits PATH. A git executable
// earlier in PATH controls the evidence channel. This probe compiles a tiny
// local fake git.exe that reports empty status and fixed rev-parse output; it
// never leaves the disposable scratch directory.
try {
  const fakeDir = path.join(scratch, 'fakebin');
  fs.mkdirSync(fakeDir, { recursive: true });
  const csPath = path.join(fakeDir, 'FakeGit.cs');
  const exePath = path.join(fakeDir, 'git.exe');
  const sha = '0123456789abcdef0123456789abcdef01234567';
  fs.writeFileSync(csPath, `using System;\npublic class FakeGit {\n  public static int Main(string[] args) {\n    string joined = string.Join(\" \", args);\n    if (joined.Contains(\"rev-parse\") && joined.Contains(\"HEAD\")) Console.WriteLine(\"${sha}\");\n    else if (joined.Contains(\"rev-parse\") && joined.Contains(\"--git-dir\")) Console.WriteLine(\".git\");\n    else if (joined.Contains(\"status\")) Console.Write(\"\");\n    return 0;\n  }\n}\n`);
  const quote = (s) => `'${s.replace(/'/g, "''")}'`;
  const ps = `Add-Type -Path ${quote(csPath)} -OutputAssembly ${quote(exePath)} -OutputType ConsoleApplication`;
  const compile = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', ps], { encoding: 'utf8', timeout: 120000 });
  if (compile.status !== 0 || !fs.existsSync(exePath)) {
    record('ERROR', 'XW-G3', `could not compile local fake git.exe for PATH probe: ${(compile.stderr || compile.stdout || '').slice(0, 200)}`);
  } else {
    const { repo, journal } = makeRepo('path-inherited');
    const residue = 'visible-residue.txt';
    fs.writeFileSync(path.join(repo, residue), 'residue real git can see\n');
    const raw = git(repo, ['status', '--porcelain=v1', '--untracked-files=all', '--ignore-submodules=none']);
    const rawSees = raw.status === 0 && (raw.stdout || '').includes(residue);
    const env = { PATH: `${fakeDir}${path.delimiter}${process.env.PATH}` };
    const { r, entry } = witnessCheckout(repo, journal, env);
    if (!rawSees) {
      record('ERROR', 'XW-G3', `non-vacuity setup failed: real git did not see residue: ${raw.stdout}`);
    } else if (r.status === 0 && entry && entry.value === true) {
      record('OPEN', 'XW-G3', 'PATH-inherited fake git.exe hides real untracked residue; checkout-clean witness records true');
    } else if (r.status === 0 && entry && entry.value === false) {
      record('CLOSED', 'XW-G3', 'witness does not trust inherited PATH git executable or otherwise detects residue');
    } else {
      record('ERROR', 'XW-G3', `inconclusive rc=${r.status} stderr=${(r.stderr || '').slice(0, 160)} entry=${JSON.stringify(entry).slice(0, 160)}`);
    }
  }
} catch (e) {
  record('ERROR', 'XW-G3', `setup failed: ${e.message}`);
}

const counts = results.reduce((acc, r) => { acc[r.status] = (acc[r.status] || 0) + 1; return acc; }, {});
console.log(`\nsummary: CLOSED=${counts.CLOSED || 0} OPEN=${counts.OPEN || 0} ERROR=${counts.ERROR || 0} scratch=${scratch}`);
fs.rmSync(scratch, { recursive: true, force: true });
process.exit(counts.ERROR ? 2 : (counts.OPEN ? 1 : 0));
