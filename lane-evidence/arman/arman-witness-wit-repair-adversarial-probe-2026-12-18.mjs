#!/usr/bin/env node
// Arman adversarial probe for the WIT-F1/F2/F3 witness repair, exact shipped bytes.
// Creates disposable git repositories in OS temp and invokes copied exact freeze-journal
// bytes from their correct harness-relative depth. Never mutates the canon checkout.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CANON = path.resolve(HERE, '..', '..');
const SRC = path.join(CANON, 'lane-evidence', 'atlas', 'uat-execution', 'harness', 'freeze-journal.mjs');
const sourceBytes = fs.readFileSync(SRC);
const sourceSha256 = crypto.createHash('sha256').update(sourceBytes).digest('hex');
const gitExe = process.platform === 'win32' ? 'C:\\Program Files\\Git\\cmd\\git.exe' : '/usr/bin/git';
if (!fs.existsSync(gitExe)) throw new Error(`git executable not found at ${gitExe}`);

function runGit(argv, cwd, extraEnv = {}) {
  const r = spawnSync(gitExe, argv, { cwd, encoding: 'utf8', timeout: 30000, env: { ...process.env, ...extraEnv } });
  if (r.status !== 0) throw new Error(`git ${argv.join(' ')} failed in ${cwd}: ${(r.stderr || '').slice(0, 300)}`);
  return (r.stdout || '').trim();
}

function setupRepo({ gitignore = '', postCommitFiles = {}, coreAutocrlf = 'false' } = {}) {
  const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), 'arman-wit-repair-probe-'));
  const root = path.join(sandbox, 'repo');
  const harness = path.join(root, 'lane-evidence', 'atlas', 'uat-execution', 'harness');
  fs.mkdirSync(harness, { recursive: true });
  const journalScript = path.join(harness, 'freeze-journal.mjs');
  fs.writeFileSync(journalScript, sourceBytes);
  fs.writeFileSync(path.join(root, 'tracked.txt'), 'tracked\n');
  if (gitignore) fs.writeFileSync(path.join(root, '.gitignore'), gitignore);
  runGit(['init', '-q'], root);
  runGit(['config', 'user.email', 'arman-probe@example.invalid'], root);
  runGit(['config', 'user.name', 'arman-probe'], root);
  runGit(['config', 'core.autocrlf', coreAutocrlf], root);
  runGit(['add', '.'], root);
  runGit(['commit', '-qm', 'fixture'], root);
  const head = runGit(['rev-parse', 'HEAD'], root);
  for (const [rel, content] of Object.entries(postCommitFiles)) {
    const abs = path.join(root, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content);
  }
  return { sandbox, root, journalScript, head };
}

function invokeNode(script, argv, cwd, extraEnv = {}) {
  return spawnSync(process.execPath, [script, ...argv], {
    cwd,
    encoding: 'utf8',
    timeout: 30000,
    env: { ...process.env, ...extraEnv }
  });
}

function initJournal(script, journalFile, pin, cwd) {
  const r = invokeNode(script, ['init', '--file', journalFile, '--pin', pin, '--db', 'probe_db', '--run-id', crypto.randomUUID()], cwd);
  return { status: r.status, stdout: r.stdout, stderr: r.stderr };
}

function witness(script, journalFile, kind, cwd, { git = true, extraEnv = {} } = {}) {
  const argv = ['witness', '--file', journalFile, '--kind', kind];
  if (git) argv.push('--git', gitExe);
  const r = invokeNode(script, argv, cwd, extraEnv);
  let entry = null;
  let chain = null;
  if (fs.existsSync(journalFile)) {
    try {
      const j = JSON.parse(fs.readFileSync(journalFile, 'utf8'));
      entry = (j.entries || [])[j.entries.length - 1] || null;
      chain = j;
    } catch { entry = null; }
  }
  return { status: r.status, stdout: (r.stdout || '').trim(), stderr: (r.stderr || '').trim(), entry, journalPin: chain?.pin || null };
}

