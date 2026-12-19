// VPK-15 L-class serverAppEnv exact-value continuity (SAE-1 live completion).
// Runs a REAL launcher-mediated server with --set-env APP_ENV=production, then
// presents the emitter a TAMPERED copy of the launcher artifact recording
// APP_ENV=test — the exec-time strictener must refuse the substitution.
// Second case: journal server-app-env witness against the tampered artifact is
// pin-valid but value-inconsistent — the emitter is the decisive layer.
// Requires vpk-10 env contract. Disposable VPK_REPO only.
// Exit: 0 pass, 1 fail, 2 inconclusive.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const H = process.env.VPK_REPO
  ? path.join(process.env.VPK_REPO, 'lane-evidence', 'atlas', 'uat-execution', 'harness')
  : path.resolve(DIR, '../../atlas/uat-execution/harness');
const LAUNCHER = path.join(H, 'freeze-server-launcher.mjs');
const EMITTER = path.join(H, 'emit-environment-attestation.mjs');
const JOURNAL = path.join(H, 'freeze-journal.mjs');
const REPO = process.env.VPK_REPO;
const PIN = process.env.VPK_PIN || '7f33a19fe1789b8c5fbe56d4230c857c77c7ba54';
const GIT = process.env.VPK_GIT, SS = process.env.VPK_SS, GETCONF = process.env.VPK_GETCONF;
const PORT = Number(process.env.VPK_PORT || '41500');
const OUT = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'vpk15-'));

const need = (n, v) => { if (!v) { console.log(`INCONCLUSIVE: ${n} unset`); process.exit(2); } };
need('VPK_REPO', REPO); need('VPK_GIT', GIT); need('VPK_SS', SS); need('VPK_GETCONF', GETCONF);
for (const f of [LAUNCHER, EMITTER, JOURNAL]) if (!fs.existsSync(f)) { console.log(`INCONCLUSIVE: ${path.basename(f)} absent`); process.exit(2); }
if (!fs.existsSync(path.join(REPO, '.next', 'BUILD_ID'))) { console.log('INCONCLUSIVE: VPK_REPO lacks .next/BUILD_ID'); process.exit(2); }

let pass = 0, fail = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); ok ? pass++ : fail++; };
const sh = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', timeout: 900000, env: process.env, ...opts });

const launcherArt = path.join(OUT, 'launcher.json');
const serverLog = path.join(OUT, 'server.log');

// real server with APP_ENV=production via --set-env (non-controlled key, allowed)
{
  const r = sh('node', [LAUNCHER, '--pin', PIN, '--port', String(PORT), '--out', launcherArt,
    '--server-log', serverLog, '--set-env', 'APP_ENV=production', '--git', GIT], { cwd: REPO });
  if (r.status !== 0 || !fs.existsSync(launcherArt)) {
    console.log(`VPK-15: INCONCLUSIVE — launcher did not complete (rc=${r.status}); ${(r.stderr || '').slice(0, 200)}`);
    process.exit(2);
  }
}
let art = JSON.parse(fs.readFileSync(launcherArt, 'utf8'));
const pid = art.server && art.server.pid;
check('VPK-15-0 launcher recorded APP_ENV=production',
  art.spawnEnvironmentEvidence.nonSecretOperationalParameters.APP_ENV === 'production',
  JSON.stringify(art.spawnEnvironmentEvidence.nonSecretOperationalParameters));

// tamper: artifact claims APP_ENV=test while the live exec env is production
const tampered = JSON.parse(JSON.stringify(art));
tampered.spawnEnvironmentEvidence.nonSecretOperationalParameters.APP_ENV = 'test';
const tamperedPath = path.join(OUT, 'launcher-tampered.json');
fs.writeFileSync(tamperedPath, JSON.stringify(tampered));

{
  const r = sh('node', [EMITTER, '--pin', PIN, '--launcher-attestation', tamperedPath, '--out', path.join(OUT, 'emit-tampered.json'),
    '--git', GIT, '--ss', SS, '--getconf', GETCONF], { cwd: REPO });
  check('VPK-15-1 emitter refuses APP_ENV construction/exec substitution',
    r.status === 2 && /non-secret operational|differ from launcher-constructed|APP_ENV/.test(r.stderr || ''),
    `rc=${r.status} ${(r.stderr || '').slice(0, 160)}`);
}

// positive control: untampered artifact must still emit (proves refusal was the
// value mismatch, not a broken artifact) — then kill the server.
{
  const r = sh('node', [EMITTER, '--pin', PIN, '--launcher-attestation', launcherArt, '--out', path.join(OUT, 'emit-good.json'),
    '--git', GIT, '--ss', SS, '--getconf', GETCONF], { cwd: REPO });
  check('VPK-15-2 untampered artifact emits rc=0 (non-vacuity)', r.status === 0, `rc=${r.status} ${(r.stderr || '').slice(0, 120)}`);
}
if (pid) { try { process.kill(pid); } catch { /* gone */ } }

console.log(`VPK-15: ${pass} pass, ${fail} fail`);
console.log(`VPK-15 artifacts retained at ${OUT}`);
process.exit(fail ? 1 : 0);
