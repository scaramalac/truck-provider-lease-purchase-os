#!/usr/bin/env node
// Machine emitter for the freeze-member environment-attestation.json contract.
// Emits environment-attestation.json from machine-measured serving-process, attestation, and negative-probe evidence.

import { execFileSync, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const CONTROLLED_KEYS = ['DATABASE_URL_SYSTEM', 'MIGRATION_DATABASE_URL'];

function die(message) {
  console.error(`environment-attestation emitter refused: ${message}`);
  process.exit(1);
}

function sha256Bytes(bytes) {
  return crypto.createHash('sha256').update(bytes).digest('hex');
}

function sha256File(file) {
  return sha256Bytes(fs.readFileSync(file));
}

function readJson(file, label) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    throw new Error(`${label} unreadable JSON: ${error.message}`);
  }
}

export function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith('--')) throw new Error(`unexpected positional argument '${token}'`);
    const key = token.slice(2);
    if (!key) throw new Error('empty argument name');
    const value = argv[i + 1];
    if (value === undefined || value.startsWith('--')) throw new Error(`--${key} requires a value`);
    args[key] = value;
    i += 1;
  }
  return args;
}

export function validateLoopbackBaseUrl(baseUrl) {
  if (!/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(baseUrl)) {
    throw new Error('baseUrl must be a root loopback http(s) URL');
  }
  return new URL(baseUrl);
}

export function validateServerCommandLine(commandLine, baseUrl, repoRoot = '') {
  const errors = [];
  const url = validateLoopbackBaseUrl(baseUrl);
  const rawSqueezed = String(commandLine || '').replace(/\\/g, '/').replace(/\s+/g, ' ');
  const squeezed = rawSqueezed.toLowerCase();
  if (!squeezed.includes('next')) errors.push('server command line does not contain next');
  if (!/(^|\s)next(\s|$)|next[\\/]dist[\\/]bin[\\/]next/.test(squeezed) && !squeezed.includes('next start')) {
    errors.push('server command line does not look like next start');
  }
  if (!/\bstart\b/.test(squeezed)) errors.push('server command line does not contain start');
  const port = url.port || (url.protocol === 'https:' ? '443' : '80');
  const portPattern = new RegExp(`(?:^|\\s)(?:-p|--port)(?:\\s+|=)${port}(?:\\s|$)`);
  if (!portPattern.test(rawSqueezed)) errors.push(`server command line does not bind expected port ${port}`);
  const host = url.hostname;
  const hostPattern = new RegExp(`(?:^|\\s)(?:-H|--hostname)(?:\\s+|=)${host.replace(/\./g, '\\.')}(?:\\s|$)`);
  if (!hostPattern.test(rawSqueezed)) errors.push(`server command line does not explicitly bind loopback host ${host}`);
  if (repoRoot) {
    const rootNeedle = path.resolve(repoRoot).replace(/\\/g, '/').toLowerCase();
    if (!squeezed.includes(rootNeedle)) errors.push('server command line does not reference the pinned repository path');
  }
  return errors;
}

function parseWindowsCimDate(value) {
  const match = /^\/Date\((\d+)\)\/$/.exec(String(value || ''));
  if (!match) throw new Error(`unrecognized Windows CIM CreationDate '${value}'`);
  return new Date(Number(match[1]));
}

