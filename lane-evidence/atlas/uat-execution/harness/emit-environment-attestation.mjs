// emit-environment-attestation.mjs — machine emitter for environment-attestation.json
// in the contract shape the R24 assembler/validator consume (baseUrl/nodeVersion/
// platform/buildId/serverStartedAt/readinessStatus/controlledCredentialsPresent/
// negativeStartupProbesPassed).
//
// Closes the structural gap escalated in atlas/environment-attestation-gap-finding-2026-12-18:
// previously nothing produced this artifact — the e2e fixture hallucinated it and every
// proof passed circularly. Every field except baseUrl is machine-measured or
// machine-transcribed from a named source artifact. baseUrl is operator configuration
// (port allocation is inherently operator) — loopback-only enforced here, and the
// value is corroborated by the live readiness probe against that same URL: a fabricated
// URL cannot produce a 200 unless it genuinely serves, and driver outputs independently
// record the same baseUrl through beginUatRun.
//
// Synthetic development evidence tooling only — authorizes nothing.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

function die(msg) { console.error(`emit-environment-attestation fails closed: ${msg}`); process.exit(2); }
function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i].startsWith('--')) { args[argv[i].slice(2)] = argv[i + 1]; i += 1; }
    else args._.push(argv[i]);
  }
  return args;
}
const args = parseArgs(process.argv.slice(2));
for (const key of ['pin', 'server-url', 'deployment-attestation', 'out']) {
  if (!args[key]) die(`--${key} is required`);
}
if (!/^[0-9a-f]{40}$/.test(args.pin)) die('--pin must be full 40-hex');
if (!/^https?:\/\/(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(args['server-url'])) {
  die(`--server-url '${args['server-url']}' is not loopback-only — binding evidence never certifies a non-loopback server surface`);
}

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../../../..');

// ---------- provenance fields measured live ----------
let commit = '';
try { commit = execFileSync('git', ['-C', REPO, 'rev-parse', 'HEAD'], { encoding: 'utf8', timeout: 15000 }).trim(); } catch { die('git rev-parse HEAD failed'); }
if (commit !== args.pin) die(`checkout commit ${commit} != pin ${args.pin} — attestation is exact-pin evidence only`);
let buildId = null;
try { buildId = fs.readFileSync(path.join(REPO, '.next', 'BUILD_ID'), 'utf8').trim(); } catch { die('.next/BUILD_ID unreadable — production build missing'); }

// ---------- server process start time: machine query, never entered ----------
// windows: Win32_Process CreationDate of the next-server process anchored to this
// checkout. fail-closed when zero or multiple candidates match — ambiguity is never
// resolved by guesswork.
function windowsServerStartedAt() {
  const repoWin = REPO.replace(/\//g, '\\').toLowerCase();
  const ps = '$procs = Get-CimInstance Win32_Process -Filter "Name=\'node.exe\'" | Where-Object { $_.CommandLine -match \'next\' -and $_.CommandLine -match \'start\' };'
    + ' foreach ($p in $procs) { Write-Output ($p.ProcessId.ToString() + \'|\' + $p.CreationDate.ToUniversalTime().ToString(\'o\') + \'|\' + $p.CommandLine) }';
  const r = execFileSync('powershell', ['-NoProfile', '-Command', ps], { encoding: 'utf8', timeout: 30000 });
  const rows = r.trim().split(/\r?\n/).filter(Boolean);
  const anchored = rows.filter((row) => row.toLowerCase().includes(repoWin));
  if (anchored.length === 0) die('no next-server process anchored to this checkout — the binding server is not running (or provenance unmeasurable); never substituted');
  if (anchored.length > 1) die(`${anchored.length} next-server processes anchored to this checkout — ambiguous server identity refused`);
  return new Date(anchored[0].split('|')[1]).toISOString();
}
function posixServerStartedAt() {
  const r = execFileSync('ps', ['-eo', 'pid,lstart,args'], { encoding: 'utf8', timeout: 15000 });
  const rows = r.trim().split(/\r?\n/).filter((row) => row.includes('next') && row.includes('start') && row.includes(REPO));
  if (rows.length === 0) die('no next-server process anchored to this checkout');
  if (rows.length > 1) die('ambiguous next-server process identity refused');
  const parts = rows[0].trim().split(/\s+/);
  return new Date(parts.slice(1, 6).join(' ')).toISOString();
}
const serverStartedAt = process.platform === 'win32' ? windowsServerStartedAt() : posixServerStartedAt();

// ---------- readiness: live probe of the binding server ----------
async function probe() {
  try {
    const res = await fetch(`${args['server-url']}/login`, { redirect: 'manual' });
    return res.status;
  } catch { return 0; }
}
const readinessStatus = await probe();

// ---------- controlled-credential + negative-startup evidence: machine transcription ----------
// the deployment attestation artifact is the sole admissible source — beginUatRun already
// revalidates its sourceEvidenceSha256 against live files per driver, so transcription is
// corroborated machine truth, never self-attestation.
if (!fs.existsSync(args['deployment-attestation'])) die('deployment attestation artifact missing');
const deployment = JSON.parse(fs.readFileSync(args['deployment-attestation'], 'utf8'));
const cce = deployment.controlledCredentialEvidence || {};
const controlledCredentialsPresent = {};
let anyPresence = false;
for (const group of ['parentEnvironmentPresence', 'spawnEnvironmentPresence', 'procEnvironmentPresence']) {
  for (const [k, v] of Object.entries(cce[group] || {})) {
    if (v === true) anyPresence = true;
    controlledCredentialsPresent[k] = v === true;
  }
}
if (Object.keys(controlledCredentialsPresent).length === 0) die('deployment attestation carries no controlled-credential presence evidence — transcription impossible');
const negativeStartupProbesPassed = cce.nonemptyControlledValueLeakInOutput === false
  && !anyPresence
  && (cce.absenceProofPath === 'spawn-env-construction-plus-readiness-guard' || cce.procEnvironmentReadbackAvailable === true);

const artifact = {
  artifactType: 'environment-attestation',
  schemaVersion: 1,
  syntheticDevelopmentEvidenceOnly: true,
  productionAuthorization: false,
  generatedAt: new Date().toISOString(),
  commitSha: commit,
  baseUrl: args['server-url'],
  nodeVersion: process.version,
  platform: `${process.platform}/${process.arch}`,
  buildId,
  serverStartedAt,
  readinessStatus,
  controlledCredentialsPresent,
  negativeStartupProbesPassed,
  fieldProvenance: {
    commitSha: 'git rev-parse HEAD in emitting checkout, equality with --pin enforced',
    buildId: '.next/BUILD_ID read live',
    serverStartedAt: process.platform === 'win32' ? 'Win32_Process CreationDate machine query, exact-one-anchored-process rule' : 'ps lstart machine query, exact-one-anchored-process rule',
    readinessStatus: `live GET ${args['server-url']}/login at emission time`,
    controlledCredentialsPresent: 'machine transcription of deployment-attestation controlledCredentialEvidence presence groups',
    negativeStartupProbesPassed: 'derived: zero present controlled credentials + no controlled-value leak + proof path present in deployment attestation'
  },
  sourceEvidence: {
    deploymentAttestationPath: path.basename(args['deployment-attestation']),
    deploymentAttestationSha256: crypto.createHash('sha256').update(fs.readFileSync(args['deployment-attestation'])).digest('hex')
  }
};
fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
fs.writeFileSync(args.out, JSON.stringify(artifact, null, 1));
console.log(`environment attestation emitted: ${args.out} — readiness ${readinessStatus}, negative-probes ${negativeStartupProbesPassed}, server started ${serverStartedAt}`);
