import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { withoutControlledRequestCredentials } from '../lib/request-server-environment';

const repoRoot = process.cwd();
const readyStatuses = new Set([200, 201, 202, 203, 204, 301, 302, 307, 308, 400, 401, 402, 403]);
const probeSecret = 'request-env-probe-secret';
const controlledValue = `postgresql://probe_user:${probeSecret}@db.invalid/lpos_probe`;

function freePort() {
  return new Promise<number>((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (!address || typeof address === 'number' || typeof address === 'string') {
        server.close(() => reject(new Error('unable to allocate probe port')));
        return;
      }
      server.close(() => resolve(address.port));
    });
  });
}

async function probeStatus(port: number) {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/login`, { redirect: 'manual' });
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

async function probeControlledCredential(key: 'DATABASE_URL_SYSTEM' | 'MIGRATION_DATABASE_URL', value: string) {
  const port = await freePort();
  const env = {
    ...withoutControlledRequestCredentials(),
    NEXT_TELEMETRY_DISABLED: '1',
    [key]: value
  };
  const child = spawn(process.execPath, [path.join(repoRoot, 'node_modules/next/dist/bin/next'), 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
    cwd: repoRoot,
    env: env as unknown as NodeJS.ProcessEnv,
    stdio: ['ignore', 'pipe', 'pipe']
  });
  let output = '';
  const capture = (chunk: Buffer) => {
    output += chunk.toString('utf8');
    if (output.length > 32_000) output = output.slice(-32_000);
  };
  child.stdout.on('data', capture);
  child.stderr.on('data', capture);

  const deadline = Date.now() + 12_000;
  let sawReadiness = false;
  let sawGuardEvidence = false;
  let guardEvidenceAt: number | undefined;
  while (Date.now() < deadline) {
    sawGuardEvidence ||= output.includes('request server environment fail-closed') && output.includes(key);
    if (sawGuardEvidence && guardEvidenceAt === undefined) guardEvidenceAt = Date.now();
    const status = await probeStatus(port);
    if (status !== undefined && readyStatuses.has(status)) {
      sawReadiness = true;
      break;
    }
    if ((child.exitCode !== null || child.signalCode !== null) && sawGuardEvidence) break;
    if (guardEvidenceAt !== undefined && Date.now() - guardEvidenceAt >= 2_000) break;
    await wait(100);
  }

  const exitedBeforeProbeStop = child.exitCode !== null || child.signalCode !== null;
  await stopChild(child);
  const leakedSecret = output.includes(probeSecret);
  const result = {
    key,
    valueKind: value === '' ? 'empty' : 'nonempty',
    sawGuardEvidence,
    sawReadiness,
    leakedSecret,
    exitedBeforeProbeStop
  };
  if (sawReadiness) throw new Error(`${key} ${result.valueKind} probe became ready despite controlled credential presence`);
  if (!sawGuardEvidence) throw new Error(`${key} ${result.valueKind} probe did not emit request-server fail-closed evidence`);
  if (leakedSecret) throw new Error(`${key} ${result.valueKind} probe leaked controlled credential material`);
  return result;
}

async function main() {
  if (!fs.existsSync(path.join(repoRoot, '.next/BUILD_ID'))) {
    throw new Error('request-server environment probe requires a completed Next production build');
  }
  const probes = [
    await probeControlledCredential('DATABASE_URL_SYSTEM', controlledValue),
    await probeControlledCredential('DATABASE_URL_SYSTEM', ''),
    await probeControlledCredential('MIGRATION_DATABASE_URL', controlledValue),
    await probeControlledCredential('MIGRATION_DATABASE_URL', '')
  ];
  console.log(JSON.stringify({ ok: true, probes }, null, 2));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
