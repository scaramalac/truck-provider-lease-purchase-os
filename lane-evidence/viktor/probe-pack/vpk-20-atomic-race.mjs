// VPK-20 atomic-publication race injector — pack revision v4.1 (D-D requirement,
// CTO vpk-v4-scope-adjudication §2). Dynamically exercises the emitter's atomic
// no-overwrite publication path that vpk-12 only probed via the existsSync
// precheck: TWO concurrent emitter invocations target the SAME --out against one
// live launcher-attested server. Exactly one may win; the loser must refuse;
// the published artifact must be a single coherent attestation bound to pin+pid.
// Requires vpk-16 env contract (VPK_REPO/VPK_PIN/VPK_GIT/VPK_SS/VPK_GETCONF/
// VPK_PORT/VPK_ARTIFACT_DIR). Disposable VPK_REPO only.
// Exit: 0 pass, 1 fail, 2 inconclusive.
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const H = process.env.VPK_REPO
  ? path.join(process.env.VPK_REPO, 'lane-evidence', 'atlas', 'uat-execution', 'harness')
  : path.resolve(DIR, '../../atlas/uat-execution/harness');
const LAUNCHER = path.join(H, 'freeze-server-launcher.mjs');
const EMITTER = path.join(H, 'emit-environment-attestation.mjs');
const REPO = process.env.VPK_REPO;
const PIN = process.env.VPK_PIN;
if (!PIN || !/^[0-9a-f]{40}$/.test(PIN)) {
  console.log('REFUSE: VPK_PIN unset or not a 40-hex pin — v4 probes carry no pin default (CTO T3)');
  process.exit(2);
}
const GIT = process.env.VPK_GIT, SS = process.env.VPK_SS, GETCONF = process.env.VPK_GETCONF;
const PORT = Number(process.env.VPK_PORT || '41700');
const OUT = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'vpk20-'));
// V41-F2 repair: durability is structural — refuse-inconclusive when unset,
// identical to vpk-19 (ephemeral-only artifact publication is the V18-R1 class).
const ART = process.env.VPK_ARTIFACT_DIR;
if (!ART) { console.log('INCONCLUSIVE: VPK_ARTIFACT_DIR unset — v4.1 durability is structural, not opt-in (V18-R1/D-C)'); process.exit(2); }
fs.mkdirSync(ART, { recursive: true });

const need = (n, v) => { if (!v) { console.log(`INCONCLUSIVE: ${n} unset`); process.exit(2); } };
need('VPK_REPO', REPO); need('VPK_GIT', GIT); need('VPK_SS', SS); need('VPK_GETCONF', GETCONF);
for (const f of [LAUNCHER, EMITTER]) if (!fs.existsSync(f)) { console.log(`INCONCLUSIVE: ${path.basename(f)} absent`); process.exit(2); }
if (!fs.existsSync(path.join(REPO, '.next', 'BUILD_ID'))) { console.log('INCONCLUSIVE: VPK_REPO lacks .next/BUILD_ID'); process.exit(2); }

// Run-2 env shape (identical contract to vpk-10/16 — synthetic dev-only values).
const RUN2_ENV = {
  APP_ENV: process.env.VPK_RUN2_APP_ENV || 'test',
  DATABASE_URL: process.env.VPK_RUN2_DATABASE_URL || 'postgresql://vpk_synthetic_dev_only:synthetic-only@127.0.0.1:1/vpk_dev',
  DATABASE_URL_ANONYMOUS: process.env.VPK_RUN2_DATABASE_URL_ANONYMOUS || 'postgresql://vpk_synthetic_dev_only:synthetic-only@127.0.0.1:1/vpk_dev_anon',
  DATABASE_URL_CONTRACTOR: process.env.VPK_RUN2_DATABASE_URL_CONTRACTOR || 'postgresql://vpk_synthetic_dev_only:synthetic-only@127.0.0.1:1/vpk_dev_contractor',
  DATABASE_URL_MANAGEMENT: process.env.VPK_RUN2_DATABASE_URL_MANAGEMENT || 'postgresql://vpk_synthetic_dev_only:synthetic-only@127.0.0.1:1/vpk_dev_mgmt',
  AUTH_SECRET: process.env.VPK_RUN2_AUTH_SECRET || 'vpk-synthetic-dev-only-not-a-credential-000000000000000000000000',
};
const run2SetEnvArgs = () => Object.entries(RUN2_ENV).flatMap(([k, v]) => ['--set-env', `${k}=${v}`]);

let pass = 0, fail = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); ok ? pass++ : fail++; };
// V41-O2 repair: scrubbed child env — same allowlist doctrine as vpk-19.
// Ambient NODE_ENV/APP_ENV/DATABASE_*/AUTH_SECRET must never leak into the
// measured spawn surface; the run-2 shape arrives exclusively via --set-env.
const childEnv = {};
for (const key of ['PATH', 'HOME', 'TMPDIR', 'TEMP', 'TMP', 'LANG', 'LC_ALL', 'LC_CTYPE',
  'SystemRoot', 'SYSTEMROOT', 'WINDIR', 'USERPROFILE', 'COMSPEC', 'SYSTEMDRIVE',
  'PATHEXT', 'OS', 'PROCESSOR_ARCHITECTURE']) {
  if (process.env[key]) childEnv[key] = process.env[key];
}
const sh = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', timeout: 900000, env: childEnv, ...opts });

const launcherArt = path.join(OUT, 'launcher.json');
const emitOut = path.join(OUT, 'race-attestation.json');
let serverPid = null;
let loserLayer = 'unrecognized', raceWindowEntered = false;