function inspectWindowsProcess(pid, powershellExe) {
  const script = `$p=Get-CimInstance Win32_Process -Filter "ProcessId=${pid}"; if (-not $p) { exit 3 }; $p | Select-Object ProcessId,CreationDate,CommandLine | ConvertTo-Json -Compress`;
  const text = execFileSync(powershellExe, ['-NoProfile', '-Command', script], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const row = JSON.parse(text);
  return {
    pid,
    commandLine: row.CommandLine || '',
    startedAt: parseWindowsCimDate(row.CreationDate).toISOString(),
    inspectionMethod: 'windows-cim-win32_process',
    procEnvironmentReadbackAvailable: false,
    controlledEnvironmentPresence: Object.fromEntries(CONTROLLED_KEYS.map((key) => [key, null]))
  };
}

function inspectLinuxProcess(pid) {
  const cmdlineBytes = fs.readFileSync(`/proc/${pid}/cmdline`);
  const commandLine = cmdlineBytes.toString('utf8').split('\0').filter(Boolean).join(' ');
  const stat = fs.readFileSync(`/proc/${pid}/stat`, 'utf8');
  const afterComm = stat.slice(stat.lastIndexOf(')') + 2).trim().split(/\s+/);
  // proc_pid_stat field 22 (starttime) is index 19 after fields 1-2 are removed.
  const startTicks = Number(afterComm[19]);
  if (!Number.isFinite(startTicks)) throw new Error('could not parse /proc starttime');
  const procStat = fs.readFileSync('/proc/stat', 'utf8');
  const btimeLine = procStat.split('\n').find((line) => line.startsWith('btime '));
  if (!btimeLine) throw new Error('/proc/stat missing btime');
  const bootSeconds = Number(btimeLine.split(/\s+/)[1]);
  const clockTicks = Number(execFileSync('getconf', ['CLK_TCK'], { encoding: 'utf8' }).trim());
  if (!Number.isFinite(bootSeconds) || !Number.isFinite(clockTicks) || clockTicks <= 0) {
    throw new Error('could not derive Linux process start time');
  }
  const startedAt = new Date((bootSeconds + startTicks / clockTicks) * 1000).toISOString();
  const environ = fs.readFileSync(`/proc/${pid}/environ`).toString('utf8').split('\0');
  return {
    pid,
    commandLine,
    startedAt,
    inspectionMethod: 'linux-procfs',
    procEnvironmentReadbackAvailable: true,
    controlledEnvironmentPresence: Object.fromEntries(
      CONTROLLED_KEYS.map((key) => [key, environ.some((entry) => entry.startsWith(`${key}=`))])
    )
  };
}

export function inspectServerProcess(pid, platform = process.platform, powershellExe = 'powershell.exe') {
  if (!Number.isInteger(pid) || pid <= 0) throw new Error('--server-pid must be a positive integer');
  if (platform === 'win32') return inspectWindowsProcess(pid, powershellExe);
  if (platform === 'linux') return inspectLinuxProcess(pid);
  throw new Error(`process start-time inspection unsupported on ${platform}; refusing rather than operator-entered serverStartedAt`);
}

export function loopbackAddressMatches(localAddress, host) {
  const address = String(localAddress || '').replace(/^\[|\]$/g, '').toLowerCase();
  const expected = String(host || '').toLowerCase();
  if (expected === '127.0.0.1') return address === '127.0.0.1';
  if (expected === 'localhost') return address === '127.0.0.1' || address === '::1';
  return false;
}

export function matchingLoopbackListeners(rows, pid, port, host) {
  return rows.filter((row) => {
    const rowPort = Number(row.LocalPort ?? row.localPort);
    const rowPid = Number(row.OwningProcess ?? row.owningProcess);
    const address = row.LocalAddress ?? row.localAddress;
    return rowPort === port && rowPid === pid && loopbackAddressMatches(address, host);
  });
}

function inspectWindowsPortOwnership(pid, port, host, powershellExe) {
  const script = `$rows=@(Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue | Select-Object LocalAddress,LocalPort,OwningProcess); ConvertTo-Json -Compress -InputObject $rows`;
  const text = execFileSync(powershellExe, ['-NoProfile', '-Command', script], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  let rows = JSON.parse(text || '[]');
  if (!Array.isArray(rows)) rows = [rows];
  const matched = matchingLoopbackListeners(rows, pid, port, host);
  return {
    inspectionMethod: 'windows-get-nettcpconnection',
    listenerRows: rows,
    matchedListeners: matched,
    ownershipVerified: matched.length > 0
  };
}

function linuxPortSocketRows(port) {
  const wantedPort = port.toString(16).toUpperCase().padStart(4, '0');
  const rows = [];
  for (const table of ['/proc/net/tcp', '/proc/net/tcp6']) {
    if (!fs.existsSync(table)) continue;
    for (const line of fs.readFileSync(table, 'utf8').split('\n').slice(1)) {
      const fields = line.trim().split(/\s+/);
      if (fields.length < 10) continue;
      const [addressHex, portHex] = fields[1].split(':');
      if (portHex !== wantedPort || fields[3] !== '0A') continue;
      rows.push({ localAddressHex: addressHex, localPort: port, inode: fields[9] });
    }
  }
  return rows;
}

function inspectLinuxPortOwnership(pid, port, host) {
  const socketRows = linuxPortSocketRows(port);
  const fdDir = `/proc/${pid}/fd`;
  const ownedInodes = new Set();
  if (fs.existsSync(fdDir)) {
    for (const fd of fs.readdirSync(fdDir)) {
      try {
        const target = fs.readlinkSync(path.join(fdDir, fd));
        const match = /^socket:\[(\d+)\]$/.exec(target);
        if (match) ownedInodes.add(match[1]);
      } catch {
        // individual descriptors can disappear while scanning; absence of a match is fail-closed below
      }
    }
  }
  const matched = socketRows
    .filter((row) => ownedInodes.has(row.inode))
    .map((row) => ({ ...row, owningProcess: pid }))
    .filter((row) => {
      if (host === '127.0.0.1') return row.localAddressHex === '0100007F';
      if (host === 'localhost') return row.localAddressHex === '0100007F' || row.localAddressHex === '00000000000000000000000000000001';
      return false;
    });
  return {
    inspectionMethod: 'linux-procfs-socket-inode',
    listenerRows: socketRows,
    matchedListeners: matched,
    ownershipVerified: matched.length > 0
  };
}

export function verifyLoopbackPortOwnership(pid, baseUrl, platform = process.platform, powershellExe = 'powershell.exe') {
  const url = validateLoopbackBaseUrl(baseUrl);
  const port = Number(url.port || (url.protocol === 'https:' ? '443' : '80'));
  const host = url.hostname;
  if (platform === 'win32') return { ...inspectWindowsPortOwnership(pid, port, host, powershellExe), pid, port, host };
  if (platform === 'linux') return { ...inspectLinuxPortOwnership(pid, port, host), pid, port, host };
  throw new Error(`listener ownership inspection unsupported on ${platform}; refusing rather than inferring server identity from readiness alone`);
}

export function startupGuardEvidencePresent(repoRoot) {
  const instrumentation = fs.readFileSync(path.join(repoRoot, 'instrumentation.ts'), 'utf8');
  const guard = fs.readFileSync(path.join(repoRoot, 'lib/request-server-environment.ts'), 'utf8');
  const guardCall = instrumentation.indexOf('assertRequestServerEnvironmentIsolated');
  const runtimeCheck = instrumentation.indexOf("process.env.NEXT_RUNTIME !== 'nodejs'");
  return (
    guardCall !== -1 &&
    runtimeCheck !== -1 &&
    guardCall < runtimeCheck &&
    guard.includes('Object.prototype.hasOwnProperty.call(env, key)') &&
    CONTROLLED_KEYS.every((key) => guard.includes(`'${key}'`))
  );
}

export function validateRequestAttestation(artifact, context) {
  const errors = [];
  if (artifact.artifactType !== 'request-server-environment-attestation') errors.push('artifactType mismatch');
  if (artifact.schemaVersion !== 1) errors.push('schemaVersion mismatch');
  if (artifact.commitSha !== context.headSha) errors.push(`attestation commit ${artifact.commitSha} != HEAD ${context.headSha}`);
  if (artifact.buildId !== context.buildId) errors.push('attestation buildId != .next/BUILD_ID');
  if (!artifact.server || !artifact.server.readiness || artifact.server.readiness.observed !== true || artifact.server.readiness.status !== 200) {
    errors.push('positive attestation readiness is not observed HTTP 200');
  }
  if (artifact.server?.readiness?.path !== '/login') errors.push('positive attestation readiness path is not /login');
  if (!Number.isInteger(artifact.server?.pid) || artifact.server.pid <= 0) errors.push('positive attestation server pid is not a positive integer');
  try {
    validateLoopbackBaseUrl(String(artifact.server?.baseUrl || ''));
  } catch {
    errors.push('positive attestation server baseUrl is not a root loopback URL');
  }
  const cce = artifact.controlledCredentialEvidence || {};
  const alternativeProof = cce.procEnvironmentReadbackAvailable === false && cce.absenceProofPath === 'spawn-env-construction-plus-readiness-guard';
  for (const group of ['parentEnvironmentPresence', 'spawnEnvironmentPresence', 'procEnvironmentPresence']) {
    const presence = cce[group] || {};
    for (const key of CONTROLLED_KEYS) {
      const value = presence[key];
      if (group === 'procEnvironmentPresence' && alternativeProof && value === null) continue;
      if (value !== false) errors.push(`controlledCredentialEvidence.${group}.${key} is not false`);
    }
  }
  if (cce.nonemptyControlledValueLeakInOutput !== false) errors.push('controlled value leak flag is not false');
  if (cce.failClosedEvidenceInOutput !== false) errors.push('fail-closed evidence appeared in positive attestation output');
  const dotenvEvidence = cce.nextDotenvFileEvidence || {};
  for (const [file, evidence] of Object.entries(dotenvEvidence)) {
    for (const key of CONTROLLED_KEYS) {
      if (evidence.controlledKeyPresence && evidence.controlledKeyPresence[key] === true) {
        errors.push(`${key} present in ${file}`);
      }
    }
  }
  for (const [key, liveHash] of Object.entries(context.sourceEvidenceSha256)) {
    if ((artifact.sourceEvidenceSha256 || {})[key] !== liveHash) errors.push(`source evidence hash mismatch: ${key}`);
  }
  return errors;
}

export function validateNegativeProbeOutput(stdout) {
  let parsed;
  try {
    parsed = JSON.parse(stdout);
  } catch (error) {
    throw new Error(`negative probe output is not pure JSON: ${error.message}`);
  }
  if (parsed.ok !== true) throw new Error('negative probe output ok is not true');
  if (!Array.isArray(parsed.probes)) throw new Error('negative probe output probes is not an array');
  const seen = new Set();
  for (const probe of parsed.probes) {
    if (!CONTROLLED_KEYS.includes(probe.key)) throw new Error(`unexpected negative probe key ${probe.key}`);
    if (!['nonempty', 'empty'].includes(probe.valueKind)) throw new Error(`unexpected valueKind ${probe.valueKind}`);
    seen.add(`${probe.key}:${probe.valueKind}`);
    if (probe.sawGuardEvidence !== true) throw new Error(`${probe.key} ${probe.valueKind} did not produce guard evidence`);
    if (probe.sawReadiness !== false) throw new Error(`${probe.key} ${probe.valueKind} became ready`);
    if (probe.leakedSecret !== false) throw new Error(`${probe.key} ${probe.valueKind} leaked probe secret material`);
  }
  for (const key of CONTROLLED_KEYS) {
    for (const valueKind of ['nonempty', 'empty']) {
      if (!seen.has(`${key}:${valueKind}`)) throw new Error(`missing negative probe ${key}:${valueKind}`);
    }
  }
  return parsed.probes;
}

export function runNegativeStartupProbes(repoRoot) {
  const tsxCli = path.join(repoRoot, 'node_modules', 'tsx', 'dist', 'cli.mjs');
  if (!fs.existsSync(tsxCli)) throw new Error('tsx CLI missing — negative startup probes cannot execute through the pinned dependency payload');
  const result = spawnSync(process.execPath, [tsxCli, 'scripts/check-request-server-env.ts'], {
    cwd: repoRoot,
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
    encoding: 'utf8',
    timeout: 180000,
    maxBuffer: 1024 * 1024
  });
  if (result.error) throw new Error(`negative startup probes failed to execute: ${result.error.message}`);
  if (result.status !== 0) {
    const stderrTail = String(result.stderr || '').slice(-1000).replace(/\s+/g, ' ').trim();
    throw new Error(`negative startup probes exited ${result.status}; stderr tail: ${stderrTail}`);
  }
  const probes = validateNegativeProbeOutput(result.stdout);
  return {
    probes,
    stdoutSha256: sha256Bytes(Buffer.from(result.stdout, 'utf8')),
    executedAt: new Date().toISOString()
  };
}

async function probeActualServer(baseUrl) {
  const url = new URL('/login', validateLoopbackBaseUrl(baseUrl));
  const response = await fetch(url, { redirect: 'manual' });
  return { status: response.status, observedAt: new Date().toISOString() };
}

function atomicWriteJsonNoOverwrite(outFile, value) {
  if (fs.existsSync(outFile)) throw new Error(`output already exists: ${outFile}`);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  const temporary = `${outFile}.tmp-${crypto.randomUUID()}`;
  fs.writeFileSync(temporary, `${JSON.stringify(value, null, 2)}\n`, { flag: 'wx' });
  try {
    fs.linkSync(temporary, outFile);
  } finally {
    fs.rmSync(temporary, { force: true });
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const repoRoot = path.resolve(args.repo || process.cwd());
  const pin = args.pin || '';
  if (!/^[0-9a-f]{40}$/.test(pin)) die('--pin must be lowercase 40-hex');
  if (!args.out) die('--out is required');
  if (!args['server-pid']) die('--server-pid is required — serverStartedAt is machine-derived, never operator-entered');
  const serverPid = Number(args['server-pid']);
  const baseUrl = args['base-url'] || process.env.UAT_BASE_URL || 'http://127.0.0.1:3110';
  validateLoopbackBaseUrl(baseUrl);
  const requestedOutFile = path.resolve(repoRoot, args.out);
  if (fs.existsSync(requestedOutFile)) die(`output already exists: ${requestedOutFile}`);

  if (!args.git) die('--git is required as an explicit absolute git executable path — PATH-inherited evidence executables are not binding-grade');
  if (!path.isAbsolute(args.git)) die(`--git must be absolute, not PATH-relative: ${args.git}`);
  const gitBin = args.git;
  if (!fs.existsSync(gitBin)) die(`--git must name an existing executable path: ${args.git}`);
  const gitExecutableSha256 = sha256File(gitBin);
  let powershellEvidence = null;
  if (process.platform === 'win32') {
    if (!args.powershell) die('--powershell is required on Windows as an explicit absolute powershell.exe path — PATH-inherited evidence executables are not binding-grade');
    if (!path.isAbsolute(args.powershell)) die(`--powershell must be absolute, not PATH-relative: ${args.powershell}`);
    if (!fs.existsSync(args.powershell)) die(`--powershell must name an existing executable path: ${args.powershell}`);
    powershellEvidence = {
      path: args.powershell,
      sha256: sha256File(args.powershell)
    };
  }
  const headSha = execFileSync(gitBin, ['-C', repoRoot, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  if (headSha !== pin) die(`HEAD ${headSha} is not --pin ${pin}`);
  const buildIdPath = path.join(repoRoot, '.next', 'BUILD_ID');
  if (!fs.existsSync(buildIdPath)) die('.next/BUILD_ID missing — no completed production build evidence');
  const buildIdStat = fs.statSync(buildIdPath);
  const buildId = fs.readFileSync(buildIdPath, 'utf8').trim();
  if (!buildId) die('.next/BUILD_ID empty');

  const processEvidence = inspectServerProcess(serverPid, process.platform, args.powershell);
  const commandErrors = validateServerCommandLine(processEvidence.commandLine, baseUrl, repoRoot);
  if (commandErrors.length) die(`server process command mismatch: ${commandErrors.join('; ')}`);
  const portOwnership = verifyLoopbackPortOwnership(serverPid, baseUrl, process.platform, args.powershell);
  if (portOwnership.ownershipVerified !== true) {
    die(`server pid ${serverPid} does not own a loopback listener on ${portOwnership.host}:${portOwnership.port} — readiness alone is not server identity evidence`);
  }
  const serverStartMs = Date.parse(processEvidence.startedAt);
  if (Number.isFinite(serverStartMs) && serverStartMs < buildIdStat.mtimeMs) {
    die(`server started at ${processEvidence.startedAt} before .next/BUILD_ID mtime ${buildIdStat.mtime.toISOString()} — cannot infer the process loaded the measured build`);
  }

  const readiness = await probeActualServer(baseUrl);
  if (readiness.status !== 200) die(`actual server /login readiness status ${readiness.status}; expected exactly 200`);

  const sourceEvidenceSha256 = {
    instrumentation: sha256File(path.join(repoRoot, 'instrumentation.ts')),
    requestServerEnvironmentGuard: sha256File(path.join(repoRoot, 'lib/request-server-environment.ts')),
    negativeProbeScript: sha256File(path.join(repoRoot, 'scripts/check-request-server-env.ts')),
    attestationScript: sha256File(path.join(repoRoot, 'scripts/attest-request-server-environment.ts'))
  };
  if (!startupGuardEvidencePresent(repoRoot)) die('startup guard static evidence missing or incorrectly ordered');

  const requestAttestationPath = path.resolve(repoRoot, args['request-attestation'] || '.deployment-attestation/request-server-environment.json');
  if (!fs.existsSync(requestAttestationPath)) die(`request-server attestation artifact missing: ${requestAttestationPath}`);
  const requestAttestationBytes = fs.readFileSync(requestAttestationPath);
  const requestAttestation = readJson(requestAttestationPath, 'request-server attestation');
  const attestationErrors = validateRequestAttestation(requestAttestation, { headSha, buildId, sourceEvidenceSha256 });
  if (attestationErrors.length) die(`request-server attestation invalid: ${attestationErrors.join('; ')}`);

  const negativeProbeEvidence = runNegativeStartupProbes(repoRoot);

  const proofPath = processEvidence.procEnvironmentReadbackAvailable
    ? 'serving-process-proc-environ-readback-plus-readiness'
    : 'serving-process-readiness-plus-static-startup-guard-plus-positive-attestation';
  if (processEvidence.procEnvironmentReadbackAvailable) {
    for (const key of CONTROLLED_KEYS) {
      if (processEvidence.controlledEnvironmentPresence[key] !== false) die(`${key} presence in serving process environment is not proven false`);
    }
  }

  const artifact = {
    artifactType: 'environment-attestation',
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    pin,
    headSha,
    baseUrl,
    nodeVersion: process.version,
    platform: `${process.platform}/${process.arch}`,
    buildId,
    serverStartedAt: processEvidence.startedAt,
    readinessStatus: readiness.status,
    controlledCredentialsPresent: Object.fromEntries(CONTROLLED_KEYS.map((key) => [key, false])),
    negativeStartupProbesPassed: true,
    evidence: {
      servingProcess: {
        pid: serverPid,
        startedAt: processEvidence.startedAt,
        inspectionMethod: processEvidence.inspectionMethod,
        commandLine: processEvidence.commandLine,
        procEnvironmentReadbackAvailable: processEvidence.procEnvironmentReadbackAvailable,
        controlledEnvironmentPresence: processEvidence.controlledEnvironmentPresence
      },
      buildOrdering: {
        buildIdMtime: buildIdStat.mtime.toISOString(),
        serverStartedAt: processEvidence.startedAt,
        serverStartedAfterBuildId: Date.parse(processEvidence.startedAt) >= buildIdStat.mtimeMs
      },
      loopbackPortOwnership: portOwnership,
      evidenceExecutables: {
        git: {
          path: gitBin,
          sha256: gitExecutableSha256
        },
        powershell: powershellEvidence
      },
      actualServerReadiness: readiness,
      controlledCredentialProofPath: proofPath,
      startupGuardStaticEvidencePresent: true,
      requestServerAttestation: {
        path: path.relative(repoRoot, requestAttestationPath).replace(/\\/g, '/'),
        sha256: sha256Bytes(requestAttestationBytes),
        artifactType: requestAttestation.artifactType,
        generatedAt: requestAttestation.generatedAt,
        absenceProofPath: requestAttestation.controlledCredentialEvidence?.absenceProofPath || null,
        attestationServer: {
          pid: requestAttestation.server?.pid ?? null,
          baseUrl: requestAttestation.server?.baseUrl ?? null,
          matchesBindingServer: requestAttestation.server?.pid === serverPid && requestAttestation.server?.baseUrl === baseUrl,
          evidenceRole: requestAttestation.server?.pid === serverPid && requestAttestation.server?.baseUrl === baseUrl
            ? 'same-server direct positive corroboration'
            : 'exact-pin behavioral corroboration only — not direct binding-server process-environment evidence'
        }
      },
      negativeStartupProbes: negativeProbeEvidence,
      interpretationLimits: [
        'nodeVersion/platform are emitter-runtime measurements, not values introspected from the serving process address space',
        'controlledCredentialsPresent is derived from process environment readback when available, otherwise from exact-pin static startup-guard evidence plus observed serving readiness and positive attestation corroboration',
        'command-line inspection binds the serving process to next start on the expected loopback host/port; it cannot cryptographically prove which build bytes the already-running process loaded'
      ]
    },
    sourceEvidenceSha256: {
      ...sourceEvidenceSha256,
      emitterScript: sha256File(fileURLToPath(import.meta.url))
    }
  };

  const outFile = path.resolve(repoRoot, args.out);
  atomicWriteJsonNoOverwrite(outFile, artifact);
  console.log(`environment attestation emitted: ${path.relative(repoRoot, outFile)}; readiness 200; negative probes passed; server pid ${serverPid}`);
}

const invokedAsScript = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (invokedAsScript) {
  main().catch((error) => die(error instanceof Error ? error.message : String(error)));
}
