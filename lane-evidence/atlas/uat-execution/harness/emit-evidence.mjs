// RC-G24 evidence emitter: consumes driver output JSON, emits per-script markdown evidence.
// Usage: node emit-evidence.mjs <out-json> <script-id> <disposition> <observed-summary-file>
// Environment metadata comes from the measured environment block the harness2 drivers write
// into the result JSON (measureEnvironment) - never hardcoded (pluto item 20).
import fs from 'node:fs';

const [,, outJson, scriptId, disposition, summaryFile] = process.argv;
const out = JSON.parse(fs.readFileSync(outJson, 'utf8'));
const summary = summaryFile ? fs.readFileSync(summaryFile, 'utf8') : '';
const measured = out.environment;
if (!measured || !measured.commit) {
  throw new Error('result JSON lacks a measured environment block - re-run drivers with harness2 measureEnvironment; refusing to emit evidence with unverified environment metadata');
}
const envLine = `**Environment:** ${measured.dbName}, migration head ${measured.migrationHead}, ${measured.treeState} tree at ${measured.commit}, build ${measured.buildId || 'unrecorded'}, ${measured.baseUrl}, node ${measured.nodeVersion}, ${measured.platform}`;

const lines = [
  `# ${scriptId} execution evidence`,
  ``,
  `**Disposition:** ${disposition}`,
  `**Commit under test:** ${measured.commit} (measured at execution time; tree state ${measured.treeState})`,
  envLine,
  `**Executor:** ATLAS lane automated harness + manual review of rendered output (synthetic/nonproduction)`,
  `**Started:** ${out.started}  **Finished:** ${out.finished}  **Measured at:** ${measured.measuredAt}`,
  ``,
  `## Observed vs expected`,
  ``,
  summary,
  ``,
  `## Raw observations`,
  ``,
  '```json',
  JSON.stringify(out, null, 2).slice(0, 8000),
  '```',
  ``,
  `## Screenshots / artifacts`,
  ``,
  `(see lane-evidence/atlas/uat-execution/screenshots/ — filenames referenced inline above)`,
  ``,
  `## Boundary`,
  ``,
  `Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.`,
];
const dest = `lane-evidence/atlas/uat-execution/${scriptId.toLowerCase()}-evidence.md`;
fs.writeFileSync(dest, lines.join('\n'));
console.log('wrote', dest);
