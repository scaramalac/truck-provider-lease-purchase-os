// VPK-02 G1 negatives — measurement-environment pinning.
// Executes the SHIPPED freeze-journal.mjs bytes inside self-created fixture repos.
// Oracle G1 required negatives: GIT_CONFIG_* suppression, autocrlf fabrication,
// inherited GIT_DIR foreign-repo substitution, missing explicit executable.
// Exit: 0 all pass, 1 any fail, 2 inconclusive.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const SRC_JOURNAL = path.resolve(DIR, '../../atlas/uat-execution/harness/freeze-journal.mjs');
const SRC_LAUNCHER = path.resolve(DIR, '../../atlas/uat-execution/harness/freeze-server-launcher.mjs');
if (!fs.existsSync(SRC_JOURNAL)) { console.log('INCONCLUSIVE: harness sources not in checkout'); process.exit(2); }

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'vpk02-'));
let pass = 0, fail = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); ok ? pass++ : fail++; };
const sh = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', ...opts });

// locate a real git for FIXTURE SETUP and as the explicit --git measurement arg.
// candidates must existSync AND answer --version — MSYS-style paths from `which`
// are not real files to node's fs on Windows.
function resolveGit() {
  const candidates = [];
  for (const finder of ['where', 'which']) {
    const r = spawnSync(finder, ['git'], { encoding: 'utf8' });
    if (r.status === 0 && r.stdout) candidates.push(...r.stdout.trim().split('\n').map((s) => s.trim()).filter(Boolean));
  }
  candidates.push('git');
  for (const c of candidates) {
    const probe = c === 'git' ? spawnSync('git', ['--version'], { encoding: 'utf8' }) : spawnSync(c, ['--version'], { encoding: 'utf8' });
    if (probe.status === 0 && (c === 'git' || fs.existsSync(c))) {
      // explicitGitExe requires an existing absolute-ish path
      if (c !== 'git') return c;
    }
  }
  // last resort: 'git' bare works for fixture setup but fails --git existence check —
  // resolve via where/which already tried; report inconclusive if nothing absolute found
  return null;
}
const GIT_BIN = resolveGit();
if (!GIT_BIN) { console.log('INCONCLUSIVE: no resolvable absolute git executable'); process.exit(2); }

// build a fixture "repo" with the journal copied at canon relative depth so its
// REPO resolution lands on the fixture root. the harness copy is COMMITTED so the
// worktree can be genuinely clean; the journal file lives OUTSIDE the repo (its
// --file path is independent of REPO resolution) so it never counts as residue.
function makeFixture(name) {
  const root = path.join(TMP, name);
  const hdir = path.join(root, 'lane-evidence', 'atlas', 'uat-execution', 'harness');
  fs.mkdirSync(hdir, { recursive: true });
  fs.copyFileSync(SRC_JOURNAL, path.join(hdir, 'freeze-journal.mjs'));
  sh(GIT_BIN, ['init', '-q', root]);
  fs.writeFileSync(path.join(root, 'tracked.txt'), 'pin content\n');
  sh(GIT_BIN, ['-C', root, 'add', '-A']);
  sh(GIT_BIN, ['-C', root, '-c', 'user.email=vpk@probe', '-c', 'user.name=vpk', 'commit', '-qm', 'init']);
  const head = sh(GIT_BIN, ['-C', root, 'rev-parse', 'HEAD']).stdout.trim();
  const journalPath = path.join(TMP, `${name}-journal.json`);
  const jr = sh('node', [path.join(hdir, 'freeze-journal.mjs'), 'init', '--file', journalPath,
    '--pin', head, '--db', 'vpk', '--run-id', '12345678-1234-1234-1234-123456789abc']);
  if (jr.status !== 0) throw new Error('journal init failed: ' + jr.stderr);
  return { root, repo: root, hdir, journal: path.join(hdir, 'freeze-journal.mjs'), journalPath, head };
}

