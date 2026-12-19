// VPK-11 L-class live refusals — oracle live gates 3-8 on a disposable pin checkout.
// Each case mutates VPK_REPO transiently and MUST restore it; a case that cannot
// restore reports INCONCLUSIVE rather than leaving contamination.
// Requires same env contract as vpk-10 plus VPK_PIN. Run AFTER vpk-10 or on a
// second disposable checkout — server port uses VPK_PORT+100+i.
// Exit: 0 all pass, 1 any fail, 2 inconclusive.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
// harness resolves INSIDE VPK_REPO - the supplemented pin-checkout copy is what
// run-2 uses; the canon checkout copy is fallback for byte-reference only.
const H = process.env.VPK_REPO
  ? path.join(process.env.VPK_REPO, 'lane-evidence', 'atlas', 'uat-execution', 'harness')
  : path.resolve(DIR, '../../atlas/uat-execution/harness');
const JOURNAL = path.join(H, 'freeze-journal.mjs');
const LAUNCHER = path.join(H, 'freeze-server-launcher.mjs');
const REPO = process.env.VPK_REPO;
const PIN = process.env.VPK_PIN;
if (!PIN || !/^[0-9a-f]{40}$/.test(PIN)) {
  console.log('REFUSE: VPK_PIN unset or not a 40-hex pin — v3 probes carry no pin default (CTO pin-target-correctness T3)');
  process.exit(2);
}
const GIT = process.env.VPK_GIT;
const PORT0 = Number(process.env.VPK_PORT || '41200');
const OUT = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'vpk11-'));

const need = (n, v) => { if (!v) { console.log(`INCONCLUSIVE: ${n} unset`); process.exit(2); } };
need('VPK_REPO', REPO); need('VPK_GIT', GIT);
for (const f of [JOURNAL, LAUNCHER]) if (!fs.existsSync(f)) { console.log(`INCONCLUSIVE: ${path.basename(f)} absent`); process.exit(2); }
if (!fs.existsSync(path.join(REPO, '.next', 'BUILD_ID'))) { console.log('INCONCLUSIVE: VPK_REPO lacks .next/BUILD_ID'); process.exit(2); }

let pass = 0, fail = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); ok ? pass++ : fail++; };
const sh = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', timeout: 900000, env: process.env, ...opts });
const journalFor = (name, pin = PIN) => {
  const jp = path.join(OUT, `${name}.json`);
  const r = sh('node', [JOURNAL, 'init', '--file', jp, '--pin', pin, '--db', 'vpk', '--run-id', '12345678-1234-1234-1234-123456789abc']);
  if (r.status !== 0) throw new Error('journal init: ' + r.stderr);
  return jp;
};
const restore = (rel) => { const p = path.join(REPO, rel); if (fs.existsSync(p)) fs.rmSync(p, { force: true }); };

// --- gate 3: visible worktree residue -> checkout-clean witness false ---
{
  const jp = journalFor('residue');
  fs.writeFileSync(path.join(REPO, 'vpk-residue.tmp'), 'probe residue\n');
  const r = sh('node', [JOURNAL, 'witness', '--file', jp, '--kind', 'checkout-clean', '--git', GIT], { cwd: REPO });
  restore('vpk-residue.tmp');
  const j = JSON.parse(fs.readFileSync(jp, 'utf8'));
  const e = (j.entries || []).filter((x) => x.key === 'checkoutCleanAtStart').pop();
  check('L11-3 visible residue witnesses checkoutCleanAtStart=false', r.status === 0 && e && e.value === false, `value=${e && e.value}`);
}

// --- gate 4a: .env.test residue -> launcher refuses at dotenv precondition ---
{
  fs.writeFileSync(path.join(REPO, '.env.test'), 'DATABASE_URL_SYSTEM=probe\n');
  const r = sh('node', [LAUNCHER, '--pin', PIN, '--port', String(PORT0), '--out', path.join(OUT, 'l-envtest.json'),
    '--server-log', path.join(OUT, 's-envtest.log'), '--git', GIT], { cwd: REPO });
  restore('.env.test');
  check('L11-4a .env.test residue refuses launcher before spawn', r.status === 2 && /dotenv-loadable residue/.test(r.stderr || ''), `rc=${r.status} ${(r.stderr || '').slice(0, 120)}`);
}

