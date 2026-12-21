#!/usr/bin/env node
// scan-package-boundary.mjs — freeze package boundary scanner: machine-scans
// the assembled package for synthetic-boundary integrity and writes hash-bound
// scan reports into <pkg>/scans/ plus a v2-shaped output carrying the rollup
// boundary block (consumed by the assembler into rollup.boundary).
//
// Scans (each producing one report artifact):
//   secrets-scan:    secret-shaped strings (private keys, tokens, passwords-in-text)
//   hostname-scan:   real external hostnames (non-loopback, non-.invalid, non-example)
//   production-scan: production-approval claim language
//   credential-scan: credential values in artifacts (basic auth shapes, pg passwords)
//   verdict-scan:    required synthetic-only non-authorization verdict wording presence
//
// Doctrine: scan outputs are machine findings. A scan that errors fails closed
// (counts as a positive finding). Scanner never suppresses — disposition of
// findings belongs to the validator.
//
// Usage: node scan-package-boundary.mjs --package <pkg> --run-id <uuid>
// Synthetic development evidence tooling only — authorizes nothing.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const SECRET_PATTERNS = [
  /-----BEGIN (RSA |EC |OPENSSH |PGP )?PRIVATE KEY/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bghp_[A-Za-z0-9]{36}\b/,
  /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/,
  /\bpassword\s*[:=]\s*['"][^'"\s]{8,}/i,
  /\bapi[_-]?key\s*[:=]\s*['"][A-Za-z0-9]{20,}/i,
  /\b-----BEGIN CERTIFICATE-----/
];
const REAL_HOST_RE = /\b(?:https?:\/\/)?(?:[a-z0-9-]+\.)+(?:com|net|org|io|gov|edu|co|ai|dev|app)\b/gi;
const HOST_ALLOWLIST = /^(localhost|127\.|0\.0\.0\.0|example\.|.*\.invalid$|.*\.test$|.*\.localhost$)/i;
const KNOWN_SYNTHETIC_HOSTS = /^(www\.)?(w3\.org|schema\.org|schemas\.openxmlformats\.org|purl\.org|localhost\.example\.invalid)/i;
const PRODUCTION_CLAIM_PATTERNS = [
  /approved for production use/i,
  /production[- ]approved/i,
  /authorized for production/i,
  /cleared for (live|production) operation/i,
  /production authorization granted/i
];
const CREDENTIAL_PATTERNS = [
  /postgres(?:ql)?:\/\/[^:\s]+:[^@\s]+@/i,
  /PGPASSWORD\s*=\s*[^\s"']+/,
  /-----BEGIN [A-Z ]*PRIVATE KEY/,
  /\bAuthorization:\s*Basic\s+[A-Za-z0-9+/=]{8,}/
];
const REQUIRED_VERDICT_FRAGMENTS = [
  'synthetic',
  'not',
  'production authorization'
];

function collectFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectFiles(full, []));
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

function sha256(bytes) { return crypto.createHash('sha256').update(bytes).digest('hex'); }

function scanFiles(pkg, scanId, testFn) {
  const files = collectFiles(pkg).filter((f) => !f.includes(`${path.sep}scans${path.sep}`));
  const findings = [];
  let scanned = 0;
  for (const file of files) {
    let bytes;
    try { bytes = fs.readFileSync(file); } catch { findings.push({ file: path.basename(file), error: 'unreadable' }); continue; }
    scanned += 1;
    const text = bytes.length < 4 * 1024 * 1024 ? bytes.toString('latin1') : bytes.slice(0, 4 * 1024 * 1024).toString('latin1');
    for (const hit of testFn(text, file)) {
      findings.push({ file: path.relative(pkg, file).split(path.sep).join('/'), ...hit, sha256: sha256(bytes) });
    }
  }
  return { scanId, scannedFiles: scanned, findingCount: findings.length, findings: findings.slice(0, 200) };
}

function main() {
  const args = process.argv.slice(2);
  const pkgIdx = args.indexOf('--package');
  const runIdx = args.indexOf('--run-id');
  if (pkgIdx === -1 || runIdx === -1) { console.error('usage: --package <pkg> --run-id <uuid>'); process.exit(2); }
  const pkg = path.resolve(args[pkgIdx + 1]);
  const runId = args[runIdx + 1];
  // fail-closed run-identity validation: run ids are lowercase UUIDs only.
  // unvalidated interpolation into report/output filenames is a path-traversal
  // channel (pluto residual at 29ed3e2) — reject anything else before use.
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(runId)) {
    console.error(`boundary scanner fails closed: --run-id '${runId}' is not a lowercase UUID`);
    process.exit(2);
  }
  const scansDir = path.join(pkg, 'scans');
  fs.mkdirSync(scansDir, { recursive: true });

  const scans = [];
  scans.push(scanFiles(pkg, 'secrets-scan', (text) => {
    const hits = [];
    for (const re of SECRET_PATTERNS) { if (re.test(text)) hits.push({ pattern: String(re).slice(0, 60) }); }
    return hits;
  }));
  scans.push(scanFiles(pkg, 'hostname-scan', (text, file) => {
    const hits = [];
    if (/\.(xlsx|png|pdf)$/i.test(file)) return hits; // binary-ish formats scanned for secrets only
    for (const m of text.matchAll(REAL_HOST_RE)) {
      const host = m[0].replace(/^https?:\/\//, '');
      if (HOST_ALLOWLIST.test(host) || KNOWN_SYNTHETIC_HOSTS.test(host)) continue;
      hits.push({ host: host.slice(0, 80) });
      if (hits.length > 20) break;
    }
    return hits;
  }));
  scans.push(scanFiles(pkg, 'production-scan', (text) => {
    const hits = [];
    for (const re of PRODUCTION_CLAIM_PATTERNS) { if (re.test(text)) hits.push({ pattern: String(re).slice(0, 60) }); }
    return hits;
  }));
  scans.push(scanFiles(pkg, 'credential-scan', (text) => {
    const hits = [];
    for (const re of CREDENTIAL_PATTERNS) { if (re.test(text)) hits.push({ pattern: String(re).slice(0, 60) }); }
    return hits;
  }));

  // verdict wording scan: package must carry the synthetic-only non-authorization
  // verdict language in its evidence text (rollup scope wording is assembler-fixed;
  // this scan verifies the package evidence itself carries the boundary wording).
  const verdictScan = scanFiles(pkg, 'verdict-scan', () => []);
  const ATTESTED_EXACT = 'This freeze attests execution-gate lifecycle controls, synthetic boundary preservation, controlled legal exports, and database-enforced consequential mutation gates.';
  const BOUNDARY_EXACT = 'A clean pass under this narrow doctrine is not broad product-completeness proof and must never be consumed as production authorization, legal approval, or evidence of the excluded surfaces.';
  let verdictWordingFound = false;
  for (const file of collectFiles(pkg).filter((f) => f.endsWith('.json') && !f.includes(`${path.sep}scans${path.sep}`))) {
    const text = fs.readFileSync(file, 'utf8');
    if (text.includes(ATTESTED_EXACT) && text.includes(BOUNDARY_EXACT)) {
      verdictWordingFound = true;
      break;
    }
  }
  verdictScan.verdictWordingFound = verdictWordingFound;
  scans.push(verdictScan);

  const written = [];
  for (const scan of scans) {
    const target = path.join(scansDir, `${scan.scanId}-${runId}.json`);
    fs.writeFileSync(target, JSON.stringify({ ...scan, generatedAt: new Date().toISOString(), syntheticDevelopmentEvidenceOnly: true }, null, 1));
    written.push(scan.scanId);
  }

  // boundary output: v2-shaped so the assembler collects the boundary block
  const secrets = scans[0]; const hosts = scans[1]; const prod = scans[2]; const creds = scans[3];
  const boundaryOutput = {
    schemaVersion: 'uat-harness-v2-run/1',
    runId,
    driver: 'boundary-scan',
    commitSha: '',
    environment: {},
    started: new Date().toISOString(),
    finished: new Date().toISOString(),
    boundary: {
      syntheticOnly: true,
      zeroProductionData: prod.findingCount === 0,
      zeroProductionActivation: prod.findingCount === 0,
      realExternalHostnamesFound: hosts.findingCount > 0,
      secretsFound: secrets.findingCount > 0,
      credentialValuesInArtifacts: creds.findingCount > 0,
      productionApprovalClaimsFound: prod.findingCount > 0,
      requiredVerdictWordingExact: verdictWordingFound,
      scanRefs: []
    }
  };
  const boundaryTarget = path.join(pkg, 'runs', 'boundary-scan', `se-boundary-${runId}.json`);
  fs.mkdirSync(path.dirname(boundaryTarget), { recursive: true });
  fs.writeFileSync(boundaryTarget, JSON.stringify(boundaryOutput, null, 1));
  console.log(`boundary scan complete: ${written.join(', ')}; findings secrets=${secrets.findingCount} hosts=${hosts.findingCount} production=${prod.findingCount} credentials=${creds.findingCount}`);
  console.log(`boundary output: ${boundaryTarget}`);
}

main();