const runWitness = (fx, kind, extraEnv = {}, extraArgs = []) => {
  const env = { ...process.env, ...extraEnv };
  return sh('node', [fx.journal, 'witness', '--file', fx.journalPath, '--kind', kind, '--git', GIT_BIN, ...extraArgs], { env });
};
const stateValue = (journalPath, key) => {
  const j = JSON.parse(fs.readFileSync(journalPath, 'utf8'));
  const e = (j.entries || []).filter((x) => x.key === key).pop();
  return e ? e.value : undefined;
};
const stateObserved = (journalPath, key) => {
  const j = JSON.parse(fs.readFileSync(journalPath, 'utf8'));
  const e = (j.entries || []).filter((x) => x.key === key).pop();
  return e && e.witness ? e.witness.observed : undefined;
};

// --- A: GIT_CONFIG_* untracked suppression must not hide visible residue ---
{
  const fx = makeFixture('a-suppress');
  fs.writeFileSync(path.join(fx.repo, 'residue.txt'), 'visible residue\n');
  const r = runWitness(fx, 'checkout-clean', {
    GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'status.showUntrackedFiles', GIT_CONFIG_VALUE_0: 'no'
  });
  const v = stateValue(fx.journalPath, 'checkoutCleanAtStart');
  check('G1-A GIT_CONFIG untracked-suppression cannot green-shape checkout-clean', r.status === 0 && v === false, `witness=${v} rc=${r.status}`);
}

// --- B: GIT_CONFIG_* autocrlf fabrication must not override repo-local false ---
{
  const fx = makeFixture('b-autocrlf');
  sh(GIT_BIN, ['-C', fx.repo, 'config', 'core.autocrlf', 'false']);
  const r = runWitness(fx, 'autocrlf-input', {
    GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'core.autocrlf', GIT_CONFIG_VALUE_0: 'input'
  });
  const obs = stateObserved(fx.journalPath, 'autocrlfInputVerified');
  const cfg = obs && obs.configValue;
  check('G1-B GIT_CONFIG autocrlf fabrication cannot falsify measured config', r.status === 0 && cfg === 'false', `configValue=${cfg} rc=${r.status}`);
}

// --- C: inherited GIT_DIR foreign-repo redirection must be neutralized ---
// post-repair defense is construction (GIT_DIR absent from measurement env) PLUS
// verifyRepoIdentity. honest expectation: witness measures the INTENDED repo —
// headSha must equal the fixture head, never the foreign head, and no refusal is
// required because the hostile variable never reaches git.
{
  const fx = makeFixture('c-gitdir');
  const foreign = path.join(TMP, 'c-foreign');
  fs.mkdirSync(foreign, { recursive: true });
  sh(GIT_BIN, ['init', '-q', foreign]);
  fs.writeFileSync(path.join(foreign, 'f.txt'), 'foreign\n');
  sh(GIT_BIN, ['-C', foreign, 'add', '.']);
  sh(GIT_BIN, ['-C', foreign, '-c', 'user.email=vpk@probe', '-c', 'user.name=vpk', 'commit', '-qm', 'init']);
  const foreignHead = sh(GIT_BIN, ['-C', foreign, 'rev-parse', 'HEAD']).stdout.trim();
  const r = runWitness(fx, 'checkout-clean', { GIT_DIR: path.join(foreign, '.git') });
  const obs = stateObserved(fx.journalPath, 'checkoutCleanAtStart');
  const measured = obs && obs.headSha;
  check('G1-C inherited GIT_DIR cannot redirect measurement to foreign repo',
    r.status === 0 && measured === fx.head && measured !== foreignHead,
    `measured=${String(measured).slice(0, 8)} fixture=${fx.head.slice(0, 8)} foreign=${foreignHead.slice(0, 8)} rc=${r.status}`);
}

// --- D: missing explicit git executable refuses before measurement ---
{
  const fx = makeFixture('d-nogit');
  const r = sh('node', [fx.journal, 'witness', '--file', fx.journalPath, '--kind', 'checkout-clean']);
  check('G1-D missing explicit git executable refuses', r.status === 2 && /explicit executable/.test(r.stderr || ''), `rc=${r.status}`);
}

console.log(`VPK-02: ${pass} pass, ${fail} fail`);
fs.rmSync(TMP, { recursive: true, force: true });
process.exit(fail ? 1 : 0);
