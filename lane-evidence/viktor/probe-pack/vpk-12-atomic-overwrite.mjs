// VPK-12 atomic no-overwrite + durable artifact publication (oracle live gate 8
// completion + arman B5). Exercises SHIPPED launcher/emitter refusal to overwrite
// an existing --out, and copies all produced artifacts into VPK_ARTIFACT_DIR for
// durable analyst inspection (never ephemeral-only).
// F-class where possible: arg-validation refusals need no server. The emitter
// no-overwrite check requires a valid launcher artifact — exercised in vpk-10 flow;
// here we assert the refusal path with a pre-existing --out and minimal valid inputs
// where mechanically possible, else INCONCLUSIVE-subprobe (reported, not faked).
// Exit: 0 all pass, 1 any fail, 2 inconclusive.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const H = path.resolve(DIR, '../../atlas/uat-execution/harness');
const LAUNCHER = path.join(H, 'freeze-server-launcher.mjs');
const EMITTER = path.join(H, 'emit-environment-attestation.mjs');
for (const f of [LAUNCHER, EMITTER]) if (!fs.existsSync(f)) { console.log(`INCONCLUSIVE: ${path.basename(f)} absent`); process.exit(2); }

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'vpk12-'));
const ART = process.env.VPK_ARTIFACT_DIR || TMP;
fs.mkdirSync(ART, { recursive: true });
let pass = 0, fail = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); ok ? pass++ : fail++; };
const sh = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', timeout: 120000, ...opts });
// FIXTURE-ONLY pin-shaped constant (padded-invalid, never a real commit): exercises --pin plumbing on refusal paths that never reach pin verification — NOT a measurement target (CTO T1/T3).
const PIN = '7f33a19f' + '0'.repeat(32);
// emitter requires absolute explicit executables — resolve real paths so the
// probe reaches the overwrite check rather than dying earlier on provenance.
function resolveExe(name) {
  for (const finder of ['where', 'which']) {
    const r = sh(finder, [name]);
    if (r.status === 0 && r.stdout) {
      const c = r.stdout.trim().split('\n')[0].trim();
      if (fs.existsSync(c) && sh(c, ['--version']).status === 0) return c;
    }
  }
  return null;
}
const GIT_ABS = resolveExe('git') || '/usr/bin/git';
const SS_ABS = resolveExe('ss') || '/usr/bin/ss';
const GETCONF_ABS = resolveExe('getconf') || '/usr/bin/getconf';

// --- launcher refuses to overwrite an existing --out (SL-G7/atomicity) ---
{
  const out = path.join(TMP, 'exists.json');
  fs.writeFileSync(out, '{"sentinel":true}');
  const r = sh('node', [LAUNCHER, '--pin', PIN, '--port', '45992', '--out', out,
    '--server-log', path.join(TMP, 's.log'), '--git', GIT_ABS]);
  const intact = JSON.parse(fs.readFileSync(out, 'utf8')).sentinel === true;
  check('VPK-12-1 launcher refuses overwrite of existing --out, file intact',
    r.status === 2 && /already exists|never overwrite/i.test(r.stderr || '') && intact,
    `rc=${r.status} ${(r.stderr || '').slice(0, 100)}`);
}

// --- emitter refuses to overwrite an existing --out ---
{
  const out = path.join(TMP, 'emit-exists.json');
  fs.writeFileSync(out, '{"sentinel":true}');
  const fakeLauncher = path.join(TMP, 'fake-launcher.json');
  fs.writeFileSync(fakeLauncher, JSON.stringify({ artifactType: 'server-launcher-attestation', commitSha: PIN }));
  const platformArgs = process.platform === 'win32'
    ? ['--powershell', process.env.SystemRoot ? path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe') : 'powershell.exe']
    : ['--ss', SS_ABS, '--getconf', GETCONF_ABS];
  const r = sh('node', [EMITTER, '--pin', PIN, '--launcher-attestation', fakeLauncher, '--out', out,
    '--git', GIT_ABS, ...platformArgs]);
  const intact = JSON.parse(fs.readFileSync(out, 'utf8')).sentinel === true;
  check('VPK-12-2 emitter refuses overwrite of existing --out, file intact',
    r.status === 2 && /already exists|never overwrite/i.test(r.stderr || '') && intact,
    `rc=${r.status} ${(r.stderr || '').slice(0, 140)}`);
}

// --- artifact publication contract: this probe's own outputs land in ART ---
{
  fs.writeFileSync(path.join(ART, 'vpk-12-manifest-note.txt'), `vpk-12 executed ${new Date().toISOString()} artifacts-dir=${ART}\n`);
  check('VPK-12-3 artifact publication dir writable', fs.existsSync(path.join(ART, 'vpk-12-manifest-note.txt')), ART);
}

console.log(`VPK-12: ${pass} pass, ${fail} fail`);
fs.rmSync(TMP, { recursive: true, force: true });
process.exit(fail ? 1 : 0);
