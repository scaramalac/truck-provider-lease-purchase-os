// UAT harness static conformance scanner - enforces the v2 wiring contract
// (pluto uat-harness-v2-wiring-blueprint, static scanner design UH-001..UH-007).
// Fail-closed: any violation exits nonzero with the full finding list.
import fs from 'node:fs';
import path from 'node:path';

const harnessDir = 'lane-evidence/atlas/uat-execution/harness';
const canonicalDrivers = [
  'exec-chain-fresh.mjs',
  'exec-g12-v2.mjs',
  'exec-eg-all-v2.mjs',
  'exec-g00-g03.mjs',
  'exec-eg-contractor-probes.mjs',
  'exec-g11.mjs',
  'exec-g14-v2.mjs',
];
const canonicalEmitters = ['emit-evidence.mjs', 'emit-eg-evidence.py'];
const canonical = [...canonicalDrivers, ...canonicalEmitters];

type Finding = { id: string; file: string; detail: string };
const findings: Finding[] = [];
function fail(id: string, file: string, detail: string) {
  findings.push({ id, file, detail });
}

function read(file: string): string {
  return fs.readFileSync(path.join(harnessDir, file), 'utf8');
}

const harnessFiles = fs.readdirSync(harnessDir).filter(f => f.endsWith('.mjs') || f.endsWith('.py'));

// UH-001: no executable file imports ./harness.mjs (v1)
for (const file of harnessFiles) {
  const text = read(file);
  if (/from\s+['"]\.\/harness\.mjs['"]/.test(text) || /require\(['"]\.\/harness\.mjs['"]\)/.test(text)) {
    fail('UH-001', file, 'imports retired v1 harness.mjs');
  }
}

// UH-002: harness.mjs is tombstoned - throws, and contains no credential literals,
// host paths, psql invocation, or executable TOTP helpers
{
  const text = read('harness.mjs');
  if (!text.includes('throw new Error')) fail('UH-002', 'harness.mjs', 'does not fail closed');
  if (/execSync|execFileSync|spawn/.test(text)) fail('UH-002', 'harness.mjs', 'still invokes subprocesses');
  if (/totpFromBase32|base32Decode/.test(text.replace(/\/\/[^\n]*/g, ''))) fail('UH-002', 'harness.mjs', 'still carries TOTP implementation');
  if (/PGPASSWORD\s*[:=]\s*['"][^'"]+/.test(text)) fail('UH-002', 'harness.mjs', 'credential-shaped literal present');
  if (/lane-work|pgsql16|C:\\\\/.test(text)) fail('UH-002', 'harness.mjs', 'host path literal present');
}
// tombstoned legacy drivers must also fail closed
for (const file of harnessFiles) {
  if (canonicalDrivers.includes(file) || file === 'harness.mjs' || file === 'harness2.mjs') continue;
  if (!file.startsWith('exec-')) continue;
  const text = read(file);
  if (!text.includes('TOMBSTONED') || !text.includes('throw new Error')) {
    fail('UH-002', file, 'legacy exec driver is neither canonical nor tombstoned');
  }
}

// UH-003: canonical drivers/emitters contain no scratch/ reference
for (const file of canonical) {
  const text = read(file);
  const hits = text.match(/scratch\/[^\s'"`)]*/g);
  if (hits) fail('UH-003', file, `scratch references: ${hits.slice(0, 3).join(', ')}`);
}

// UH-004: canonical drivers contain no generated UUID literals
const uuidPattern = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
for (const file of canonicalDrivers) {
  const text = read(file);
  const hits = text.match(uuidPattern);
  if (hits) fail('UH-004', file, `UUID literal(s): ${hits.slice(0, 2).join(', ')}`);
}

// UH-005: no host/database hardcodings in canonical files or README
for (const file of [...canonical, 'README.md']) {
  const text = read(file);
  if (/lease_purchase_os_atlas/.test(text)) fail('UH-005', file, 'atlas database name hardcoded');
  if (/0236_/.test(text)) fail('UH-005', file, 'stale migration head reference');
  if (/pgsql16|lane-work\\\\|C:\\\\Users\\\\scara/.test(text)) fail('UH-005', file, 'windows absolute host path');
}
// 127.0.0.1:3110 is permitted only as a documented default example in harness2 config/README,
// never as a behavioral constant in drivers
for (const file of canonicalDrivers) {
  const text = read(file);
  if (/127\.0\.0\.1:3110/.test(text)) fail('UH-005', file, 'fixed loopback port literal in driver');
}

// UH-006: every canonical exec driver invokes beginUatRun before the first mutation-capable call
for (const file of canonicalDrivers) {
  const text = read(file);
  const beginIdx = text.indexOf('beginUatRun(');
  if (beginIdx === -1) { fail('UH-006', file, 'never invokes beginUatRun'); continue; }
  const mutationTokens = ['requestSubmit', 'setInputFiles', "psql(`begin", 'fetch('];
  for (const token of mutationTokens) {
    const idx = text.indexOf(token);
    if (idx !== -1 && idx < beginIdx) {
      fail('UH-006', file, `${token} appears before beginUatRun()`);
    }
  }
}

// UH-007: EG/PDF canon input references resolve to committed harness paths
{
  const egText = read('exec-eg-all-v2.mjs');
  if (!egText.includes('lane-evidence/atlas/uat-execution/harness/eg-meta.json')) {
    fail('UH-007', 'exec-eg-all-v2.mjs', 'does not read canon eg-meta.json');
  }
  const g11Text = read('exec-g11.mjs');
  if (!/synthetic-evidence\.pdf/.test(g11Text) || !/lane-evidence/.test(g11Text)) {
    fail('UH-007', 'exec-g11.mjs', 'does not upload canon synthetic-evidence.pdf');
  }
  for (const canonInput of ['eg-meta.json', 'eg-sections.json', 'synthetic-evidence.pdf']) {
    if (!fs.existsSync(path.join(harnessDir, canonInput))) {
      fail('UH-007', canonInput, 'canon input missing from committed harness directory');
    }
  }
}

if (findings.length) {
  console.error(`UAT harness scan FAILED - ${findings.length} finding(s):`);
  for (const f of findings) console.error(` ${f.id} ${f.file}: ${f.detail}`);
  process.exit(1);
}
console.log(`UAT harness scan clean: UH-001..UH-007 over ${harnessFiles.length} harness files (${canonical.length} canonical)`);
