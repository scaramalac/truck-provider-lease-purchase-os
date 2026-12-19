// VPK-10 L-class live positive — genuine launcher-mediated Next server at the
// effective VPK_PIN under the EXACT run-2 env shape, emitter green emission,
// artifact field verification. Oracle live gates 1+2.
// v3 changes (CTO vpk-v3-delta-specification-2026-12-19 + pin-target-correctness
// adjudication): refuse-by-default pin (no literal default anywhere); run-2
// six-key --set-env shape with synthetic dev-only values; readiness 200 required
// for PASS-positive (CTO R2); real negativeStartupProbes schema (CTO S1);
// kill-and-publish cleanup extended to continuity probes (CTO S3).
// Requires (see RUNBOOK): VPK_REPO = disposable pin checkout at VPK_PIN with
// .next/BUILD_ID + node_modules + supplemented harness; VPK_GIT/VPK_SS/VPK_GETCONF
// absolute executables; VPK_PORT; VPK_ARTIFACT_DIR recommended (durable).
// Exit: 0 pass, 1 fail, 2 inconclusive (env unmet — reported, never faked).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
// harness resolves INSIDE VPK_REPO — the supplemented pin-checkout copy is what
// run-2 uses; the canon checkout copy is fallback for byte-reference only.
const H = process.env.VPK_REPO
  ? path.join(process.env.VPK_REPO, 'lane-evidence', 'atlas', 'uat-execution', 'harness')
  : path.resolve(DIR, '../../atlas/uat-execution/harness');
const REPO = process.env.VPK_REPO;
const PIN = process.env.VPK_PIN;
if (!PIN || !/^[0-9a-f]{40}$/.test(PIN)) {
  console.log('REFUSE: VPK_PIN unset or not a 40-hex pin — v3 probes carry no pin default (CTO pin-target-correctness T3)');
  process.exit(2);
}
const GIT = process.env.VPK_GIT, SS = process.env.VPK_SS, GETCONF = process.env.VPK_GETCONF;
const PORT = Number(process.env.VPK_PORT || '41100');
const OUT = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'vpk10-'));
const ART = process.env.VPK_ARTIFACT_DIR || OUT;
fs.mkdirSync(ART, { recursive: true });

const need = (name, v) => { if (!v) { console.log(`INCONCLUSIVE: ${name} unset`); process.exit(2); } };
need('VPK_REPO', REPO); need('VPK_GIT', GIT); need('VPK_SS', SS); need('VPK_GETCONF', GETCONF);
for (const f of ['freeze-server-launcher.mjs', 'emit-environment-attestation.mjs']) {
  if (!fs.existsSync(path.join(H, f))) { console.log(`INCONCLUSIVE: ${f} absent from checkout`); process.exit(2); }
}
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

// sanity: checkout HEAD must equal the effective pin — target-correctness atom
// (CTO T2.1), machine-measured inside the probe, never asserted by narrative.
{
  const r = sh(GIT, ['-C', REPO, 'rev-parse', 'HEAD']);
  check('L10-0 VPK_REPO HEAD equals VPK_PIN', r.status === 0 && r.stdout.trim() === PIN, `head=${(r.stdout || '').trim().slice(0, 12)}`);
}

const launcherArt = path.join(OUT, 'launcher.json');
const serverLog = path.join(OUT, 'server.log');
const emitOut = path.join(OUT, 'attestation.json');
let serverPid = null;

