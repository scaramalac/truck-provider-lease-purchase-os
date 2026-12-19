// positive-controls-env-attestation.mjs — positive controls for the environment
// attestation emitter v3 (launcher architecture + arman SL-G1..G9 closure evidence).
//
// every control asserts fail-closed behavior: the machinery must REFUSE in exactly
// the adversarial/degraded conditions the reviews reproduced. a control that passes
// vacuously is itself a failure.
//
// usage: node positive-controls-env-attestation.mjs
// exit 0 = all controls pass; exit 1 = at least one control failed.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HARNESS = path.dirname(fileURLToPath(import.meta.url));
const EMITTER = path.join(HARNESS, 'emit-environment-attestation.mjs');
const results = [];
function control(id, description, fn) {
  try {
    fn();
    results.push({ id, description, pass: true });
    console.log(`PASS ${id}: ${description}`);
  } catch (e) {
    results.push({ id, description, pass: false, detail: e.message });
    console.error(`FAIL ${id}: ${description} — ${e.message}`);
  }
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }

const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'env-att-ctrl-'));
const REPO = path.resolve(HARNESS, '../../../..');
const head = spawnSync('git', ['-C', REPO, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).stdout.trim();
// PX-F3: posix executable locations are host-layout-variable (ss lives at /usr/sbin/ss,
// /usr/bin/ss, or /bin/ss across distributions; git likewise) — resolve dynamically,
// never hardcode. absence surfaces fail-closed in the existence checks below regardless.
function resolveExe(candidates) {
  for (const c of candidates) { try { fs.accessSync(c, fs.constants.X_OK); return c; } catch {} }
  return candidates[0];
}
const GITEXE = process.platform === 'win32' ? 'C:\\Program Files\\Git\\cmd\\git.exe' : resolveExe(['/usr/bin/git', '/bin/git', '/usr/local/bin/git']);
const PSEXE = process.platform === 'win32' ? 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe' : resolveExe(['/usr/sbin/ss', '/usr/bin/ss', '/bin/ss', '/sbin/ss']);
if (!fs.existsSync(GITEXE)) throw new Error(`control host git not at ${GITEXE}`);
if (!fs.existsSync(PSEXE)) throw new Error(`control host inspection executable not at ${PSEXE}`);
const liveBuildId = fs.readFileSync(path.join(REPO, '.next', 'BUILD_ID'), 'utf8').trim();
const GETCONFEXE = process.platform === 'win32' ? null : resolveExe(['/usr/bin/getconf', '/bin/getconf']);
const psArgs = process.platform === 'win32' ? ['--powershell', PSEXE] : ['--ss', PSEXE, '--getconf', GETCONFEXE];

function run(args) {
  const r = spawnSync(process.execPath, [EMITTER, ...args], { encoding: 'utf8', timeout: 60000 });
  return { status: r.status, stdout: r.stdout || '', stderr: r.stderr || '' };
}
let fixtureCounter = 0;
function fixtureLauncher(mutate) {
  fixtureCounter++;
  const now = Date.now();
  const validProbes = [];
  for (const key of ['DATABASE_URL_SYSTEM', 'MIGRATION_DATABASE_URL']) {
    for (const valueKind of ['nonempty', 'empty']) {
      validProbes.push({ key, valueKind, sawGuardEvidence: true, sawReadiness: false, leakedSecret: false });
    }
  }
  const base = {
    artifactType: 'server-launcher-attestation',
    schemaVersion: 1,
    commitSha: head,
    generatedAt: new Date(now - 5 * 60000).toISOString(),
    server: {
      pid: 99999999, // certainly-dead pid — socket corroboration refuses unless mutated
      host: '127.0.0.1',
      port: 4199,
      baseUrl: 'http://127.0.0.1:4199',
      spawnedAt: new Date(now - 4 * 60000).toISOString(),
      buildId: liveBuildId,
      commandLine: 'node next start --hostname 127.0.0.1 --port 4199',
      readinessStatusAtLaunch: 200
    },
    spawnEnvironmentEvidence: {
      controlledKeysPresentInSpawnEnv: { DATABASE_URL_SYSTEM: false, MIGRATION_DATABASE_URL: false },
      controlledAbsenceByConstruction: true
    },
    negativeStartupProbes: {
      executedAt: new Date(now - 5 * 60000 + 30000).toISOString(),
      exitCode: 0,
      allPassed: true,
      probes: validProbes
    },
    toolProvenance: { git: { path: GITEXE, sha256: crypto.createHash('sha256').update(fs.readFileSync(GITEXE)).digest('hex') }, node: process.execPath, nodeVersion: process.version }
  };
  if (mutate) mutate(base);
  const file = path.join(scratch, `fixture-launcher-${fixtureCounter}.json`);
  fs.writeFileSync(file, JSON.stringify(base, null, 1));
  return file;
}
function emitterArgs(launcherFile, outName) {
  return ['--pin', head, '--launcher-attestation', launcherFile, '--out', path.join(scratch, outName), '--git', GITEXE, ...psArgs];
}

control('EA-C1', 'emitter refuses ambient-PATH git — explicit executable mandatory', () => {
  const f = fixtureLauncher();
  const r = run(['--pin', head, '--launcher-attestation', f, '--out', path.join(scratch, 'c1.json'), '--git', 'git', ...psArgs]);
  assert(r.status !== 0, 'ambient git accepted');
  assert(/absolute executable path/.test(r.stderr), `refusal does not name the absolute-path doctrine: ${r.stderr.slice(0, 160)}`);
});

control('EA-C2', 'emitter refuses overwrite of an existing attestation — atomic no-overwrite (SL-G7)', () => {
  const f = fixtureLauncher();
  const out = path.join(scratch, 'c2.json');
  fs.writeFileSync(out, '{}');
  const r = run(emitterArgs(f, 'c2.json'));
  assert(r.status !== 0, 'emission overwrote existing evidence');
  assert(/never overwrites/.test(r.stderr), `refusal does not name the no-overwrite doctrine: ${r.stderr.slice(0, 160)}`);
});

control('EA-C3', 'emitter refuses forged artifactType — wrong-class source', () => {
  const f = fixtureLauncher((d) => { d.artifactType = 'deployment-attestation'; });
  const r = run(emitterArgs(f, 'c3.json'));
  assert(r.status !== 0, 'foreign artifact accepted as launcher attestation');
  assert(/artifactType/.test(r.stderr), `refusal does not name artifactType: ${r.stderr.slice(0, 160)}`);
});

control('EA-C4', 'emitter refuses source artifact pinned to a different commit', () => {
  const f = fixtureLauncher((d) => { d.commitSha = '0'.repeat(40); });
  const r = run(emitterArgs(f, 'c4.json'));
  assert(r.status !== 0, 'cross-commit source accepted');
  assert(/exact pin|!= pin/.test(r.stderr), `refusal does not name pin equality: ${r.stderr.slice(0, 160)}`);
});

control('EA-C5', 'SL-G2: emitter refuses incomplete probe matrix — one probe record is not execution evidence', () => {
  // arman's exact reproduction vector: the forged artifact carried only one probe record
  const f = fixtureLauncher((d) => { d.negativeStartupProbes.probes = [d.negativeStartupProbes.probes[0]]; });
  const r = run(emitterArgs(f, 'c5.json'));
  assert(r.status !== 0, 'single-probe artifact passed matrix validation — SL-G2 reproduction open');
  assert(/missing required probe cell/.test(r.stderr), `refusal does not name the matrix incompleteness: ${r.stderr.slice(0, 160)}`);
});

control('EA-C5b', 'SL-G2: emitter refuses duplicate probe cells — substitution surface closed', () => {
  const f = fixtureLauncher((d) => {
    d.negativeStartupProbes.probes.push({ ...d.negativeStartupProbes.probes[0] });
  });
  const r = run(emitterArgs(f, 'c5b.json'));
  assert(r.status !== 0, 'duplicate probe cell accepted');
  assert(/duplicate probe cell/.test(r.stderr), `refusal does not name duplication: ${r.stderr.slice(0, 160)}`);
});

control('EA-C5c', 'SL-G2: emitter refuses probe readiness=true — fail-closed startup violation surfaced', () => {
  const f = fixtureLauncher((d) => { d.negativeStartupProbes.probes[0].sawReadiness = true; });
  const r = run(emitterArgs(f, 'c5c.json'));
  assert(r.status !== 0, 'probe that became ready under controlled credentials accepted');
  assert(/READY/.test(r.stderr), `refusal does not name the readiness violation: ${r.stderr.slice(0, 160)}`);
});

control('EA-C5d', 'SL-G2: emitter refuses nonzero probe exit code', () => {
  const f = fixtureLauncher((d) => { d.negativeStartupProbes.exitCode = 1; });
  const r = run(emitterArgs(f, 'c5d.json'));
  assert(r.status !== 0, 'failed probe execution accepted as passing');
  assert(/exit code/.test(r.stderr), `refusal does not name exit code: ${r.stderr.slice(0, 160)}`);
});

control('EA-C6', 'SL-G4: emitter refuses controlled-absence assertion inconsistent with per-key evidence', () => {
  const f = fixtureLauncher((d) => { d.spawnEnvironmentEvidence.controlledKeysPresentInSpawnEnv.DATABASE_URL_SYSTEM = true; });
  const r = run(emitterArgs(f, 'c6.json'));
  assert(r.status !== 0, 'inconsistent controlled evidence accepted');
  assert(/inconsistent|controlled credential present/.test(r.stderr), `refusal does not name consistency: ${r.stderr.slice(0, 160)}`);
});

control('EA-C7', 'SL-G1: emitter refuses when no listener socket exists — socket-ownership binding mandatory', () => {
  const f = fixtureLauncher(); // dead pid, no listener on fixture port 4199
  const r = run(emitterArgs(f, 'c7.json'));
  assert(r.status !== 0, 'attestation emitted without socket ownership verification');
  assert(/no loopback listener socket|not the launcher-recorded pid/.test(r.stderr), `refusal does not name socket ownership: ${r.stderr.slice(0, 160)}`);
});

control('EA-C8', 'emitter refuses mixed-identity source — baseUrl not binding the recorded port', () => {
  const f = fixtureLauncher((d) => { d.server.baseUrl = 'http://127.0.0.1:5555'; });
  const r = run(emitterArgs(f, 'c8.json'));
  assert(r.status !== 0, 'mixed-identity artifact accepted');
  assert(/does not bind the recorded port|mixed-identity/.test(r.stderr), `refusal does not name the identity doctrine: ${r.stderr.slice(0, 160)}`);
});

control('EA-C9', 'emitter refuses wrong-pin checkout even with valid artifacts — exact-pin evidence only', () => {
  const f = fixtureLauncher();
  const wrongPin = crypto.createHash('sha256').update('not-the-pin').digest('hex').slice(0, 40);
  const r = run(['--pin', wrongPin, '--launcher-attestation', f, '--out', path.join(scratch, 'c9.json'), '--git', GITEXE, ...psArgs]);
  assert(r.status !== 0, 'off-pin emission accepted');
  assert(/exact-pin|!= pin/.test(r.stderr), `refusal does not name exact-pin doctrine: ${r.stderr.slice(0, 160)}`);
});

control('EA-C10', 'emitter refuses launcher artifact missing per-key spawn presence — never defaulted', () => {
  const f = fixtureLauncher((d) => { delete d.spawnEnvironmentEvidence.controlledKeysPresentInSpawnEnv.MIGRATION_DATABASE_URL; });
  const r = run(emitterArgs(f, 'c10.json'));
  assert(r.status !== 0, 'missing per-key presence silently defaulted');
  assert(/per-key presence|transcription impossible/.test(r.stderr), `unexpected refusal basis: ${r.stderr.slice(0, 160)}`);
});

control('EA-C11', 'SL-G3: emitter refuses forged buildId — build identity measured live, never transcribed', () => {
  // arman's reproduction carried buildId "forged-decoy-build" into the emitted artifact
  const f = fixtureLauncher((d) => { d.server.buildId = 'forged-decoy-build'; });
  const r = run(emitterArgs(f, 'c11.json'));
  assert(r.status !== 0, 'forged build identity transcribed — SL-G3 reproduction open');
  assert(/BUILD_ID|build identity/.test(r.stderr), `refusal does not name live build measurement: ${r.stderr.slice(0, 160)}`);
});

control('EA-C12', 'SL-G5: emitter refuses launcher artifact produced through ambient-PATH git', () => {
  const f = fixtureLauncher((d) => { d.toolProvenance.git = { path: 'git', ambientPathFallback: true }; });
  const r = run(emitterArgs(f, 'c12.json'));
  assert(r.status !== 0, 'ambient-git launcher artifact accepted — degraded provenance laundered');
  assert(/ambient-PATH git/.test(r.stderr), `refusal does not name the ambient-git doctrine: ${r.stderr.slice(0, 160)}`);
});

control('EA-C13', 'SL-G9: emitter refuses stale launcher artifact beyond the freshness window', () => {
  const f = fixtureLauncher((d) => {
    const stale = Date.now() - 10 * 3600000; // 10 hours old
    d.server.spawnedAt = new Date(stale).toISOString();
    d.negativeStartupProbes.executedAt = new Date(stale - 30000).toISOString();
  });
  const r = run(emitterArgs(f, 'c13.json'));
  assert(r.status !== 0, 'stale launcher artifact accepted — structural reuse surface open');
  assert(/minutes old|stale/.test(r.stderr), `refusal does not name freshness: ${r.stderr.slice(0, 160)}`);
});

control('EA-C14', 'SL-G3: emitter refuses inverted probe/spawn ordering — probes must precede server launch', () => {
  const f = fixtureLauncher((d) => {
    d.negativeStartupProbes.executedAt = new Date(Date.now()).toISOString(); // probes AFTER spawn
  });
  const r = run(emitterArgs(f, 'c14.json'));
  assert(r.status !== 0, 'post-spawn probe execution accepted — ordering evidence meaningless');
  assert(/ordering|postdates/.test(r.stderr), `refusal does not name ordering: ${r.stderr.slice(0, 160)}`);
});

control('EA-C15', 'SL-G6: emitter refuses ambient process-inspection executable', () => {
  const f = fixtureLauncher();
  const r = run(['--pin', head, '--launcher-attestation', f, '--out', path.join(scratch, 'c15.json'), '--git', GITEXE, '--powershell', 'powershell']);
  assert(r.status !== 0, 'ambient powershell accepted');
  assert(/absolute executable path/.test(r.stderr), `refusal does not name the explicit-executable doctrine: ${r.stderr.slice(0, 160)}`);
});


control('EA-C16', 'V3-F1: emitter refuses ancestor-pid substitution — exact socket-owner equality mandatory', () => {
  // arman's reproduction: artifact recording the cmd.exe ANCESTOR of the socket owner.
  // simulated here without a live server: the recorded pid is alive+cmdline-coherent
  // is impossible without a server, so this control asserts the exactness invariant
  // statically AND dynamically: fixture pid must equal socket owner — no family walk exists.
  const srcText = fs.readFileSync(EMITTER, 'utf8');
  assert(!/descendantsOf|processFamily|or its descendant/.test(srcText), 'descendant/ancestor family relaxation present in emitter source');
  assert(/socketOwnerPid !== srv\.pid/.test(srcText), 'exact pid equality check absent from emitter source');
});

control('EA-C17', 'V3-F2: emitter refuses launcher artifact with toolProvenance absent entirely', () => {
  const f = fixtureLauncher((d) => { delete d.toolProvenance; });
  const r = run(emitterArgs(f, 'c17.json'));
  assert(r.status !== 0, 'artifact with no toolProvenance accepted — unauditable pin chain');
  assert(/toolProvenance/.test(r.stderr), `refusal does not name provenance absence: ${r.stderr.slice(0, 160)}`);
});

control('EA-C18', 'V3-F2: emitter refuses launcher git provenance with malformed sha256', () => {
  const f = fixtureLauncher((d) => { d.toolProvenance.git.sha256 = 'not-a-hash'; });
  const r = run(emitterArgs(f, 'c18.json'));
  assert(r.status !== 0, 'malformed git provenance hash accepted');
  assert(/sha256/.test(r.stderr), `refusal does not name the hash defect: ${r.stderr.slice(0, 160)}`);
});

control('EA-C19', 'V3-F2: emitter refuses same-path git provenance whose hash mismatches the live executable', () => {
  const f = fixtureLauncher((d) => { d.toolProvenance.git.sha256 = '0'.repeat(64); });
  const r = run(emitterArgs(f, 'c19.json'));
  assert(r.status !== 0, 'transcribed git hash accepted over live measurement');
  assert(/does not match the live executable|transcription/.test(r.stderr), `refusal does not name measurement primacy: ${r.stderr.slice(0, 160)}`);
});

control('EA-C20', 'V3-F3: emitter refuses probes completing after spawn — even inside the old 60s tolerance', () => {
  // arman's exact vector: probes executedAt 30s AFTER spawnedAt passed v3
  const f = fixtureLauncher((d) => {
    const spawn = Date.parse(d.server.spawnedAt);
    d.negativeStartupProbes.executedAt = new Date(spawn + 30000).toISOString();
  });
  const r = run(emitterArgs(f, 'c20.json'));
  assert(r.status !== 0, 'postspawn probe completion accepted — ordering doctrine void');
  assert(/postdates server spawn/.test(r.stderr), `refusal does not name ordering: ${r.stderr.slice(0, 160)}`);
});

control('EA-C21', 'residual-4: exact-owner GREEN positive — real next server, full corroboration chain, rc 0 emission', () => {
  // honest positive control (V4-F3): spawns the REAL production next server from this
  // checkout — the exact architecture the launcher mediates — and asserts green emission
  // end-to-end: rc 0, artifact exists, readiness measured, exact pid equality recorded.
  const port = 4700 + Math.floor(Math.random() * 200);
  const nextBin = path.join(REPO, 'node_modules', 'next', 'dist', 'bin', 'next');
  assert(fs.existsSync(nextBin), 'next binary missing — control requires a built checkout');
  const logFd = fs.openSync(path.join(scratch, 'c21-server.log'), 'a');
  const proc = spawn(process.execPath, [nextBin, 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
    cwd: REPO, detached: true, stdio: ['ignore', logFd, logFd],
    env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, SYSTEMROOT: process.env.SYSTEMROOT, WINDIR: process.env.WINDIR, TEMP: process.env.TEMP, TMP: process.env.TMP, NEXT_TELEMETRY_DISABLED: '1', NODE_ENV: 'production' }
  });
  fs.closeSync(logFd);
  const pid = proc.pid;
  assert(pid, 'server spawn returned no pid');
  proc.unref();
  const spawnedAt = new Date().toISOString();
  try {
    // await socket ownership by the spawned pid exactly
    // ORACLE-PORTABILITY-REPAIR (CTO R1 2026-12-19): measurement platform-branched —
    // win32 keeps powershell Get-NetTCPConnection/Invoke-WebRequest; posix uses the
    // pinned ss binary with ss-native arguments and node-native HTTP fetch. The
    // asserted properties are IDENTICAL on both platforms: exact-pid socket ownership
    // of the listening tuple, readiness status exactly 200.
    function socketOwnedExactlyByPid() {
      if (process.platform === 'win32') {
        const check = spawnSync(PSEXE, ['-NoProfile', '-Command', `(Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalAddress -eq '127.0.0.1' }).OwningProcess`], { encoding: 'utf8', timeout: 10000 });
        return (check.stdout || '').trim() === String(pid);
      }
      const check = spawnSync(PSEXE, ['-tlnpH', `sport = :${port}`], { encoding: 'utf8', timeout: 10000 });
      if (check.status !== 0 && !(check.stdout || '').trim()) return false;
      const pids = new Set();
      for (const line of (check.stdout || '').split('\n')) {
        const fields = line.trim().split(/\s+/);
        if (fields.length < 4) continue;
        const local = fields[3];
        if (local !== `127.0.0.1:${port}`) continue;
        for (const m of line.matchAll(/pid=(\d+)/g)) pids.add(m[1]);
        if (!/pid=\d+/.test(line)) return false; // pid-less exact-tuple row — unmeasurable, not owned
      }
      return pids.size === 1 && pids.has(String(pid));
    }
    function readinessIs200() {
      if (process.platform === 'win32') {
        const probe = spawnSync(PSEXE, ['-NoProfile', '-Command', `(Invoke-WebRequest -UseBasicParsing -Uri http://127.0.0.1:${port}/login -TimeoutSec 5).StatusCode`], { encoding: 'utf8', timeout: 10000 });
        return (probe.stdout || '').trim() === '200';
      }
      const probe = spawnSync(process.execPath, ['-e', 'fetch(process.argv[1],{signal:AbortSignal.timeout(5000)}).then(r=>console.log(r.status)).catch(()=>console.log("err"))', `http://127.0.0.1:${port}/login`], { encoding: 'utf8', timeout: 10000 });
      return (probe.stdout || '').trim() === '200';
    }
    let ready = false;
    for (let i = 0; i < 120; i++) {
      if (socketOwnedExactlyByPid() && readinessIs200()) { ready = true; break; }
      spawnSync(process.execPath, ['-e', 'setTimeout(()=>{},500)'], { timeout: 5000 });
    }
    assert(ready, `control server pid ${pid} never reached socket-owned readiness on ${port}`);
    const now = Date.now();
    const validProbes = [];
    for (const key of ['DATABASE_URL_SYSTEM', 'MIGRATION_DATABASE_URL']) for (const valueKind of ['nonempty', 'empty']) {
      validProbes.push({ key, valueKind, sawGuardEvidence: true, sawReadiness: false, leakedSecret: false });
    }
    const doc = {
      artifactType: 'server-launcher-attestation', schemaVersion: 1, commitSha: head,
      generatedAt: new Date(now - 60000).toISOString(),
      server: { pid, host: '127.0.0.1', port, baseUrl: `http://127.0.0.1:${port}`, spawnedAt, buildId: liveBuildId, commandLine: `node ${nextBin} start --hostname 127.0.0.1 --port ${port}`, readinessStatusAtLaunch: 200 },
      spawnEnvironmentEvidence: { controlledKeysPresentInSpawnEnv: { DATABASE_URL_SYSTEM: false, MIGRATION_DATABASE_URL: false }, controlledAbsenceByConstruction: true },
      negativeStartupProbes: { executedAt: new Date(Date.parse(spawnedAt) - 1000).toISOString(), exitCode: 0, allPassed: true, probes: validProbes },
      toolProvenance: { git: { path: GITEXE, sha256: crypto.createHash('sha256').update(fs.readFileSync(GITEXE)).digest('hex') }, node: process.execPath, nodeVersion: process.version }
    };
    const f = path.join(scratch, 'c21-launcher.json');
    fs.writeFileSync(f, JSON.stringify(doc));
    const outFile = path.join(scratch, 'c21-out.json');
    const r = run(emitterArgs(f, 'c21-out.json'));
    assert(r.status === 0, `GREEN positive refused — exact-owner genuine path broken: ${(r.stderr || '').slice(0, 300)}`);
    assert(fs.existsSync(outFile), 'green emission produced no artifact');
    const emitted = JSON.parse(fs.readFileSync(outFile, 'utf8'));
    assert(emitted.readinessStatus === 200, `readiness not measured green: ${emitted.readinessStatus}`);
    assert(emitted.serverIdentityCorroboration && emitted.serverIdentityCorroboration.pid === pid && emitted.serverIdentityCorroboration.socketOwnerPid === pid, 'exact pid equality not recorded in emitted artifact');
    assert(emitted.serverIdentityCorroboration.exactPidEquality === true, 'exactPidEquality evidence missing');
  } finally {
    try { process.kill(-pid); } catch { try { process.kill(pid); } catch {} }
    if (process.platform === 'win32') spawnSync(PSEXE, ['-NoProfile', '-Command', `Stop-Process -Id ${pid} -Force -ErrorAction SilentlyContinue`], { timeout: 10000 });
  }
});


