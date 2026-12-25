import { spawn, type ChildProcess } from 'node:child_process';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import {
  controlledRequestCredentialKeys,
  withoutControlledRequestCredentials
} from '../lib/request-server-environment';

const repoRoot = process.cwd();
const readyStatuses = new Set([200, 201, 202, 203, 204, 301, 302, 307, 308, 400, 401, 402, 403]);
const artifactDirectory = process.env.REQUEST_ENV_ATTESTATION_DIR ?? '.deployment-attestation';
const artifactPath = process.env.REQUEST_ENV_ATTESTATION_OUTPUT ?? path.join(artifactDirectory, 'request-server-environment.json');

function freePort() {
  return new Promise<number>((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (!address || typeof address === 'number' || typeof address === 'string') {
        server.close(() => reject(new Error('unable to allocate attestation port')));
        return;
      }
      server.close(() => resolve(address.port));
    });
  });
}

// The attestation probe plays the part of a correctly-configured operator client:
// the staging access gate is deny-by-default and denies unattributable requests, so
// the probe attributes itself through the same x-forwarded-for contract the ALB
// enforces in the real ingress path, using an RFC 5737 documentation prefix that is
// never a real host.
const attestationClientIp = '203.0.113.10';

async function probeStatus(port: number) {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/login`, {
      redirect: 'manual',
      headers: { 'x-forwarded-for': attestationClientIp }
    });
    return response.status;
  } catch {
    return undefined;
  }
}

async function wait(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function stopChild(child: ChildProcess) {
  if (child.exitCode !== null || child.signalCode !== null) return;
  child.kill('SIGTERM');
  const deadline = Date.now() + 2_000;
  while (child.exitCode === null && child.signalCode === null && Date.now() < deadline) await wait(25);
  if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
}

function sha256File(relativePath: string) {
  return crypto.createHash('sha256').update(fs.readFileSync(path.join(repoRoot, relativePath))).digest('hex');
}

function commitSha() {
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repoRoot, encoding: 'utf8' }).trim();
  } catch {
    return process.env.APP_VERSION ?? 'unknown';
  }
}

function procEnvironmentPresence(pid: number, key: string): boolean | null {
  try {
    const entries = fs.readFileSync(`/proc/${pid}/environ`).toString('utf8').split('\0');
    return entries.some((entry) => entry.startsWith(`${key}=`));
  } catch {
    return null;
  }
}

function nonemptyControlledValues(env: NodeJS.ProcessEnv) {
  return controlledRequestCredentialKeys
    .map((key) => env[key])
    .filter((value): value is string => typeof value === 'string' && value.length > 0);
}


function startupGuardEvidencePresent() {
  const instrumentation = fs.readFileSync(path.join(repoRoot, 'instrumentation.ts'), 'utf8');
  const guard = fs.readFileSync(path.join(repoRoot, 'lib/request-server-environment.ts'), 'utf8');
  const guardCall = instrumentation.indexOf('assertRequestServerEnvironmentIsolated');
  const runtimeCheck = instrumentation.indexOf("process.env.NEXT_RUNTIME !== 'nodejs'");
  return (
    guardCall !== -1 &&
    runtimeCheck !== -1 &&
    guardCall < runtimeCheck &&
    guard.includes('Object.prototype.hasOwnProperty.call(env, key)') &&
    controlledRequestCredentialKeys.every((key) => guard.includes(`'${key}'`))
  );
}

function dotenvFileEvidence() {
  const files = ['.env.production.local', '.env.local', '.env.production', '.env'];
  return Object.fromEntries(
    files.map((file) => {
      const filePath = path.join(repoRoot, file);
      const exists = fs.existsSync(filePath);
      const controlledKeyPresence = Object.fromEntries(
        controlledRequestCredentialKeys.map((key) => {
          if (!exists) return [key, null];
          const present = fs
            .readFileSync(filePath, 'utf8')
            .split(/\r?\n/)
            .some((line) => !line.trimStart().startsWith('#') && new RegExp(`^\\s*(?:export\\s+)?${key}(?:\\s*=|:\\s+)`).test(line));
          return [key, present];
        })
      );
      return [file, { exists, controlledKeyPresence }];
    })
  );
}

async function main() {
  const buildIdPath = path.join(repoRoot, '.next/BUILD_ID');
  if (!fs.existsSync(buildIdPath)) {
    throw new Error('request-server environment attestation requires a completed Next production build');
  }

  const port = await freePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const controlledValuesInParent = nonemptyControlledValues(process.env);
  const startupGuardEvidence = startupGuardEvidencePresent();
  if (!startupGuardEvidence) {
    throw new Error('request-server startup guard static evidence is missing or incorrectly ordered');
  }
  const nextDotenvEvidence = dotenvFileEvidence();
  const dotenvViolations = Object.entries(nextDotenvEvidence).flatMap(([file, evidence]) =>
    Object.entries((evidence as { controlledKeyPresence: Record<string, boolean | null> }).controlledKeyPresence)
      .filter(([, present]) => present === true)
      .map(([key]) => `${key} in ${file}`)
  );
  if (dotenvViolations.length > 0) {
    throw new Error(`controlled credential variable(s) present in Next-loaded dotenv file evidence: ${dotenvViolations.join(', ')}`);
  }
  const parentPresence = Object.fromEntries(
    controlledRequestCredentialKeys.map((key) => [key, Object.prototype.hasOwnProperty.call(process.env, key)])
  );
  const spawnEnvironment = {
    ...withoutControlledRequestCredentials(),
    APP_ENV: 'staging',
    // A correctly-configured staging deployment carries an access allowlist — the gate
    // is deny-by-default and fails closed when unconfigured, so positive-path readiness
    // attestation must configure it exactly as the operating runbook requires. The
    // allowlist carries only the probe's own documentation-prefix identity; the gate's
    // fail-closed-unconfigured behavior is pinned by the unit decision matrix.
    STAGING_ACCESS_ALLOWLIST: attestationClientIp,
    APP_URL: baseUrl,
    APP_VERSION: commitSha(),
    NEXT_TELEMETRY_DISABLED: '1'
  };
  const child = spawn(process.execPath, [path.join(repoRoot, 'node_modules/next/dist/bin/next'), 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
    cwd: repoRoot,
    env: spawnEnvironment as unknown as NodeJS.ProcessEnv,
    stdio: ['ignore', 'pipe', 'pipe']
  });
  let output = '';
  const capture = (chunk: Buffer) => {
    output += chunk.toString('utf8');
    if (output.length > 32_000) output = output.slice(-32_000);
  };
  child.stdout.on('data', capture);
  child.stderr.on('data', capture);

  let readinessStatus: number | undefined;
  const deadline = Date.now() + 15_000;
  while (Date.now() < deadline) {
    const status = await probeStatus(port);
    if (status !== undefined && readyStatuses.has(status)) {
      readinessStatus = status;
      break;
    }
    if (child.exitCode !== null || child.signalCode !== null) break;
    await wait(100);
  }

  const pid = child.pid;
  const procPresence = Object.fromEntries(
    controlledRequestCredentialKeys.map((key) => [key, pid === undefined ? null : procEnvironmentPresence(pid, key)])
  );
  const spawnPresence = Object.fromEntries(
    controlledRequestCredentialKeys.map((key) => [key, Object.prototype.hasOwnProperty.call(spawnEnvironment, key)])
  );
  const outputContainsFailure = output.includes('request server environment fail-closed');
  const outputContainsControlledMaterial = controlledValuesInParent.some((value) => output.includes(value));
  const childExitedBeforeEvidence = child.exitCode !== null || child.signalCode !== null;
  await stopChild(child);

  if (readinessStatus === undefined) {
    throw new Error('staging-like request server did not become ready; no environment attestation artifact was written');
  }
  if (outputContainsFailure) {
    throw new Error('staging-like request server emitted fail-closed controlled-credential evidence during positive attestation');
  }
  if (outputContainsControlledMaterial) {
    throw new Error('staging-like request server output contained controlled credential material');
  }
  if (Object.values(spawnPresence).some(Boolean)) {
    throw new Error('staging-like request server spawn environment contained a controlled credential key');
  }
  // /proc/<pid>/environ readback is Linux-only. When it is unavailable (null on every key,
  // e.g. Windows lanes), the boundary proof stands on an independent mechanism: the spawn
  // environment is constructed with controlled keys stripped (verified above), and the
  // instrumentation startup guard fails closed when controlled keys are present at runtime -
  // so observed readiness at a success status is itself proof of absence. The artifact records
  // which proof path was used so verifiers can weigh it.
  const procReadbackUnavailable = Object.values(procPresence).every((present) => present === null);
  if (!procReadbackUnavailable && Object.values(procPresence).some((present) => present !== false)) {
    throw new Error('staging-like request server process environment could not prove controlled credential keys absent');
  }
  if (procReadbackUnavailable && !(readinessStatus !== undefined && readyStatuses.has(readinessStatus) && startupGuardEvidence)) {
    throw new Error('proc-environment readback unavailable and readiness-plus-startup-guard proof incomplete; controlled credential absence cannot be proven on this platform');
  }
  if (readinessStatus !== 200) {
    throw new Error(`staging-like request server readiness status was ${readinessStatus}; expected 200`);
  }

  const artifact = {
    artifactType: 'request-server-environment-attestation',
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    environment: 'staging-like',
    deploymentMode: 'local-production-server-process',
    noProductionDeployment: true,
    noProductionActivation: true,
    commitSha: spawnEnvironment.APP_VERSION,
    buildId: fs.readFileSync(buildIdPath, 'utf8').trim(),
    server: {
      command: 'next start',
      pid,
      baseUrl,
      readiness: {
        path: '/login',
        status: readinessStatus,
        observed: true
      },
      childExitedBeforeEvidence
    },
    controlledCredentialEvidence: {
      keys: controlledRequestCredentialKeys,
      parentEnvironmentPresence: parentPresence,
      nextDotenvFileEvidence: nextDotenvEvidence,
      spawnEnvironmentPresence: spawnPresence,
      procEnvironmentPresence: procPresence,
      readinessWouldHaveFailedClosedIfPresent: startupGuardEvidence,
      procEnvironmentReadbackAvailable: !procReadbackUnavailable,
      absenceProofPath: procReadbackUnavailable ? 'spawn-env-construction-plus-readiness-guard' : 'proc-environ-readback',
      failClosedEvidenceInOutput: false,
      nonemptyControlledValueLeakInOutput: false
    },
    sourceEvidenceSha256: {
      instrumentation: sha256File('instrumentation.ts'),
      requestServerEnvironmentGuard: sha256File('lib/request-server-environment.ts'),
      negativeProbeScript: sha256File('scripts/check-request-server-env.ts'),
      attestationScript: sha256File('scripts/attest-request-server-environment.ts')
    },
    artifactExclusions: [
      'environment variable values',
      'server standard output or standard error content',
      'credential material'
    ]
  };

  const resolvedArtifactPath = path.resolve(repoRoot, artifactPath);
  fs.mkdirSync(path.dirname(resolvedArtifactPath), { recursive: true });
  const temporaryPath = `${resolvedArtifactPath}.tmp`;
  fs.writeFileSync(temporaryPath, `${JSON.stringify(artifact, null, 2)}\n`);
  fs.renameSync(temporaryPath, resolvedArtifactPath);
  console.log(`request-server environment attestation passed: ${path.relative(repoRoot, resolvedArtifactPath)}; readiness status ${readinessStatus}; controlled credential variables absent`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
