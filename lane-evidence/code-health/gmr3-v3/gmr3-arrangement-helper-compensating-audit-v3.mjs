#!/usr/bin/env node
// GM-R3 arrangement-helper compensating audit v3 — exact-corpus restricted design.
//
// Scope restriction (verbatim requirements from CTO ruling c966db04 / spec 7381be8a):
//   1. exact immutable arrangement-helper corpus only;
//   2. no general JavaScript/TypeScript soundness claim;
//   3. numeric TypeScript types are not runtime proof — this auditor never uses type information;
//   4. exact pins are finite legacy exceptions bound to file bytes/positions/expressions/producer rationales;
//   5. any drift invalidates audit and reliance;
//   6. auditor output is compensating evidence, not substitute scanner hardening or pack/heavy validation.
//
// Read-only static analyzer: parses exact bytes, never executes target code, never writes files,
// never accesses network, never hydrates secrets.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import ts from 'typescript';

const AUDITOR_VERSION = 'gmr3-arrangement-helper-compensating-audit/v3';
const PIN_SCHEMA = 'gmr3-exact-corpus-pin/v1';
const EXPECTED_PIN_COUNT = 10;

const args = process.argv.slice(2);
// Strict whitelist argument parsing per fail-closed doctrine: exactly one positional corpus root
// plus optional --label <value>. No registry override exists: the pin registry is immutably
// co-located with this auditor artifact, so input identity cannot be substituted at invocation.
const positional = [];
let corpusLabel = 'reference-nonfinal';
{
  let i = 0;
  let argError = null;
  while (i < args.length) {
    const arg = args[i];
    if (arg === '--label') {
      if (i + 1 >= args.length) { argError = '--label requires a value'; break; }
      corpusLabel = args[i + 1];
      i += 2;
    } else if (arg.startsWith('--')) {
      argError = `unrecognized flag '${arg}'`;
      break;
    } else {
      positional.push(arg);
      i += 1;
    }
  }
  if (!argError && positional.length > 1) argError = 'exactly one positional corpus root is accepted';
  if (argError) {
    process.stderr.write(`invocation error: ${argError}
usage: node gmr3-arrangement-helper-compensating-audit-v3.mjs [corpus-root] [--label <label>]
`);
    process.exit(2);
  }
}
const root = path.resolve(positional[0] ?? process.cwd());
const selfPath = new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const registryPath = path.join(path.dirname(selfPath), 'gmr3-exact-corpus-pin-registry-v1.json');

function sha256Bytes(bytes) {
  return crypto.createHash('sha256').update(bytes).digest('hex');
}
function sha256Text(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

const findings = [];
const witnesses = [];
const ruleCounts = {};
const dependencyClosure = [];
const consultedFiles = new Set();
let pinMatchCount = 0;
const matchedPinIds = new Set();
let crossFileResolutionCount = 0;
let dynamicImportCount = 0;
let failedResolutionCount = 0;

function bump(ruleId) {
  ruleCounts[ruleId] = (ruleCounts[ruleId] ?? 0) + 1;
}
function addFinding(file, line, column, ruleId, detail) {
  findings.push({ file, line, column, rule: ruleId, detail });
  bump(ruleId);
}
function addWitness(file, line, column, kind, detail) {
  witnesses.push({ file, line, column, kind, detail });
}
function lineColOf(source, node) {
  const pos = source.getLineAndCharacterOfPosition(node.getStart(source));
  return { line: pos.line + 1, column: pos.character + 1 };
}
function text(node, source) {
  return node.getText(source).replace(/\s+/g, ' ').slice(0, 160);
}

// ---------- matrix parsing ----------
function propertyOf(objectLiteral, name) {
  for (const property of objectLiteral.properties) {
    if (!ts.isPropertyAssignment(property)) continue;
    const key = ts.isIdentifier(property.name) || ts.isStringLiteral(property.name) ? property.name.text : null;
    if (key === name) return property.initializer;
  }
  return null;
}
function stringValue(node) {
  return node && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) ? node.text : null;
}