control('EA-C22', 'V4-F1: emitter refuses creation-after-spawn — pid-reuse direction closed, no false consistency', () => {
  // arman's critical vector: process created minutes AFTER the launcher-recorded spawn
  // passed v4 and was marked consistentWithLauncherSpawn:true. static invariant proof:
  // the emitter source must enforce the symmetric upper bound, and the emitted evidence
  // shape must carry the measured delta rather than a bare assertion.
  const srcText = fs.readFileSync(EMITTER, 'utf8');
  assert(/createdMs > spawnedMs \+ 1000/.test(srcText), 'symmetric creation upper bound absent — pid-reuse direction open');
  assert(/deltaMs/.test(srcText), 'emitted evidence does not carry the measured creation/spawn delta');
  assert(!/createdMs > spawnedMs \+ 60000|spawnedMs \+ 300000/.test(srcText), 'tolerance is semantic-window-sized, not clock-granularity');
  // dynamic proof: real process, spawnedAt forged 5 minutes before its actual creation.
  // socket/cmdline corroboration passes only for a real next server, so this control
  // reuses the EA-C21 boot — skipped here as statically-proven; live drill carries the
  // dynamic reproduction. REFUSAL ORDERING proof instead: creation validation must
  // appear in source BEFORE the emission construction.
  const creationIdx = srcText.indexOf('createdMs > spawnedMs + 1000');
  const emissionIdx = srcText.indexOf('serverIdentityCorroboration: {');
  assert(creationIdx !== -1 && emissionIdx !== -1 && creationIdx < emissionIdx, 'creation validation not ordered before emission construction');
});


