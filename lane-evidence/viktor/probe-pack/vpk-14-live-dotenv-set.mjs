// VPK-14 L-class remaining effective-mode dotenv refusals (oracle G3/live gate 4
// completion): .env, .env.local, .env.production each must refuse the launcher
// before spawn on the production-constructed mode. Plus vpk-11 already covers
// .env.test/.env.production.local — this completes the production loadable set.
// Disposable VPK_REPO only; every case restores.
// Exit: 0 all pass, 1 any fail, 2 inconclusive.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const H = process.env.VPK_REPO
  ? path.join(process.env.VPK_REPO, 'lane-evidence', 'atlas', 'uat-execution', 'harness')
  : path.resolve(DIR, '../../atlas/uat-execution/harness');
const LAUNCHER = path.join(H, 'freeze-server-launcher.mjs');
const REPO = process.env.VPK_REPO;
const PIN = process.env.VPK_PIN;
if (!PIN || !/^[0-9a-f]{40}$/.test(PIN)) {
  console.log('REFUSE: VPK_PIN unset or not a 40-hex pin — v3 probes carry no pin default (CTO pin-target-correctness T3)');
  process.exit(2);
}
const GIT = process.env.VPK_GIT;
const PORT0 = Number(process.env.VPK_PORT || '41400');
const OUT = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'vpk14-'));

const need = (n, v) => { if (!v) { console.log(`INCONCLUSIVE: ${n} unset`); process.exit(2); } };
need('VPK_REPO', REPO); need('VPK_GIT', GIT);
if (!fs.existsSync(LAUNCHER)) { console.log('INCONCLUSIVE: launcher absent'); process.exit(2); }
if (!fs.existsSync(path.join(REPO, '.next', 'BUILD_ID'))) { console.log('INCONCLUSIVE: VPK_REPO lacks .next/BUILD_ID'); process.exit(2); }

let pass = 0, fail = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); ok ? pass++ : fail++; };
const sh = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', timeout: 300000, env: process.env, ...opts });

for (const [i, fname] of ['.env', '.env.local', '.env.production'].entries()) {
  const target = path.join(REPO, fname);
  fs.writeFileSync(target, `DATABASE_URL_SYSTEM=vpk-${fname}\n`);
  const r = sh('node', [LAUNCHER, '--pin', PIN, '--port', String(PORT0 + i), '--out', path.join(OUT, `l-${fname.replace(/\./g, '_')}.json`),
    '--server-log', path.join(OUT, `s-${i}.log`), '--git', GIT], { cwd: REPO });
  fs.rmSync(target, { force: true });
  check(`VPK-14-${fname} residue refuses launcher precondition`,
    r.status === 2 && /dotenv-loadable residue/.test(r.stderr || ''), `rc=${r.status} ${(r.stderr || '').slice(0, 110)}`);
}

// --- .env.example must NOT false-positive (non-loadable tracked example shape) ---
{
  const target = path.join(REPO, '.env.example');
  const existed = fs.existsSync(target);
  const original = existed ? fs.readFileSync(target) : null;
  fs.writeFileSync(target, '# example\nDATABASE_URL_SYSTEM=placeholder\n');
  const r = sh('node', [LAUNCHER, '--pin', PIN, '--port', String(PORT0 + 9), '--out', path.join(OUT, 'l-example.json'),
    '--server-log', path.join(OUT, 's-example.log'), '--git', GIT], { cwd: REPO });
  if (existed) fs.writeFileSync(target, original); else fs.rmSync(target, { force: true });
  // .env.example is NOT in the loadable set — launcher must proceed PAST the
  // dotenv precondition. It may still fail later (port/probe issues on a busy
  // host) — the assertion is only that refusal is NOT the dotenv gate.
  const dotenvRefused = /dotenv-loadable residue/.test(r.stderr || '');
  check('VPK-14-.env.example does not trip the dotenv gate', !dotenvRefused, `rc=${r.status} ${(r.stderr || '').slice(0, 110)}`);
  // if the launcher proceeded it spawned a real server — kill it via artifact pid
  try {
    const art = JSON.parse(fs.readFileSync(path.join(OUT, 'l-example.json'), 'utf8'));
    const pid = art.server && art.server.pid;
    if (pid) { try { process.kill(pid); } catch { /* already gone */ } }
  } catch { /* no artifact — nothing spawned */ }
}

console.log(`VPK-14: ${pass} pass, ${fail} fail`);
fs.rmSync(OUT, { recursive: true, force: true });
process.exit(fail ? 1 : 0);