const platformArgs = process.platform === 'win32'
  ? ['--powershell', process.env.SystemRoot ? path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe') : 'powershell.exe']
  : ['--ss', SS, '--getconf', GETCONF];

try {
  {
    const r = sh('node', [LAUNCHER, '--pin', PIN, '--port', String(PORT), '--out', launcherArt,
      '--server-log', path.join(OUT, 'server.log'), ...run2SetEnvArgs(), '--git', GIT], { cwd: REPO });
    check('VPK-20-1 launcher rc=0 real server', r.status === 0 && fs.existsSync(launcherArt), `rc=${r.status}`);
    if (r.status !== 0) throw new Error('launcher failed');
  }
  const art = JSON.parse(fs.readFileSync(launcherArt, 'utf8'));
  serverPid = art.server && art.server.pid;
  check('VPK-20-2 readiness 200 under run-2 shape', art.server.readinessStatusAtLaunch === 200, `readiness=${art.server.readinessStatusAtLaunch}`);

  // ---- concurrent dual emission at identical --out (atomic path under race) ----
  const emitArgs = ['--pin', PIN, '--launcher-attestation', launcherArt, '--out', emitOut,
    '--git', GIT, ...platformArgs];
  const runEmitter = () => new Promise((resolve) => {
    const startedAt = Date.now();
    const c = spawn('node', [EMITTER, ...emitArgs], { cwd: REPO, env: childEnv });
    let so = '', se = '';
    c.stdout.on('data', (d) => { so += d; });
    c.stderr.on('data', (d) => { se += d; });
    c.on('close', (rc) => resolve({ rc, so, se, startedAt, finishedAt: Date.now() }));
  });
  const [r1, r2] = await Promise.all([runEmitter(), runEmitter()]);
  const results = [r1, r2];
  const winners = results.filter((r) => r.rc === 0);
  const losers = results.filter((r) => r.rc !== 0);
  const overlap = r1.startedAt < r2.finishedAt && r2.startedAt < r1.finishedAt;
  console.log(`race results: rc=[${results.map((r) => r.rc).join(',')}] overlap=${overlap}`);
  check('VPK-20-3 exactly one emitter wins the atomic publication',
    winners.length === 1 && losers.length === 1, `winners=${winners.length} losers=${losers.length}`);

  // V41-F1 repair: classify WHICH refusal layer fired. The frozen emitter has two
  // distinct never-overwrite refusals — the existsSync precheck ("already exists")
  // and the atomic-publication path ("exists at publication … no-overwrite
  // refused"). Only the atomic layer is positive evidence the race window was
  // genuinely entered; precheck refusal is pass-but-no-race-credit (V41-O1).
  const loserOut = losers.length ? `${losers[0].se || ''}${losers[0].so || ''}` : '';
  loserLayer = /exists at publication|atomic no-overwrite/i.test(loserOut) ? 'atomic'
    : /already exists|never overwrite|EEXIST/i.test(loserOut) ? 'precheck' : 'unrecognized';
  console.log(`VPK-20 refusal-layer atom: loserLayer=${loserLayer} overlap=${overlap}`);
  check('VPK-20-4 loser refuses via a recognized never-overwrite layer (precheck or atomic)',
    losers.length === 1 && loserLayer !== 'unrecognized',
    losers.length ? `rc=${losers[0].rc} layer=${loserLayer} :: ${loserOut.slice(0, 140)}` : 'no loser');

  let emit = null;
  try { emit = JSON.parse(fs.readFileSync(emitOut, 'utf8')); } catch { /* reported below */ }
  check('VPK-20-5 published artifact is single coherent attestation bound to pin+pid',
    emit && emit.commitSha === PIN && emit.serverIdentityCorroboration &&
    emit.serverIdentityCorroboration.socketOwnerPid === serverPid,
    emit ? `commitSha=${String(emit.commitSha).slice(0, 12)} ownerPid=${emit.serverIdentityCorroboration && emit.serverIdentityCorroboration.socketOwnerPid}` : 'unparseable/absent');
  check('VPK-20-6 emitted readinessStatus === 200', emit && emit.readinessStatus === 200, emit ? `readiness=${emit.readinessStatus}` : 'n/a');

  for (const f of ['launcher.json', 'race-attestation.json', 'server.log']) {
    const src = path.join(OUT, f);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(ART, `vpk20-${f}`));
  }
  check('VPK-20-7 artifacts published to VPK_ARTIFACT_DIR',
    fs.existsSync(path.join(ART, 'vpk20-launcher.json')) && fs.existsSync(path.join(ART, 'vpk20-race-attestation.json')), ART);

  // V41-O1: race-window credit is machine-evidenced, not assumed. Atomic-layer
  // refusal proves both emitters passed the precheck concurrently — the genuine
  // race interleaving. Precheck refusal means the executions serialized enough
  // that the race path was never exercised: the no-overwrite property still
  // passed, but the probe earns NO race credit — INCONCLUSIVE for D-D, not green.
  raceWindowEntered = loserLayer === 'atomic';
  console.log(`VPK-20 raceWindowEntered=${raceWindowEntered} (atomic-layer refusal = genuine window entry)`);
} finally {
  if (serverPid) { try { process.kill(serverPid); } catch { /* gone */ } }
}

console.log(`VPK-20: ${pass} pass, ${fail} fail`);
console.log(`VPK-20 artifacts at ${ART}`);
if (fail) process.exit(1);
if (!raceWindowEntered) {
  console.log('INCONCLUSIVE-RACE: loser refused at the precheck layer — no-overwrite held but the atomic race window was not entered; zero race credit for D-D. Re-execute for a genuine interleaving.');
  process.exit(2);
}
process.exit(0);