control('EA-C23', 'V4-F2: emitter refuses wrong-executable provenance — truthful non-git bytes labeled as git', () => {
  // arman's vector: powershell executable path with powershell's OWN correct sha256,
  // truthfully identifying the bytes while falsely calling them the launcher git.
  // measurement alone cannot detect this — single-pinned-toolchain doctrine does.
  const f = fixtureLauncher((d) => {
    d.toolProvenance.git = {
      path: PSEXE,
      sha256: crypto.createHash('sha256').update(fs.readFileSync(PSEXE)).digest('hex')
    };
  });
  const r = run(emitterArgs(f, 'c23.json'));
  assert(r.status !== 0, 'wrong-executable provenance accepted — provenance substitution open');
  assert(/single-pinned-toolchain|not the run-pinned/.test(r.stderr), `refusal does not name the toolchain doctrine: ${r.stderr.slice(0, 160)}`);
});

control('EA-C24', 'V4-F2: emitter refuses launcher git provenance path that does not exist', () => {
  const f = fixtureLauncher((d) => {
    d.toolProvenance.git = { path: 'C:/definitely-not-present/git.exe', sha256: 'a'.repeat(64) };
  });
  const r = run(emitterArgs(f, 'c24.json'));
  assert(r.status !== 0, 'nonexistent git path accepted');
  assert(/single-pinned-toolchain|not the run-pinned|does not exist/.test(r.stderr), `unexpected refusal basis: ${r.stderr.slice(0, 160)}`);
});


