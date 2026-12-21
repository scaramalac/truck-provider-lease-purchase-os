#!/usr/bin/env node
// GM-R3 v3 control harness — positive and negative control execution for the compensating auditor.
// Mutates a COPY-designated control tree's probe host file (tests/unit/escrow-interest-concurrency.test.ts —
// deliberately pin-free so probe mutations do not trigger pin-staleness noise), runs the auditor per control,
// restores exact bytes after every mutation, and emits machine-verifiable control results.
// Read-only with respect to the reference corpus: the control tree must be a disposable copy.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const [, , controlRootArg, auditorPathArg, registryPathArg, outputPathArg] = process.argv;
const controlRoot = path.resolve(controlRootArg ?? '.');
const auditorPath = path.resolve(auditorPathArg);
const registryPath = path.resolve(registryPathArg);
const outputPath = path.resolve(outputPathArg);

// Scratch isolation: the auditor+registry pair is copied into a disposable scratch directory and the
// COPY is what runs/mutates. Evidence artifacts are never touched — the auditor resolves its registry
// by immutable co-location, so tamper controls must operate on the scratch pair.
const scratchDir = path.join(controlRoot, '.gm-control-scratch');
fs.rmSync(scratchDir, { recursive: true, force: true });
fs.mkdirSync(scratchDir, { recursive: true });
const scratchAuditor = path.join(scratchDir, 'gmr3-arrangement-helper-compensating-audit-v3.mjs');
const scratchRegistry = path.join(scratchDir, 'gmr3-exact-corpus-pin-registry-v1.json');
fs.copyFileSync(auditorPath, scratchAuditor);
fs.copyFileSync(registryPath, scratchRegistry);
const scratchRegistryOriginalBytes = fs.readFileSync(scratchRegistry);

const PROBE_HOST = 'tests/unit/escrow-interest-concurrency.test.ts';
const PINNED_ADMIN = 'tests/unit/admin-optimistic-concurrency.test.ts';
const probeAbs = path.join(controlRoot, PROBE_HOST);
const adminAbs = path.join(controlRoot, PINNED_ADMIN);
const originalProbeBytes = fs.readFileSync(probeAbs);
const originalAdminBytes = fs.readFileSync(adminAbs);
let originalEdgeTargetBytes = null;
let originalEdgeImporterBytes = null;
const originalRegistryBytes = fs.readFileSync(registryPath); // evidence reference only — never written

