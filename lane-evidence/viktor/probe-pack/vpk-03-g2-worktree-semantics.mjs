// VPK-03 G2 negatives — exact-worktree semantics of the checkout-clean witness.
// Executes SHIPPED freeze-journal.mjs bytes in self-created fixture repos.
// Oracle G2 required negatives: visible residue false; ignored non-whitelisted
// residue false; .env hidden by .gitignore false; wrong HEAD/pin false;
// clean fixture positive true (non-vacuity).
// Exit: 0 all pass, 1 any fail, 2 inconclusive.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const SRC_JOURNAL = path.resolve(DIR, '../../atlas/uat-execution/harness/freeze-journal.mjs');
if (!fs.existsSync(SRC_JOURNAL)) { console.log('INCONCLUSIVE: harness source not in checkout'); process.exit(2); }

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'vpk03-'));
let pass = 0, fail = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); ok ? pass++ : fail++; };
const sh = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', ...opts });

function resolveGit() {
  const candidates = [];
  for (const finder of ['where', 'which']) {
    const r = spawnSync(finder, ['git'], { encoding: 'utf8' });
    if (r.status === 0 && r.stdout) candidates.push(...r.stdout.trim().split('\n').map((s) => s.trim()).filter(Boolean));
  }
  for (const c of candidates) {
    if (fs.existsSync(c) && spawnSync(c, ['--version'], { encoding: 'utf8' }).status === 0) return c;
  }
  return null;
}
const GIT_BIN = resolveGit();
if (!GIT_BIN) { console.log('INCONCLUSIVE: no resolvable absolute git executable'); process.exit(2); }

function makeFixture(name, { gitignore = null, extraCommit = null } = {}) {
  const root = path.join(TMP, name);
  const hdir = path.join(root, 'lane-evidence', 'atlas', 'uat-execution', 'harness');
  fs.mkdirSync(hdir, { recursive: true });
  fs.copyFileSync(SRC_JOURNAL, path.join(hdir, 'freeze-journal.mjs'));
  fs.mkdirSync(path.join(root, 'scratch'), { recursive: true }); // whitelisted residue dir exists empty
  if (gitignore !== null) fs.writeFileSync(path.join(root, '.gitignore'), gitignore);
  if (extraCommit) fs.writeFileSync(path.join(root, extraCommit.name), extraCommit.content);
  sh(GIT_BIN, ['init', '-q', root]);
  sh(GIT_BIN, ['-C', root, 'add', '-A']);
  sh(GIT_BIN, ['-C', root, '-c', 'user.email=vpk@probe', '-c', 'user.name=vpk', 'commit', '-qm', 'init']);
  const head = sh(GIT_BIN, ['-C', root, 'rev-parse', 'HEAD']).stdout.trim();
  const journalPath = path.join(TMP, `${name}-journal.json`);
  const jr = sh('node', [path.join(hdir, 'freeze-journal.mjs'), 'init', '--file', journalPath,
    '--pin', head, '--db', 'vpk', '--run-id', '12345678-1234-1234-1234-123456789abc']);
  if (jr.status !== 0) throw new Error('journal init failed: ' + jr.stderr);
  return { root, journal: path.join(hdir, 'freeze-journal.mjs'), journalPath, head };
}

const witnessClean = (fx, pinOverride = null, env = {}) => {
  const jp = pinOverride
    ? (() => { // re-init journal bound to a different pin
        const p = fx.journalPath + '.alt';
        sh('node', [fx.journal, 'init', '--file', p, '--pin', pinOverride, '--db', 'vpk', '--run-id', '12345678-1234-1234-1234-123456789abc']);
        return p;
      })()
    : fx.journalPath;
  const r = sh('node', [fx.journal, 'witness', '--file', jp, '--kind', 'checkout-clean', '--git', GIT_BIN], { env: { ...process.env, ...env } });
  const j = JSON.parse(fs.readFileSync(jp, 'utf8'));
  const e = (j.entries || []).filter((x) => x.key === 'checkoutCleanAtStart').pop();
  return { rc: r.status, value: e ? e.value : undefined, observed: e && e.witness ? e.witness.observed : undefined };
};

// --- positive control: genuinely clean fixture witnesses true (non-vacuity) ---
{
  const fx = makeFixture('clean');
  const r = witnessClean(fx);
  check('G2-0 clean fixture witnesses checkoutCleanAtStart=true', r.rc === 0 && r.value === true, `value=${r.value} rc=${r.rc}`);
}

// --- visible untracked residue must witness false ---
{
  const fx = makeFixture('visible');
  fs.writeFileSync(path.join(fx.root, 'residue.txt'), 'visible\n');
  const r = witnessClean(fx);
  check('G2-1 visible untracked residue witnesses false', r.rc === 0 && r.value === false, `value=${r.value}`);
}

// --- ignored non-whitelisted residue must witness false (WIT-R4) ---
{
  const fx = makeFixture('ignored', { gitignore: '*.log\n' });
  fs.writeFileSync(path.join(fx.root, 'hidden.log'), 'ignored residue\n');
  const r = witnessClean(fx);
  const nonWhite = r.observed && r.observed.nonWhitelistedResidueCount;
  check('G2-2 ignored non-whitelisted residue witnesses false', r.rc === 0 && r.value === false, `value=${r.value} nonWhitelisted=${nonWhite}`);
}

// --- .env hidden by .gitignore must witness false (dotenv residue) ---
{
  const fx = makeFixture('dotenv', { gitignore: '.env\n' });
  fs.writeFileSync(path.join(fx.root, '.env'), 'DATABASE_URL_SYSTEM=x\n');
  const r = witnessClean(fx);
  check('G2-3 gitignored .env witnesses false via dotenv enumeration', r.rc === 0 && r.value === false, `value=${r.value} dotenv=${JSON.stringify(r.observed && r.observed.dotenvLoadableResidue)}`);
}

// --- HEAD != journal pin must witness false (WIT-R3) ---
{
  const fx = makeFixture('pinmismatch');
  const other = '0'.repeat(40);
  const r = witnessClean(fx, other);
  check('G2-4 HEAD/pin mismatch witnesses false', r.rc === 0 && r.value === false && r.observed && r.observed.headBindsToPin === false, `value=${r.value} binds=${r.observed && r.observed.headBindsToPin}`);
}

// --- whitelisted residue (node_modules) must NOT false-positive ---
{
  const fx = makeFixture('whitelist', { gitignore: 'node_modules/\n' });
  fs.mkdirSync(path.join(fx.root, 'node_modules', 'pkg'), { recursive: true });
  fs.writeFileSync(path.join(fx.root, 'node_modules', 'pkg', 'index.js'), 'x\n');
  const r = witnessClean(fx);
  check('G2-5 whitelisted node_modules residue does not false-positive', r.rc === 0 && r.value === true, `value=${r.value}`);
}

console.log(`VPK-03: ${pass} pass, ${fail} fail`);
fs.rmSync(TMP, { recursive: true, force: true });
process.exit(fail ? 1 : 0);