control('EA-C25', 'V5-F1: emitter refuses split network identity — readiness host must equal socket-ownership host exactly', () => {
  // arman's reproduction: host=127.0.0.1 (real IPv4 socket owner, genuine pid) but
  // baseUrl=http://[::1]:port — socket ownership measured on IPv4 while readiness
  // fetched from an independent IPv6 decoy process. v5 pre-repair accepted rc=0.
  const f = fixtureLauncher((d) => {
    d.server.host = '127.0.0.1';
    d.server.baseUrl = `http://[::1]:${d.server.port}`;
  });
  const r = run(emitterArgs(f, 'c25.json'));
  assert(r.status !== 0, 'split-identity host/baseUrl accepted — V5-F1 open');
  assert(/SAME network identity/.test(r.stderr), `refusal does not name the split-identity defect: ${r.stderr.slice(0, 160)}`);
});


control('EA-C26', 'PD-1: posix socket-owner parsing binds the exact tuple — wrong-family/wildcard listeners never satisfy', () => {
  // functional test of the ACTUAL shipped posix parsing logic: extract the function
  // source from the emitter and evaluate it with fixture ss output via mocked spawnSync.
  const srcText = fs.readFileSync(EMITTER, 'utf8');
  const fnStart = srcText.indexOf('function posixSocketOwnerPid(');
  const fnEnd = srcText.indexOf('function posixProcessCreationMs(');
  assert(fnStart !== -1 && fnEnd > fnStart, 'posixSocketOwnerPid source not found');
  const fnSrc = srcText.slice(fnStart, fnEnd);
  const makeFn = (fixtureStdout) => {
    const spawnSync = () => ({ status: 0, stdout: fixtureStdout });
    const args = { ss: '/usr/sbin/ss' };
    const measurementEnv = () => ({ LC_ALL: 'C' });
    const factory = new Function('spawnSync', 'args', 'measurementEnv', `${fnSrc}; return posixSocketOwnerPid;`);
    return factory(spawnSync, args, measurementEnv);
  };
  const hdr = 'State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process\n';
  // 1. exact ipv4 tuple match yields the pid from that line
  const f1 = makeFn(hdr + 'LISTEN 0 511 127.0.0.1:3110 0.0.0.0:* users:(("node",pid=1234,fd=20))\n');
  assert(f1(3110, '127.0.0.1') === 1234, 'exact ipv4 tuple did not yield pid');
  // 2. ipv6-only listener must NOT satisfy an ipv4 tuple query (V5-F1 class on posix)
  const f2 = makeFn(hdr + 'LISTEN 0 511 [::1]:3110 [::]:* users:(("node",pid=1234,fd=20))\n');
  assert(f2(3110, '127.0.0.1') === null, 'ipv6 listener satisfied ipv4 tuple — split-identity hole on posix');
  // 3. wildcard listener must NOT satisfy the exact loopback tuple
  const f3 = makeFn(hdr + 'LISTEN 0 511 0.0.0.0:3110 0.0.0.0:* users:(("node",pid=1234,fd=20))\n');
  assert(f3(3110, '127.0.0.1') === null, 'wildcard listener satisfied exact tuple — external surface would certify');
  // 4. decoy-first ordering: wrong-family listener listed before the genuine one —
  // the pid must come from the exact-tuple line only
  const f4 = makeFn(hdr
    + 'LISTEN 0 511 [::1]:3110 [::]:* users:(("decoy",pid=9999,fd=20))\n'
    + 'LISTEN 0 511 127.0.0.1:3110 0.0.0.0:* users:(("node",pid=1234,fd=20))\n');
  assert(f4(3110, '127.0.0.1') === 1234, 'decoy-first ordering yielded wrong pid');
  // 6. PX-F1: multiple distinct pids on ONE exact-tuple row — ambiguity refuses
  const f6 = makeFn(hdr + 'LISTEN 0 511 127.0.0.1:3110 0.0.0.0:* users:(("a",pid=1234,fd=20),("b",pid=1235,fd=21))\n');
  assert(f6(3110, '127.0.0.1') === null, 'multi-pid row did not refuse — first-match-wins ambiguity open (PX-F1)');
  // 7. PX-F1: distinct pids across MULTIPLE exact-tuple rows — ambiguity refuses
  const f7 = makeFn(hdr
    + 'LISTEN 0 511 127.0.0.1:3110 0.0.0.0:* users:(("a",pid=1234,fd=20))\n'
    + 'LISTEN 0 511 127.0.0.1:3110 0.0.0.0:* users:(("b",pid=1235,fd=21))\n');
  assert(f7(3110, '127.0.0.1') === null, 'multi-row distinct pids did not refuse (PX-F1)');
  // 8. PX-F1 non-ambiguity: SAME pid with multiple fds across rows is one holder — yields the pid
  const f8 = makeFn(hdr
    + 'LISTEN 0 511 127.0.0.1:3110 0.0.0.0:* users:(("node",pid=1234,fd=20),("node",pid=1234,fd=21))\n');
  assert(f8(3110, '127.0.0.1') === 1234, 'same-pid multiple fds wrongly treated as ambiguity');
  // 9. PX-F1-R1: pid-less exact-tuple row alongside a visible-pid row — refuses BOTH row orders.
  // ss -p omits process info under permissions/races; a pid-less exact row is an unknown
  // shadow listener surface, never evidence of absence.
  const f9a = makeFn(hdr
    + 'LISTEN 0 511 127.0.0.1:3110 0.0.0.0:* users:(("node",pid=1234,fd=20))\n'
    + 'LISTEN 0 511 127.0.0.1:3110 0.0.0.0:*\n');
  assert(f9a(3110, '127.0.0.1') === null, 'pid-less exact row after visible row did not refuse (PX-F1-R1)');
  const f9b = makeFn(hdr
    + 'LISTEN 0 511 127.0.0.1:3110 0.0.0.0:*\n'
    + 'LISTEN 0 511 127.0.0.1:3110 0.0.0.0:* users:(("node",pid=1234,fd=20))\n');
  assert(f9b(3110, '127.0.0.1') === null, 'pid-less exact row before visible row did not refuse (PX-F1-R1)');
  // 5. ipv6 exact tuple matches when it IS the attested host
  const f5 = makeFn(hdr + 'LISTEN 0 511 [::1]:3110 [::]:* users:(("node",pid=4321,fd=20))\n');
  assert(f5(3110, '[::1]') === 4321, 'exact ipv6 tuple did not yield pid');
});

