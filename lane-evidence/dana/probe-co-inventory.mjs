import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/Users/scara/v5-docs/change-orders';
const priorityByCo = {
  CO01: 'operational-truth-data',
  CO02: 'financial-first',
  CO03: 'financial-first',
  CO04: 'financial-first',
  CO05: 'later-commercial',
  CO06: 'operational-control',
  CO07: 'financial-first',
  CO08: 'security-tenant-boundary',
  CO09: 'financial-outcome-evidence',
  CO10: 'security-legal-partner',
  CO11: 'financial-domain-contract',
  CO12: 'financial-settlement-operations',
  CO13: 'financial-payroll-cost',
  CO14: 'financial-truth-portfolio',
  CO15: 'security-authority-consolidation',
  CO16: 'security-runtime-adapters',
  CO17: 'operational-automation',
  CO18: 'financial-commercial-entitlements',
  CO19: 'financial-independent-evidence',
  CO20: 'security-legal-production-assurance'
};

function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }
const rows = [];
for (let n = 1; n <= 20; n += 1) {
  const id = `CO${String(n).padStart(2, '0')}`;
  const file = path.join(root, `CO_${String(n).padStart(2, '0')}.md`);
  const buf = fs.readFileSync(file);
  const text = buf.toString('utf8');
  const lines = text.split(/\r?\n/);
  const title = (lines.find((line) => line.startsWith('#')) ?? '').replace(/^#\s*/, '');
  const affected = (lines.find((line) => /^Affected(?: recovered)? phases?:/i.test(line)) ?? '').trim();
  const phaseSummary = affected || ((lines.find((line) => line.includes('Phases affected')) ?? '').trim());
  rows.push({
    id,
    title,
    priorityClass: priorityByCo[id],
    affectedPhaseLinePresent: Boolean(phaseSummary),
    sourceFile: `CO_${String(n).padStart(2, '0')}.md`,
    sourceSha256: sha256(buf),
    sourceBytes: buf.length,
    sourceLines: lines.length
  });
}
const inventory = {
  generatedUtc: new Date().toISOString(),
  scopeNote: 'CO source documents are confidential planning material. This inventory records metadata, titles, priority classes, and cryptographic source identity only; requirement text is not republished here.',
  sourceRoot: root,
  count: rows.length,
  rows
};
fs.writeFileSync('lane-evidence/dana/probe-output/co-inventory.json', `${JSON.stringify(inventory, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', count: rows.length, output: 'lane-evidence/dana/probe-output/co-inventory.json' }));
