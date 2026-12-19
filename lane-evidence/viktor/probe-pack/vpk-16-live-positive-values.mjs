// VPK-16 L-class value-decisive live positive (supersedes vpk-10's presence-shaped
// assertions per arman coverage flag; v3 per CTO vpk-v3-delta-specification).
// Asserts NUMERIC/EXACT fields: exactPidEquality===true, launcher pid ===
// socket-owner pid, readiness === 200 under the run-2 env shape, controlled keys
// absent===true, APP_ENV exact value, exec-env labels true, getconf CLK_TCK sane.
// v3 changes: refuse-by-default pin (T3); real negativeStartupProbes schema (S1 —
// allPassed/exitCode/per-probe sawGuardEvidence+sawReadiness+leakedSecret, no
// 'passed' field exists); run-2 six-key --set-env shape (S2); readiness 200
// required (R2); one independent live negative vector inside the positive probe
// (S1 self-report gap closure); kill-and-publish (S3).
// Copies ALL artifacts into VPK_ARTIFACT_DIR and KILLS the spawned server before
// exit — no orphan contamination. Requires vpk-10 env contract. Disposable
// VPK_REPO only.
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
const PIN = process.env.VPK_PIN;
if (!PIN || !/^[0-9a-f]{40}$/.test(PIN)) {
  console.log('REFUSE: VPK_PIN unset or not a 40-hex pin — v3 probes carry no pin default (CTO pin-target-correctness T3)');
  process.exit(2);
}
const GIT = process.env.VPK_GIT, SS = process.env.VPK_SS, GETCONF = process.env.VPK_GETCONF;
const PORT = Number(process.env.VPK_PORT || '41600');
const OUT = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'vpk16-'));
const ART = process.env.VPK_ARTIFACT_DIR || OUT;
fs.mkdirSync(ART, { recursive: true });

const need = (n, v) => { if (!v) { console.log(`INCONCLUSIVE: ${n} unset`); process.exit(2); } };
need('VPK_REPO', REPO); need('VPK_GIT', GIT); need('VPK_SS', SS); need('VPK_GETCONF', GETCONF);
for (const f of [LAUNCHER, EMITTER]) if (!fs.existsSync(f)) { console.log(`INCONCLUSIVE: ${path.basename(f)} absent`); process.exit(2); }
if (!fs.existsSync(path.join(REPO, '.next', 'BUILD_ID'))) { console.log('INCONCLUSIVE: VPK_REPO lacks .next/BUILD_ID'); process.exit(2); }

// Run-2 invocation shape (CTO vpk-v3-delta-specification-2026-12-19 S2; operator
// dry-run security-reviewer/run2-invocation-dryrun-2026-12-19.md): exactly these
// six --set-env keys, synthetic development-only values — never real credentials.
// Transports may override any value via VPK_RUN2_<KEY> (e.g. a reachable dev DB).
// Controlled keys (DATABASE_URL_SYSTEM, MIGRATION_DATABASE_URL) are launcher-
// refused and must never appear here.
const RUN2_ENV = {
  APP_ENV: process.env.VPK_RUN2_APP_ENV || 'test',
  DATABASE_URL: process.env.VPK_RUN2_DATABASE_URL || 'postgresql://vpk_synthetic_dev_only:synthetic-only@127.0.0.1:1/vpk_dev',
  DATABASE_URL_ANONYMOUS: process.env.VPK_RUN2_DATABASE_URL_ANONYMOUS || 'postgresql://vpk_synthetic_dev_only:synthetic-only@127.0.0.1:1/vpk_dev_anon',
  DATABASE_URL_CONTRACTOR: process.env.VPK_RUN2_DATABASE_URL_CONTRACTOR || 'postgresql://vpk_synthetic_dev_only:synthetic-only@127.0.0.1:1/vpk_dev_contractor',
  DATABASE_URL_MANAGEMENT: process.env.VPK_RUN2_DATABASE_URL_MANAGEMENT || 'postgresql://vpk_synthetic_dev_only:synthetic-only@127.0.0.1:1/vpk_dev_mgmt',
  AUTH_SECRET: process.env.VPK_RUN2_AUTH_SECRET || 'vpk-synthetic-dev-only-not-a-credential-000000000000000000000000',
};
const run2SetEnvArgs = (overrides = {}) => Object.entries({ ...RUN2_ENV, ...overrides })
  .flatMap(([k, v]) => ['--set-env', `${k}=${v}`]);