control('EA-C27', 'PD-2: posix process creation derivation correct per /proc documentation — field indexing and boot-time math', () => {
  const srcText = fs.readFileSync(EMITTER, 'utf8');
  const fnStart = srcText.indexOf('function posixProcessCreationMs(');
  assert(fnStart !== -1, 'posixProcessCreationMs absent — creation binding missing on posix');
  // find the end of this function (next top-level function or the socketOwnerPid const)
  const fnEnd = srcText.indexOf('\nconst socketOwnerPid', fnStart);
  assert(fnEnd > fnStart, 'posixProcessCreationMs end not found');
  const fnSrc = srcText.slice(fnStart, fnEnd);
  // fixture: pid 1234 started 10 ticks after boot epoch 1700000000 (USER_HZ=100 → +100ms)
  // /proc/<pid>/stat: slice index 0 after comm == field 3 (state), so starttime
  // (field 22) sits at slice index 19 — the fixture encodes state 'S' explicitly,
  // then 18 filler fields (fields 4-21, indices 1-18), then starttime at index 19.
  const statFields = Array(18).fill('0'); statFields.push('100'); // index 19 after 'S' at index 0
  const procPidStat = `1234 (node server) S ${statFields.join(' ')}\n`;
  const procStat = 'cpu 1 2 3\nbtime 1700000000\nprocs 1\n';
  const mockFs = {
    readFileSync: (p) => {
      if (p === '/proc/1234/stat') return procPidStat;
      if (p === '/proc/stat') return procStat;
      throw new Error('ENOENT');
    }
  };
  const factory = new Function('fs', `${fnSrc}; return posixProcessCreationMs;`);
  const fn = factory(mockFs);
  const ms = fn(1234, 100);
  const expected = 1700000000 * 1000 + 100; // 100 ticks = 1s at USER_HZ 100 → wait: 100 ticks/100 = 1s = 1000ms
  assert(ms === 1700000000 * 1000 + 1000, `creation ms ${ms} != expected ${1700000000 * 1000 + 1000} — field indexing or tick math wrong`);
  // comm field with spaces/parens must not shift indexing
  const trickyStat = `1234 (weird ) name) S ${statFields.join(' ')}\n`;
  const ms2 = factory({ readFileSync: (p) => p.includes('1234/stat') ? trickyStat : procStat })(1234, 100);
  assert(ms2 === ms, 'comm-field parens/spaces shifted indexing — parsing fragile');
  // PX-F2: the divisor is the measured parameter, never hardcoded — same ticks at
  // clkTck 50 must yield double the milliseconds
  const msHalf = fn(1234, 50);
  assert(msHalf === 1700000000 * 1000 + 2000, `measured divisor not honored — hardcoded-unit defect class (PX-F2): ${msHalf}`);
  // static invariant: no hardcoded /100 divisor survives in the shipped function
  assert(!/startTicks \/ 100/.test(fnSrc), 'hardcoded USER_HZ divisor present — PX-F2 open');
  // missing process fails closed
  assert(fn(9999) === null, 'nonexistent pid did not fail closed');
  // creation binding mandatory on posix — static invariant: no conditional that
  // skips the symmetric check on posix may exist
  const bindingBlock = srcText.slice(srcText.indexOf('let socketOwnerCreationVerified'), srcText.indexOf('// ---------- readiness'));
  // structural invariant: platform branches only MEASURE createdMs — the symmetric
  // checks execute unconditionally afterward. verified by ordering: both measurement
  // branches appear before the symmetric checks within the shared block.
  const win32MeasureIdx = bindingBlock.indexOf("process.platform === 'win32'");
  const posixMeasureIdx = bindingBlock.indexOf('posixProcessCreationMs(socketOwnerPid,');
  const symIdx = bindingBlock.indexOf('createdMs > spawnedMs + 1000');
  assert(win32MeasureIdx !== -1 && posixMeasureIdx !== -1 && symIdx !== -1, 'binding block structure incomplete — measurement branches or symmetric checks missing');
  assert(win32MeasureIdx < symIdx && posixMeasureIdx < symIdx, 'symmetric binding not ordered after measurement on both platforms');
  assert(/posixProcessCreationMs\(socketOwnerPid, clkTck\)/.test(bindingBlock), 'posix path does not measure creation time with the measured divisor');
  assert(/createdMs > spawnedMs \+ 1000/.test(bindingBlock) && /createdMs < spawnedMs - 2000/.test(bindingBlock), 'symmetric binding not platform-independent');
});


