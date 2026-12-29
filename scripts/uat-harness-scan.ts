// UAT harness static conformance scanner - enforces the v2 wiring contract
// (pluto uat-harness-v2-wiring-blueprint UH-001..007, R7 ratchet extension UH-008..UH-019).
// Fail-closed: any violation exits nonzero with the full finding list.
//
// R7 contract shape:
//  - harness2.mjs is in scanning scope (central executable logic, never exempt)
//  - every check emits its ID and the count of checks that ran, so a green run is not vacuous
//  - `--self-test` runs deliberately malformed fixtures (one per ratcheted rule) through the
//    same scan logic in a temp copy and requires each to produce findings - non-vacuous
//    negative control proving the checks fire when the protected shape is removed.
import fs from 'node:fs';
import { readGitTreeFiles } from './git-tree-inputs';
import path from 'node:path';
import os from 'node:os';

const harnessDir = 'lane-evidence/atlas/uat-execution/harness';
const canonicalDrivers = [
  'exec-chain-fresh.mjs',
  // v1.7 certified-unit mode-named wrapper shims: thin mode-injection wrappers over
  // exec-chain-fresh (process.argv mode push + import), created per CTO consolidated
  // adjudication Part 2 for driver-complete key mode-distinctness. Live certification
  // machinery, not legacy drivers — canonical by taxonomy, verified shape-safe:
  // they carry no logic beyond mode injection (UH-002 wrapper taxonomy repair).
  'exec-chain-complete.mjs',
  'exec-chain-decline.mjs',
  'exec-chain-suspend-then-consent.mjs',
  'exec-g12-v2.mjs',
  'exec-eg-all-v2.mjs',
  'exec-g00-g03.mjs',
  'exec-eg-contractor-probes.mjs',
  'exec-g11.mjs',
  'exec-g14-v2.mjs',
];
const canonicalEmitters = ['emit-evidence.mjs', 'emit-eg-evidence.py'];
const canonical = [...canonicalDrivers, ...canonicalEmitters];
const runtimeCore = ['harness2.mjs'];

type Finding = { id: string; file: string; detail: string };

// Input-provider abstraction (SH-2 hermeticity): the enforcement scan reads the
// canon git tree at the scanned ref — never the working tree. The self-test
// legitimately scans mutated temp-dir fixtures, so the fs provider is retained
// for exactly that purpose. A missing file reads as '' in both providers,
// preserving the original scan's missing-file semantics (UH-000 detects absence
// separately and must not crash).
type HarnessInputs = {
  exists(file: string): boolean;
  read(file: string): string;
  list(): string[];
};

function fsHarnessInputs(dir: string): HarnessInputs {
  return {
    exists: (file) => fs.existsSync(path.join(dir, file)),
    read: (file) => {
      const p = path.join(dir, file);
      if (!fs.existsSync(p)) return '';
      return fs.readFileSync(p, 'utf8');
    },
    list: () => (fs.existsSync(dir) ? fs.readdirSync(dir) : []),
  };
}

function gitTreeHarnessInputs(root: string, ref: string): HarnessInputs {
  const inputs = readGitTreeFiles(root, { ref, pathspec: [harnessDir] });
  const prefix = `${harnessDir}/`;
  const byName = new Map<string, string>();
  for (const file of inputs.files) {
    if (!file.startsWith(prefix)) continue;
    const base = file.slice(prefix.length);
    if (base.includes('/')) continue; // harness surface is flat per wiring contract
    byName.set(base, inputs.contents.get(file) ?? '');
  }
  if (!byName.size) {
    throw new Error(`uat-harness scan input surface at ${ref} is empty — refusing vacuous scan (fail-loud)`);
  }
  return {
    exists: (file) => byName.has(file),
    read: (file) => byName.get(file) ?? '',
    list: () => [...byName.keys()],
  };
}

