// Canon input generator: parses docs/phase11-execution-gate-uat-scripts.md and produces
// eg-meta.json + eg-sections.json deterministically. Regenerate whenever the UAT doc changes:
//   node lane-evidence/atlas/uat-execution/harness/gen-eg-inputs.mjs
// Outputs land in this directory as committed canon inputs for the EG batch driver.
import fs from 'node:fs';

const doc = fs.readFileSync('docs/phase11-execution-gate-uat-scripts.md', 'utf8');
const meta = [];
const sections = {};
const re = /### (EG-\d+) — `([^`]+)`\s*\n\s*\n\*\*Mapped documents:\*\*([^\n]+)\n\*\*Catalog rows:\*\*([^\n]+)\n\*\*Operational probe surface:\*\*([^\n]+)/g;
let m;
while ((m = re.exec(doc)) !== null) {
  const [, id, effect, docsRaw, catalogRaw, probeRaw] = m;
  const docs = docsRaw.trim().replace(/\s+/g, ' ').split(/,\s*/).map(s => s.trim()).filter(Boolean);
  const probe = probeRaw.trim().replace(/\s+/g, ' ');
  meta.push({ id, effect, docs, probe });
  sections[id] = {
    effect,
    docs: docsRaw.trim().replace(/\s+/g, ' '),
    catalog: catalogRaw.trim().replace(/\s+/g, ' '),
    probe,
  };
}
if (meta.length !== 37) {
  console.error(`expected 37 EG sections, parsed ${meta.length} - doc format may have changed; refusing to overwrite canon inputs`);
  process.exit(1);
}
const dir = 'lane-evidence/atlas/uat-execution/harness';
fs.writeFileSync(`${dir}/eg-meta.json`, JSON.stringify(meta, null, 2));
fs.writeFileSync(`${dir}/eg-sections.json`, JSON.stringify(sections, null, 2));
console.log('generated eg-meta.json + eg-sections.json:', meta.length, 'sections');