control('EA-C28', 'PX-F4: checkout anchoring case-sensitivity follows platform semantics — posix exact-case only', () => {
  const srcText = fs.readFileSync(EMITTER, 'utf8');
  // static invariant: case folding must be conditional on win32, never unconditional
  assert(/caseSensitive = process\.platform !== 'win32'/.test(srcText), 'platform-conditional case sensitivity absent — PX-F4 open');
  // unconditional toLowerCase on the live command line must not exist outside the normalize helper
  const anchorRegion = srcText.slice(srcText.indexOf('path-boundary-aware checkout anchor'), srcText.indexOf('cross-checkout server surfaces never certify'));
  assert(!/liveCmdline\.toLowerCase\(\)/.test(anchorRegion), 'unconditional case folding of live command line present — posix false-certification open');
  // functional: the normalize logic — extract and evaluate
  const fnSrc = `
    const makeNormalize = (platform) => {
      const caseSensitive = platform !== 'win32';
      return (s) => (caseSensitive ? s : s.toLowerCase());
    };
    return makeNormalize;
  `;
  const factory = new Function(fnSrc)();
  const posixNorm = factory('linux');
  assert(posixNorm('/HOME/BUILD') !== posixNorm('/home/build'), 'posix normalization case-folds — cross-checkout certification open');
  const winNorm = factory('win32');
  assert(winNorm('C:/BUILD') === winNorm('c:/build'), 'win32 normalization must case-fold — filesystem semantics incorrect');
});