function parseMatrix(matrixText) {
  const matrixSource = ts.createSourceFile('scripts/gate-c-parameter-matrix.ts', matrixText, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const entries = [];
  const visit = (node) => {
    if (ts.isVariableStatement(node)) {
      for (const declaration of node.declarationList.declarations) {
        if (!ts.isIdentifier(declaration.name) || declaration.name.text !== 'gateCArrangementParameterMatrix') continue;
        if (!declaration.initializer || !ts.isArrayLiteralExpression(declaration.initializer)) continue;
        for (const element of declaration.initializer.elements) {
          if (!ts.isObjectLiteralExpression(element)) continue;
          entries.push({
            helperId: stringValue(propertyOf(element, 'helperId')),
            file: stringValue(propertyOf(element, 'file')),
            functionName: stringValue(propertyOf(element, 'functionName'))
          });
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(matrixSource);
  return entries;
}

// ---------- pin registry ----------
function canonicalPinDigestFields(pin) {
  return [
    pin.schema, pin.pin_id, pin.kind, pin.file, pin.file_sha256,
    String(pin.line), String(pin.column), pin.occurrence_text, pin.enclosing_expression,
    pin.producer_identity, pin.producer_rationale
  ].join('\u001f');
}
function computePinDigest(pin) {
  return sha256Text(canonicalPinDigestFields(pin));
}
function computeSortedPinDigest(pins) {
  const digests = pins.map((pin) => computePinDigest(pin)).sort();
  return sha256Text(digests.join('\n'));
}

function canonicalEdgeDigestFields(edge) {
  return [
    edge.schema, edge.edge_id, edge.importer_file, edge.importer_file_sha256,
    String(edge.line), String(edge.column), edge.specifier_text, edge.target_file,
    edge.target_file_sha256, edge.import_kind, edge.target_role, edge.producer_identity, edge.producer_rationale
  ].join('\u001f');
}
function computeEdgeDigest(edge) {
  return sha256Text(canonicalEdgeDigestFields(edge));
}
function computeSortedEdgeDigest(edges) {
  const digests = edges.map((edge) => computeEdgeDigest(edge)).sort();
  return sha256Text(digests.join('\n'));
}

const EXPECTED_EDGE_COUNT = 3;
const registryErrors = [];
let registry = null;
let pins = [];
let sortedPinDigest = null;
let approvedEdges = [];
let sortedEdgeDigest = null;
try {
  const registryBytes = fs.readFileSync(registryPath);
  registry = JSON.parse(registryBytes.toString('utf8'));
  const registrySha256 = sha256Bytes(registryBytes);
  if (registry.schema !== PIN_SCHEMA) registryErrors.push(`registry schema '${registry.schema}' is not '${PIN_SCHEMA}'`);
  pins = registry.pins ?? [];
  {
    if (pins.length !== EXPECTED_PIN_COUNT) registryErrors.push(`pin count ${pins.length} is not exactly ${EXPECTED_PIN_COUNT}`);
    const ids = new Set();
    for (const pin of pins) {
      if (ids.has(pin.pin_id)) registryErrors.push(`duplicate pin id '${pin.pin_id}'`);
      ids.add(pin.pin_id);
      if (computePinDigest(pin) !== pin.pin_digest) registryErrors.push(`pin '${pin.pin_id}' digest mismatch — canonical fields do not hash to recorded pin_digest`);
    }
    sortedPinDigest = computeSortedPinDigest(pins);
    if (registry.sorted_pin_digest !== sortedPinDigest) registryErrors.push('registry sorted_pin_digest mismatch');
    // approved dynamic-import edge registry (CI-GMR3-DESIGN-IMPORT-PROXY-1 minimum viable closure):
    // exact-count, digest-validated, non-duplicate — the same non-vacuous pin discipline.
    approvedEdges = registry.approved_dynamic_edges ?? [];
    if (approvedEdges.length !== EXPECTED_EDGE_COUNT) registryErrors.push(`approved edge count ${approvedEdges.length} is not exactly ${EXPECTED_EDGE_COUNT}`);
    {
      const edgeIds = new Set();
      for (const edge of approvedEdges) {
        if (edgeIds.has(edge.edge_id)) registryErrors.push(`duplicate edge id '${edge.edge_id}'`);
        edgeIds.add(edge.edge_id);
        if (computeEdgeDigest(edge) !== edge.edge_digest) registryErrors.push(`edge '${edge.edge_id}' digest mismatch — canonical fields do not hash to recorded edge_digest`);
      }
      sortedEdgeDigest = computeSortedEdgeDigest(approvedEdges);
      if (registry.sorted_edge_digest !== sortedEdgeDigest) registryErrors.push('registry sorted_edge_digest mismatch');
    }
    registry._sha256 = registrySha256;
  }
} catch (error) {
  registryErrors.push(`registry load failure: ${error.message}`);
}

function matchPin(file, fileSha256, kind, node, source, occurrenceText, enclosingText) {
  const pos = lineColOf(source, node);
  for (const pin of pins) {
    if (pin.file !== file) continue;
    if (pin.kind !== kind) continue;
    if (pin.file_sha256 !== fileSha256) continue;
    if (pin.line !== pos.line || pin.column !== pos.column) continue;
    if (pin.occurrence_text !== occurrenceText) continue;
    if (pin.enclosing_expression !== enclosingText) continue;
    return pin;
  }
  return null;
}
function recordPinMatch(pin) {
  pinMatchCount += 1;
  matchedPinIds.add(pin.pin_id);
}

const matchedEdgeIds = new Set();
function matchApprovedEdge(file, fileSha256, specifier, target, pos) {
  for (const edge of approvedEdges) {
    if (edge.importer_file !== file) continue;
    if (edge.importer_file_sha256 !== fileSha256) continue;
    if (edge.line !== pos.line || edge.column !== pos.column) continue;
    if (edge.specifier_text !== specifier) continue;
    if (edge.target_file !== target) continue;
    // target bytes must hash exactly — stale target content invalidates approval
    try {
      const targetBytes = fs.readFileSync(path.join(root, target));
      if (sha256Bytes(targetBytes) !== edge.target_file_sha256) continue;
    } catch {
      continue;
    }
    return edge;
  }
  return null;
}

// ---------- capability policy ----------
// Receiver-insensitive total prohibitions per spec 5.3. process and Proxy are totally prohibited as
// identifiers: the exact-corpus capability inventory (17 matrix-registered files, verified at pin time)
// contains zero identifier uses of either — no legitimate process.env reads exist in this corpus — so
// process-global state mutation and Proxy behavioral interposition close class-wide per the finite
// inventory doctrine (ci-doctor gmr3-exact-corpus-design-gap-capability-inventory-2026-12-18).
const CAPABILITY_IDENTIFIERS = new Set(['eval', 'Function', 'Reflect', 'globalThis', 'window', 'self', 'global', 'process', 'Proxy', 'module', 'exports']);
const CAPABILITY_PROPERTIES = new Set(['constructor', 'prototype', '__proto__', 'eval']);
const REFLECTIVE_OR_PROCESS_CAPABILITIES = new Set([
  'setPrototypeOf', 'getPrototypeOf', 'getOwnPropertyDescriptor', 'getOwnPropertyDescriptors', 'getOwnPropertyNames', 'getOwnPropertySymbols',
  'defineProperty', 'defineProperties', '__defineGetter__', '__defineSetter__', '__lookupGetter__', '__lookupSetter__',
  'getBuiltinModule', 'binding', '_linkedBinding', 'dlopen', 'mainModule', 'chdir'
]);
// Execution-capability module specifiers: node builtins whose primary purpose is arbitrary code
// execution or process/global-state manipulation, in both node:-prefixed and bare forms. Exact-corpus
// inventory: zero use in registered files and across the entire dependency closure, so the class closes
// entirely. Specifier-level prohibition is binding-name-independent — renamed default/namespace imports
// (import proc from 'node:process') cannot bypass identifier-level prohibitions.
const CAPABILITY_MODULE_BASENAMES = new Set(['vm', 'child_process', 'worker_threads', 'cluster', 'process', 'module']);
function isCapabilityModuleSpecifier(specifier) {
  const bare = specifier.startsWith('node:') ? specifier.slice(5) : specifier;
  return CAPABILITY_MODULE_BASENAMES.has(bare);
}

function capabilityString(value) {
  return CAPABILITY_PROPERTIES.has(value) || value === 'Function';
}
function reflectiveOrProcessCapabilityString(value) {
  return REFLECTIVE_OR_PROCESS_CAPABILITIES.has(value);
}

// ---------- import resolution ----------
const RESOLUTION_EXTENSIONS = ['.ts', '.tsx', '.js', '.mjs', '.cjs'];

// tsconfig paths alias resolution: bare specifiers matching compilerOptions.paths are first-party
// repo-relative references, never external packages. Parsed with the TypeScript compiler's own config
// parser; missing/unparseable config means no aliases are available (fail-closed on use).
const aliasPatterns = [];
try {
  const tsconfigPath = path.join(root, 'tsconfig.json');
  if (fs.existsSync(tsconfigPath)) {
    const configText = fs.readFileSync(tsconfigPath, 'utf8');
    const parsed = ts.parseConfigFileTextToJson(tsconfigPath, configText);
    const compilerOptions = parsed && parsed.config && parsed.config.compilerOptions ? parsed.config.compilerOptions : {};
    const baseUrl = compilerOptions.baseUrl ?? '.';
    const pathsMap = compilerOptions.paths ?? {};
    for (const [pattern, targets] of Object.entries(pathsMap)) {
      for (const target of targets) {
        aliasPatterns.push({ pattern, target, baseUrl });
      }
    }
  }
} catch {
  // no alias resolution available — alias-shaped specifiers fail closed as unresolvable below
}
function resolveAliasBases(specifier) {
  // returns repo-relative base candidates for alias-matched specifiers, or null when no pattern matches
  const bases = [];
  let matched = false;
  for (const { pattern, target } of aliasPatterns) {
    const starCount = (pattern.match(/\*/g) ?? []).length;
    if (starCount > 1) continue;
    if (starCount === 0) {
      if (specifier !== pattern) continue;
      matched = true;
      const substituted = target.replace(/\*/g, '');
      bases.push(path.posix.normalize(substituted.replace(/^\.\//, '')));
      continue;
    }
    const [prefix, suffix] = pattern.split('*');
    if (!specifier.startsWith(prefix) || !specifier.endsWith(suffix)) continue;
    if (specifier.length < prefix.length + suffix.length) continue;
    matched = true;
    const middle = specifier.slice(prefix.length, specifier.length - suffix.length);
    const substituted = target.replace(/\*/g, middle);
    bases.push(path.posix.normalize(substituted.replace(/^\.\//, '')));
  }
  return matched ? bases : null;
}
function normalizeSpecifier(specifier, fromFile) {
  // repository-relative POSIX normalization of a literal relative specifier
  const fromDir = path.posix.dirname(fromFile.split(path.sep).join('/'));
  return path.posix.normalize(path.posix.join(fromDir, specifier));
}
function resolveLiteralSpecifier(specifier, fromFile) {
  // never executes code, never follows symlinks/network; records every candidate considered
  const candidates = [];
  let base;
  if (!specifier.startsWith('./') && !specifier.startsWith('../')) {
    const aliasBases = resolveAliasBases(specifier);
    if (!aliasBases) return { status: 'external-or-bare', target: null, candidates };
    // alias-matched specifiers are first-party: try every base candidate through shared candidate logic
    for (const aliasBase of aliasBases) {
      const sub = resolveLiteralSpecifier('./' + aliasBase, 'x');
      if (sub.status === 'resolved') return { status: 'resolved', target: sub.target, candidates: sub.candidates };
      candidates.push(...sub.candidates);
    }
    return { status: 'unresolvable', target: null, candidates };
  }
  base = normalizeSpecifier(specifier, fromFile);
  if (base.startsWith('../') || path.posix.isAbsolute(base) || /^[A-Za-z]:/.test(base)) {
    return { status: 'nonrepository-target', target: null, candidates };
  }
  candidates.push(base);
  const exact = path.join(root, base);
  if (fs.existsSync(exact) && fs.statSync(exact).isFile()) {
    return { status: 'resolved', target: base, candidates };
  }
  for (const ext of RESOLUTION_EXTENSIONS) {
    const withExt = base + ext;
    candidates.push(withExt);
    const abs = path.join(root, withExt);
    if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
      return { status: 'resolved', target: withExt, candidates };
    }
  }
  for (const ext of RESOLUTION_EXTENSIONS) {
    const indexPath = base + '/index' + ext;
    candidates.push(indexPath);
    const abs = path.join(root, indexPath);
    if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
      return { status: 'resolved', target: indexPath, candidates };
    }
  }
  return { status: 'unresolvable', target: null, candidates };
}

function recordDependency(target) {
  if (consultedFiles.has(target)) return;
  consultedFiles.add(target);
  try {
    const bytes = fs.readFileSync(path.join(root, target));
    dependencyClosure.push({ file: target, sha256: sha256Bytes(bytes), bytes: bytes.byteLength });
  } catch {
    dependencyClosure.push({ file: target, sha256: null, bytes: null });
  }
}

function classifyModuleSpecifier(node, specifierNode, file, source, registeredFiles, fileSha256) {
  const pos = lineColOf(source, node);
  const kindLabel = ts.isCallExpression(node) ? 'dynamic-import' : ts.isImportDeclaration(node) ? 'static-import' : ts.isExportDeclaration(node) ? 'export-specifier' : 'require-call';
  if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) dynamicImportCount += 1;
  if (!specifierNode || !(ts.isStringLiteralLike(specifierNode))) {
    addFinding(file, pos.line, pos.column, 'nonliteral-module-specifier', `${kindLabel} specifier is not a string literal — fail closed '${text(node, source)}'`);
    failedResolutionCount += 1;
    return;
  }
  const specifier = specifierNode.text;
  if (isCapabilityModuleSpecifier(specifier)) {
    addFinding(file, pos.line, pos.column, 'capability-module-specifier', `${kindLabel} specifier '${specifier}' is an execution-capability module — exact-corpus finite inventory fail closed`);
  }
  const resolution = resolveLiteralSpecifier(specifier, file);
  if (resolution.status === 'external-or-bare') {
    addWitness(file, pos.line, pos.column, 'external-module-specifier', `${kindLabel} external/bare specifier '${specifier}' — outside first-party closure`);
    return;
  }
  if (resolution.status === 'nonrepository-target') {
    addFinding(file, pos.line, pos.column, 'nonrepository-module-target', `${kindLabel} specifier '${specifier}' escapes repository — fail closed`);
    failedResolutionCount += 1;
    return;
  }
  if (resolution.status === 'unresolvable') {
    addFinding(file, pos.line, pos.column, 'unresolvable-module-specifier', `${kindLabel} specifier '${specifier}' cannot be resolved — fail closed; candidates: ${resolution.candidates.join(', ')}`);
    failedResolutionCount += 1;
    return;
  }
  crossFileResolutionCount += 1;
  recordDependency(resolution.target);
  if (registeredFiles.has(resolution.target)) {
    addFinding(file, pos.line, pos.column, 'registered-helper-cross-file-import', `${kindLabel} specifier '${specifier}' resolves to registered arrangement-helper file '${resolution.target}'`);
    return;
  }
  const isDynamicLike = (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) || (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'require') || ts.isImportEqualsDeclaration(node);
  if (isDynamicLike) {
    // finite approved dynamic-import edge registry: unpinned nonregistered first-party dynamic
    // imports are never witnesses (ci-doctor minimum viable closure). Static imports into exactly
    // resolved nonregistered first-party targets remain witnesses — the entire transitive closure is
    // capability-scanned, and ci-doctor's minimum names dynamic imports as the clearest proxy channel.
    const edge = matchApprovedEdge(file, fileSha256, specifier, resolution.target, pos);
    if (edge) {
      matchedEdgeIds.add(edge.edge_id);
      addWitness(file, pos.line, pos.column, 'pin-matched-approved-dynamic-import', `exact approved edge '${edge.edge_id}' matched — ${edge.producer_rationale.slice(0, 120)}`);
    } else {
      addFinding(file, pos.line, pos.column, 'unapproved-nonregistered-dynamic-import', `${kindLabel} specifier '${specifier}' resolves to nonregistered first-party '${resolution.target}' without exact approved-edge pin — finite-edge-registry fail closed`);
    }
    return;
  }
  addWitness(file, pos.line, pos.column, 'resolved-nonregistered-import', `${kindLabel} '${specifier}' resolves to nonregistered first-party '${resolution.target}'`);
}

// ---------- corpus scan ----------
const matrixPath = path.join(root, 'scripts/gate-c-parameter-matrix.ts');
let fatal = null;
let entries = [];
let files = [];
let matrixSha256 = null;
const corpusInventory = [];
if (!fs.existsSync(matrixPath)) {
  fatal = `matrix file missing at ${matrixPath}`;
} else {
  const matrixBytes = fs.readFileSync(matrixPath);
  matrixSha256 = sha256Bytes(matrixBytes);
  entries = parseMatrix(matrixBytes.toString('utf8'));
  files = [...new Set(entries.map((entry) => entry.file).filter((f) => typeof f === 'string'))].sort();
}
const registeredFiles = new Set(files);

function gitBlobSha(file) {
  try {
    const out = execFileSync('git', ['ls-files', '-s', '--', file], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 10000 });
    const match = out.trim().match(/^[0-9]+\s+([0-9a-f]{40})\s/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

function inside(outer, inner) {
  let current = inner;
  while (current) {
    if (current === outer) return true;
    current = current.parent;
  }
  return false;
}
function isSimpleWriteTarget(node) {
  const parent = node.parent;
  return parent && ts.isBinaryExpression(parent) && parent.operatorToken.kind === ts.SyntaxKind.EqualsToken && parent.left === node;
}
function isWithinAssignmentTarget(node) {
  let current = node;
  while (current.parent) {
    const parent = current.parent;
    if (ts.isBinaryExpression(parent) && parent.operatorToken.kind === ts.SyntaxKind.EqualsToken && inside(parent.left, current)) return true;
    if (!(ts.isObjectLiteralExpression(parent) || ts.isArrayLiteralExpression(parent) || ts.isPropertyAssignment(parent) || ts.isSpreadAssignment(parent) || ts.isShorthandPropertyAssignment(parent) || ts.isParenthesizedExpression(parent))) return false;
    current = parent;
  }
  return false;
}
function enclosingChainText(node, source) {
  // ascend through non-null assertions and property accesses so the enclosing expression binds the
  // full use shape (e.g. attempts[winnerIndex]!.status), stopping before call/assignment constructs
  let current = node;
  while (current.parent && (ts.isNonNullExpression(current.parent) || ts.isPropertyAccessExpression(current.parent)) && current.parent.expression === current) {
    current = current.parent;
  }
  return text(current, source);
}

function scanFile(file) {
  const absolute = path.join(root, file);
  if (!fs.existsSync(absolute)) {
    addFinding(file, null, null, 'registered-file-missing', `registered arrangement-helper file '${file}' is missing`);
    return null;
  }
  const bytes = fs.readFileSync(absolute);
  const fileSha256 = sha256Bytes(bytes);
  const source = ts.createSourceFile(file, bytes.toString('utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  // parse diagnostics in a registered file are fail-closed: best-effort AST recovery can silently
  // drop or reshape constructs, so scanning a partially-recovered tree is never zero-finding evidence.
  if (source.parseDiagnostics && source.parseDiagnostics.length > 0) {
    addFinding(file, null, null, 'registered-file-parse-error', `registered arrangement-helper file '${file}' has ${source.parseDiagnostics.length} parse diagnostic(s) — partial-AST scanning is not evidence — fail closed`);
    return { file, sha256: fileSha256, bytes: bytes.byteLength };
  }

  const visit = (node) => {
    const pos = lineColOf(source, node);

    // capability identifiers — receiver-insensitive total prohibition by name
    if (ts.isIdentifier(node) && CAPABILITY_IDENTIFIERS.has(node.text)) {
      const parent = node.parent;
      const isPropertyNamePosition = parent && (
        (ts.isPropertyAccessExpression(parent) && parent.name === node) ||
        (ts.isPropertyAssignment(parent) && parent.name === node)
      );
      if (!isPropertyNamePosition) {
        addFinding(file, pos.line, pos.column, 'capability-identifier-reference', `capability identifier '${node.text}' referenced — receiver-insensitive total prohibition`);
      }
    }

    // Object namespace finite allowlist (CI-GMR3-DESIGN-CAPABILITY-1 closure): the exact-corpus
    // inventory verifies the only benign Object static use in the registered corpus is Object.entries.
    // The identifier Object is therefore lawful in exactly one shape — receiver of the .entries property
    // access. Every other reference (bare alias, other static members, computed access) fails closed.
    if (ts.isIdentifier(node) && node.text === 'Object') {
      const parent = node.parent;
      const isEntriesReceiver = parent && ts.isPropertyAccessExpression(parent) && parent.expression === node && parent.name.text === 'entries';
      if (!isEntriesReceiver) {
        addFinding(file, pos.line, pos.column, 'object-namespace-nonallowlisted-shape', 'Object namespace referenced outside the finite allowlist shape Object.entries — exact-corpus capability inventory closure');
      }
    }

    // Object.entries namespace mutation — the allowlisted shape is a read capability only; writes,
    // updates, and deletion of the chain are namespace mutation and fail closed.
    if (ts.isIdentifier(node) && node.text === 'Object') {
      let top = node;
      while (top.parent && ts.isPropertyAccessExpression(top.parent) && top.parent.expression === top) {
        top = top.parent;
      }
      const tp = top.parent;
      const written = tp && ts.isBinaryExpression(tp) && tp.left === top && tp.operatorToken.kind >= ts.SyntaxKind.FirstAssignment && tp.operatorToken.kind <= ts.SyntaxKind.LastAssignment;
      const updated = tp && (ts.isPrefixUnaryExpression(tp) || ts.isPostfixUnaryExpression(tp)) && (tp.operator === ts.SyntaxKind.PlusPlusToken || tp.operator === ts.SyntaxKind.MinusMinusToken) && tp.operand === top;
      const deleted = tp && ts.isDeleteExpression(tp) && tp.expression === top;
      const destructuredWrite = isWithinAssignmentTarget(top);
      if (written || updated || deleted || destructuredWrite) {
        addFinding(file, pos.line, pos.column, 'object-namespace-mutation', 'Object namespace chain written, updated, or deleted — namespace mutation fail closed');
      }
    }

    // capability/reflective property access — receiver-insensitive for total-prohibition names
    if (ts.isPropertyAccessExpression(node)) {
      const member = node.name.text;
      if (capabilityString(member)) {
        addFinding(file, pos.line, pos.column, 'capability-property-access', `capability property '${member}' accessed in '${text(node, source)}'`);
      } else if (reflectiveOrProcessCapabilityString(member)) {
        addFinding(file, pos.line, pos.column, 'reflective-or-process-capability-access', `reflective/process capability '.${member}' accessed in '${text(node, source)}'`);
      }
    }

    if (ts.isElementAccessExpression(node)) {
      const argument = ts.skipParentheses(node.argumentExpression);
      const enclosingText = enclosingChainText(node, source);
      if (ts.isStringLiteralLike(argument) && (capabilityString(argument.text) || reflectiveOrProcessCapabilityString(argument.text))) {
        addFinding(file, pos.line, pos.column, 'computed-capability-key-literal', `computed capability key literal '${argument.text}'`);
      } else if (ts.isNumericLiteral(argument)) {
        addWitness(file, pos.line, pos.column, 'numeric-literal-element-read', `numeric literal key '${argument.text}' cannot spell a capability property`);
      } else if (ts.isStringLiteralLike(argument)) {
        addWitness(file, pos.line, pos.column, 'static-noncapability-element-read', `static non-capability key '${argument.text}'`);
      } else {
        const writeTarget = isSimpleWriteTarget(node);
        const kind = writeTarget ? 'computed-write-only-mutation' : 'numeric-element-read';
        const occurrenceText = writeTarget ? text(node, source) : text(argument, source);
        const writeEnclosing = writeTarget && node.parent && ts.isBinaryExpression(node.parent) ? text(node.parent, source) : enclosingText;
        const pin = matchPin(file, fileSha256, kind, writeTarget ? node : argument, source, occurrenceText, writeTarget ? writeEnclosing : enclosingText);
        if (pin) {
          recordPinMatch(pin);
          addWitness(file, pos.line, pos.column, `pin-matched-${kind}`, `exact pin '${pin.pin_id}' matched — ${pin.producer_rationale.slice(0, 120)}`);
        } else if (writeTarget) {
          addFinding(file, pos.line, pos.column, 'unpinned-dynamic-computed-write', `dynamic computed write '${writeEnclosing}' is not exactly pin-matched — fail closed`);
        } else {
          addFinding(file, pos.line, pos.column, 'unpinned-nonliteral-computed-read', `nonliteral computed read key '${text(argument, source)}' is neither numeric literal nor exactly pin-matched — fail closed`);
        }
      }
      // compound/destructuring computed assignment reads before write — never pin-eligible
      const parent = node.parent;
      if (parent && ts.isBinaryExpression(parent) && parent.operatorToken.kind !== ts.SyntaxKind.EqualsToken
        && parent.operatorToken.kind >= ts.SyntaxKind.FirstCompoundAssignment && parent.operatorToken.kind <= ts.SyntaxKind.LastCompoundAssignment
        && parent.left === node) {
        addFinding(file, pos.line, pos.column, 'compound-computed-element-readwrite', `compound computed assignment reads before write '${enclosingText}'`);
      }
    }

    // destructuring acquisition of capability properties — binding patterns
    if (ts.isBindingElement(node)) {
      const property = node.propertyName ?? (ts.isIdentifier(node.name) ? node.name : null);
      const key = property && (ts.isIdentifier(property) || ts.isStringLiteral(property)) ? property.text : null;
      if (key && (capabilityString(key) || reflectiveOrProcessCapabilityString(key))) {
        addFinding(file, pos.line, pos.column, 'binding-capability-destructuring', `binding destructuring acquires capability property '${key}'`);
      }
      if (node.propertyName && ts.isComputedPropertyName(node.propertyName)) {
        addFinding(file, pos.line, pos.column, 'computed-binding-destructuring', `computed binding destructuring '${text(node, source)}'`);
      }
    }

    // destructuring assignment through object-literal syntax + __proto__ literal keys
    if (ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node)) {
      const key = ts.isIdentifier(node.name) || ts.isStringLiteral(node.name) ? node.name.text : null;
      if (key === '__proto__') {
        addFinding(file, pos.line, pos.column, 'proto-object-literal-key', 'object literal __proto__ property is a prototype mutation channel');
      }
      if (key && (capabilityString(key) || reflectiveOrProcessCapabilityString(key)) && isWithinAssignmentTarget(node)) {
        addFinding(file, pos.line, pos.column, 'assignment-capability-destructuring', `assignment destructuring acquires capability property '${key}'`);
      }
    }

    // computed property names — pin-matched object-literal definitions only; everything else fails closed
    if (ts.isComputedPropertyName(node)) {
      const parent = node.parent;
      if (parent && ts.isBindingElement(parent)) {
        // reported above as computed-binding-destructuring
      } else if (isWithinAssignmentTarget(node)) {
        addFinding(file, pos.line, pos.column, 'computed-assignment-destructuring', `computed assignment destructuring '${text(node, source)}'`);
      } else if (parent && ts.isPropertyAssignment(parent) && parent.name === node) {
        const occurrenceText = text(node, source);
        const enclosingText = text(parent, source);
        const pin = matchPin(file, fileSha256, 'computed-object-definition', node, source, occurrenceText, enclosingText);
        if (pin) {
          recordPinMatch(pin);
          addWitness(file, pos.line, pos.column, 'pin-matched-computed-object-definition', `exact pin '${pin.pin_id}' matched — ${pin.producer_rationale.slice(0, 120)}`);
        } else {
          addFinding(file, pos.line, pos.column, 'unpinned-computed-object-definition', `computed object-literal key '${occurrenceText}' is not exactly pin-matched — fail closed`);
        }
      } else {
        addFinding(file, pos.line, pos.column, 'unclassified-computed-property-name', `computed property name '${text(node, source)}' outside pin-approved positions — fail closed`);
      }
    }

    // module specifiers — static imports, re-exports, dynamic imports, require
    if (ts.isImportDeclaration(node) && node.moduleSpecifier) {
      classifyModuleSpecifier(node, node.moduleSpecifier, file, source, registeredFiles, fileSha256);
    }
    if (ts.isExportDeclaration(node) && node.moduleSpecifier) {
      classifyModuleSpecifier(node, node.moduleSpecifier, file, source, registeredFiles, fileSha256);
    }
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      classifyModuleSpecifier(node, node.arguments[0] ?? null, file, source, registeredFiles, fileSha256);
    }
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'require') {
      classifyModuleSpecifier(node, node.arguments[0] ?? null, file, source, registeredFiles, fileSha256);
    }
    if (ts.isImportEqualsDeclaration(node) && ts.isExternalModuleReference(node.moduleReference)) {
      classifyModuleSpecifier(node, node.moduleReference.expression ?? null, file, source, registeredFiles, fileSha256);
    }

    ts.forEachChild(node, visit);
  };
  visit(source);

  return { file, sha256: fileSha256, bytes: bytes.byteLength };
}

if (!fatal) {
  for (const file of files) {
    const scanned = scanFile(file);
    if (scanned) {
      corpusInventory.push({
        file,
        sha256: scanned.sha256,
        bytes: scanned.bytes,
        blob_sha: gitBlobSha(file),
        matrix_rows: entries.filter((entry) => entry.file === file).map((entry) => entry.helperId)
      });
    }
  }
}

// ---------- transitive indirection closure (spec 6.2 re-export/indirection) ----------
// Every nonregistered first-party resolution target reachable from a registered corpus file is
// transitively expanded through its static module edges (static import, re-export, import-equals,
// require). If bounded transitive resolution reaches a registered arrangement-helper file, the chain
// is a hard finding: the cross-file closure cannot be bypassed through intermediate modules.
// Inability to exhaustively resolve the static graph (nonliteral or unresolvable static specifiers,
// dynamic import inside dependencies, parse failure, expansion bound exceeded) is fail closed.
const expansionVisited = new Set();
const expansionQueue = [];
function enqueueExpansion(target) {
  if (registeredFiles.has(target)) return;
  if (expansionVisited.has(target)) return;
  expansionVisited.add(target);
  expansionQueue.push(target);
}
// seed from recorded first-party dependency resolutions
for (const row of dependencyClosure) {
  if (row.file) enqueueExpansion(row.file);
}
const EXPANSION_FILE_LIMIT = 400;
let expansionProcessed = 0;
let expansionBoundExceeded = false;
while (expansionQueue.length > 0) {
  const depFile = expansionQueue.shift();
  expansionProcessed += 1;
  if (expansionProcessed > EXPANSION_FILE_LIMIT) {
    if (!expansionBoundExceeded) {
      expansionBoundExceeded = true;
      addFinding(depFile, null, null, 'resolution-graph-bound-exceeded', `transitive static resolution graph exceeded ${EXPANSION_FILE_LIMIT} file expansion bound — exhaustive resolution impossible — fail closed`);
    }
    break;
  }
  let depBytes;
  try {
    depBytes = fs.readFileSync(path.join(root, depFile));
  } catch {
    addFinding(depFile, null, null, 'nonexhaustive-resolution', `transitive dependency '${depFile}' unreadable — exhaustive resolution impossible — fail closed`);
    continue;
  }
  const depExt = depFile.slice(depFile.lastIndexOf('.')).toLowerCase();
  const depScriptKind = depExt === '.tsx' ? ts.ScriptKind.TSX : depExt === '.jsx' ? ts.ScriptKind.JSX : depExt === '.js' || depExt === '.mjs' || depExt === '.cjs' ? ts.ScriptKind.JS : ts.ScriptKind.TS;
  const depSource = ts.createSourceFile(depFile, depBytes.toString('utf8'), ts.ScriptTarget.Latest, true, depScriptKind);
  // parse errors in dependencies mean the static graph cannot be trusted exhaustively
  if (depSource.parseDiagnostics && depSource.parseDiagnostics.length > 0) {
    addFinding(depFile, null, null, 'nonexhaustive-resolution', `transitive dependency '${depFile}' has parse diagnostics — exhaustive resolution impossible — fail closed`);
    continue;
  }
  // capability scan of dependency bytes (CI-GMR3-DESIGN-IMPORT-PROXY-1 closure): dependency modules
  // are outside the arrangement-helper fixture-integrity rules, but capability acquisition anywhere in
  // the reachable first-party graph is a hard finding — the proxy channel cannot smuggle eval/reflective/
  // prototype capability constructs through unaudited nonregistered modules. Fixture-integrity computed-key
  // rules do NOT apply here (ordinary production indexing is legitimate); capability rules do.
  {
    const depCapVisit = (node) => {
      const pos = lineColOf(depSource, node);
      // eval/Function bare references are capability acquisition per se (indirect eval, constructor
      // chains) with no property-access surface. Host objects (global/window/globalThis/self) are NOT
      // prohibited in dependencies: legitimate production platform access — every weaponizable chain
      // through them closes at the receiver-insensitive capability property access below regardless.
      if (ts.isIdentifier(node) && (node.text === 'eval' || node.text === 'Function' || node.text === 'Proxy')) {
        const parent = node.parent;
        const isPropertyNamePosition = parent && ((ts.isPropertyAccessExpression(parent) && parent.name === node) || (ts.isPropertyAssignment(parent) && parent.name === node) || (ts.isMethodDeclaration(parent) && parent.name === node));
        if (!isPropertyNamePosition) {
          addFinding(depFile, pos.line, pos.column, 'dependency-capability-identifier-reference', `capability identifier '${node.text}' referenced in transitive dependency '${depFile}' — import proxy channel fail closed`);
        }
      }
      // process-namespace mutation in dependencies: reads (process.env) are legitimate production
      // configuration; writes to any process-rooted chain are process-global state mutation reaching
      // helper-visible state — fail closed per the finite capability inventory doctrine.
      if (ts.isIdentifier(node) && node.text === 'process') {
        const parent0 = node.parent;
        const isPropertyNamePosition0 = parent0 && ((ts.isPropertyAccessExpression(parent0) && parent0.name === node) || (ts.isPropertyAssignment(parent0) && parent0.name === node));
        if (!isPropertyNamePosition0) {
          let top = node;
          while (top.parent && (ts.isPropertyAccessExpression(top.parent) || ts.isElementAccessExpression(top.parent)) && top.parent.expression === top) {
            top = top.parent;
          }
          const tp = top.parent;
          const written = tp && ts.isBinaryExpression(tp) && tp.left === top && tp.operatorToken.kind >= ts.SyntaxKind.FirstAssignment && tp.operatorToken.kind <= ts.SyntaxKind.LastAssignment;
          const updated = tp && (ts.isPrefixUnaryExpression(tp) || ts.isPostfixUnaryExpression(tp)) && (tp.operator === ts.SyntaxKind.PlusPlusToken || tp.operator === ts.SyntaxKind.MinusMinusToken) && tp.operand === top;
          const deleted = tp && ts.isDeleteExpression(tp) && tp.expression === top;
          if (written || updated || deleted) {
            addFinding(depFile, pos.line, pos.column, 'dependency-process-namespace-mutation', 'process namespace chain written, updated, or deleted in transitive dependency — process-global state mutation fail closed');
          } else if (top === node) {
            // bare process reference outside any property chain — aliasing, argument passing, typeof
            // guards — is capability escape surface. Exact-corpus doctrine: zero such uses exist in the
            // dependency closure, so the class closes entirely; only read-only property chains are lawful.
            addFinding(depFile, pos.line, pos.column, 'dependency-process-capability-escape', 'bare process reference outside property-access chain in transitive dependency — process capability escape fail closed');
          }
        }
      }
      if (ts.isPropertyAccessExpression(node)) {
        const member = node.name.text;
        if (capabilityString(member)) {
          addFinding(depFile, pos.line, pos.column, 'dependency-capability-property-access', `capability property '${member}' accessed in transitive dependency '${depFile}' — import proxy channel fail closed`);
        } else if (reflectiveOrProcessCapabilityString(member)) {
          addFinding(depFile, pos.line, pos.column, 'dependency-reflective-or-process-capability-access', `reflective/process capability '.${member}' accessed in transitive dependency '${depFile}' — import proxy channel fail closed`);
        }
      }
      if (ts.isElementAccessExpression(node)) {
        const argument = ts.skipParentheses(node.argumentExpression);
        if (ts.isStringLiteralLike(argument) && (capabilityString(argument.text) || reflectiveOrProcessCapabilityString(argument.text))) {
          addFinding(depFile, pos.line, pos.column, 'dependency-computed-capability-key-literal', `computed capability key literal '${argument.text}' in transitive dependency '${depFile}' — import proxy channel fail closed`);
        }
      }
      if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteralLike(node.moduleSpecifier) && isCapabilityModuleSpecifier(node.moduleSpecifier.text)) {
        addFinding(depFile, pos.line, pos.column, 'dependency-capability-module-specifier', `execution-capability module specifier '${node.moduleSpecifier.text}' in transitive dependency '${depFile}' — import proxy channel fail closed`);
      }
      if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(node.expression) && node.expression.text === 'require')) && node.arguments.length && ts.isStringLiteralLike(node.arguments[0]) && isCapabilityModuleSpecifier(node.arguments[0].text)) {
        addFinding(depFile, pos.line, pos.column, 'dependency-capability-module-specifier', `execution-capability module specifier '${node.arguments[0].text}' in transitive dependency '${depFile}' — import proxy channel fail closed`);
      }
      if (ts.isBindingElement(node) && node.propertyName && ts.isIdentifier(node.propertyName) && (capabilityString(node.propertyName.text) || reflectiveOrProcessCapabilityString(node.propertyName.text))) {
        const pos2 = lineColOf(depSource, node);
        addFinding(depFile, pos2.line, pos2.column, 'dependency-binding-capability-destructuring', `capability destructuring of '${node.propertyName.text}' in transitive dependency '${depFile}' — import proxy channel fail closed`);
      }
      if (ts.isBindingElement(node) && !node.propertyName && ts.isIdentifier(node.name) && (capabilityString(node.name.text) || reflectiveOrProcessCapabilityString(node.name.text))) {
        const pos2 = lineColOf(depSource, node);
        addFinding(depFile, pos2.line, pos2.column, 'dependency-binding-capability-destructuring', `capability destructuring of '${node.name.text}' in transitive dependency '${depFile}' — import proxy channel fail closed`);
      }
      ts.forEachChild(node, depCapVisit);
    };
    depCapVisit(depSource);
  }

  const depVisit = (node) => {
    const chainPos = { line: null, column: null };
    const handleEdge = (specNode, edgeKind) => {
      if (!specNode || !ts.isStringLiteralLike(specNode)) {
        addFinding(depFile, null, null, 'nonexhaustive-resolution', `transitive dependency '${depFile}' contains nonliteral ${edgeKind} specifier — exhaustive static resolution impossible — fail closed`);
        return;
      }
      const resolution = resolveLiteralSpecifier(specNode.text, depFile);
      if (resolution.status === 'resolved') {
        recordDependency(resolution.target);
        if (registeredFiles.has(resolution.target)) {
          addFinding(depFile, null, null, 'registered-helper-indirect-import', `transitive dependency '${depFile}' ${edgeKind} specifier '${specNode.text}' resolves to registered arrangement-helper file '${resolution.target}' — indirection chain into registered corpus — fail closed`);
        } else {
          enqueueExpansion(resolution.target);
        }
      } else if (resolution.status === 'unresolvable' || resolution.status === 'nonrepository-target') {
        addFinding(depFile, null, null, 'nonexhaustive-resolution', `transitive dependency '${depFile}' ${edgeKind} specifier '${specNode.text}' is ${resolution.status} — exhaustive static resolution impossible — fail closed`);
      }
      // external-or-bare: outside first-party closure — no recursion, no finding
    };
    if (ts.isImportDeclaration(node) && node.moduleSpecifier) handleEdge(node.moduleSpecifier, 'static-import');
    if (ts.isExportDeclaration(node) && node.moduleSpecifier) handleEdge(node.moduleSpecifier, 're-export');
    if (ts.isImportEqualsDeclaration(node) && ts.isExternalModuleReference(node.moduleReference)) handleEdge(node.moduleReference.expression ?? null, 'import-equals');
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'require') handleEdge(node.arguments[0] ?? null, 'require');
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      handleEdge(node.arguments[0] ?? null, 'dynamic-import');
    }
    ts.forEachChild(node, depVisit);
  };
  depVisit(depSource);
}

// read-only execution witness: re-hash every registered file after all scanning and resolution.
// Byte equality pre/post scan is machine proof the auditor did not mutate its inputs. Any mismatch
// is a hard failure regardless of findings.
let postScanMutationFree = true;
for (const row of corpusInventory) {
  try {
    const postBytes = fs.readFileSync(path.join(root, row.file));
    if (sha256Bytes(postBytes) !== row.sha256) {
      postScanMutationFree = false;
      addFinding(row.file, null, null, 'input-mutation-detected', `registered file '${row.file}' bytes changed during audit — read-only execution witness failure`);
    }
  } catch {
    postScanMutationFree = false;
    addFinding(row.file, null, null, 'input-mutation-detected', `registered file '${row.file}' unreadable at post-scan re-hash — read-only execution witness failure`);
  }
}
// working-tree cleanliness witness: git status --porcelain of the audited tree (null when not a git work tree)
function gitStatusPorcelain() {
  try {
    return execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 10000 });
  } catch {
    return null;
  }
}
const workingTreePorcelain = gitStatusPorcelain();
const workingTreeClean = workingTreePorcelain === null ? null : workingTreePorcelain.trim().length === 0;

// pin closure accounting — unmatched pins and stale file hashes are hard failures
{
  for (const pin of pins) {
    if (!matchedPinIds.has(pin.pin_id)) {
      addFinding(pin.file, pin.line, pin.column, 'unmatched-pin', `pin '${pin.pin_id}' did not match any corpus occurrence — fail closed`);
    }
  }
  for (const pin of pins) {
    const inventoryRow = corpusInventory.find((row) => row.file === pin.file);
    if (inventoryRow && inventoryRow.sha256 !== pin.file_sha256) {
      addFinding(pin.file, pin.line, pin.column, 'stale-pin-file-hash', `pin '${pin.pin_id}' file sha256 '${pin.file_sha256.slice(0, 16)}…' does not match actual corpus file sha256 '${inventoryRow.sha256.slice(0, 16)}…' — fail closed`);
    }
  }
  // approved-edge closure accounting — same fail-closed discipline as pins:
  // unmatched approvals and stale importer/target hashes are hard failures.
  for (const edge of approvedEdges) {
    if (!matchedEdgeIds.has(edge.edge_id)) {
      addFinding(edge.importer_file, edge.line, edge.column, 'unmatched-approved-edge', `approved edge '${edge.edge_id}' did not match any corpus dynamic-import occurrence exactly (file+sha+position+specifier+target+target-sha) — fail closed`);
    }
    const importerRow = corpusInventory.find((row) => row.file === edge.importer_file);
    if (importerRow && importerRow.sha256 !== edge.importer_file_sha256) {
      addFinding(edge.importer_file, edge.line, edge.column, 'stale-edge-importer-hash', `edge '${edge.edge_id}' importer sha256 does not match actual corpus file — fail closed`);
    }
    try {
      const targetBytes = fs.readFileSync(path.join(root, edge.target_file));
      if (sha256Bytes(targetBytes) !== edge.target_file_sha256) {
        addFinding(edge.importer_file, edge.line, edge.column, 'stale-edge-target-hash', `edge '${edge.edge_id}' target '${edge.target_file}' sha256 does not match approved target bytes — approval invalidated by target mutation, fail closed`);
      }
    } catch {
      addFinding(edge.importer_file, edge.line, edge.column, 'stale-edge-target-hash', `edge '${edge.edge_id}' target '${edge.target_file}' unreadable — fail closed`);
    }
  }
}
for (const error of registryErrors) {
  addFinding(null, null, null, 'pin-registry-error', error);
}
if (fatal) {
  addFinding(null, null, null, 'corpus-fatal', fatal);
}

const corpusInventoryDigest = sha256Text(corpusInventory.map((row) => `${row.file}:${row.sha256}`).join('\n'));
const auditorBytes = fs.readFileSync(new URL(import.meta.url));
const candidateCommit = gitHeadSha();
const candidateTree = gitTreeSha();
// status semantics per contract section 10: a zero-finding result without bound candidate identity or
// without a clean read-only witness is inconclusive, never pass.
const status = findings.length > 0 ? 'fail' : (candidateCommit && candidateTree && postScanMutationFree ? 'pass' : 'inconclusive');

function gitHeadSha() {
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 10000 }).trim();
  } catch {
    return null;
  }
}
function gitTreeSha() {
  try {
    return execFileSync('git', ['rev-parse', 'HEAD^{tree}'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 10000 }).trim();
  } catch {
    return null;
  }
}
// canonicalSerialize: recursive key-sorted deterministic JSON per spec 9 canonicalized-output binding.
// Arrays keep order (ordering is semantically significant and drift-invalidating); object keys sort.
function canonicalSerialize(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(canonicalSerialize).join(',') + ']';
  const keys = Object.keys(value).sort();
  return '{' + keys.map((key) => JSON.stringify(key) + ':' + canonicalSerialize(value[key])).join(',') + '}';
}

