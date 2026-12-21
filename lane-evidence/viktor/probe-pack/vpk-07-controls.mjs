// VPK-07 positive-control suites — executes the three SHIPPED control harnesses
// and asserts their self-reported pass counts meet the frozen expectations.
// Controls are necessary-not-sufficient (oracle G6); the negative probes carry
// the adversarial weight. This file proves the control layer still executes green
// on the transport host — environment-dependent controls may legitimately differ;
// mismatches are reported, analysts adjudicate.
// Exit: 0 all suites at/above floor, 1 below floor, 2 inconclusive.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const H = path.resolve(DIR, '../../atlas/uat-execution/harness');
const SUITES = [
  { file: 'positive-controls-journal-producer.mjs', floor: 46, name: 'journal/producer' },
  { file: 'positive-controls-server-launcher.mjs', floor: 8, name: 'launcher' },
  { file: 'positive-controls-env-attestation.mjs', floor: 32, name: 'emitter' },
];
let fail = 0;
for (const s of SUITES) {
  const abs = path.join(H, s.file);
  if (!fs.existsSync(abs)) { console.log(`INCONCLUSIVE ${s.name}: ${s.file} absent`); process.exit(2); }
  const r = spawnSync('node', [abs], { encoding: 'utf8', timeout: 600000, env: process.env });
  const out = `${r.stdout || ''}${r.stderr || ''}`;
  const m = out.match(/(\d+)\/(\d+) controls pass/);
  const line = out.trim().split('\n').filter((l) => /controls pass|FAIL/.test(l)).slice(-3).join(' | ');
  if (r.status === 0 && m && Number(m[1]) >= s.floor) {
    console.log(`PASS ${s.name}: ${m[0]} (floor ${s.floor})`);
  } else {
    console.log(`FAIL ${s.name}: rc=${r.status} ${m ? m[0] : 'no summary'} floor=${s.floor} :: ${line.slice(0, 300)}`);
    fail++;
  }
}
console.log(`VPK-07: ${SUITES.length - fail}/${SUITES.length} suites green`);
process.exit(fail ? 1 : 0);