// --- gate 4b: .env.production.local residue -> same refusal ---
{
  fs.writeFileSync(path.join(REPO, '.env.production.local'), 'X=1\n');
  const r = sh('node', [LAUNCHER, '--pin', PIN, '--port', String(PORT0 + 1), '--out', path.join(OUT, 'l-envprod.json'),
    '--server-log', path.join(OUT, 's-envprod.log'), '--git', GIT], { cwd: REPO });
  restore('.env.production.local');
  check('L11-4b .env.production.local residue refuses launcher', r.status === 2 && /dotenv-loadable residue/.test(r.stderr || ''), `rc=${r.status}`);
}

// --- gate 5: NODE_ENV=test override is construction-impossible live ---
{
  const r = sh('node', [LAUNCHER, '--pin', PIN, '--port', String(PORT0 + 2), '--out', path.join(OUT, 'l-nodeenv.json'),
    '--server-log', path.join(OUT, 's-nodeenv.log'), '--set-env', 'NODE_ENV=test', '--git', GIT], { cwd: REPO });
  check('L11-5 --set-env NODE_ENV=test refused live', r.status === 2 && /NODE_ENV refused/.test(r.stderr || ''), `rc=${r.status}`);
}

// --- gate 6: inherited GIT_DIR foreign-repo cannot redirect journal measurement ---
{
  const foreign = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'vpk11-foreign-'));
  sh(GIT, ['init', '-q', foreign]);
  fs.writeFileSync(path.join(foreign, 'f'), 'x\n');
  sh(GIT, ['-C', foreign, 'add', '.']);
  sh(GIT, ['-C', foreign, '-c', 'user.email=v@p', '-c', 'user.name=v', 'commit', '-qm', 'i']);
  const jp = journalFor('gitdir');
  const r = sh('node', [JOURNAL, 'witness', '--file', jp, '--kind', 'checkout-clean', '--git', GIT],
    { cwd: REPO, env: { ...process.env, GIT_DIR: path.join(foreign, '.git') } });
  const j = JSON.parse(fs.readFileSync(jp, 'utf8'));
  const e = (j.entries || []).filter((x) => x.key === 'checkoutCleanAtStart').pop();
  const measured = e && e.witness && e.witness.observed && e.witness.observed.headSha;
  const head = sh(GIT, ['-C', REPO, 'rev-parse', 'HEAD']).stdout.trim();
  check('L11-6 GIT_DIR substitution measures intended repo HEAD', r.status === 0 && measured === head, `measured=${String(measured).slice(0, 12)} head=${head.slice(0, 12)}`);
  fs.rmSync(foreign, { recursive: true, force: true });
}

// --- gate 7: serverAppEnv without launcher attestation refuses live ---
{
  const jp = journalFor('sae');
  const r = sh('node', [JOURNAL, 'witness', '--file', jp, '--kind', 'server-app-env'], { cwd: REPO, env: { ...process.env, APP_ENV: 'test' } });
  check('L11-7 server-app-env without attestation refuses live', r.status === 2 && /requires --launcher-attestation/.test(r.stderr || ''), `rc=${r.status}`);
}

// --- gate 8: journal hash-chain verifies after real witness appends ---
{
  const jp = journalFor('chain');
  sh('node', [JOURNAL, 'witness', '--file', jp, '--kind', 'checkout-clean', '--git', GIT], { cwd: REPO });
  const r = sh('node', [JOURNAL, 'verify', '--file', jp], { cwd: REPO });
  const ok = r.status === 0 && /chainIntact":\s*true/.test(r.stdout || '');
  check('L11-8 journal hash-chain verifies intact after witness append', ok, `rc=${r.status} ${(r.stdout || '').slice(0, 120)}`);
}

console.log(`VPK-11: ${pass} pass, ${fail} fail`);
console.log(`VPK-11 artifacts retained at ${OUT}`);
process.exit(fail ? 1 : 0);