function scanHarness(dir: string, inputs?: HarnessInputs): { findings: Finding[]; checksRun: string[] } {
  const surface = inputs ?? fsHarnessInputs(dir);
  const findings: Finding[] = [];
  const checksRun: string[] = [];
  function fail(id: string, file: string, detail: string) {
    findings.push({ id, file, detail });
  }
  function read(file: string): string {
    return surface.read(file);
  }
  // a missing canonical file is itself a conformance failure - and must not crash the scan
  for (const file of canonical) {
    if (!surface.exists(file)) {
      fail('UH-000', file, 'canonical file missing from harness directory');
    }
  }
  const harnessFiles = surface.list().filter(f => f.endsWith('.mjs') || f.endsWith('.py'));

  // UH-001: no executable file imports ./harness.mjs (v1)
  checksRun.push('UH-001');
  for (const file of harnessFiles) {
    const text = read(file);
    if (/from\s+['"]\.\/harness\.mjs['"]/.test(text) || /require\(['"]\.\/harness\.mjs['"]\)/.test(text)) {
      fail('UH-001', file, 'imports retired v1 harness.mjs');
    }
  }

  // UH-002: harness.mjs tombstoned; legacy exec drivers tombstoned
  checksRun.push('UH-002');
  {
    const text = read('harness.mjs');
    if (!text.includes('throw new Error')) fail('UH-002', 'harness.mjs', 'does not fail closed');
    if (/execSync|execFileSync|spawn/.test(text)) fail('UH-002', 'harness.mjs', 'still invokes subprocesses');
    if (/totpFromBase32|base32Decode/.test(text.replace(/\/\/[^\n]*/g, ''))) fail('UH-002', 'harness.mjs', 'still carries TOTP implementation');
    if (/PGPASSWORD\s*[:=]\s*['"][^'"]+/.test(text)) fail('UH-002', 'harness.mjs', 'credential-shaped literal present');
    if (/lane-work|pgsql16|C:\\\\/.test(text)) fail('UH-002', 'harness.mjs', 'host path literal present');
  }
  for (const file of harnessFiles) {
    if (canonicalDrivers.includes(file) || file === 'harness.mjs' || file === 'harness2.mjs') continue;
    if (!file.startsWith('exec-')) continue;
    const text = read(file);
    if (!text.includes('TOMBSTONED') || !text.includes('throw new Error')) {
      fail('UH-002', file, 'legacy exec driver is neither canonical nor tombstoned');
    }
  }

  // UH-003: canonical drivers/emitters contain no scratch/ reference
  checksRun.push('UH-003');
  for (const file of canonical) {
    const text = read(file);
    const hits = text.match(/scratch\/[^\s'"`)]*/g);
    if (hits) fail('UH-003', file, `scratch references: ${hits.slice(0, 3).join(', ')}`);
  }

  // UH-004: canonical drivers contain no generated UUID literals
  checksRun.push('UH-004');
  const uuidPattern = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
  for (const file of canonicalDrivers) {
    const text = read(file);
    const hits = text.match(uuidPattern);
    if (hits) fail('UH-004', file, `UUID literal(s): ${hits.slice(0, 2).join(', ')}`);
  }

  // UH-005: no host/database hardcodings in canonical files, runtime core, or README
  checksRun.push('UH-005');
  for (const file of [...canonical, ...runtimeCore, 'README.md']) {
    const text = read(file);
    // the forbidden-name literal is legitimate inside fail-closed guard/failure messages;
    // hardcoding means assignment/default usage, not prohibition prose
    const stripped005 = text.split('\n').filter(l => !/forbidden|failures\.push|must not|never/i.test(l)).join('\n');
    if (/lease_purchase_os_atlas/.test(stripped005)) fail('UH-005', file, 'atlas database name hardcoded');
    if (/0236_/.test(text)) fail('UH-005', file, 'stale migration head reference');
    if (/pgsql16|lane-work\\\\|C:\\\\Users\\\\scara/.test(text)) fail('UH-005', file, 'windows absolute host path');
  }
  for (const file of canonicalDrivers) {
    const text = read(file);
    if (/127\.0\.0\.1:3110/.test(text)) fail('UH-005', file, 'fixed loopback port literal in driver');
  }

  // UH-006: every canonical exec driver invokes beginUatRun before the first mutation-capable call
  checksRun.push('UH-006');
  for (const file of canonicalDrivers) {
    const text = read(file);
    // Delegating wrapper shims (v1.7 mode-named certified-unit wrappers): a file whose entire
    // executable content is exactly one process.argv.push('--mode=...') line plus one
    // await import('./<target>') line carries no mutation surface of its own; the UH-006
    // ordering obligation lives in the delegation target, which must itself be a canonical
    // driver scanned in this same loop. Exact-shape match, non-broadening: any additional
    // executable content or deviation falls through to the standard scan (fail-closed).
    const executableLines = text.split('\n').map((l) => l.trim()).filter((l) => l !== '' && !l.startsWith('//'));
    const [firstExecutableLine, secondExecutableLine] = executableLines;
    const delegationTarget = executableLines.length === 2
      && firstExecutableLine !== undefined
      && secondExecutableLine !== undefined
      && /^process\.argv\.push\('--mode=[a-z0-9-]+'\);$/.test(firstExecutableLine)
      ? (secondExecutableLine.match(/^await import\('\.\/([A-Za-z0-9_-]+\.mjs)'\);$/)?.[1] ?? null)
      : null;
    if (delegationTarget !== null) {
      if (!canonicalDrivers.includes(delegationTarget)) {
        fail('UH-006', file, `delegating wrapper targets non-canonical driver ${delegationTarget}`);
      }
      continue;
    }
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
  checksRun.push('UH-007');
  {
    const egText = read('exec-eg-all-v2.mjs');
    if (!egText.includes('lane-evidence/atlas/uat-execution/harness/eg-meta.json') && !egText.includes('eg-meta.json')) {
      fail('UH-007', 'exec-eg-all-v2.mjs', 'does not read canon eg-meta.json');
    }
    const g11Text = read('exec-g11.mjs');
    if (!/synthetic-evidence\.pdf/.test(g11Text) || !/lane-evidence/.test(g11Text)) {
      fail('UH-007', 'exec-g11.mjs', 'does not upload canon synthetic-evidence.pdf');
    }
    for (const canonInput of ['eg-meta.json', 'eg-sections.json', 'synthetic-evidence.pdf']) {
      if (!fs.existsSync(path.join(dir, canonInput))) {
        fail('UH-007', canonInput, 'canon input missing from committed harness directory');
      }
    }
  }

  // ---- R7 ratchet extension UH-008..UH-016 ----

  // UH-008: no scratch/uat fallback in ANY canonical runtime file including harness2.mjs;
  // harness2 requires UAT_OUTPUT_DIR unconditionally and creates a run-scoped directory
  checksRun.push('UH-008');
  {
    const text = read('harness2.mjs');
    // executable scratch usage only - prohibition prose in comments/error messages is the
    // control documenting itself, not a violation
    const noComments = text.replace(/\/\/[^\n]*/g, '');
    // Canonical freeze-journal input binding is not a fallback: the frozen journal producer
    // (witness machinery, byte-immutable) writes exactly scratch/freeze-journal.json, so the
    // certified-unit overlay measurement must read that one canonical artifact from that one
    // canonical location. The UH-008 prohibition targets scratch usage in output/artifact path
    // construction; a read-only binding to the frozen journal output contract is categorically
    // outside it. Any OTHER scratch path usage remains prohibited fail-closed.
    // (CTO adjudication lane-evidence/cto/uh008-scanner-precision-adjudication-2026-12-19.md)
    const canonicalJournalBinding = /path\.join\(\s*REPO_ROOT\s*,\s*['"]scratch['"]\s*,\s*['"]freeze-journal\.json['"]\s*\)/g;
    const noCanonicalJournal = noComments.replace(canonicalJournalBinding, 'CANONICAL_FREEZE_JOURNAL_INPUT');
    if (/scratch\/uat|path\.join\([^)]*['"]scratch['"]/.test(noCanonicalJournal)) fail('UH-008', 'harness2.mjs', 'scratch fallback path in runtime core');
    if (!/UAT_OUTPUT_DIR/.test(text)) fail('UH-008', 'harness2.mjs', 'does not reference UAT_OUTPUT_DIR');
    if (!/runDir/.test(text)) fail('UH-008', 'harness2.mjs', 'no run-scoped directory construction');
    // the env var must be REQUIRED, not optional-with-fallback: no `||` fallback on the output dir resolution
    const outputLines = text.split('\n').filter(l => l.includes('UAT_OUTPUT_DIR'));
    for (const line of outputLines) {
      if (/\|\|\s*['"]/.test(line) && !/must|required|error/i.test(line)) {
        fail('UH-008', 'harness2.mjs', `UAT_OUTPUT_DIR has a silent fallback: ${line.trim().slice(0, 100)}`);
      }
    }
  }

  // UH-009: executable G14 coverage - exactly one canonical G14 driver, harness2-based,
  // transaction-local probes with machine verdict; README coverage table must not say n/a
  checksRun.push('UH-009');
  {
    if (!canonicalDrivers.includes('exec-g14-v2.mjs')) fail('UH-009', 'scanner', 'exec-g14-v2.mjs not in canonical driver list');
    if (!fs.existsSync(path.join(dir, 'exec-g14-v2.mjs'))) {
      fail('UH-009', 'exec-g14-v2.mjs', 'canonical G14 driver missing');
    } else {
      const text = read('exec-g14-v2.mjs');
      if (!/from\s+['"]\.\/harness2\.mjs['"]/.test(text)) fail('UH-009', 'exec-g14-v2.mjs', 'not harness2-based');
      if (!/rollback/i.test(text)) fail('UH-009', 'exec-g14-v2.mjs', 'no transaction-local rollback semantics');
      if (!/pass|inconclusive/.test(text)) fail('UH-009', 'exec-g14-v2.mjs', 'no machine verdict computation');
      for (const probeId of ['G14-P1-contractor-activation','G14-P2-equipment-assignment-activation','G14-P3-negative-settlement-deduction','G14-P4-settlement-posting-block','G14-P5-ancillary-charge-authorization','G14-P6-title-transfer-event','G14-P7-contract-execution']) {
        if (!text.includes(probeId)) fail('UH-009', 'exec-g14-v2.mjs', `canonical UAT-G14 probe missing: ${probeId}`);
      }
      if (!/linehaul_revenue/.test(text)) fail('UH-009', 'exec-g14-v2.mjs', 'no positive nonwaivable linehaul_revenue credit control');
      if (!/contractor_ancillary_price_options/.test(text) || !/consentEvidenceId|consent_evidence_reference_id/.test(text)) {
        fail('UH-009', 'exec-g14-v2.mjs', 'ancillary probe lacks schema-valid active service/election fixture lineage');
      }
      if (!/psqlAs\(consentFixtureSql/.test(text) || !/contractorDatabaseUrl/.test(text)) {
        fail('UH-009', 'exec-g14-v2.mjs', 'direct contractor-consent fixture does not execute through the contractor runtime lane');
      }
      if (!/absentGateControl/.test(text) || !/enforce_synthetic_legal_gates','false/.test(text)) {
        fail('UH-009', 'exec-g14-v2.mjs', 'negative probes lack identical rolled-back absent-gate positive controls');
      }
      if (!/final_payment_confirmed/.test(text)) fail('UH-009', 'exec-g14-v2.mjs', 'title probe does not use a lawful schema-valid progression event');
      if (/transfer_initiated|['"]initiated['"]/.test(text)) fail('UH-009', 'exec-g14-v2.mjs', 'impossible title event enum reintroduced');
    }
    const readme = read('README.md');
    const g14Lines = readme.split('\n').filter(l => /G14/.test(l));
    for (const line of g14Lines) {
      if (/n\/a|no browser driver|no driver/i.test(line) && !/formerly|previously|was/i.test(line)) {
        fail('UH-009', 'README.md', `G14 coverage still documented as absent: ${line.trim().slice(0, 100)}`);
      }
    }
  }

  // UH-010: G11 suspicious/quarantine probe - deterministic fixture, scan-state assertion,
  // download refusal probe, positive control in exec-g11.mjs
  checksRun.push('UH-010');
  {
    const text = read('exec-g11.mjs');
    if (!/quarantineProbe/.test(text)) fail('UH-010', 'exec-g11.mjs', 'no quarantineProbe structured output');
    if (!/OpenAction/.test(text)) fail('UH-010', 'exec-g11.mjs', 'no active-content fixture construction');
    if (!/downloadRefused/.test(text)) fail('UH-010', 'exec-g11.mjs', 'no download refusal probe');
    if (!/positiveControl/.test(text)) fail('UH-010', 'exec-g11.mjs', 'no positive control');
    if (!/serverLogBaseline/.test(text) || !/serverLogWindow/.test(text)) fail('UH-010', 'exec-g11.mjs', 'server-log rejection correlation is not limited to a run-specific new log window');
    if (!/PRIVATE_STORAGE_ROOT/.test(text)) fail('UH-010', 'exec-g11.mjs', 'download-surface fixture does not require outside-repository private storage');
  }

  // UH-011: artifact uniqueness/hash binding - shot() collision-unique, packageArtifact emits
  // artifactPath/sha256/byteLength/kind/driver; artifactRecord never emits raw host paths
  checksRun.push('UH-011');
  {
    const text = read('harness2.mjs');
    if (!/shotCounters/.test(text)) fail('UH-011', 'harness2.mjs', 'shot() has no collision-uniqueness mechanism');
    if (!/artifactPath/.test(text)) fail('UH-011', 'harness2.mjs', 'packageArtifact does not emit package-relative artifactPath');
    if (!/sha256/.test(text) || !/byteLength/.test(text)) fail('UH-011', 'harness2.mjs', 'artifact records lack hash/byte binding');
    // artifactRecord must delegate to packageArtifact - a reintroduced raw-path shape fails
    const recMatch = text.match(/export function artifactRecord\([^)]*\)\s*\{[\s\S]{0,600}?\n\}/);
    if (recMatch && /return\s*\{\s*path:/.test(recMatch[0])) {
      fail('UH-011', 'harness2.mjs', 'artifactRecord emits raw host path shape');
    }
  }

  // UH-012: emitter contract - no hardcoded lane identity; emit-evidence.mjs is render-only
  // (no caller disposition authority); emit-eg-evidence.py computes verdicts from structured fields
  checksRun.push('UH-012');
  {
    const mjs = read('emit-evidence.mjs');
    if (/ATLAS lane automated/.test(mjs)) fail('UH-012', 'emit-evidence.mjs', 'hardcoded ATLAS executor identity');
    if (!/UAT_EXECUTOR_LANE/.test(mjs)) fail('UH-012', 'emit-evidence.mjs', 'lane not parameterized');
    if (!/render_only/.test(mjs)) fail('UH-012', 'emit-evidence.mjs', 'missing render_only authority marker');
    // caller-controlled disposition authority: the positional argv must not include a disposition slot
    const argvMatch = mjs.match(/const \[,,\s*([^\]]+)\] = process\.argv/);
    if (argvMatch && argvMatch[1] && /disposition/i.test(argvMatch[1])) {
      fail('UH-012', 'emit-evidence.mjs', 'caller-controlled disposition positional present');
    }
    const py = read('emit-eg-evidence.py');
    if (/ATLAS lane automated/.test(py)) fail('UH-012', 'emit-eg-evidence.py', 'hardcoded ATLAS executor identity');
    if (!/UAT_EXECUTOR_LANE/.test(py)) fail('UH-012', 'emit-eg-evidence.py', 'lane not parameterized');
    if (!/verdict_inputs|verdictInputs/.test(py)) fail('UH-012', 'emit-eg-evidence.py', 'no structured verdict computation');
    if (!/schemaVersion/.test(py)) fail('UH-012', 'emit-eg-evidence.py', 'no schema-versioned rollup contract');
  }

  // UH-013: G12 request identity + negative artifact classification - request_id UUID shape
  // assertion, responseCorrelation recording, negative-body exactness, real append-only probe
  checksRun.push('UH-013');
  {
    const text = read('exec-g12-v2.mjs');
    if (!/requestIdUuidShape/.test(text)) fail('UH-013', 'exec-g12-v2.mjs', 'no request_id UUID-shape assertion');
    if (!/responseCorrelation/.test(text)) fail('UH-013', 'exec-g12-v2.mjs', 'no responseCorrelation recording');
    if (!/negativeBodyEvidence/.test(text)) fail('UH-013', 'exec-g12-v2.mjs', 'no negative-body exactness evidence');
    if (!/looksLikeExportArtifact/.test(text)) fail('UH-013', 'exec-g12-v2.mjs', 'no negative artifact-shape classification');
    if (!/appendOnlyProbe/.test(text)) fail('UH-013', 'exec-g12-v2.mjs', 'no real append-only probe');
    if (/appendOnlyEnforcementConfirmed = true;/.test(text)) fail('UH-013', 'exec-g12-v2.mjs', 'hardcoded append-only claim reintroduced');
  }

  // UH-014: G13 lexical try/finally restoration in exec-chain-fresh.mjs - the restoration
  // SQL must sit inside a finally block within the suspend-mode probe region
  checksRun.push('UH-014');
  {
    const text = read('exec-chain-fresh.mjs');
    const g13Idx = text.indexOf("mode === 'suspend-then-consent'");
    if (g13Idx === -1) {
      fail('UH-014', 'exec-chain-fresh.mjs', 'no suspend-then-consent mode region');
    } else {
      const region = text.slice(g13Idx, g13Idx + 6000);
      if (!/try\s*\{/.test(region)) fail('UH-014', 'exec-chain-fresh.mjs', 'G13 probe region not enclosed in try');
      if (!/finally\s*\{/.test(region)) fail('UH-014', 'exec-chain-fresh.mjs', 'G13 probe region lacks finally restoration');
      const finallyIdx = region.indexOf('finally');
      const finallyBlock = finallyIdx !== -1 ? region.slice(finallyIdx, finallyIdx + 2600) : '';
      if (!/status='active'/.test(finallyBlock)) {
        fail('UH-014', 'exec-chain-fresh.mjs', 'restoration SQL not inside the finally block');
      }
      if (!/inconclusive/.test(region)) fail('UH-014', 'exec-chain-fresh.mjs', 'no inconclusive-on-restoration-failure semantics');
    }
  }

  // UH-015: portal-subject discovery must exclude reserved UAT fixture contractors. G14's
  // committed fixture arrangements are syntactically valid but not semantically seeded subjects;
  // selecting them in chain drivers produces structurally meaningless zero-document evidence.
  checksRun.push('UH-015');
  {
    const text = read('harness2.mjs');
    if (!/legal_name not like 'UAT-%'/.test(text)) {
      fail('UH-015', 'harness2.mjs', 'portal contractor discovery does not exclude reserved UAT fixture namespace');
    }
  }

  checksRun.push('UH-016');
  {
    const core = read('harness2.mjs');
    const g11 = read('exec-g11.mjs');
    const emitter = read('emit-evidence.mjs');
    if (!/portableEvidencePath/.test(core) || !/path:\s*portableEvidencePath\(c\.attestationPath\)/.test(core)) {
      fail('UH-016', 'harness2.mjs', 'attestation evidence path is not normalized to a portable/non-host reference');
    }
    if (!/path:\s*portableEvidencePath\(canonPdf\)/.test(g11)) {
      fail('UH-016', 'exec-g11.mjs', 'canon evidence PDF reference is not portable/non-host');
    }
    if (!/sanitizeHostPaths/.test(emitter) || !/sanitizeHostPaths\(compactExtract\(out\)\)/.test(emitter)) {
      fail('UH-016', 'emit-evidence.mjs', 'rendered evidence extract lacks host-path sanitization');
    }
  }

  // UH-017: SQL row output must be portable across Windows/Unix psql line endings.
  // Without CRLF normalization, machine fields carry stray carriage-return terminators and
  // exact downstream comparisons become platform-dependent.
  checksRun.push('UH-017');
  {
    const text = read('harness2.mjs');
    if (!/raw\.split\(\/\\r\?\\n\/\)/.test(text)) {
      fail('UH-017', 'harness2.mjs', 'sysq does not normalize CRLF/LF row output portably');
    }
  }

  // UH-018: EG workflow visibility capture must unpaginate the 49-row checklist before
  // document-identifier visibility assertions; otherwise results depend on first-page ordering.
  checksRun.push('UH-018');
  {
    const text = read('exec-eg-all-v2.mjs');
    if (!/Contractor legal required document checklist rows per page/.test(text) || !/selectOption\(checklistPageSizeSelector,\s*'50'\)/.test(text) || !/allRowsPaginationTextVisible/.test(text)) {
      fail('UH-018', 'exec-eg-all-v2.mjs', 'EG workflow capture does not exercise/record the 50-row checklist pagination control');
    }
  }

  // UH-019: contractor-portal access-denial pages are negative boundary evidence. The portal
  // access boundary is not an operational authorization surface merely because it lacks the
  // generic blocked/unavailable wording used on management screens.
  checksRun.push('UH-019');
  // Post keyword-era migration (D1-adjudicated, EG-IW2 conform-verified): the contractor-portal
  // access boundary is negative boundary evidence carried by structural-correspondence machinery,
  // never keyword classification. Enforcement follows the semantic's actual locations:
  // the probes driver must emit the self-describing query-shape-replication measurementBasis, and
  // the emission transformer must carry the contractor_boundary_structural assertion.
  // exec-eg-all-v2 is intentionally absent here: post-cutover it is a pure structural-capture
  // orchestrator with zero boundary semantics of its own.
  const probesText = read('exec-eg-contractor-probes.mjs');
  if (!probesText.includes("measurementBasis: 'exact-portal-query-shape-replication'")) {
    fail('UH-019', 'exec-eg-contractor-probes.mjs', 'contractor boundary measurement is not the structural query-shape-replication correspondence');
  }
  const emitTextUh019 = read('emit-script-evidence.mjs');
  if (!emitTextUh019.includes("assertion('contractor_boundary_structural'")) {
    fail('UH-019', 'emit-script-evidence.mjs', 'emission does not carry the contractor_boundary_structural assertion');
  }

  return { findings, checksRun };
}

// ---------- self-test: deliberately malformed fixtures must each produce findings ----------
let cachedSelfTestInputs: HarnessInputs | undefined;
function selfTestInputs(): HarnessInputs {
  if (!cachedSelfTestInputs) cachedSelfTestInputs = gitTreeHarnessInputs('.', selfTestRef);
  return cachedSelfTestInputs;
}
let selfTestRef = 'HEAD';

function selfTest(): boolean {
  const mutations: Array<{ name: string; mutate: (dir: string) => void; expectId: string }> = [
    {
      name: 'scratch fallback reintroduced in harness2',
      expectId: 'UH-008',
      mutate: (dir) => {
        const p = path.join(dir, 'harness2.mjs');
        fs.writeFileSync(p, fs.readFileSync(p, 'utf8') + '\n// scratch/uat fallback\nconst x = "scratch/uat";\n');
      },
    },
    {
      name: 'G14 driver removed',
      expectId: 'UH-009',
      mutate: (dir) => { fs.rmSync(path.join(dir, 'exec-g14-v2.mjs')); },
    },
    {
      name: 'G14 absent-gate positive controls removed',
      expectId: 'UH-009',
      mutate: (dir) => {
        const p = path.join(dir, 'exec-g14-v2.mjs');
        fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/absentGateControl/g, 'removedControl').replace(/enforce_synthetic_legal_gates','false/g, "enforce_synthetic_legal_gates','true"));
      },
    },
    {
      name: 'G14 contractor runtime lane removed',
      expectId: 'UH-009',
      mutate: (dir) => {
        const p = path.join(dir, 'exec-g14-v2.mjs');
        fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/psqlAs\(consentFixtureSql/g, 'psql(consentFixtureSql'));
      },
    },
    {
      name: 'G11 quarantine probe removed',
      expectId: 'UH-010',
      mutate: (dir) => {
        const p = path.join(dir, 'exec-g11.mjs');
        fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/quarantineProbe/g, 'removedProbe'));
      },
    },
    {
      name: 'G11 log-window/storage isolation removed',
      expectId: 'UH-010',
      mutate: (dir) => {
        const p = path.join(dir, 'exec-g11.mjs');
        fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/serverLogBaseline/g, 'removedBaseline').replace(/serverLogWindow/g, 'removedWindow').replace(/PRIVATE_STORAGE_ROOT/g, 'REMOVED_STORAGE_ROOT'));
      },
    },
    {
      name: 'artifactRecord raw host path shape reintroduced',
      expectId: 'UH-011',
      mutate: (dir) => {
        const p = path.join(dir, 'harness2.mjs');
        const text = fs.readFileSync(p, 'utf8');
        fs.writeFileSync(p, text.replace(
          /export function artifactRecord\([^)]*\)\s*\{[\s\S]{0,600}?\n\}/,
          'export function artifactRecord(filePath) {\n  const bytes = fs.readFileSync(filePath);\n  return { path: filePath, sha256: "x", byteLength: bytes.length };\n}'
        ));
      },
    },
    {
      name: 'emitter hardcoded ATLAS identity reintroduced',
      expectId: 'UH-012',
      mutate: (dir) => {
        const p = path.join(dir, 'emit-evidence.mjs');
        fs.writeFileSync(p, fs.readFileSync(p, 'utf8') + '\nconst x = "ATLAS lane automated harness";\n');
      },
    },
    {
      name: 'G12 append-only hardcoded claim reintroduced',
      expectId: 'UH-013',
      mutate: (dir) => {
        const p = path.join(dir, 'exec-g12-v2.mjs');
        fs.writeFileSync(p, fs.readFileSync(p, 'utf8') + '\nout.x = {}; out.x.appendOnlyEnforcementConfirmed = true;\n');
      },
    },
    {
      name: 'portable evidence path normalization removed',
      expectId: 'UH-016',
      mutate: (dir) => {
        const p = path.join(dir, 'harness2.mjs');
        fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/portableEvidencePath/g, 'removedPortableEvidencePath'));
      },
    },
    {
      name: 'portal discovery UAT fixture exclusion removed',
      expectId: 'UH-015',
      mutate: (dir) => {
        const p = path.join(dir, 'harness2.mjs');
        fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/legal_name not like 'UAT-%'/g, 'legal_name is not null'));
      },
    },
    {
      name: 'G13 finally restoration removed',
      expectId: 'UH-014',
      mutate: (dir) => {
        const p = path.join(dir, 'exec-chain-fresh.mjs');
        fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/finally\s*\{/g, 'if (true) {'));
      },
    },
    {
      name: 'sysq CRLF normalization removed',
      expectId: 'UH-017',
      mutate: (dir) => {
        const p = path.join(dir, 'harness2.mjs');
        fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/raw\.split\(\/\\r\?\\n\/\)/g, "raw.split('\\n')"));
      },
    },
    {
      name: 'EG checklist unpagination removed',
      expectId: 'UH-018',
      mutate: (dir) => {
        const p = path.join(dir, 'exec-eg-all-v2.mjs');
        fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/await page\.selectOption\(checklistPageSizeSelector,\s*'50'\);/g, 'void 0;'));
      },
    },
    {
      name: 'portal access-boundary classification removed',
      expectId: 'UH-019',
      mutate: (dir) => {
        const pp = path.join(dir, 'exec-eg-contractor-probes.mjs');
        fs.writeFileSync(pp, fs.readFileSync(pp, 'utf8').replace(/measurementBasis: 'exact-portal-query-shape-replication'/g, ''));
        const pe = path.join(dir, 'emit-script-evidence.mjs');
        fs.writeFileSync(pe, fs.readFileSync(pe, 'utf8').replace(/assertion\('contractor_boundary_structural'/g, ''));
      },
    },
  ];
  let ok = true;
  for (const m of mutations) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'uhscan-selftest-'));
    for (const f of selfTestInputs().list()) {
      fs.writeFileSync(path.join(tmp, f), selfTestInputs().read(f));
    }
    m.mutate(tmp);
    const { findings } = scanHarness(tmp);
    const hit = findings.some(f => f.id === m.expectId);
    if (hit) {
      console.log(` self-test PASS: mutation '${m.name}' produced expected ${m.expectId} finding`);
    } else {
      console.error(` self-test FAIL: mutation '${m.name}' produced NO ${m.expectId} finding - check is vacuous`);
      ok = false;
    }
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  return ok;
}

// ---------- main ----------
const refIndexMain = process.argv.indexOf('--ref');
const scanRef = refIndexMain !== -1 ? process.argv[refIndexMain + 1] ?? 'HEAD' : 'HEAD';

if (process.argv.includes('--self-test')) {
  selfTestRef = scanRef;
  const ok = selfTest();
  if (!ok) { console.error('scanner self-test FAILED'); process.exit(1); }
  console.log('scanner self-test clean: all mutations detected');
  process.exit(0);
}

const { findings, checksRun } = scanHarness(harnessDir, gitTreeHarnessInputs('.', scanRef));
if (findings.length) {
  console.error(`UAT harness scan FAILED - ${findings.length} finding(s) across checks ${checksRun.join(',')}:`);
  for (const f of findings) console.error(` ${f.id} ${f.file}: ${f.detail}`);
  process.exit(1);
}
console.log(`UAT harness scan clean: ${checksRun.length} checks ran (${checksRun.join(', ')}) over canonical harness - green run is non-vacuous`);