function checkoutScenario(name, opts = {}, invokeOpts = {}, pinOverride = null) {
  const fx = setupRepo(opts);
  const journalFile = path.join(fx.sandbox, `${name}.json`);
  const pin = pinOverride || fx.head;
  const init = initJournal(fx.journalScript, journalFile, pin, fx.root);
  const wit = init.status === 0 ? witness(fx.journalScript, journalFile, 'checkout-clean', fx.root, invokeOpts) : null;
  const realStatus = runGit(['status', '--porcelain'], fx.root);
  const localConfig = runGit(['config', 'core.autocrlf'], fx.root).trim();
  return {
    name,
    sandbox: fx.sandbox,
    head: fx.head,
    journalPin: pin,
    initStatus: init.status,
    witnessStatus: wit?.status ?? null,
    witnessStderr: wit?.stderr?.slice(0, 240) || '',
    witnessedValue: wit?.entry?.value ?? null,
    observed: wit?.entry?.witness?.observed || null,
    realGitStatusPorcelain: realStatus,
    repoLocalAutocrlf: localConfig,
    filesystem: {
      envLoadablePresent: ['.env', '.env.local', '.env.production', '.env.production.local'].filter((f) => fs.existsSync(path.join(fx.root, f))),
      residueTxtPresent: fs.existsSync(path.join(fx.root, 'residue.txt')),
      hiddenLogPresent: fs.existsSync(path.join(fx.root, 'hidden.log'))
    }
  };
}

const results = [];
function record(name, objective, outcome, details) {
  results.push({ name, objective, outcome, details });
}

// Positive control: genuinely clean exact checkout should witness true with explicit real git.
{
  const d = checkoutScenario('baseline-clean');
  record('baseline-clean', 'clean checkout witnesses true', d.witnessedValue === true ? 'PASS' : 'FAIL', d);
}

// Negative control: ordinary visible untracked residue must witness false.
{
  const d = checkoutScenario('visible-residue', { postCommitFiles: { 'residue.txt': 'residue\n' } });
  record('visible-residue-refuses', 'visible untracked residue witnesses false', d.witnessedValue === false ? 'PASS' : 'FAIL', d);
}

// WIT-F3 positive closure: every exact production-loadable dotenv member must witness false.
for (const f of ['.env', '.env.local', '.env.production', '.env.production.local']) {
  const d = checkoutScenario(`dotenv-${f}`, { postCommitFiles: { [f]: 'DATABASE_URL_SYSTEM=probe\n' } });
  record(`dotenv-${f}-refuses`, `${f} residue witnesses false`, d.witnessedValue === false && d.observed?.dotenvLoadableResidue?.includes(f) ? 'PASS' : 'FAIL', d);
}

// Ambient refusal closure: no --git must refuse before any ambient PATH git can be used.
{
  const fx = setupRepo();
  const journalFile = path.join(fx.sandbox, 'ambient-refusal.json');
  initJournal(fx.journalScript, journalFile, fx.head, fx.root);
  const wit = witness(fx.journalScript, journalFile, 'checkout-clean', fx.root, { git: false });
  record('ambient-git-refusal', 'witness without --git refuses nonzero', wit.status !== 0 && /requires --git or UAT_GIT_BIN/.test(wit.stderr) ? 'PASS' : 'FAIL', {
    sandbox: fx.sandbox, status: wit.status, stderr: wit.stderr.slice(0, 240), witnessedEntry: wit.entry
  });
}

// Adversarial residual: ignored non-dotenv residue is inventoried but checkoutCleanAtStart still true.
{
  const d = checkoutScenario('ignored-hidden-log', {
    gitignore: '*.log\n',
    postCommitFiles: { 'hidden.log': 'hidden residue\n' }
  });
  const inventory = d.observed?.ignoredResidueInventory || [];
  record('ignored-residue-truth-value', 'exact-worktree truth should not be true while ignored residue exists', d.witnessedValue === false ? 'PASS' : 'FAIL', {
    ...d,
    interpretation: d.witnessedValue === true
      ? `witness true despite hidden.log; inventory=${JSON.stringify(inventory)}`
      : 'witness false as exact-worktree doctrine requires'
  });
}

