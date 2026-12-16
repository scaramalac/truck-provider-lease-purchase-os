// RC-G24 evidence emitter: consumes harness2 v2 driver output JSON, emits per-script markdown evidence.
// Usage: node emit-evidence.mjs <out-json> <script-id> [observed-summary-file]
//
// R6 mode A — RENDER-ONLY authority model:
//  - this emitter renders facts from the machine output JSON; it does NOT compute verdicts
//    and caller-supplied disposition text is never emitted as authority. The authoritative
//    record for RC-G24 rollup is the schema-versioned machine output JSON, hash-referenced below.
//  - the optional third-party adjudication overlay may be recorded in the run index by the
//    operator, but never inside this rendered artifact as a verdict.
//  - executor/lane metadata is parameterized via UAT_EXECUTOR_LANE (required) - no lane
//    identity is hardcoded in this emitter.
//  - all environment metadata comes from the measured run/preflight blocks, never hardcoded.
//  - raw observations are hash-referenced (output JSON sha256 + byte length); a compact
//    structured extract is embedded for readability.
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import os from 'node:os';

const [,, outJson, scriptId, summaryFile] = process.argv;
if (!outJson || !scriptId) {
  console.error('usage: node emit-evidence.mjs <out-json> <script-id> [observed-summary-file]');
  console.error('environment: UAT_EXECUTOR_LANE must name the executing lane (no default - parameterization per R6)');
  process.exit(1);
}
const lane = process.env.UAT_EXECUTOR_LANE;
if (!lane || !/^[a-z0-9-]{2,32}$/i.test(lane)) {
  console.error('UAT_EXECUTOR_LANE is required and must be a simple lane identifier - emitter carries no hardcoded lane identity (R6)');
  process.exit(1);
}
const rawText = fs.readFileSync(outJson, 'utf8');
const out = JSON.parse(rawText);
const summary = summaryFile && fs.existsSync(summaryFile) ? fs.readFileSync(summaryFile, 'utf8') : '';

if (out.schemaVersion !== 'uat-harness-v2-run/1') {
  throw new Error(`output schema version '${out.schemaVersion}' is not 'uat-harness-v2-run/1' - refusing to emit evidence from unversioned or legacy driver output`);
}
const measured = out.environment;
if (!measured || !measured.commit) {
  throw new Error('result JSON lacks a measured environment block - refusing to emit evidence with unverified environment metadata');
}
const preflight = out.preflight || {};
const outputHash = crypto.createHash('sha256').update(rawText, 'utf8').digest('hex');
const outputBytes = Buffer.byteLength(rawText, 'utf8');

const envLine = `**Environment:** ${measured.dbName}, migration head ${preflight.migrationManifest?.migrationHead || 'unrecorded'} (manifest sha256 ${preflight.migrationManifest?.manifestSha256?.slice(0, 16) || 'unrecorded'}…, exact-match=${preflight.migrationManifest?.exactMatch ?? 'unrecorded'}), ${measured.treeState} tree at ${measured.commit}, build ${measured.buildId || 'unrecorded'}, ${measured.baseUrl}, node ${measured.nodeVersion}, playwright ${measured.playwrightVersion || '?'}, ${measured.platform}`;

// compact structured extract: everything except bulky excerpts/caches, capped per key
function compactExtract(obj, depth = 0) {
  if (depth > 6) return '[depth-capped]';
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.slice(0, 40).map(x => compactExtract(x, depth + 1));
  const result = {};
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === 'string' && v.length > 600) { result[k] = v.slice(0, 600) + `…[truncated-in-extract; full value in hash-referenced output JSON]`; continue; }
    result[k] = compactExtract(v, depth + 1);
  }
  return result;
}
function sanitizeHostPaths(value) {
  if (typeof value === 'string') {
    let sanitized = value;
    for (const prefix of [process.cwd(), os.homedir()]) {
      if (!prefix) continue;
      for (const variant of [prefix, prefix.replace(/\\/g, '/'), prefix.replace(/\//g, '\\')]) {
        if (sanitized === variant || sanitized.startsWith(variant + path.sep) || sanitized.startsWith(variant + '/')) {
          return '[host-path-redacted]/' + path.basename(sanitized);
        }
        sanitized = sanitized.split(variant).join('[host-path-redacted]');
      }
    }
    return sanitized;
  }
  if (Array.isArray(value)) return value.map(sanitizeHostPaths);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, sanitizeHostPaths(entry)]));
  }
  return value;
}
const extract = sanitizeHostPaths(compactExtract(out));

const lines = [
  `# ${scriptId} execution evidence`,
  ``,
  `**Authority:** render_only — this markdown is a rendering of the machine output JSON and carries no verdict authority. The authoritative RC-G24 record is the schema-versioned machine output JSON referenced below (sha256 \`${outputHash}\`). Disposition adjudication is the rollup consumer's function, computed from structured machine fields — never from this document.`,
  `**Commit under test:** ${measured.commit} (measured at execution time; tree state ${measured.treeState})`,
  envLine,
  `**Run:** driver \`${out.driver}\`${out.mode ? ' mode `' + out.mode + '`' : ''}, runId \`${out.runId}\``,
  `**Preflight:** passed=${preflight.passed ?? 'unrecorded'}, mutating=${preflight.mutating ?? 'unrecorded'}, synthetic canary=${preflight.syntheticCanary || 'unrecorded'}, server attestation sha256 ${preflight.attestation?.sha256?.slice(0, 16) || 'unrecorded'}…`,
  `**Executor:** ${lane} lane automated harness + manual review of rendered output (synthetic/nonproduction)`,
  `**Started:** ${out.started}  **Finished:** ${out.finished}  **Measured at:** ${measured.measuredAt}`,
  ``,
  `## Observed vs expected`,
  ``,
  summary,
  ``,
  `## Raw observations`,
  ``,
  `Full driver output JSON: \`${path.basename(outJson)}\` — sha256 \`${outputHash}\`, ${outputBytes} bytes.`,
  `The complete untruncated observation record is the hash-referenced output JSON retained in the run output directory; below is a compact structured extract.`,
  ``,
  '```json',
  JSON.stringify(extract, null, 2).slice(0, 12000),
  '```',
  ``,
  `## Screenshots / artifacts`,
  ``,
  `(package-relative artifact paths with sha256/byteLength bindings are recorded in the output JSON artifactInventory and per-probe artifact blocks)`,
  ``,
  `## Boundary`,
  ``,
  `Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.`,
];
const evidenceDir = `lane-evidence/${lane.toLowerCase()}/uat-execution`;
fs.mkdirSync(evidenceDir, { recursive: true });
const dest = `${evidenceDir}/${scriptId.toLowerCase()}-evidence.md`;
fs.writeFileSync(dest, lines.join('\n'));
console.log('wrote', dest, '- output hash', outputHash.slice(0, 16), '- authority render_only');