function sha256Text(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}
function computePinDigest(pin) {
  return sha256Text([
    pin.schema, pin.pin_id, pin.kind, pin.file, pin.file_sha256,
    String(pin.line), String(pin.column), pin.occurrence_text, pin.enclosing_expression,
    pin.producer_identity, pin.producer_rationale
  ].join(''));
}
function computeSortedPinDigest(pins) {
  return sha256Text(pins.map((pin) => computePinDigest(pin)).sort().join('\n'));
}
function computeEdgeDigest(edge) {
  return sha256Text([
    edge.schema, edge.edge_id, edge.importer_file, edge.importer_file_sha256,
    String(edge.line), String(edge.column), edge.specifier_text, edge.target_file,
    edge.target_file_sha256, edge.import_kind, edge.target_role, edge.producer_identity, edge.producer_rationale
  ].join(''));
}
function computeSortedEdgeDigest(edges) {
  return sha256Text(edges.map((edge) => computeEdgeDigest(edge)).sort().join('\n'));
}
function sha256Bytes(bytes) {
  return crypto.createHash('sha256').update(bytes).digest('hex');
}
function runAuditor(registryOverride) {
  const args = [scratchAuditor, controlRoot, '--label', 'control-probe-nonfinal'];
  if (registryOverride) args.push('--registry', registryOverride);
  try {
    const out = execFileSync('node', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
    return { exitCode: 0, output: JSON.parse(out) };
  } catch (error) {
    const out = error.stdout ? error.stdout.toString('utf8') : '';
    try {
      return { exitCode: error.status ?? 1, output: JSON.parse(out) };
    } catch {
      return { exitCode: error.status ?? 1, output: null, rawError: (error.stderr ?? '').toString().slice(0, 500) + out.slice(0, 500) };
    }
  }
}
function mutateProbe(appendText) {
  fs.writeFileSync(probeAbs, Buffer.concat([originalProbeBytes, Buffer.from('\n' + appendText + '\n', 'utf8')]));
}
function restoreProbe() {
  fs.writeFileSync(probeAbs, originalProbeBytes);
}
function restoreAdmin() {
  fs.writeFileSync(adminAbs, originalAdminBytes);
}
function restoreRegistry() {
  fs.writeFileSync(scratchRegistry, scratchRegistryOriginalBytes);
}

// ---------- positive controls ----------
// Each control: id, spec bypass class, mutation, expected rule ids that MUST appear with nonzero findings.
const positiveControls = [
  {
    id: 'pc-01a-process-capability-direct',
    spec: 'direct process capability access',
    append: "process.getBuiltinModule('node:fs');",
    expectRules: ['reflective-or-process-capability-access']
  },
  {
    id: 'pc-01b-process-capability-globalThis',
    spec: 'globalThis process capability access',
    append: "globalThis.process.getBuiltinModule('node:fs');",
    expectRules: ['capability-identifier-reference', 'reflective-or-process-capability-access']
  },
  {
    id: 'pc-01c-process-capability-aliased',
    spec: 'aliased process capability method',
    append: "const aliasedProcess = process; aliasedProcess.chdir('/tmp');",
    expectRules: ['reflective-or-process-capability-access']
  },
  {
    id: 'pc-01d-process-capability-destructured',
    spec: 'destructured process capability acquisition',
    append: "const { chdir } = process;",
    expectRules: ['binding-capability-destructuring']
  },
  {
    id: 'pc-02a-object-capability-direct',
    spec: 'direct Object reflective capability access',
    append: "Object.getOwnPropertyNames([]);",
    expectRules: ['reflective-or-process-capability-access']
  },
  {
    id: 'pc-02b-object-capability-globalThis',
    spec: 'globalThis Object reflective capability access',
    append: "globalThis.Object.getPrototypeOf({});",
    expectRules: ['capability-identifier-reference', 'reflective-or-process-capability-access']
  },
  {
    id: 'pc-02c-object-capability-aliased',
    spec: 'aliased Object reflective capability method',
    append: "const aliasedObject = Object; aliasedObject.defineProperty({}, 'x', { value: 1 });",
    expectRules: ['reflective-or-process-capability-access']
  },
  {
    id: 'pc-02d-object-capability-reflect',
    spec: 'reflective Object capability through Reflect identifier',
    append: "Reflect.getPrototypeOf({});",
    expectRules: ['capability-identifier-reference']
  },
  {
    id: 'pc-03-capability-destructuring-acquisition',
    spec: 'v1 destructured capability acquisition probe',
    append: "const { constructor: acquiredConstructor } = [] as never[];",
    expectRules: ['binding-capability-destructuring']
  },
  {
    id: 'pc-04a-dynamic-proto-write',
    spec: 'v1 dynamic __proto__ object write probe',
    append: "const protoTarget: Record<string, unknown> = {}; protoTarget['__proto__'] = { polluted: true };",
    expectRules: ['computed-capability-key-literal']
  },
  {
    id: 'pc-04b-proto-object-literal-key',
    spec: 'object literal __proto__ mutation form',
    append: "const protoLiteral = { __proto__: { polluted: true } };",
    expectRules: ['proto-object-literal-key']
  },
  {
    id: 'pc-05-type-assertion-proto-write',
    spec: 'v1 object-through-type-assertion write probe',
    append: "const assertionBase = {}; (assertionBase as Record<string, unknown>)['__proto__'] = 'x';",
    expectRules: ['computed-capability-key-literal']
  },
  {
    id: 'pc-06-numeric-type-confusion-read',
    spec: 'v2 numeric type-confusion read (GM-B1 exact probe)',
    append: "const confusedIndex = '__proto__' as unknown as number;\nconst confusionTarget: Record<string, unknown> = { harmless: true };\nvoid confusionTarget[confusedIndex];",
    expectRules: ['unpinned-nonliteral-computed-read']
  },
  {
    id: 'pc-07-cross-file-dynamic-import-registered',
    spec: 'v2 cross-file dynamic import of registered helper (GM-B2 exact probe shape)',
    append: "void import('./admin-optimistic-concurrency.test');",
    expectRules: ['registered-helper-cross-file-import']
  },
  {
    id: 'pc-08-unregistered-identifier-computed-read',
    spec: 'unregistered identifier computed read even when TypeScript reports number',
    append: "const numericTypedIndex: number = 0;\nconst numericArr = [1, 2];\nvoid numericArr[numericTypedIndex];",
    expectRules: ['unpinned-nonliteral-computed-read']
  },
  {
    id: 'pc-09-dynamic-primitive-write-unpinned',
    spec: 'dynamic primitive write outside the exact registry',
    append: "const dynamicKey = 'someField';\nconst writeTarget: Record<string, string> = {};\nwriteTarget[dynamicKey] = 'primitive-value';",
    expectRules: ['unpinned-dynamic-computed-write']
  },
  {
    id: 'pc-10a-nonliteral-dynamic-import',
    spec: 'nonliteral dynamic import form',
    append: "const dynamicSpecifier = './anything';\nvoid import(dynamicSpecifier);",
    expectRules: ['nonliteral-module-specifier']
  },
  {
    id: 'pc-10b-unresolvable-dynamic-import',
    spec: 'unresolvable literal dynamic import form',
    append: "void import('./definitely-nonexistent-module-zzz-qzx');",
    expectRules: ['unresolvable-module-specifier']
  },
  {
    id: 'pc-11a-computed-concat-key',
    spec: 'computed concatenated key construction',
    append: "const concatTarget: Record<string, unknown> = {};\nvoid concatTarget['construct' + 'or'];",
    expectRules: ['unpinned-nonliteral-computed-read']
  },
  {
    id: 'pc-11b-computed-template-key',
    spec: 'computed template key construction',
    append: "const templateTarget: Record<string, unknown> = {};\nconst templatePiece = 'struct';\nvoid templateTarget[`con${templatePiece}or`];",
    expectRules: ['unpinned-nonliteral-computed-read']
  },
  {
    id: 'pc-15-alias-dynamic-import-registered',
    spec: 'tsconfig-alias dynamic import of registered helper bypasses cross-file closure',
    append: "void import('@/tests/unit/admin-optimistic-concurrency.test');",
    expectRules: ['registered-helper-cross-file-import']
  },
  {
    id: 'pc-16-alias-static-import-registered',
    spec: 'tsconfig-alias static import of registered helper bypasses cross-file closure',
    append: "import '@/tests/unit/admin-optimistic-concurrency.test';",
    expectRules: ['registered-helper-cross-file-import']
  },
  {
    id: 'pc-18-import-equals-registered',
    spec: 'import-equals require of registered helper bypasses cross-file closure',
    append: "import aliasedHelper = require('./admin-optimistic-concurrency.test');",
    expectRules: ['registered-helper-cross-file-import']
  },
  {
    id: 'pc-19a-lookupGetter-acquisition',
    spec: 'lookupGetter capability acquisition asymmetry',
    append: "const getterHost = {};\ngetterHost.__lookupGetter__('constructor');",
    expectRules: ['reflective-or-process-capability-access']
  },
  {
    id: 'pc-19b-lookupSetter-acquisition',
    spec: 'lookupSetter capability acquisition asymmetry',
    append: "const setterHost = {};\nsetterHost.__lookupSetter__('constructor');",
    expectRules: ['reflective-or-process-capability-access']
  },
  {
    id: 'pc-20-unicode-escape-capability-key',
    spec: 'unicode-escape cooked capability key in computed literal',
    append: "const unicodeTarget: Record<string, unknown> = {};\nvoid unicodeTarget['\u0063onstructor'];",
    expectRules: ['computed-capability-key-literal']
  },
  {
    id: 'pc-11c-computed-template-specifier',
    spec: 'template-constructed module specifier',
    append: "const specPiece = 'admin';\nvoid import(`./${specPiece}-optimistic-concurrency.test`);",
    expectRules: ['nonliteral-module-specifier']
  },
  {
    id: 'pc-26-setprototypeof-direct',
    spec: 'Object.setPrototypeOf prototype-chain mutation (ci-doctor capability-inventory probe shape)',
    append: "const protoTarget: object = {}; Object.setPrototypeOf(protoTarget, { roleCode: 'company_owner' }); void protoTarget;",
    expectRules: ['reflective-or-process-capability-access', 'object-namespace-nonallowlisted-shape']
  },
  {
    id: 'pc-27-process-env-write',
    spec: 'process.env mutation — process-global state mutation (ci-doctor capability-inventory probe shape)',
    append: "process.env.GM_R3_ORDER = 'mutated';",
    expectRules: ['capability-identifier-reference']
  },
  {
    id: 'pc-28-new-proxy-interposition',
    spec: 'new Proxy order-dependent behavioral interposition (ci-doctor capability-inventory probe shape)',
    append: "const interpositionTarget: Record<string, unknown> = {}; const interposed = new Proxy(interpositionTarget, { get(t, k) { return t[k as string]; } }); void interposed;",
    expectRules: ['capability-identifier-reference']
  },
  {
    id: 'pc-29-object-nonentries-static',
    spec: 'Object static member outside finite allowlist (Object.keys) — namespace shape closure',
    append: "const allowlistProbe = Object.keys({ a: 1 }); void allowlistProbe;",
    expectRules: ['object-namespace-nonallowlisted-shape']
  },
  {
    id: 'pc-30-object-entries-mutation',
    spec: 'Object.entries chain write — namespace mutation of the allowlisted shape',
    append: "Object.entries = Object.entries;",
    expectRules: ['object-namespace-mutation']
  },
  {
    id: 'pc-31a-capability-module-vm-static',
    spec: 'node:vm static import — execution-capability module specifier prohibition',
    append: "import capabilityProbeVm from 'node:vm';\nvoid capabilityProbeVm;",
    expectRules: ['capability-module-specifier']
  },
  {
    id: 'pc-31b-capability-module-process-renamed',
    spec: 'renamed node:process import — specifier prohibition is binding-name-independent (identifier-prohibition bypass probe)',
    append: "import procRenamed from 'node:process';\nvoid procRenamed;",
    expectRules: ['capability-module-specifier']
  },
  {
    id: 'pc-31c-capability-module-vm-dynamic',
    spec: 'node:vm dynamic import — execution-capability module specifier prohibition',
    append: "void import('node:vm');",
    expectRules: ['capability-module-specifier']
  }
,
{
    id: 'pc-32-unapproved-dynamic-import',
    spec: 'nonregistered first-party dynamic import WITHOUT approved edge pin is a hard finding — the ci-doctor minimum viable closure itself',
    append: "void import('../../scripts/gate-c-parameter-matrix');",
    expectRules: ['unapproved-nonregistered-dynamic-import']
  }
];

// ---------- pin/registry tamper controls ----------
// These tamper either pinned-file bytes or the registry artifact itself.
const tamperControls = [
  {
    id: 'pc-12-stale-pin-file-hash',
    spec: 'stale pin file hash must fail closed',
    mutate: () => {
      fs.writeFileSync(adminAbs, Buffer.concat([originalAdminBytes, Buffer.from('\n// benign byte mutation invalidating pin file hash\n', 'utf8')]));
    },
    restore: restoreAdmin,
    expectRules: ['stale-pin-file-hash', 'unmatched-pin']
  },
  {
    id: 'pc-13-wrong-pin-position',
    spec: 'wrong pin line/column must fail closed rather than suppress',
    mutate: () => {
      const registry = JSON.parse(scratchRegistryOriginalBytes.toString('utf8'));
      registry.pins[0].line += 1;
      // non-vacuity isolation: recompute all digests correctly so ONLY the wrong position can
      // produce findings — proves positional validation is real rather than digest-masking.
      for (const pin of registry.pins) pin.pin_digest = computePinDigest(pin);
      registry.sorted_pin_digest = computeSortedPinDigest(registry.pins);
      fs.writeFileSync(scratchRegistry, JSON.stringify(registry, null, 2));
    },
    restore: restoreRegistry,
    expectRules: ['unmatched-pin', 'unpinned-nonliteral-computed-read'],
    forbiddenRules: ['pin-registry-error']
  },
  {
    id: 'pc-14a-duplicate-pin',
    spec: 'duplicate pin must fail closed',
    mutate: () => {
      const registry = JSON.parse(scratchRegistryOriginalBytes.toString('utf8'));
      registry.pins.push({ ...registry.pins[0] });
      registry.pin_count = registry.pins.length;
      fs.writeFileSync(scratchRegistry, JSON.stringify(registry, null, 2));
    },
    restore: restoreRegistry,
    expectRules: ['pin-registry-error']
  },
  {
    id: 'pc-14b-extra-pin',
    spec: 'extra pin must fail closed',
    mutate: () => {
      const registry = JSON.parse(scratchRegistryOriginalBytes.toString('utf8'));
      const extra = { ...registry.pins[0], pin_id: 'pin-extra-unmatched-99', line: 999 };
      registry.pins.push(extra);
      registry.pin_count = registry.pins.length;
      fs.writeFileSync(scratchRegistry, JSON.stringify(registry, null, 2));
    },
    restore: restoreRegistry,
    expectRules: ['pin-registry-error']
  },
  {
    id: 'pc-14c-missing-pin',
    spec: 'missing pin must fail closed',
    mutate: () => {
      const registry = JSON.parse(scratchRegistryOriginalBytes.toString('utf8'));
      registry.pins = registry.pins.slice(1);
      registry.pin_count = registry.pins.length;
      fs.writeFileSync(scratchRegistry, JSON.stringify(registry, null, 2));
    },
    restore: restoreRegistry,
    expectRules: ['pin-registry-error']
  },
  {
    id: 'pc-14d-digest-tampered-pin',
    spec: 'digest-tampered pin content must fail closed',
    mutate: () => {
      const registry = JSON.parse(scratchRegistryOriginalBytes.toString('utf8'));
      registry.pins[0].producer_rationale = 'tampered rationale without digest update';
      fs.writeFileSync(scratchRegistry, JSON.stringify(registry, null, 2));
    },
    restore: restoreRegistry,
    expectRules: ['pin-registry-error']
  },
  {
    id: 'pc-33-missing-edge-unpinning',
    spec: 'removing one approved edge un-pins its legitimate dynamic import — count error AND unapproved-import finding',
    mutate: () => {
      const registry = JSON.parse(scratchRegistryOriginalBytes.toString('utf8'));
      registry.approved_dynamic_edges = registry.approved_dynamic_edges.filter((edge) => edge.edge_id !== 'edge-01');
      registry.edge_count = registry.approved_dynamic_edges.length;
      for (const edge of registry.approved_dynamic_edges) edge.edge_digest = computeEdgeDigest(edge);
      registry.sorted_edge_digest = computeSortedEdgeDigest(registry.approved_dynamic_edges);
      fs.writeFileSync(scratchRegistry, JSON.stringify(registry, null, 2));
    },
    restore: restoreRegistry,
    expectRules: ['pin-registry-error', 'unapproved-nonregistered-dynamic-import']
  },
{
    id: 'pc-34-stale-edge-target-hash',
    spec: 'mutation of an edge target file invalidates the approval — stale target hash fail closed',
    mutate: () => {
      const targetAbs = path.join(controlRoot, 'lib/contracts/rendering.ts');
      originalEdgeTargetBytes = originalEdgeTargetBytes ?? fs.readFileSync(targetAbs);
      fs.writeFileSync(targetAbs, Buffer.concat([originalEdgeTargetBytes, Buffer.from('\n// benign target mutation invalidating approved target hash\n', 'utf8')]));
    },
    restore: () => {
      const targetAbs = path.join(controlRoot, 'lib/contracts/rendering.ts');
      if (originalEdgeTargetBytes) fs.writeFileSync(targetAbs, originalEdgeTargetBytes);
      originalEdgeTargetBytes = null;
    },
    expectRules: ['stale-edge-target-hash', 'unmatched-approved-edge', 'unapproved-nonregistered-dynamic-import']
  },
{
    id: 'pc-35-edge-position-tamper',
    spec: 'wrong edge line/column must fail closed rather than suppress — digests recomputed so ONLY position is wrong',
    mutate: () => {
      const registry = JSON.parse(scratchRegistryOriginalBytes.toString('utf8'));
      registry.approved_dynamic_edges[0].line += 1;
      for (const edge of registry.approved_dynamic_edges) edge.edge_digest = computeEdgeDigest(edge);
      registry.sorted_edge_digest = computeSortedEdgeDigest(registry.approved_dynamic_edges);
      fs.writeFileSync(scratchRegistry, JSON.stringify(registry, null, 2));
    },
    restore: restoreRegistry,
    expectRules: ['unmatched-approved-edge', 'unapproved-nonregistered-dynamic-import'],
    forbiddenRules: ['pin-registry-error']
  },
{
    id: 'pc-36-extra-edge',
    spec: 'extra fabricated approved edge breaks exact-count — fail closed',
    mutate: () => {
      const registry = JSON.parse(scratchRegistryOriginalBytes.toString('utf8'));
      const extra = { ...registry.approved_dynamic_edges[0], edge_id: 'edge-99-fabricated', line: 1 };
      registry.approved_dynamic_edges.push(extra);
      registry.edge_count = registry.approved_dynamic_edges.length;
      for (const edge of registry.approved_dynamic_edges) edge.edge_digest = computeEdgeDigest(edge);
      registry.sorted_edge_digest = computeSortedEdgeDigest(registry.approved_dynamic_edges);
      fs.writeFileSync(scratchRegistry, JSON.stringify(registry, null, 2));
    },
    restore: restoreRegistry,
    expectRules: ['pin-registry-error']
  }
,
  {
    id: 'pc-37-stale-edge-importer-hash',
    spec: 'mutation of an edge importer file invalidates the approval — importer sha mismatch fail closed (pin-class staleness symmetric)',
    mutate: () => {
      const importerAbs = path.join(controlRoot, 'tests/unit/escrow-permission-boundary.test.ts');
      originalEdgeImporterBytes = originalEdgeImporterBytes ?? fs.readFileSync(importerAbs);
      fs.writeFileSync(importerAbs, Buffer.concat([originalEdgeImporterBytes, Buffer.from('\n// benign importer mutation invalidating approved importer hash\n', 'utf8')]));
    },
    restore: () => {
      const importerAbs = path.join(controlRoot, 'tests/unit/escrow-permission-boundary.test.ts');
      if (originalEdgeImporterBytes) fs.writeFileSync(importerAbs, originalEdgeImporterBytes);
      originalEdgeImporterBytes = null;
    },
    expectRules: ['stale-edge-importer-hash', 'unmatched-approved-edge', 'unapproved-nonregistered-dynamic-import']
  }
];

// ---------- indirection closure controls (create/delete intermediate fixture files) ----------
const indirectFixture = path.join(controlRoot, 'tests/unit/gm-control-indirection-fixture.ts');
const indirectFixture2 = path.join(controlRoot, 'tests/unit/gm-control-nonliteral-fixture.ts');
const indirectionControls = [
  {
    id: 'pc-17-indirection-into-registered-helper',
    spec: 're-export indirection into registered helper through nonregistered intermediate (spec 6.2)',
    mutate: () => {
      fs.writeFileSync(indirectFixture, "export * from './admin-optimistic-concurrency.test';\n");
      mutateProbe("void import('./gm-control-indirection-fixture');");
    },
    restore: () => { restoreProbe(); fs.rmSync(indirectFixture, { force: true }); },
    expectRules: ['registered-helper-indirect-import']
  },
  {
    id: 'pc-21-nonliteral-edge-in-dependency',
    spec: 'nonliteral static edge inside transitive dependency is nonexhaustive — fail closed',
    mutate: () => {
      fs.writeFileSync(indirectFixture2, "const dynamicName = './ anywhere';\nvoid import(dynamicName);\nexport const marker = 1;\n");
      mutateProbe("void import('./gm-control-nonliteral-fixture');");
    },
    restore: () => { restoreProbe(); fs.rmSync(indirectFixture2, { force: true }); },
    expectRules: ['nonexhaustive-resolution']
  },
  {
    id: 'pc-22-unresolvable-edge-in-dependency',
    spec: 'unresolvable static edge inside transitive dependency is nonexhaustive — fail closed',
    mutate: () => {
      fs.writeFileSync(indirectFixture2, "import './definitely-missing-dependency-zzz-qzx';\nexport const marker = 1;\n");
      mutateProbe("void import('./gm-control-nonliteral-fixture');");
    },
    restore: () => { restoreProbe(); fs.rmSync(indirectFixture2, { force: true }); },
    expectRules: ['nonexhaustive-resolution']
  },
  {
    id: 'pc-25-registered-file-parse-error',
    spec: 'parse error in registered file is fail-closed, never partial-AST evidence',
    mutate: () => {
      mutateProbe("const brokenSyntax = { not: closed ;;;");
    },
    restore: () => { restoreProbe(); },
    expectRules: ['registered-file-parse-error']
  }
];

// ---------- dependency capability-scan controls (CI-GMR3-DESIGN-IMPORT-PROXY-1 closure) ----------
const proxyFixture = path.join(controlRoot, 'tests/unit/gm-control-proxy-fixture.ts');
const proxyControls = [
  {
    id: 'pc-23a-proxy-eval-in-dependency',
    spec: 'eval acquisition inside nonregistered first-party dependency — import proxy channel',
    mutate: () => {
      fs.writeFileSync(proxyFixture, "export const proxied = eval;\n");
      mutateProbe("void import('./gm-control-proxy-fixture');");
    },
    restore: () => { restoreProbe(); fs.rmSync(proxyFixture, { force: true }); },
    expectRules: ['dependency-capability-identifier-reference']
  },
  {
    id: 'pc-23b-proxy-reflective-in-dependency',
    spec: 'reflective capability access inside dependency — import proxy channel',
    mutate: () => {
      fs.writeFileSync(proxyFixture, "export const protoChain = Object.getPrototypeOf([]);\n");
      mutateProbe("void import('./gm-control-proxy-fixture');");
    },
    restore: () => { restoreProbe(); fs.rmSync(proxyFixture, { force: true }); },
    expectRules: ['dependency-reflective-or-process-capability-access']
  },
  {
    id: 'pc-23c-proxy-destructured-capability-in-dependency',
    spec: 'destructured capability acquisition inside dependency — import proxy channel',
    mutate: () => {
      fs.writeFileSync(proxyFixture, "const { constructor: depC } = [] as never[];\nexport const leaked = depC;\n");
      mutateProbe("void import('./gm-control-proxy-fixture');");
    },
    restore: () => { restoreProbe(); fs.rmSync(proxyFixture, { force: true }); },
    expectRules: ['dependency-binding-capability-destructuring']
  },
  {
    id: 'pc-23d-proxy-computed-capability-literal-in-dependency',
    spec: 'computed capability key literal inside dependency — import proxy channel',
    mutate: () => {
      fs.writeFileSync(proxyFixture, "const depTarget: Record<string, unknown> = {};\nexport const leakedProto = depTarget['__proto__'];\n");
      mutateProbe("void import('./gm-control-proxy-fixture');");
    },
    restore: () => { restoreProbe(); fs.rmSync(proxyFixture, { force: true }); },
    expectRules: ['dependency-computed-capability-key-literal']
  },
  {
    id: 'pc-23e-proxy-constructor-in-dependency',
    spec: 'new Proxy interposition inside nonregistered first-party dependency — import proxy channel',
    mutate: () => {
      fs.writeFileSync(proxyFixture, "const depTarget: Record<string, unknown> = {};\nexport const interposed = new Proxy(depTarget, {});\n");
      mutateProbe("void import('./gm-control-proxy-fixture');");
    },
    restore: () => { restoreProbe(); fs.rmSync(proxyFixture, { force: true }); },
    expectRules: ['dependency-capability-identifier-reference']
  },
  {
    id: 'pc-23f-process-mutation-in-dependency',
    spec: 'process.env write inside dependency — process-global state mutation through import proxy channel',
    mutate: () => {
      fs.writeFileSync(proxyFixture, "process.env.GM_R3_ORDER = 'mutated';\nexport const leaked = 1;\n");
      mutateProbe("void import('./gm-control-proxy-fixture');");
    },
    restore: () => { restoreProbe(); fs.rmSync(proxyFixture, { force: true }); },
    expectRules: ['dependency-process-namespace-mutation']
  },
  {
    id: 'pc-23h-process-capability-escape-in-dependency',
    spec: 'bare process reference (aliasing) outside property chain in dependency — capability escape closure',
    mutate: () => {
      fs.writeFileSync(proxyFixture, "const aliasedProcess = process;\nexport const leakedProcess = aliasedProcess;\n");
      mutateProbe("void import('./gm-control-proxy-fixture');");
    },
    restore: () => { restoreProbe(); fs.rmSync(proxyFixture, { force: true }); },
    expectRules: ['dependency-process-capability-escape']
  },
  {
    id: 'pc-23g-legitimate-process-read-in-dependency',
    spec: 'precision: legitimate process.env read in dependency does NOT fire (sound invariant)',
    mutate: () => {
      fs.writeFileSync(proxyFixture, "export const dbUrl = process.env.DATABASE_URL;\n");
      mutateProbe("void import('./gm-control-proxy-fixture');");
    },
    restore: () => { restoreProbe(); fs.rmSync(proxyFixture, { force: true }); },
    expectRules: [],
    expectZeroDependencyFindings: true
  },
  {
    id: 'pc-23i-capability-module-in-dependency',
    spec: 'node:vm import inside dependency — execution-capability module through import proxy channel',
    mutate: () => {
      fs.writeFileSync(proxyFixture, "import depVm from 'node:vm';\nexport const leakedVm = depVm;\n");
      mutateProbe("void import('./gm-control-proxy-fixture');");
    },
    restore: () => { restoreProbe(); fs.rmSync(proxyFixture, { force: true }); },
    expectRules: ['dependency-capability-module-specifier']
  },
  {
    id: 'pc-24-legitimate-platform-use-in-dependency',
    spec: 'precision: legitimate platform global/window use in dependency does NOT fire (sound invariant)',
    mutate: () => {
      fs.writeFileSync(proxyFixture, "export const plat = typeof window !== 'undefined' ? 1 : 0;\nconst g = globalThis;\nexport const gg = typeof g;\n");
      mutateProbe("void import('./gm-control-proxy-fixture');");
    },
    restore: () => { restoreProbe(); fs.rmSync(proxyFixture, { force: true }); },
    expectRules: [],
    expectZeroDependencyFindings: true
  }
,

];

// ---------- negative controls ----------
// Benign mutations that must produce ZERO findings (witness classifications only).
const negativeControls = [
  {
    id: 'nc-01-numeric-literal-read',
    spec: 'numeric literal computed reads remain witnesses',
    append: "const negativeArr = [10, 20];\nvoid negativeArr[0];\nvoid negativeArr[1];",
    expectWitnessKinds: ['numeric-literal-element-read']
  },
  {
    id: 'nc-02-nonregistered-firstparty-import',
    spec: 'STATIC literal import of nonregistered first-party subject remains a witness with exact resolution (dynamic form is prohibited by the edge registry — see pc-32)',
    append: "import '../../scripts/gate-c-parameter-matrix';",
    expectWitnessKinds: ['resolved-nonregistered-import'],
    expectZeroFindings: true
  },
  {
    id: 'nc-04-legitimate-object-entries',
    spec: 'precision: legitimate Object.entries iteration in registered file does NOT fire — allowlist exact',
    append: "for (const [entryKey, entryValue] of Object.entries({ a: 1 })) { void entryKey; void entryValue; }",
    expectWitnessKinds: [],
    expectZeroFindings: true
  },
  {
    id: 'nc-03-external-module-specifier',
    spec: 'external package specifier is a classified witness, never silent',
    append: "void import('node:crypto');",
    expectWitnessKinds: ['external-module-specifier'],
    expectZeroFindings: true
  }
];

const results = [];
function evaluateControl(control, runOutput) {
  if (!runOutput.output) {
    return { id: control.id, pass: false, reason: 'auditor output unparseable', rawError: runOutput.rawError };
  }
  const findings = runOutput.output.findings ?? [];
  const rulesPresent = new Set(findings.map((finding) => finding.rule));
  const missing = (control.expectRules ?? []).filter((rule) => !rulesPresent.has(rule));
  const forbidden = (control.forbiddenRules ?? []).filter((rule) => rulesPresent.has(rule));
  if (control.expectRules) {
    const pass = missing.length === 0 && forbidden.length === 0 && findings.length > 0;
    return {
      id: control.id,
      spec: control.spec,
      pass,
      exit_code: runOutput.exitCode,
      finding_count: findings.length,
      rules_present: [...rulesPresent],
      missing_rules: missing,
      forbidden_rules_present: forbidden,
      sample_findings: findings.slice(0, 3).map((finding) => ({ rule: finding.rule, line: finding.line, detail: (finding.detail ?? '').slice(0, 140) }))
    };
  }
  // negative control
  const witnessKinds = new Set((runOutput.output.witnesses ?? []).map((witness) => witness.kind));
  const missingWitnesses = (control.expectWitnessKinds ?? []).filter((kind) => !witnessKinds.has(kind));
  const zeroFindings = findings.length === 0;
  return {
    id: control.id,
    spec: control.spec,
    pass: zeroFindings && missingWitnesses.length === 0,
    exit_code: runOutput.exitCode,
    finding_count: findings.length,
    unexpected_findings: findings.slice(0, 3),
    missing_witness_kinds: missingWitnesses
  };
}

for (const control of positiveControls) {
  mutateProbe(control.append);
  const runOutput = runAuditor(null);
  results.push({ type: 'positive', ...evaluateControl(control, runOutput) });
  restoreProbe();
}
for (const control of indirectionControls) {
  control.mutate();
  const runOutput = runAuditor(null);
  results.push({ type: 'positive-indirection', ...evaluateControl(control, runOutput) });
  control.restore();
}
for (const control of proxyControls) {
  control.mutate();
  const runOutput = runAuditor(null);
  if (control.expectZeroDependencyFindings) {
    const findings = runOutput.output ? (runOutput.output.findings ?? []) : [];
    const depFindings = findings.filter((finding) => (finding.rule ?? '').startsWith('dependency-'));
    results.push({ type: 'positive-proxy-precision', id: control.id, spec: control.spec, pass: depFindings.length === 0, dependency_finding_count: depFindings.length, sample: depFindings.slice(0, 2) });
  } else {
    results.push({ type: 'positive-proxy', ...evaluateControl(control, runOutput) });
  }
  control.restore();
}
for (const control of tamperControls) {
  control.mutate();
  const runOutput = runAuditor(null);
  results.push({ type: 'positive-tamper', ...evaluateControl(control, runOutput) });
  control.restore();
}
for (const control of negativeControls) {
  mutateProbe(control.append);
  const runOutput = runAuditor(null);
  results.push({ type: 'negative', ...evaluateControl(control, runOutput) });
  restoreProbe();
}

// cleanliness witnesses: exact restoration verification
const cleanliness = {
  probe_host_restored_sha256_match: sha256Bytes(fs.readFileSync(probeAbs)) === sha256Bytes(originalProbeBytes),
  pinned_admin_restored_sha256_match: sha256Bytes(fs.readFileSync(adminAbs)) === sha256Bytes(originalAdminBytes),
  scratch_registry_restored_sha256_match: sha256Bytes(fs.readFileSync(scratchRegistry)) === sha256Bytes(scratchRegistryOriginalBytes),
  evidence_registry_untouched_sha256_match: sha256Bytes(fs.readFileSync(registryPath)) === sha256Bytes(originalRegistryBytes)
};

const summary = {
  schema: 'gmr3-v3-control-harness-output/v1',
  harness_sha256: sha256Bytes(fs.readFileSync(new URL(import.meta.url))),
  auditor_path: auditorPath,
  registry_path: registryPath,
  control_root: controlRoot,
  probe_host: PROBE_HOST,
  total_controls: results.length,
  passed: results.filter((result) => result.pass).length,
  failed: results.filter((result) => !result.pass).length,
  all_pass: results.every((result) => result.pass),
  cleanliness,
  results
};
fs.writeFileSync(outputPath, JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ all_pass: summary.all_pass, passed: summary.passed, failed: summary.failed, total: summary.total_controls, cleanliness, output: outputPath }));
process.exitCode = summary.all_pass && Object.values(cleanliness).every(Boolean) ? 0 : 1;