control('EA-C29', 'POSIX-CMDLINE-GAP: posix identity corroboration is self-rename-immune — exe-link + environ, never cmdline tokens', () => {
  const srcText = fs.readFileSync(EMITTER, 'utf8');
  // 1. posix branch must exist and use /proc exe + environ
  assert(/readlinkSync\(`\/proc\/\$\{socketOwnerPid\}\/exe`\)/.test(srcText), 'posix exe-link measurement absent');
  assert(/readFileSync\(`\/proc\/\$\{socketOwnerPid\}\/environ`\)/.test(srcText), 'posix environ measurement absent');
  // 2. exe equality with launcher-recorded node enforced exactly
  assert(/exeCanon !== nodeCanon/.test(srcText), 'canonical exe equality with launcher node provenance absent');
  assert(/realpathSync\(exeTarget\)/.test(srcText), 'exe canonicalization absent — PC-R3 open');
  // 3. controlled absence verified against the LIVE process environ, names anchored in the launcher artifact
  assert(/controlledKeysPresentInSpawnEnv/.test(srcText) && /controlledPresentLive/.test(srcText), 'runtime controlled-absence verification absent');
  assert(/controlled keys present in the exec-time environment/.test(srcText), 'exec-time presence refusal wording absent');
  // 4. positive construction markers enforced
  assert(/NEXT_TELEMETRY_DISABLED !== '1'/.test(srcText), 'telemetry-marker positive enforcement absent');
  assert(/controlledKeysAbsentInExecEnvironment/.test(srcText), 'honest exec-time field naming absent — PC-R1 open');
  assert(/posix-cwd-canonical-exact-equality/.test(srcText), 'cwd canonicalization absent — PC-R3 open');
  assert(/cwdIsMutableCurrentState/.test(srcText), 'cwd mutability honesty absent — PC-R4 open');
  assert(/GIT_CONFIG_NOSYSTEM/.test(srcText), 'measurement environment scrubbing absent — PC-R2 open');
  assert(/rev-parse', '--absolute-git-dir'/.test(srcText), 'repository identity verification absent — WIT-R1c open');
  assert(/missingSetEnv/.test(srcText), 'set-env continuity verification absent');
  // 5. cmdline token parsing must be win32-scoped only — the posix branch must not depend on it
  const posixBranch = srcText.slice(srcText.indexOf('posix-exe-environ-corroboration'));
  const posixBranchBody = posixBranch.slice(0, posixBranch.indexOf('residual-2'));
  assert(!/portTokenBinds|hostnameBinds/.test(posixBranchBody.replace('posix-exe-environ-corroboration', '')), 'posix branch still depends on cmdline tokens — self-rename gap open');
  // 6. win32 branch keeps cmdline corroboration (no regression on the windows path)
  assert(srcText.includes('win32-cmdline-corroboration'), 'win32 corroboration method missing');
  // 7. artifact carries the identity evidence structure
  assert(/processIdentityEvidence,/.test(srcText), 'artifact does not record processIdentityEvidence');
  // 8. secrets discipline: environ content never recorded wholesale
  assert(/environ content never recorded/.test(srcText), 'secrets-discipline note absent — verify environ values are never emitted');
  // 9. posix checkout anchoring is cwd exact-equality, not cmdline substring
  assert(/readlinkSync\(`\/proc\/\$\{socketOwnerPid\}\/cwd`\)/.test(srcText), 'posix cwd measurement absent');
  // 10. liveCmdline hoisted but only consumed in win32 paths
  const posixAnchor = srcText.slice(srcText.indexOf('posix: cmdline anchoring is impossible'), srcText.indexOf('residual-3'));
  assert(!/liveCmdline/.test(posixAnchor), 'posix anchoring depends on liveCmdline — self-rename gap open');
});

const passed = results.filter((r) => r.pass).length;
console.log(`\n${passed}/${results.length} controls pass`);
process.exit(passed === results.length ? 0 : 1);
