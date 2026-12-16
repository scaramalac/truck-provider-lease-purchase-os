// RC-G24 evidence emitter: consumes harness2 v2 driver output JSON, emits per-script markdown evidence.
// Usage: node emit-evidence.mjs <out-json> <script-id> <disposition> [observed-summary-file]
//
// v2 contract (pluto wiring blueprint emitter section):
//  - requires schemaVersion 'uat-harness-v2-run/1' output - refuses anything else
//  - all environment metadata comes from the measured run/preflight blocks, never hardcoded
//  - raw observations are hash-referenced (output JSON sha256 + byte length), not silently
//    truncated as the only canonical record; a compact structured extract is embedded
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';

const [,, outJson, scriptId, disposition, summaryFile] = process.argv;
if (!outJson || !scriptId || !disposition) {
  console.error('usage: node emit-evidence.mjs <out-json> <script-id> <disposition> [observed-summary-file]');
  process.exit(1);
}
const rawText = fs.readFileSync(outJson, 'utf8');
const out = JSON.parse(rawText);
const summary = summaryFile ? fs.readFileSync(summaryFile, 'utf8') : '';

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
const extract = compactExtract(out);

const lines = [
  `# ${scriptId} execution evidence`,
  ``,
  `**Disposition:** ${disposition}`,
  `**Commit under test:** ${measured.commit} (measured at execution time; tree state ${measured.treeState})`,
  envLine,
  `**Run:** driver \`${out.driver}\`${out.mode ? ' mode `' + out.mode + '`' : ''}, runId \`${out.runId}\``,
  `**Preflight:** passed=${preflight.passed ?? 'unrecorded'}, mutating=${preflight.mutating ?? 'unrecorded'}, synthetic canary=${preflight.syntheticCanary || 'unrecorded'}, server attestation sha256 ${preflight.attestation?.sha256?.slice(0, 16) || 'unrecorded'}…`,
  `**Executor:** ATLAS lane automated harness + manual review of rendered output (synthetic/nonproduction)`,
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
  `(artifact paths and sha256 values are recorded in the output JSON artifacts block where produced)`,
  ``,
  `## Boundary`,
  ``,
  `Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.`,
];
const dest = `lane-evidence/atlas/uat-execution/${scriptId.toLowerCase()}-evidence.md`;
fs.writeFileSync(dest, lines.join('\n'));
console.log('wrote', dest, '- output hash', outputHash.slice(0, 16));