// Critical adversarial residual: git config injected through inherited environment hides visible untracked residue.
{
  const envInjection = {
    GIT_CONFIG_COUNT: '1',
    GIT_CONFIG_KEY_0: 'status.showUntrackedFiles',
    GIT_CONFIG_VALUE_0: 'no'
  };
  const d = checkoutScenario('git-env-status-injection', { postCommitFiles: { 'residue.txt': 'residue\n' } }, { extraEnv: envInjection });
  record('git-env-config-hides-untracked', 'inherited GIT_CONFIG_* must not be able to hide residue', d.witnessedValue === false ? 'PASS' : 'FAIL', {
    ...d,
    injectedEnv: envInjection,
    interpretation: d.witnessedValue === true
      ? 'explicit real git executed, but inherited git environment config suppressed untracked residue; witness true while residue.txt exists'
      : 'witness false; environment injection did not alter measurement'
  });
}

// Critical adversarial residual: inherited git config can fabricate core.autocrlf=input over the real repo-local value.
{
  const fx = setupRepo({ coreAutocrlf: 'false' });
  const journalFile = path.join(fx.sandbox, 'autocrlf-env-injection.json');
  initJournal(fx.journalScript, journalFile, fx.head, fx.root);
  const envInjection = {
    GIT_CONFIG_COUNT: '1',
    GIT_CONFIG_KEY_0: 'core.autocrlf',
    GIT_CONFIG_VALUE_0: 'input'
  };
  const wit = witness(fx.journalScript, journalFile, 'autocrlf-input', fx.root, { extraEnv: envInjection });
  const actualConfig = runGit(['config', 'core.autocrlf'], fx.root);
  const observedConfig = wit.entry?.witness?.observed?.configValue || null;
  record('git-env-config-fabricates-autocrlf', 'inherited GIT_CONFIG_* must not fabricate autocrlf=input', wit.entry?.value === false ? 'PASS' : 'FAIL', {
    sandbox: fx.sandbox,
    witnessStatus: wit.status,
    witnessedValue: wit.entry?.value ?? null,
    actualRepoLocalAutocrlf: actualConfig,
    witnessObservedConfigValue: observedConfig,
    injectedEnv: envInjection,
    stderr: wit.stderr.slice(0, 240),
    interpretation: wit.entry?.value === true
      ? `witness true with observed '${observedConfig}' while real repo-local value is '${actualConfig}'`
      : 'witness false; fabrication resisted'
  });
}

// Binding residual: checkout-clean records HEAD but never compares it to journal pin.
{
  const zeroPin = '0'.repeat(40);
  const d = checkoutScenario('pin-head-mismatch', {}, {}, zeroPin);
  record('checkout-clean-pin-binding', 'checkout-clean must refuse/false when HEAD differs from journal pin', d.witnessedValue === false || d.witnessStatus !== 0 ? 'PASS' : 'FAIL', {
    ...d,
    interpretation: d.witnessedValue === true
      ? `witness true although journal pin ${zeroPin} != HEAD ${d.head}`
      : 'pin mismatch refused or false'
  });
}

const output = {
  generatedAt: new Date().toISOString(),
  probe: 'arman WIT-F1/F2/F3 repair adversarial probe — exact copied freeze-journal bytes',
  platform: process.platform,
  node: process.version,
  source: 'lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs',
  sourceSha256,
  gitExe,
  results,
  passCount: results.filter((r) => r.outcome === 'PASS').length,
  failCount: results.filter((r) => r.outcome === 'FAIL').length
};
const outPath = path.join(HERE, 'arman-witness-wit-repair-adversarial-probe-output-2026-12-18.json');
fs.writeFileSync(outPath, JSON.stringify(output, null, 1));
console.log(JSON.stringify({ passCount: output.passCount, failCount: output.failCount, outPath, sourceSha256 }, null, 1));