const output = {
  schema: AUDITOR_VERSION,
  status,
  corpus_label: corpusLabel,
  final_candidate: corpusLabel === 'final-candidate',
  candidate_commit_sha: candidateCommit,
  candidate_tree_sha: candidateTree,
  matrix_sha256: matrixSha256,
  matrix_entry_count: entries.length,
  registered_file_count: files.length,
  corpus_inventory_digest: corpusInventoryDigest,
  corpus_inventory: corpusInventory,
  auditor_sha256: sha256Bytes(auditorBytes),
  auditor_version: AUDITOR_VERSION,
  auditor_bytes: auditorBytes.byteLength,
  pin_registry_sha256: registry && registry._sha256 ? registry._sha256 : null,
  pin_schema_version: PIN_SCHEMA,
  pin_count: pins.length,
  sorted_pin_digest: sortedPinDigest,
  finding_count: findings.length,
  witness_count: witnesses.length,
  pin_match_count: pinMatchCount,
  unmatched_pin_count: pins.length - matchedPinIds.size,
  approved_edge_count: approvedEdges.length,
  approved_edge_match_count: matchedEdgeIds.size,
  unmatched_edge_count: approvedEdges.length - matchedEdgeIds.size,
  sorted_edge_digest: sortedEdgeDigest,
  rule_counts: ruleCounts,
  cross_file_resolution_count: crossFileResolutionCount,
  dynamic_import_count: dynamicImportCount,
  failed_resolution_count: failedResolutionCount,
  positive_control_summary: {
    mode: 'externalized-to-control-harness',
    rationale: 'read-only execution cannot self-perform mutation controls; control execution is machine-verified by the co-published harness artifact and bound in the handoff package manifest by exact sha256',
    harness_artifact: 'gmr3-v3-control-harness.mjs',
    expected_coverage: 'spec section 7 positive controls: process/object capability access and destructured acquisition, process/Proxy/Reflect/globalThis identifier total prohibition, Object namespace finite-allowlist shape and mutation, prototype mutation via setPrototypeOf receiver-insensitive, capability destructuring, dynamic proto writes, type-assertion writes, numeric type-confusion reads, cross-file dynamic import of registered helper, unregistered identifier computed reads, unpinned dynamic primitive writes, nonliteral/unresolvable/template module specifiers, computed concat/template keys, pin staleness/position/count/shape/digest tampering'
  },
  negative_control_summary: {
    mode: 'externalized-to-control-harness',
    expected_coverage: 'numeric literal reads as witnesses, literal import of nonregistered first-party subject as exact-resolution witness, external package specifier as classified witness; zero findings on the exact reference corpus'
  },
  dependency_closure: dependencyClosure.sort((a, b) => a.file.localeCompare(b.file)),
  findings,
  witnesses,
  environment: {
    platform: process.platform,
    arch: process.arch,
    node: process.version,
    typescript: ts.version,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    locale: Intl.DateTimeFormat().resolvedOptions().locale
  },
  restrictions: [
    'exact immutable arrangement-helper corpus only',
    'no general JavaScript/TypeScript soundness claim',
    'numeric TypeScript types are not runtime proof — never used by this auditor',
    'exact pins are finite legacy exceptions bound to file bytes/positions/expressions/producer rationales',
    'any drift invalidates audit and reliance',
    'auditor output is compensating evidence, not substitute scanner hardening or pack/heavy validation'
  ],
  read_only_execution: true,
  read_only_execution_witness: {
    post_scan_input_rehash_mutation_free: postScanMutationFree,
    mechanism: 'every registered corpus file re-hashed after all scanning; byte equality is machine proof of input non-mutation'
  },
  working_tree_cleanliness_witness: {
    git_worktree_present: workingTreePorcelain !== null,
    porcelain_empty: workingTreeClean,
    note: 'cleanliness of the audited tree relative to its git index; null when the audited tree is not a git work tree — cleanliness is then unverifiable and relied-upon byte hashes alone bind identity'
  }
};
const rawOutput = JSON.stringify(output);
output.raw_output_sha256 = sha256Text(rawOutput);
// canonical chain: recursive key-sorted serialization of the output object including raw_output_sha256
// but excluding canonical_output_sha256 itself; deterministic across implementations and key orders.
output.canonical_output_sha256 = sha256Text(canonicalSerialize(output));
const canonicalOutput = JSON.stringify(output, null, 2);
console.log(canonicalOutput);
process.exitCode = findings.length === 0 ? 0 : 1;