let pass = 0, fail = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); ok ? pass++ : fail++; };
const sh = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', timeout: 900000, env: process.env, ...opts });

const launcherArt = path.join(OUT, 'launcher.json');
const emitOut = path.join(OUT, 'attestation.json');
let serverPid = null;

try {
  {
    const r = sh('node', [LAUNCHER, '--pin', PIN, '--port', String(PORT), '--out', launcherArt,
      '--server-log', path.join(OUT, 'server.log'), ...run2SetEnvArgs(), '--git', GIT], { cwd: REPO });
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
  // real artifact schema (CTO S1): top-level allPassed + exitCode, per-probe
  // sawGuardEvidence/sawReadiness/leakedSecret booleans — no 'passed' field exists.
  const np = art.negativeStartupProbes;
  check('L16-4 negativeStartupProbes schema: allPassed && exitCode=0 && probes>0 && guard-evidence/no-leak/no-readiness per probe',
    np && np.allPassed === true && np.exitCode === 0 && Array.isArray(np.probes) && np.probes.length > 0 &&
    np.probes.every((p) => p.sawGuardEvidence === true && p.sawReadiness === false && p.leakedSecret === false),
    np ? `allPassed=${np.allPassed} exitCode=${np.exitCode} count=${np.probes && np.probes.length}` : 'absent');
  check('L16-5 server pid/port/host recorded',
    Number.isInteger(art.server.pid) && art.server.port === PORT && art.server.host === '127.0.0.1',
    `pid=${art.server.pid} port=${art.server.port}`);
  check('L16-6 commitSha === pin', art.commitSha === PIN, String(art.commitSha).slice(0, 12));
  // readiness 200 required under run-2 env shape (CTO R2) — 500 is liveness-only.
  check('L16-7 launcher readinessStatusAtLaunch === 200 (run-2 semantic)',
    art.server.readinessStatusAtLaunch === 200, `readiness=${art.server.readinessStatusAtLaunch}`);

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
  check('L16-16 emitted readinessStatus === 200 (run-2 semantic)',
    emit.readinessStatus === 200, `readiness=${emit.readinessStatus}`);

  // ---- independent live negative vector (CTO S1 self-report gap closure):
  // a controlled key via --set-env must be refused BEFORE spawn, producing no
  // artifact — measured live here, not trusted from artifact self-report.
  {
    const negOut = path.join(OUT, 'neg-controlled.json');
    const r = sh('node', [LAUNCHER, '--pin', PIN, '--port', String(PORT + 50), '--out', negOut,
      '--server-log', path.join(OUT, 'neg-server.log'), '--set-env', 'DATABASE_URL_SYSTEM=vpk-independent-negative',
      ...run2SetEnvArgs(), '--git', GIT], { cwd: REPO });
    check('L16-17 independent negative: controlled key --set-env refused pre-spawn, no artifact',
      r.status === 2 && !fs.existsSync(negOut), `rc=${r.status} ${(r.stderr || '').slice(0, 140)}`);
  }

  // ---- durable artifact publication ----
  for (const f of ['launcher.json', 'attestation.json', 'server.log']) {
    const src = path.join(OUT, f);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(ART, `vpk16-${f}`));
  }
  check('L16-18 artifacts published to VPK_ARTIFACT_DIR',
    fs.existsSync(path.join(ART, 'vpk16-launcher.json')) && fs.existsSync(path.join(ART, 'vpk16-attestation.json')), ART);
} finally {
  if (serverPid) { try { process.kill(serverPid); } catch { /* gone */ } }
}

console.log(`VPK-16: ${pass} pass, ${fail} fail`);
console.log(`VPK-16 artifacts at ${ART}`);
process.exit(fail ? 1 : 0);