try {
  // --- launcher: real server spawn under run-2 env shape, negative probes, construction evidence ---
  {
    const r = sh('node', [path.join(H, 'freeze-server-launcher.mjs'),
      '--pin', PIN, '--port', String(PORT), '--out', launcherArt, '--server-log', serverLog,
      ...run2SetEnvArgs(), '--git', GIT], { cwd: REPO });
    const tail = `${r.stdout || ''}${r.stderr || ''}`.trim().split('\n').slice(-3).join(' | ');
    check('L10-1 launcher emits rc=0 with real server', r.status === 0 && fs.existsSync(launcherArt), `rc=${r.status} :: ${tail.slice(0, 200)}`);
    if (r.status !== 0) { console.log(`VPK-10: ${pass} pass, ${fail + 1} fail (launcher abort — downstream inconclusive-by-dependency)`); process.exit(1); }
  }

  let art = null;
  try { art = JSON.parse(fs.readFileSync(launcherArt, 'utf8')); } catch { /* reported below */ }
  serverPid = art && art.server && art.server.pid;

  check('L10-2 artifact records nonSecretOperationalParameters.APP_ENV=test',
    art && art.spawnEnvironmentEvidence && art.spawnEnvironmentEvidence.nonSecretOperationalParameters &&
    art.spawnEnvironmentEvidence.nonSecretOperationalParameters.APP_ENV === 'test',
    art ? JSON.stringify(art.spawnEnvironmentEvidence && art.spawnEnvironmentEvidence.nonSecretOperationalParameters) : 'unparseable');
  check('L10-3 controlledAbsenceByConstruction true',
    art && art.spawnEnvironmentEvidence && art.spawnEnvironmentEvidence.controlledAbsenceByConstruction === true, '');
  // real artifact schema (CTO S1): top-level allPassed + exitCode, per-probe
  // sawGuardEvidence/sawReadiness/leakedSignal booleans — no 'passed' field exists.
  const np = art && art.negativeStartupProbes;
  check('L10-4 negativeStartupProbes schema: allPassed && exitCode=0 && probes>0 && guard-evidence/no-leak per probe',
    np && np.allPassed === true && np.exitCode === 0 && Array.isArray(np.probes) && np.probes.length > 0 &&
    np.probes.every((p) => p.sawGuardEvidence === true && p.sawReadiness === false && p.leakedSecret === false),
    np ? `allPassed=${np.allPassed} exitCode=${np.exitCode} count=${np.probes && np.probes.length}` : 'absent');
  check('L10-5 toolProvenance carries git (+ getconf on posix)',
    art && art.toolProvenance && art.toolProvenance.git && art.toolProvenance.git.sha256, '');
  // readiness 200 required under run-2 env shape (CTO R2) — 500 is liveness-only,
  // not the certification semantic.
  check('L10-5b launcher readinessStatusAtLaunch === 200 (run-2 semantic)',
    art && art.server && art.server.readinessStatusAtLaunch === 200,
    art && art.server ? `readiness=${art.server.readinessStatusAtLaunch}` : 'no server record');

  // --- emitter: live corroboration chain ---
  {
    const r = sh('node', [path.join(H, 'emit-environment-attestation.mjs'),
      '--pin', PIN, '--launcher-attestation', launcherArt, '--out', emitOut,
      '--git', GIT, '--ss', SS, '--getconf', GETCONF], { cwd: REPO });
    const tail = `${r.stdout || ''}${r.stderr || ''}`.trim().split('\n').slice(-3).join(' | ');
    check('L10-6 emitter emits rc=0 on genuine server', r.status === 0 && fs.existsSync(emitOut), `rc=${r.status} :: ${tail.slice(0, 200)}`);
  }

  let emit = null;
  try { emit = JSON.parse(fs.readFileSync(emitOut, 'utf8')); } catch { /* reported below */ }
  check('L10-7 emitted artifact records exactPidEquality / socket ownership',
    emit && JSON.stringify(emit).match(/exactPidEquality|socketOwner/i) !== null, '');
  check('L10-7b emitted readinessStatus === 200 (run-2 semantic)',
    emit && emit.readinessStatus === 200, emit ? `readiness=${emit.readinessStatus}` : 'unparseable');
  if (process.platform !== 'win32') {
    check('L10-8 posix: exec-env corroboration fields present (NODE_ENV production + non-secret match)',
      emit && JSON.stringify(emit).includes('nodeEnvProductionVerifiedInExecEnvironment'), '');
    check('L10-9 posix: toolProvenance.getconf CLK_TCK measured',
      emit && emit.toolProvenance && emit.toolProvenance.getconf, JSON.stringify(emit && emit.toolProvenance || {}).slice(0, 200));
  }

  // durable artifact publication — decisive artifacts never ephemeral-only (CTO R4/S3)
  for (const f of ['launcher.json', 'attestation.json', 'server.log']) {
    const src = path.join(OUT, f);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(ART, `vpk10-${f}`));
  }
  check('L10-10 artifacts published to VPK_ARTIFACT_DIR',
    fs.existsSync(path.join(ART, 'vpk10-launcher.json')) && fs.existsSync(path.join(ART, 'vpk10-attestation.json')), ART);
} finally {
  if (serverPid) { try { process.kill(serverPid); } catch { /* gone */ } }
}

console.log(`VPK-10: ${pass} pass, ${fail} fail`);
console.log(`VPK-10 artifacts at ${ART}`);
process.exit(fail ? 1 : 0);
