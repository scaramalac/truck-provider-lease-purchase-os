// VPK-16 L-class value-decisive live positive (supersedes vpk-10's presence-shaped
// assertions per arman coverage flag §5; oracle live gates 1+2 fully).
// Asserts NUMERIC/EXACT fields, not field-name presence: exactPidEquality===true,
// launcher pid === socket-owner pid, readiness status recorded, controlled keys
// absent===true, APP_ENV exact value, exec-env labels true, getconf CLK_TCK sane.
// Copies ALL artifacts into VPK_ARTIFACT_DIR (default alongside OUT) and KILLS the
// spawned server before exit — no orphan contamination (arman flag §6).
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
const REPO = process.env.VPK_REPO;
const PIN = process.env.VPK_PIN || '7f33a19fe1789b8c5fbe56d4230c857c77c7ba54';
const GIT = process.env.VPK_GIT, SS = process.env.VPK_SS, GETCONF = process.env.VPK_GETCONF;
const PORT = Number(process.env.VPK_PORT || '41600');
const OUT = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'vpk16-'));
const ART = process.env.VPK_ARTIFACT_DIR || OUT;
fs.mkdirSync(ART, { recursive: true });

const need = (n, v) => { if (!v) { console.log(`INCONCLUSIVE: ${n} unset`); process.exit(2); } };
need('VPK_REPO', REPO); need('VPK_GIT', GIT); need('VPK_SS', SS); need('VPK_GETCONF', GETCONF);
for (const f of [LAUNCHER, EMITTER]) if (!fs.existsSync(f)) { console.log(`INCONCLUSIVE: ${path.basename(f)} absent`); process.exit(2); }
if (!fs.existsSync(path.join(REPO, '.next', 'BUILD_ID'))) { console.log('INCONCLUSIVE: VPK_REPO lacks .next/BUILD_ID'); process.exit(2); }

let pass = 0, fail = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); ok ? pass++ : fail++; };
const sh = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', timeout: 900000, env: process.env, ...opts });

const launcherArt = path.join(OUT, 'launcher.json');
const emitOut = path.join(OUT, 'attestation.json');
let serverPid = null;

try {
  {
    const r = sh('node', [LAUNCHER, '--pin', PIN, '--port', String(PORT), '--out', launcherArt,
      '--server-log', path.join(OUT, 'server.log'), '--set-env', 'APP_ENV=test', '--git', GIT], { cwd: REPO });
    check('L16-1 launcher rc=0 real server', r.status === 0 && fs.existsSync(launcherArt), `rc=${r.status}`);
    if (r.status !== 0) throw new Error('launcher failed');
  }
  const art = JSON.parse(fs.readFileSync(launcherArt, 'utf8'));
  serverPid = art.server && art.server.pid;

  // ---- value-decisive artifact assertions ----
  check('L16-2 APP_ENV exact value test',
    art.spawnEnvironmentEvidence.nonSecretOperationalParameters.APP_ENV === 'test', '');
  check('L16-3 controlledAbsenceByConstruction === true',
    art.spawnEnvironmentEvidence.controlledAbsenceByConstruction === true, '');
  const probes = art.negativeStartupProbes && art.negativeStartupProbes.probes;
  check('L16-4 negative probes executed AND all passed (count>0)',
    Array.isArray(probes) && probes.length > 0 && probes.every((p) => p.passed === true), `count=${probes && probes.length}`);
  check('L16-5 server pid/port/host recorded',
    Number.isInteger(art.server.pid) && art.server.port === PORT && art.server.host === '127.0.0.1',
    `pid=${art.server.pid} port=${art.server.port}`);
  check('L16-6 commitSha === pin', art.commitSha === PIN, String(art.commitSha).slice(0, 12));
  check('L16-7 readiness status numeric recorded', Number.isInteger(art.server.readinessStatusAtLaunch), `readiness=${art.server.readinessStatusAtLaunch}`);

  {
    const r = sh('node', [EMITTER, '--pin', PIN, '--launcher-attestation', launcherArt, '--out', emitOut,
      '--git', GIT, '--ss', SS, '--getconf', GETCONF], { cwd: REPO });
    check('L16-8 emitter rc=0', r.status === 0 && fs.existsSync(emitOut), `rc=${r.status} ${(r.stderr || '').slice(0, 140)}`);
    if (r.status !== 0) throw new Error('emitter failed');
  }
  const emit = JSON.parse(fs.readFileSync(emitOut, 'utf8'));
  const s = JSON.stringify(emit);

  // ---- value-decisive emitted assertions ----
  check('L16-9 exactPidEquality === true (socket owner IS launcher pid)',
    /"exactPidEquality"\s*:\s*true/.test(s), '');
  check('L16-10 pid equality numeric: socketOwnerPid === launcher pid',
    emit.serverIdentityCorroboration && emit.serverIdentityCorroboration.socketOwnerPid === serverPid &&
    emit.serverIdentityCorroboration.pid === serverPid, `corroboration=${JSON.stringify(emit.serverIdentityCorroboration || {}).slice(0, 160)}`);
  const pie = emit.serverIdentityCorroboration && emit.serverIdentityCorroboration.processIdentityEvidence;
  check('L16-11 controlled credentials absent === true in exec env',
    pie && pie.controlledKeysAbsentInExecEnvironment === true, '');
  check('L16-12 exec-env corroboration method posix',
    pie && pie.method === 'posix-exe-environ-corroboration', pie && pie.method);
  check('L16-13 nodeEnvProductionVerifiedInExecEnvironment === true',
    pie && pie.nodeEnvProductionVerifiedInExecEnvironment === true, '');
  check('L16-14 nonSecretOperationalValuesExactMatch includes APP_ENV',
    pie && Array.isArray(pie.nonSecretOperationalValuesExactMatch) && pie.nonSecretOperationalValuesExactMatch.includes('APP_ENV'), JSON.stringify(pie && pie.nonSecretOperationalValuesExactMatch));
  check('L16-15 toolProvenance.getconf + measuredClockTicksPerSecond sane',
    emit.toolProvenance && emit.toolProvenance.getconf && emit.toolProvenance.getconf.sha256 &&
    Number.isFinite(emit.toolProvenance.measuredClockTicksPerSecond) && emit.toolProvenance.measuredClockTicksPerSecond > 0,
    JSON.stringify({ getconf: emit.toolProvenance && emit.toolProvenance.getconf, ticks: emit.toolProvenance && emit.toolProvenance.measuredClockTicksPerSecond }));
  check('L16-16 readiness status numeric in emitted artifact',
    Number.isInteger(emit.readinessStatus), `readiness=${emit.readinessStatus}`);

  // ---- durable artifact publication ----
  for (const f of ['launcher.json', 'attestation.json', 'server.log']) {
    const src = path.join(OUT, f);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(ART, `vpk16-${f}`));
  }
  check('L16-17 artifacts published to VPK_ARTIFACT_DIR',
    fs.existsSync(path.join(ART, 'vpk16-launcher.json')) && fs.existsSync(path.join(ART, 'vpk16-attestation.json')), ART);
} finally {
  if (serverPid) { try { process.kill(serverPid); } catch { /* gone */ } }
  // give the OS a moment then verify port freed (best effort, informational)
}

console.log(`VPK-16: ${pass} pass, ${fail} fail`);
console.log(`VPK-16 artifacts at ${ART}`);
process.exit(fail ? 1 : 0);
