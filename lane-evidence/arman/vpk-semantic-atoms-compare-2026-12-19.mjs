#!/usr/bin/env node
// Arman analysis utility: compare two semantic projections (primary vs corroborating)
// atom-by-atom per the pre-registered atoms protocol. Exit 0 = exact agreement on all
// comparison atoms; exit 1 = disagreement (automatic escalation per doctrine); exit 2 = usage/error.
import fs from 'node:fs';

const [a, b] = process.argv.slice(2);
if (!a || !b) { console.error('usage: node vpk-semantic-atoms-compare-2026-12-19.mjs <projectionA.json> <projectionB.json>'); process.exit(2); }
const pa = JSON.parse(fs.readFileSync(a, 'utf8'));
const pb = JSON.parse(fs.readFileSync(b, 'utf8'));
const ATOMS = ['probeFileSha256', 'vpkRepoHead', 'exitCode', 'stderrEmpty', 'platformClass', 'nodeMajor', 'envShape', 'stdoutProjection', 'vpk20Atoms', 'vpk19Atoms', 'vpk21Atoms'];

const probesA = pa.probes || pa;
const probesB = pb.probes || pb;
const keysA = Object.keys(probesA).filter((k) => typeof probesA[k] === 'object' && probesA[k] && 'exitCode' in probesA[k]);
const keysB = Object.keys(probesB).filter((k) => typeof probesB[k] === 'object' && probesB[k] && 'exitCode' in probesB[k]);

let disagree = 0;
const report = [];
const allKeys = [...new Set([...keysA, ...keysB])].sort();
for (const key of allKeys) {
  const xa = probesA[key], xb = probesB[key];
  if (!xa) { report.push(`DISAGREE ${key}: absent in projection A`); disagree++; continue; }
  if (!xb) { report.push(`DISAGREE ${key}: absent in projection B`); disagree++; continue; }
  for (const atom of ATOMS) {
    const va = JSON.stringify(xa[atom]), vb = JSON.stringify(xb[atom]);
    if (va !== vb) {
      disagree++;
      const summarize = (v) => v.length > 220 ? v.slice(0, 220) + '…' : v;
      report.push(`DISAGREE ${key} atom ${atom}:\n  A=${summarize(va)}\n  B=${summarize(vb)}`);
    }
  }
}
if (!disagree) report.push(`AGREE: ${allKeys.length} probes × ${ATOMS.length} atoms exact — semantic byte-agreement satisfied`);
console.log(report.join('\n'));
process.exit(disagree ? 1 : 0);
