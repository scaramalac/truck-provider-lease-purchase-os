// VPK-13 L-class dotenv race probe (WIT-R2/FB-class, oracle G3 race requirement).
// Injects .env AFTER the launcher's early precondition but BEFORE its pre-spawn
// re-enumeration, by watching stdout for the phase-1 marker (probes occupy the
// window for seconds). Expect refusal with the DISTINCT pre-spawn message —
// proving the second enumeration exists and fires, not merely the early one.
// Requires VPK_REPO/VPK_GIT/VPK_PIN/VPK_PORT like vpk-10. Disposable checkout only.
// Exit: 0 pass, 1 fail, 2 inconclusive.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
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
const PORT = Number(process.env.VPK_PORT || '41300');
const OUT = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'vpk13-'));

const need = (n, v) => { if (!v) { console.log(`INCONCLUSIVE: ${n} unset`); process.exit(2); } };
need('VPK_REPO', REPO); need('VPK_GIT', GIT);
if (!fs.existsSync(LAUNCHER)) { console.log('INCONCLUSIVE: launcher absent in VPK_REPO harness'); process.exit(2); }
if (!fs.existsSync(path.join(REPO, '.next', 'BUILD_ID'))) { console.log('INCONCLUSIVE: VPK_REPO lacks .next/BUILD_ID'); process.exit(2); }

const ENV_FILE = path.join(REPO, '.env');
let injected = false;
let stdoutBuf = '';
let stderrBuf = '';

const child = spawn('node', [LAUNCHER,
  '--pin', PIN, '--port', String(PORT), '--out', path.join(OUT, 'launcher.json'),
  '--server-log', path.join(OUT, 'server.log'), '--git', GIT],
  { cwd: REPO, env: process.env, stdio: ['ignore', 'pipe', 'pipe'] });

child.stdout.on('data', (d) => {
  stdoutBuf += d.toString();
  // inject once the phase-1 marker proves the early precondition already passed
  if (!injected && stdoutBuf.includes('phase 1')) {
    injected = true;
    fs.writeFileSync(ENV_FILE, 'DATABASE_URL_SYSTEM=vpk-race-injection\n');
  }
});
child.stderr.on('data', (d) => { stderrBuf += d.toString(); });

const rc = await new Promise((res) => child.on('close', res));
// always restore — contamination must never leak into subsequent probes
try { fs.rmSync(ENV_FILE, { force: true }); } catch { /* best effort */ }

const combined = stdoutBuf + stderrBuf;
const preSpawnRefusal = /appeared before spawn/.test(combined);
const earlyRefusal = /dotenv-loadable residue present/.test(combined);
console.log(`injection-fired=${injected} rc=${rc}`);
console.log(`preSpawnRefusal=${preSpawnRefusal} earlyRefusal=${earlyRefusal}`);
console.log(combined.trim().split('\n').slice(-4).join('\n'));

// PASS requires: injection fired inside the window AND refusal occurred.
// earlyRefusal alone would mean injection landed too early to prove the race
// closure — reported honestly as a distinct outcome, not counted as race proof.
if (!injected) { console.log('VPK-13: INCONCLUSIVE — phase-1 marker never observed; injection unproven'); process.exit(2); }
const pass = rc === 2 && preSpawnRefusal;
console.log(`VPK-13: ${pass ? 'PASS' : 'FAIL'} (${pass ? 'pre-spawn re-enumeration caught injected .env' : 'expected pre-spawn refusal'})`);
process.exit(pass ? 0 : 1);
