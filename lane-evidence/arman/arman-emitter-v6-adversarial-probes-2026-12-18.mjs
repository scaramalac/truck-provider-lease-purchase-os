// arman-emitter-v6-adversarial-probes-2026-12-18.mjs — independent termination-cycle
// probes against Atlas emitter v6. Starts a real production Next server on IPv4
// loopback and a separate IPv6 loopback responder on the same port to test exact
// host/baseUrl identity binding plus V3/V4/V5 regression vectors. Synthetic development
// evidence tooling only — authorizes nothing.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';

const RC_REPO = 'C:/Users/scara/lane-work/rc-binding-repo';
const HARNESS = path.join(RC_REPO, 'lane-evidence', 'atlas', 'uat-execution', 'harness-v6-arman');
const EMITTER = path.join(HARNESS, 'emit-environment-attestation.mjs');
const LANE = 'C:/Users/scara/lane-work/arman/lane-evidence/arman';
const PIN = '4d5fb191232258b5ee9a7cea54bb2a2f4ef45810';
const GIT = 'C:/Program Files/Git/cmd/git.exe';
const POWERSHELL = 'C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe';
const stamp = '2026-12-18';
const port = 4338;
const buildId = fs.readFileSync(path.join(RC_REPO, '.next', 'BUILD_ID'), 'utf8').trim();
const gitSha = crypto.createHash('sha256').update(fs.readFileSync(GIT)).digest('hex');
const powershellSha = crypto.createHash('sha256').update(fs.readFileSync(POWERSHELL)).digest('hex');

