// RC-G24 evidence emitter: consumes driver output JSON, emits per-script markdown evidence.
// Usage: node scratch/uat/emit-evidence.mjs <out-json> <script-id> <disposition> <observed-summary-file>
import fs from 'node:fs';

const [,, outJson, scriptId, disposition, summaryFile] = process.argv;
const out = JSON.parse(fs.readFileSync(outJson, 'utf8'));
const summary = summaryFile ? fs.readFileSync(summaryFile, 'utf8') : '';
const env = fs.readFileSync('lane-evidence/atlas/uat-execution/environment-baseline.md', 'utf8');

const lines = [
  `# ${scriptId} execution evidence`,
  ``,
  `**Disposition:** ${disposition}`,
  `**Commit under test:** ${out.commit} (build produced from this exact tree; branch advanced afterward — see environment-baseline.md)`,
  `**Environment:** lease_purchase_os_atlas, migrations through 0236, canonical seed, next-start production build, http://127.0.0.1:3110`,
  `**Executor:** ATLAS lane automated harness + manual review of rendered output (synthetic/nonproduction)`,
  `**Started:** ${out.started}  **Finished:** ${out.finished}`,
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