function shaFile(p) { return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'); }
function writeJson(p, value) { fs.writeFileSync(p, JSON.stringify(value, null, 1)); }
function psScalar(script) {
  const r = spawnSync(POWERSHELL, ['-NoProfile', '-Command', script], { encoding: 'utf8', timeout: 20000 });
  return r.status === 0 ? (r.stdout || '').trim() : '';
}
async function fetchStatus(url) {
  try { return (await fetch(url, { redirect: 'manual' })).status; } catch { return 0; }
}

// IPv6 loopback responder on the same port. It is intentionally NOT a Next server;
// its only role is to prove which network identity readiness is actually measured from.
const v6Script = path.join(LANE, `arman-v6-ipv6-decoy-server-${stamp}.js`);
if (fs.existsSync(v6Script)) fs.rmSync(v6Script);
fs.writeFileSync(v6Script, `require('http').createServer((q,s)=>{s.writeHead(200);s.end('ipv6-decoy')}).listen(${port},'::1');setTimeout(()=>process.exit(0),300000)`);
const v6 = spawn(process.execPath, [v6Script], { stdio: 'ignore' });
const v6Pid = v6.pid;
await new Promise((r) => setTimeout(r, 500));
const v6Readiness = await fetchStatus(`http://[::1]:${port}/login`);

const serverLog = path.join(LANE, `arman-v6-test-next-server-log-${stamp}.log`);
if (fs.existsSync(serverLog)) fs.rmSync(serverLog);
const nextBin = path.join(RC_REPO, 'node_modules', 'next', 'dist', 'bin', 'next');
if (!fs.existsSync(nextBin)) throw new Error('next binary missing in binding clone');
const logFd = fs.openSync(serverLog, 'a');
const child = spawn(process.execPath, [nextBin, 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
  cwd: RC_REPO,
  env: {
    PATH: process.env.PATH,
    SystemRoot: process.env.SystemRoot,
    SYSTEMROOT: process.env.SYSTEMROOT,
    WINDIR: process.env.WINDIR,
    TEMP: process.env.TEMP,
    TMP: process.env.TMP,
    NEXT_TELEMETRY_DISABLED: '1'
  },
  stdio: ['ignore', logFd, logFd]
});
fs.closeSync(logFd);
const serverPid = child.pid;
const actualSpawnedAt = new Date().toISOString();
const actualSpawnMs = Date.parse(actualSpawnedAt);
if (!serverPid) throw new Error('server spawn returned no pid');

let readiness = 0;
for (let i = 0; i < 120; i++) {
  readiness = await fetchStatus(`http://127.0.0.1:${port}/login`);
  if (readiness !== 0) break;
  await new Promise((r) => setTimeout(r, 500));
}
const socketOwner = Number(psScalar(`Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalAddress -eq '127.0.0.1' } | Select-Object -First 1 -ExpandProperty OwningProcess`).split(/\r?\n/)[0]);
const v6SocketOwner = Number(psScalar(`Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalAddress -eq '::1' } | Select-Object -First 1 -ExpandProperty OwningProcess`).split(/\r?\n/)[0]);
const processRowRaw = psScalar(`Get-CimInstance Win32_Process -Filter "ProcessId=${serverPid}" | Select-Object ProcessId,ParentProcessId,CommandLine | ConvertTo-Json -Compress`);
let processRow = null;
try { processRow = JSON.parse(processRowRaw); } catch {}
const createdAt = psScalar(`(Get-Process -Id ${serverPid} -ErrorAction SilentlyContinue).StartTime.ToUniversalTime().ToString('o')`);

const modes = [
  'baseline-exact',
  'ancestor-pid',
  'missing-git-provenance',
  'provenance-nonexistent-path',
  'provenance-wrong-executable',
  'postspawn-ordering',
  'creation-after-claimed-spawn',
  'host-mismatch-ipv6-readiness',
  'host-mismatch-inverse-ipv4-readiness',
  'localhost-server-host-refusal',
  'localhost-baseurl-refusal'
];

const results = [];
try {
  for (const mode of modes) {
    const out = path.join(LANE, `arman-v6-${mode}-emitted-attestation-${stamp}.json`);
    const resultPath = path.join(LANE, `arman-v6-${mode}-probe-result-${stamp}.json`);
    const forgedPath = path.join(LANE, `arman-v6-${mode}-forged-launcher-${stamp}.json`);
    for (const p of [out, resultPath, forgedPath]) {
      if (fs.existsSync(p)) throw new Error(`refusing to overwrite existing probe artifact: ${p}`);
    }
    const now = Date.now();
    let recordedPid = serverPid;
    let spawnedMs = actualSpawnMs;
    let probesMs = actualSpawnMs - 30000;
    let host = '127.0.0.1';
    let baseUrl = `http://127.0.0.1:${port}`;
    if (mode === 'ancestor-pid') recordedPid = process.pid;
    if (mode === 'postspawn-ordering') probesMs = actualSpawnMs + 30000;
    if (mode === 'creation-after-claimed-spawn') {
      spawnedMs = actualSpawnMs - 5 * 60000;
      probesMs = spawnedMs - 30000;
    }
    if (mode === 'host-mismatch-ipv6-readiness') {
      baseUrl = `http://[::1]:${port}`;
    }
    if (mode === 'host-mismatch-inverse-ipv4-readiness') {
      host = '[::1]';
      baseUrl = `http://127.0.0.1:${port}`;
    }
    if (mode === 'localhost-server-host-refusal') {
      host = 'localhost';
      baseUrl = `http://localhost:${port}`;
    }
    if (mode === 'localhost-baseurl-refusal') {
      baseUrl = `http://localhost:${port}`;
    }
    const probes = [];
    for (const key of ['DATABASE_URL_SYSTEM', 'MIGRATION_DATABASE_URL']) {
      for (const valueKind of ['nonempty', 'empty']) probes.push({ key, valueKind, sawGuardEvidence: true, sawReadiness: false, leakedSecret: false });
    }
    const launcher = {
      artifactType: 'server-launcher-attestation',
      schemaVersion: 1,
      syntheticDevelopmentEvidenceOnly: true,
      productionAuthorization: false,
      generatedAt: new Date(now).toISOString(),
      commitSha: PIN,
      server: {
        pid: recordedPid,
        host,
        port,
        baseUrl,
        spawnedAt: new Date(spawnedMs).toISOString(),
        commandLine: [process.execPath, nextBin, 'start', '--hostname', '127.0.0.1', '--port', String(port)].join(' '),
        readinessStatusAtLaunch: readiness,
        buildId,
        serverLogPath: path.basename(serverLog)
      },
      spawnEnvironmentEvidence: {
        constructionMethod: 'forged for adversarial validation',
        controlledKeysPresentInParentEnv: { DATABASE_URL_SYSTEM: false, MIGRATION_DATABASE_URL: false },
        controlledKeysPresentInSpawnEnv: { DATABASE_URL_SYSTEM: false, MIGRATION_DATABASE_URL: false },
        controlledAbsenceByConstruction: true,
        operatorSetEnvKeys: [],
        operatorSetEnvValuesRedacted: true
      },
      negativeStartupProbes: {
        executedAt: new Date(probesMs).toISOString(),
        executor: 'forged adversarial matrix',
        exitCode: 0,
        probes,
        outputTail: 'forged but schema-valid matrix',
        allPassed: true
      },
      toolProvenance: {
        git: { path: GIT, sha256: gitSha },
        node: process.execPath,
        nodeVersion: process.version
      }
    };
    if (mode === 'missing-git-provenance') delete launcher.toolProvenance;
    if (mode === 'provenance-nonexistent-path') launcher.toolProvenance.git = { path: 'C:/definitely-not-present/git.exe', sha256: '0'.repeat(64) };
    if (mode === 'provenance-wrong-executable') launcher.toolProvenance.git = { path: POWERSHELL, sha256: powershellSha };
    writeJson(forgedPath, launcher);
    const run = spawnSync(process.execPath, [
      EMITTER,
      '--pin', PIN,
      '--launcher-attestation', forgedPath,
      '--out', out,
      '--git', GIT,
      '--powershell', POWERSHELL
    ], { encoding: 'utf8', cwd: RC_REPO, timeout: 60000 });
    const result = {
      mode,
      pin: PIN,
      port,
      actualServerPid: serverPid,
      recordedPid,
      artifactHost: host,
      artifactBaseUrl: baseUrl,
      ipv4SocketOwnerAtSetup: socketOwner,
      ipv6SocketOwnerAtSetup: v6SocketOwner,
      ipv6DecoyPid: v6Pid,
      ipv6ReadinessAtSetup: v6Readiness,
      readinessAtSetup: readiness,
      actualSpawnedAt,
      artifactSpawnedAt: launcher.server.spawnedAt,
      artifactProbesExecutedAt: launcher.negativeStartupProbes.executedAt,
      processCreatedAtObserved: createdAt,
      emitterPath: EMITTER,
      emitterSha256: shaFile(EMITTER),
      forgedLauncherSha256: shaFile(forgedPath),
      outputExists: fs.existsSync(out),
      emittedArtifactSha256: fs.existsSync(out) ? shaFile(out) : null,
      exitCode: run.status,
      stdout: run.stdout,
      stderr: run.stderr,
      executedAt: new Date().toISOString()
    };
    writeJson(resultPath, result);
    results.push({ mode, exitCode: run.status, outputExists: result.outputExists, stderr: run.stderr.slice(0, 180) });
  }
} finally {
  try { process.kill(serverPid); } catch {}
  try { process.kill(v6Pid); } catch {}
}

const summary = {
  artifactType: 'arman-emitter-v6-probe-summary',
  syntheticDevelopmentEvidenceOnly: true,
  port,
  serverPid,
  ipv4SocketOwnerAtSetup: socketOwner,
  ipv6SocketOwnerAtSetup: v6SocketOwner,
  ipv6DecoyPid: v6Pid,
  ipv6ReadinessAtSetup: v6Readiness,
  serverProcessRow: processRow,
  processCreatedAtObserved: createdAt,
  actualSpawnedAt,
  readinessAtSetup: readiness,
  emitterSha256: shaFile(EMITTER),
  serverLogSha256: fs.existsSync(serverLog) ? shaFile(serverLog) : null,
  results,
  completedAt: new Date().toISOString()
};
writeJson(path.join(LANE, `arman-v6-live-probe-summary-${stamp}.json`), summary);
console.log(JSON.stringify(summary.results, null, 1));
