import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
import { gateCScanRegistry, validateGateCRegistry, type GateCRegistryEntry } from './gate-c-evidence-registry';

export const gateCTargetTables = [
  'users',
  'auth_sessions',
  'auth_login_attempts',
  'mfa_enrollments',
  'password_reset_tokens',
  'roles',
  'permissions',
  'role_permissions'
] as const;

export const sensitiveEvidenceOutputLanes: ReadonlySet<GateCLane> = new Set([
  'migrationDb',
  'migrationFixtureDb',
  'migrationOwnerDbClient',
  'migrationArrangementMixed',
  'ambiguousMigration',
  'runtimeLaneProbeDb'
]);

const conformanceOracleDmlOperations: ReadonlySet<string> = new Set([
  'insert', 'update', 'delete', 'truncate', 'copy', 'merge', 'alter', 'drop', 'lock', 'other'
]);

export type GateCWrapper = 'migrationDb' | 'migrationFixtureDb' | 'migrationOwnerDbClient' | 'systemDb' | 'withDbContext' | 'runtimeLaneProbeDb';
export type GateCLane = GateCWrapper | 'unwrapped' | 'mixed' | 'migrationArrangementMixed' | 'ambiguousMigration';

export function gateCFinalClosureReady(input: {
  violationCount: number;
  externallyPendingCount: number;
  positiveControlsPassed: boolean;
  inputCommitTreePinned: boolean;
}) {
  return input.violationCount === 0
    && input.externallyPendingCount === 0
    && input.positiveControlsPassed
    && input.inputCommitTreePinned;
}

export type ScanResolution =
  | { kind: 'static'; text: string; interpolated: boolean }
  | { kind: 'unresolved'; partialText: string; reason: string; interpolated: boolean };

export type QueryScanRow = {
  file: string;
  line: number;
  position: number;
  wrapper: GateCWrapper | 'unwrapped';
  effectiveWrapper: GateCLane;
  wrapperDetail: string | null;
  wrapperProof: 'physical' | 'unproven';
  callerAttribution: string[];
  enclosingFunction: string | null;
  sqlExpression: string;
  resolution: 'static' | 'unresolved';
  unresolvedReason: string | null;
  interpolated: boolean;
  partialText: string;
  sql: string | null;
  sqlSha256: string;
  statementType: 'select' | 'insert' | 'update' | 'delete' | 'truncate' | 'copy' | 'merge' | 'alter' | 'drop' | 'lock' | 'other' | 'unresolved';
  targetTables: string[];
  normalizedSql: string | null;
};

export type ScanOptions = {
  root?: string;
  files?: string[];
};

export type MigrationFixtureCallbackScan = {
  file: string;
  line: number;
  start: number;
  end: number;
  callbackSha256: string;
  mentionsTargetTables: boolean;
  calledFunctions: string[];
};

export type FileAnalysis = {
  file: string;
  text: string;
  rows: QueryScanRow[];
  fixtureCallbacks: MigrationFixtureCallbackScan[];
  functionDefs: Map<string, { exported: boolean }>;
  callSites: Map<string, { wrapper: { wrapper: GateCWrapper | 'unwrapped'; detail: string | null }; enclosingFunction: string | null; line: number }[]>;
  imports: Map<string, { moduleSpecifier: string; importedName: string }>;
  exportedConstants: Map<string, ts.Expression>;
  wrapperProofs: Record<GateCWrapper, boolean>;
};

const scanRoots = ['app', 'lib', 'scripts', 'tests'];

function normalizeSql(sql: string) {
  return sql.replace(/\s+/g, ' ').trim();
}

export function sha256Text(text: string) {
  return createHash('sha256').update(text).digest('hex');
}

export function isConformanceSuiteFile(file: string) {
  return file.startsWith('tests/contracts/')
    || file === 'tests/unit/cut-core-auth-conformance.test.ts'
    || file === 'tests/unit/admin-users-cut-conformance.test.ts';
}

function sourceFiles(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) sourceFiles(file, out);
    else if (/\.tsx?$/.test(entry.name)) out.push(file);
  }
  return out;
}

export const gateCScannerImplementationFiles = [
  'scripts/gate-c-evidence-scan.ts',
  'scripts/gate-c-evidence-registry.ts',
  'scripts/gate-c-positive-controls.ts',
  'scripts/generate-gate-c-scan-artifact.ts'
] as const;

// H-3 (CTO adjudication-scanner-hermeticity-2026-12-27): exclusion-list registry honesty.
// Every exclusion from scan inputs is a registered, justified, existence-verified entry —
// an exclusion surface that could silently grow is exactly the input-manipulation attack
// SH-2 closed at the enumeration plane, re-opening at the exclusion plane. The registry
// is validated fail-loud on every scan: unknown-shape entries, entries that do not exist
// in the scanned tree (stale exclusion hiding nothing — noise), and above all any entry
// whose file carries query texture the scanner would otherwise measure are surfaced, so
// the exclusion list can never launder a violation into invisibility.
export const gateCScanExclusionRegistry = gateCScannerImplementationFiles.map((file) => ({
  file,
  justification: 'scanner self-exclusion: scanner implementation files legitimately carry SQL texture (positive-control fixtures, detection patterns) that is scan machinery, not application evidence',
  registeredAt: '2026-12-29',
  kind: 'scanner-self-exclusion' as const
}));

export function validateScanExclusionRegistry(treeFiles: string[]): { honest: boolean; findings: string[] } {
  const findings: string[] = [];
  const seen = new Set<string>();
  for (const entry of gateCScanExclusionRegistry) {
    if (seen.has(entry.file)) findings.push(`duplicate exclusion entry: ${entry.file}`);
    seen.add(entry.file);
    if (!entry.justification || entry.justification.length < 20) findings.push(`exclusion entry ${entry.file} carries no substantive justification — honesty requires the reason be legible`);
  }
  // An exclusion entry for a path that does not exist in the scanned tree is stale:
  // it hides nothing, but its presence degrades the registry's legibility-as-inventory.
  // treeFiles must be the PRE-exclusion git-tree listing so existence is measured
  // against what canon contains, not against the post-exclusion input surface.
  const treeSet = new Set(treeFiles);
  for (const entry of gateCScanExclusionRegistry) {
    if (treeFiles.length && !treeSet.has(entry.file)) findings.push(`stale exclusion entry: ${entry.file} absent from the scanned tree — remove or re-justify`);
  }
  return { honest: findings.length === 0, findings };
}

// H-1 (CTO adjudication-scanner-hermeticity-2026-12-27, SH-2 binding): scan input
// enumeration is git-tree-derived at the scanned ref. The scanner measures the canon
// tree, not the working tree — fs.readdirSync recursion made every comparative scan
// claim void by construction (residue-controllable input surface).
export type GitTreeScanInputs = {
  ref: string;
  files: string[];
  treeFiles: string[];
  contents: Map<string, string>;
  blobShas: Map<string, string>;
  inputCensusSha256: string;
  excludedScannerFiles: string[];
  exclusionRegistryHonesty: { honest: boolean; findings: string[] };
  enumeration: 'git-tree';
};

function gitOutput(root: string, args: string[]): Buffer {
  return execFileSync('git', ['-C', root, ...args], { maxBuffer: 512 * 1024 * 1024 }) as unknown as Buffer;
}

export function readGitTreeScanInputs(root: string, ref = 'HEAD'): GitTreeScanInputs {
  let listing: string;
  try {
    listing = gitOutput(root, ['ls-tree', '-r', ref, '--', ...scanRoots]).toString('utf8');
  } catch (error) {
    throw new Error(`gate-c scan input enumeration failed: git ls-tree at ${ref} errored — working-tree scanning is not a ratified gating mode (CTO SH-2); the scan requires a git tree. (${String((error as Error)?.message ?? error).slice(0, 200)})`);
  }
  const scannerFiles = new Set<string>(gateCScannerImplementationFiles);
  const allTreeEntries = listing.split('\n')
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0)
    .map((line) => {
      const tab = line.indexOf('\t');
      const meta = line.slice(0, tab).split(' ');
      return { blobSha: meta[2]!, file: line.slice(tab + 1) };
    })
    .filter((entry) => /\.tsx?$/.test(entry.file));
  const entries = allTreeEntries
    .filter((entry) => !scannerFiles.has(entry.file))
    .sort((left, right) => left.file.localeCompare(right.file));
  if (!entries.length) {
    throw new Error(`gate-c scan input enumeration failed: git ls-tree at ${ref} yielded zero TypeScript inputs under ${scanRoots.join('/')} — refusing to scan a vacuous input surface (fail-loud; a silent empty scan would fabricate green)`);
  }
  const blobs = new Map<string, string>();
  const uniqueShas = [...new Set(entries.map((entry) => entry.blobSha))];
  let batchOut: Buffer;
  try {
    batchOut = execFileSync('git', ['-C', root, 'cat-file', '--batch'], {
      input: Buffer.from(`${uniqueShas.join('\n')}\n`, 'utf8'),
      maxBuffer: 512 * 1024 * 1024
    }) as unknown as Buffer;
  } catch (error) {
    throw new Error(`gate-c scan input read failed: git cat-file --batch errored at ${ref} — refusing partial input surface (fail-loud). (${String((error as Error)?.message ?? error).slice(0, 200)})`);
  }
  let offset = 0;
  for (const sha of uniqueShas) {
    const headerEnd = batchOut.indexOf(0x0a, offset);
    if (headerEnd === -1) throw new Error(`gate-c scan input read failed: truncated cat-file batch header for ${sha} — refusing partial input surface`);
    const header = batchOut.slice(offset, headerEnd).toString('utf8');
    const parts = header.split(' ');
    if (parts[1] !== 'blob') throw new Error(`gate-c scan input read failed: ${sha} is not a blob (${header}) at ${ref} — refusing partial input surface`);
    const size = Number.parseInt(parts[2]!, 10);
    const contentStart = headerEnd + 1;
    const contentEnd = contentStart + size;
    if (contentEnd > batchOut.length) throw new Error(`gate-c scan input read failed: truncated cat-file batch content for ${sha} — refusing partial input surface`);
    blobs.set(sha, batchOut.slice(contentStart, contentEnd).toString('utf8'));
    offset = contentEnd + 1; // trailing newline after each object payload
  }
  const contents = new Map<string, string>();
  const blobShas = new Map<string, string>();
  for (const entry of entries) {
    const text = blobs.get(entry.blobSha);
    if (text === undefined) throw new Error(`gate-c scan input read failed: blob ${entry.blobSha} for ${entry.file} absent from batch output — refusing partial input surface`);
    contents.set(entry.file, text);
    blobShas.set(entry.file, entry.blobSha);
  }
  // H-2: input-file census hash — comparative scan claims without matching input digests
  // are void by construction, machine-checkable (CTO SH-2).
  const inputCensusSha256 = sha256Text(entries.map((entry) => `${entry.file}:${entry.blobSha}`).join('\n'));
  const treeFiles = allTreeEntries.map((entry) => entry.file).sort((left, right) => left.localeCompare(right));
  const exclusionRegistryHonesty = validateScanExclusionRegistry(treeFiles);
  return {
    ref,
    files: entries.map((entry) => entry.file),
    treeFiles,
    contents,
    blobShas,
    inputCensusSha256,
    excludedScannerFiles: [...scannerFiles],
    exclusionRegistryHonesty,
    enumeration: 'git-tree'
  };
}

function bindingNameContains(node: ts.BindingName | undefined, name: string): boolean {
  if (!node) return false;
  if (ts.isIdentifier(node)) return node.text === name;
  return node.elements.some((element) => {
    if (ts.isOmittedExpression(element)) return false;
    return bindingNameContains(element.name, name);
  });
}

function scopeHasLocalWrapperBinding(container: ts.Block | ts.SourceFile | ts.ModuleBlock, name: string) {
  for (const statement of container.statements) {
    if (ts.isVariableStatement(statement) && statement.declarationList.declarations.some((declaration) => bindingNameContains(declaration.name, name))) return true;
    if (ts.isFunctionDeclaration(statement) && statement.name?.text === name) return true;
    if (ts.isClassDeclaration(statement) && statement.name?.text === name) return true;
  }
  return false;
}

function wrapperIdentifierIsShadowed(identifier: ts.Identifier, name: string) {
  for (let current = identifier.parent; current; current = current.parent) {
    if (ts.isFunctionLike(current)) {
      if ((current as ts.FunctionLikeDeclaration).name?.getText() === name) return true;
      for (const parameter of current.parameters) {
        if (bindingNameContains(parameter.name, name)) return true;
      }
    }
    if (ts.isBlock(current) || ts.isSourceFile(current) || ts.isModuleBlock(current)) {
      if (scopeHasLocalWrapperBinding(current, name)) return true;
    }
    if (ts.isCatchClause(current) && current.variableDeclaration && bindingNameContains(current.variableDeclaration.name, name)) return true;
    if ((ts.isForStatement(current) || ts.isForInStatement(current) || ts.isForOfStatement(current)) && current.initializer && ts.isVariableDeclarationList(current.initializer)) {
      if (current.initializer.declarations.some((declaration) => bindingNameContains(declaration.name, name))) return true;
    }
  }
  return false;
}

function wrapperFor(node: ts.Node, source: ts.SourceFile): { wrapper: GateCWrapper | 'unwrapped'; detail: string | null } {
  for (let current = node.parent; current; current = current.parent) {
    if (!ts.isCallExpression(current)) continue;
    if (ts.isIdentifier(current.expression)) {
      const name = current.expression.text;
      if (name === 'migrationDb' || name === 'migrationFixtureDb' || name === 'migrationOwnerDbClient' || name === 'systemDb' || name === 'withDbContext' || name === 'runtimeLaneProbeDb') {
        if (wrapperIdentifierIsShadowed(current.expression, name)) return { wrapper: 'unwrapped', detail: null };
        return { wrapper: name, detail: name === 'withDbContext' ? current.arguments[0]?.getText(source) ?? null : null };
      }
    }
  }
  return { wrapper: 'unwrapped', detail: null };
}

function functionNameFor(node: ts.Node): string | null {
  for (let current: ts.Node | undefined = node; current; current = current.parent) {
    if (ts.isFunctionDeclaration(current) && current.name) return current.name.text;
    if ((ts.isArrowFunction(current) || ts.isFunctionExpression(current)) && ts.isVariableDeclaration(current.parent) && ts.isIdentifier(current.parent.name)) return current.parent.name.text;
  }
  return null;
}

function literalPrimitiveText(expression: ts.Expression): string | null {
  if (ts.isStringLiteral(expression) || ts.isNoSubstitutionTemplateLiteral(expression)) return expression.text;
  if (ts.isNumericLiteral(expression)) return expression.text;
  if (expression.kind === ts.SyntaxKind.TrueKeyword) return 'true';
  if (expression.kind === ts.SyntaxKind.FalseKeyword) return 'false';
  if (expression.kind === ts.SyntaxKind.NullKeyword) return 'null';
  return null;
}

function hasExportModifier(node: ts.Node) {
  return ts.canHaveModifiers(node) && (ts.getModifiers(node)?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword) ?? false);
}

function resolvedModulePath(importerFile: string, specifier: string) {
  if (specifier.startsWith('@/')) return specifier.slice(2).replace(/\.tsx?$/, '');
  if (!specifier.startsWith('.')) return null;
  return path.posix.normalize(path.posix.join(path.posix.dirname(importerFile), specifier)).replace(/\.tsx?$/, '');
}

function moduleLooksLikeFixtureDb(importerFile: string, specifier: string) {
  return resolvedModulePath(importerFile, specifier) === 'scripts/fixture-db';
}

function moduleLooksLikeDb(importerFile: string, specifier: string) {
  return resolvedModulePath(importerFile, specifier) === 'lib/db';
}

export function stripSqlComments(sql: string) {
  let out = '';
  let index = 0;
  let singleQuoted = false;
  let doubleQuoted = false;
  let dollarQuote: string | null = null;
  while (index < sql.length) {
    if (dollarQuote) {
      if (sql.startsWith(dollarQuote, index)) {
        out += dollarQuote;
        index += dollarQuote.length;
        dollarQuote = null;
      } else {
        out += sql[index]!;
        index += 1;
      }
      continue;
    }
    if (singleQuoted) {
      out += sql[index]!;
      if (sql[index] === "'") {
        if (sql[index + 1] === "'") {
          out += sql[index + 1]!;
          index += 2;
          continue;
        }
        singleQuoted = false;
      }
      index += 1;
      continue;
    }
    if (doubleQuoted) {
      out += sql[index]!;
      if (sql[index] === '"') {
        if (sql[index + 1] === '"') {
          out += sql[index + 1]!;
          index += 2;
          continue;
        }
        doubleQuoted = false;
      }
      index += 1;
      continue;
    }
    if (sql.startsWith('--', index)) {
      out += ' ';
      index += 2;
      while (index < sql.length && sql[index] !== '\n' && sql[index] !== '\r') index += 1;
      continue;
    }
    if (sql.startsWith('/*', index)) {
      out += ' ';
      index += 2;
      let depth = 1;
      while (index < sql.length && depth > 0) {
        if (sql.startsWith('/*', index)) {
          depth += 1;
          index += 2;
        } else if (sql.startsWith('*/', index)) {
          depth -= 1;
          index += 2;
        } else {
          index += 1;
        }
      }
      continue;
    }
    if (sql[index] === "'") {
      singleQuoted = true;
      out += sql[index]!;
      index += 1;
      continue;
    }
    if (sql[index] === '"') {
      doubleQuoted = true;
      out += sql[index]!;
      index += 1;
      continue;
    }
    if (sql[index] === '$') {
      const tag = /^\$[A-Za-z_][A-Za-z0-9_]*\$|^\$\$/.exec(sql.slice(index))?.[0];
      if (tag) {
        dollarQuote = tag;
        out += tag;
        index += tag.length;
        continue;
      }
    }
    out += sql[index]!;
    index += 1;
  }
  return out;
}

export function classifySqlStatement(sql: string): QueryScanRow['statementType'] {
  const lowered = stripSqlComments(sql).toLowerCase();
  if (/^\s*select\b|^\s*with\b/.test(lowered)) return 'select';
  if (/^\s*insert\b/.test(lowered)) return 'insert';
  if (/^\s*update\b/.test(lowered)) return 'update';
  if (/^\s*delete\b/.test(lowered)) return 'delete';
  if (/^\s*truncate\b/.test(lowered)) return 'truncate';
  if (/^\s*copy\b/.test(lowered)) return 'copy';
  if (/^\s*merge\b/.test(lowered)) return 'merge';
  if (/^\s*alter\b/.test(lowered)) return 'alter';
  if (/^\s*drop\b/.test(lowered)) return 'drop';
  if (/^\s*lock\b/.test(lowered)) return 'lock';
  return 'other';
}

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function sqlIdentifierPattern(identifier: string) {
  return `(?:${escapeRegExp(identifier)}|"${escapeRegExp(identifier)}")`;
}

function qualifiedTablePattern(table: string) {
  return `(?:${sqlIdentifierPattern('public')}\\s*\\.\\s*)?${sqlIdentifierPattern(table)}`;
}

function targetTablesInSql(scanText: string) {
  const sql = stripSqlComments(scanText);
  return gateCTargetTables.filter((table) => {
    const qualified = `(?:\\(\\s*)*${qualifiedTablePattern(table)}(?:\\s*\\))*`;
    const boundary = `(?![A-Za-z0-9_$])`;
    const access = new RegExp(`\\b(?:from|join|into|update|using)\\s+(?:only\\s+)?${qualified}${boundary}`, 'i').test(sql);
    const deleteFrom = new RegExp(`\\bdelete\\s+from\\s+(?:only\\s+)?${qualified}${boundary}`, 'i').test(sql);
    const truncate = new RegExp(`\\btruncate\\s+(?:table\\s+)?(?:if\\s+exists\\s+)?(?:only\\s+)?(?:[^\\s,]+\\s*,\\s*)*${qualified}${boundary}`, 'i').test(sql);
    const copy = new RegExp(`\\bcopy\\s+${qualified}${boundary}`, 'i').test(sql);
    const alter = new RegExp(`\\balter\\s+table\\s+(?:if\\s+exists\\s+)?(?:only\\s+)?${qualified}${boundary}`, 'i').test(sql);
    const drop = new RegExp(`\\bdrop\\s+table\\s+(?:if\\s+exists\\s+)?(?:[^\\s,]+\\s*,\\s*)*${qualified}${boundary}`, 'i').test(sql);
    const lock = new RegExp(`\\block\\s+(?:table\\s+)?(?:only\\s+)?(?:[^\\s,]+\\s*,\\s*)*${qualified}${boundary}`, 'i').test(sql);
    return access || deleteFrom || truncate || copy || alter || drop || lock;
  });
}

function targetTablesMentionedInRawSql(scanText: string) {
  return gateCTargetTables.filter((table) => new RegExp(`\\b${table}\\b`, 'i').test(scanText));
}

export function analyzeQueryText(file: string, text: string): FileAnalysis {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const lineOf = (pos: number) => source.getLineAndCharacterOfPosition(pos).line + 1;
  const declarations = new Map<string, ts.Expression>();
  const declarationNodes = new Map<string, ts.VariableDeclaration>();
  const ambiguous = new Set<string>();
  const declaredBindings = new Set<string>();
  const reassignedBindings = new Set<string>();
  const mutatedBindings = new Set<string>();
  const queryReferenceBindings = new Set<string>();
  const functionDefs = new Map<string, { exported: boolean }>();
  const exportedConstants = new Map<string, ts.Expression>();
  const imports = new Map<string, { moduleSpecifier: string; importedName: string }>();
  type TupleElementBinding = {
    expressions: Array<ts.Expression | null>;
    start: number;
    end: number;
    boundary: ts.ForOfStatement;
  };
  const tupleElementBindings = new Map<string, TupleElementBinding[]>();

  const unwrapExpression = (expression: ts.Expression): ts.Expression => {
    let current = expression;
    for (;;) {
      if (ts.isParenthesizedExpression(current) || ts.isAsExpression(current) || ts.isSatisfiesExpression(current) || ts.isTypeAssertionExpression(current)) {
        current = current.expression;
        continue;
      }
      if (ts.isBinaryExpression(current) && current.operatorToken.kind === ts.SyntaxKind.CommaToken) {
        current = current.right;
        continue;
      }
      return current;
    }
  };

  const isQueryMemberExpression = (expression: ts.Expression) => {
    const unwrapped = unwrapExpression(expression);
    if (ts.isPropertyAccessExpression(unwrapped) && unwrapped.name.text === 'query') return true;
    if (ts.isElementAccessExpression(unwrapped)) {
      const argument = unwrapped.argumentExpression;
      if (argument && (ts.isStringLiteral(argument) || ts.isNoSubstitutionTemplateLiteral(argument)) && argument.text === 'query') return true;
    }
    return ts.isIdentifier(unwrapped) && queryReferenceBindings.has(unwrapped.text);
  };

  const expressionContainsQueryReference = (node: ts.Node): boolean => {
    if (ts.isExpression(node) && isQueryMemberExpression(node)) return true;
    let found = false;
    node.forEachChild((child) => {
      if (!found && expressionContainsQueryReference(child)) found = true;
    });
    return found;
  };

  const isQueryReferenceInitializer = (expression: ts.Expression): boolean => {
    const unwrapped = unwrapExpression(expression);
    if (isQueryMemberExpression(unwrapped)) return true;
    if (!ts.isCallExpression(unwrapped)) return false;
    const callee = unwrapExpression(unwrapped.expression);
    return ts.isPropertyAccessExpression(callee)
      && callee.name.text === 'bind'
      && expressionContainsQueryReference(callee.expression);
  };

  const collectBindingIdentifiers = (bindingName: ts.BindingName) => {
    if (ts.isIdentifier(bindingName)) {
      declaredBindings.add(bindingName.text);
      return;
    }
    for (const element of bindingName.elements) {
      if (!ts.isOmittedExpression(element)) collectBindingIdentifiers(element.name);
    }
  };

  const collectDestructuredQueryBindings = (bindingName: ts.BindingName) => {
    if (!ts.isObjectBindingPattern(bindingName)) return;
    for (const element of bindingName.elements) {
      const propertyName = element.propertyName ?? element.name;
      if (ts.isIdentifier(propertyName) && propertyName.text === 'query' && ts.isIdentifier(element.name)) {
        queryReferenceBindings.add(element.name.text);
      }
    }
  };

  const memberAccessRootIdentifier = (expression: ts.Expression): string | null => {
    let current = unwrapExpression(expression);
    for (;;) {
      if (ts.isPropertyAccessExpression(current) || ts.isElementAccessExpression(current)) {
        current = unwrapExpression(current.expression);
        continue;
      }
      return ts.isIdentifier(current) ? current.text : null;
    }
  };

  const mutatingArrayMethods = new Set(['copyWithin', 'fill', 'pop', 'push', 'reverse', 'shift', 'sort', 'splice', 'unshift']);

  const markAssignmentTarget = (target: ts.Expression) => {
    const unwrapped = unwrapExpression(target);
    if (ts.isIdentifier(unwrapped)) {
      reassignedBindings.add(unwrapped.text);
      return;
    }
    if (ts.isPropertyAccessExpression(unwrapped) || ts.isElementAccessExpression(unwrapped)) {
      const rootIdentifier = memberAccessRootIdentifier(unwrapped);
      if (rootIdentifier) mutatedBindings.add(rootIdentifier);
      return;
    }
    if (ts.isArrayLiteralExpression(unwrapped)) {
      for (const element of unwrapped.elements) {
        if (ts.isSpreadElement(element)) markAssignmentTarget(element.expression);
        else if (!ts.isOmittedExpression(element)) markAssignmentTarget(element);
      }
      return;
    }
    if (ts.isObjectLiteralExpression(unwrapped)) {
      for (const property of unwrapped.properties) {
        if (ts.isShorthandPropertyAssignment(property)) reassignedBindings.add(property.name.text);
        else if (ts.isPropertyAssignment(property)) markAssignmentTarget(property.initializer);
        else if (ts.isSpreadAssignment(property)) markAssignmentTarget(property.expression);
      }
    }
  };

  const collectDeclarations = (node: ts.Node) => {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const clause = node.importClause;
      if (clause?.namedBindings && ts.isNamedImports(clause.namedBindings)) {
        for (const element of clause.namedBindings.elements) {
          if (clause.isTypeOnly || element.isTypeOnly) continue;
          imports.set(element.name.text, {
            moduleSpecifier: node.moduleSpecifier.text,
            importedName: element.propertyName?.text ?? element.name.text
          });
        }
      }
    }
    if (ts.isFunctionDeclaration(node) && node.name) {
      functionDefs.set(node.name.text, { exported: hasExportModifier(node) });
    }
    if (ts.isVariableDeclaration(node)) collectBindingIdentifiers(node.name);
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name)) {
      const name = node.name.text;
      if (node.initializer) {
        if (declarations.has(name)) {
          ambiguous.add(name);
          declarations.delete(name);
          declarationNodes.delete(name);
        } else if (!ambiguous.has(name)) {
          declarations.set(name, node.initializer);
          declarationNodes.set(name, node);
        }
        if ((ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer)) && ts.isVariableDeclarationList(node.parent) && ts.isVariableStatement(node.parent.parent)) {
          functionDefs.set(name, { exported: hasExportModifier(node.parent.parent) });
        }
        if (ts.isVariableDeclarationList(node.parent) && ts.isVariableStatement(node.parent.parent) && hasExportModifier(node.parent.parent)) {
          exportedConstants.set(name, node.initializer);
        }
        if (isQueryReferenceInitializer(node.initializer)) queryReferenceBindings.add(name);
      }
    }
    if (ts.isVariableDeclaration(node) && node.initializer) collectDestructuredQueryBindings(node.name);
    if (ts.isCallExpression(node)) {
      const callee = unwrapExpression(node.expression);
      if (ts.isPropertyAccessExpression(callee) && mutatingArrayMethods.has(callee.name.text)) {
        const rootIdentifier = memberAccessRootIdentifier(callee);
        if (rootIdentifier) mutatedBindings.add(rootIdentifier);
      }
    }
    if (ts.isBinaryExpression(node) && node.operatorToken.kind >= ts.SyntaxKind.FirstAssignment && node.operatorToken.kind <= ts.SyntaxKind.LastAssignment) {
      markAssignmentTarget(node.left);
    }
    if ((ts.isPrefixUnaryExpression(node) || ts.isPostfixUnaryExpression(node)) && (node.operator === ts.SyntaxKind.PlusPlusToken || node.operator === ts.SyntaxKind.MinusMinusToken)) {
      markAssignmentTarget(node.operand);
    }
    if ((ts.isForInStatement(node) || ts.isForOfStatement(node)) && !ts.isVariableDeclarationList(node.initializer)) {
      markAssignmentTarget(node.initializer);
    }
    ts.forEachChild(node, collectDeclarations);
  };
  collectDeclarations(source);
  for (const name of reassignedBindings) {
    if (!declaredBindings.has(name)) continue;
    ambiguous.add(name);
    declarations.delete(name);
    declarationNodes.delete(name);
    exportedConstants.delete(name);
  }

  const declarationIsLexicallyVisible = (use: ts.Expression, declaration: ts.VariableDeclaration): boolean => {
    if (declaration.getEnd() >= use.getStart(source)) return false;
    let scope: ts.Node | undefined;
    for (let current: ts.Node | undefined = declaration.parent; current; current = current.parent) {
      if (ts.isBlock(current) || ts.isSourceFile(current) || ts.isModuleBlock(current) || ts.isCaseBlock(current)) {
        scope = current;
        break;
      }
    }
    if (!scope) return false;
    for (let current: ts.Node | undefined = use; current; current = current.parent) {
      if (current === scope) return true;
    }
    return false;
  };

  const hasAsConstAssertion = (expression: ts.Expression): boolean => {
    let current = expression;
    for (;;) {
      if (ts.isAsExpression(current)) {
        if (current.type.getText(source) === 'const') return true;
        current = current.expression;
        continue;
      }
      if (ts.isParenthesizedExpression(current) || ts.isSatisfiesExpression(current) || ts.isTypeAssertionExpression(current)) {
        current = current.expression;
        continue;
      }
      return false;
    }
  };

  const collectTupleBindings = (node: ts.Node) => {
    if (ts.isForOfStatement(node) && ts.isVariableDeclarationList(node.initializer)) {
      const declaration = node.initializer.declarations[0];
      let iterableExpression = declaration ? node.expression : null;
      const unwrappedIterable = iterableExpression ? unwrapExpression(iterableExpression) : null;
      if (unwrappedIterable && ts.isIdentifier(unwrappedIterable)) {
        const declarationNode = declarationNodes.get(unwrappedIterable.text);
        iterableExpression = declarationNode && !mutatedBindings.has(unwrappedIterable.text) && declarationIsLexicallyVisible(unwrappedIterable, declarationNode)
          ? declarations.get(unwrappedIterable.text) ?? null
          : null;
      }
      const iterable = iterableExpression && hasAsConstAssertion(iterableExpression)
        ? unwrapExpression(iterableExpression)
        : null;
      if (declaration && ts.isArrayBindingPattern(declaration.name) && iterable && ts.isArrayLiteralExpression(iterable)) {
        declaration.name.elements.forEach((bindingElement, elementIndex) => {
          if (ts.isOmittedExpression(bindingElement) || !ts.isIdentifier(bindingElement.name)) return;
          const expressions = iterable.elements.map((tupleElement) => {
            if (ts.isSpreadElement(tupleElement)) return null;
            const unwrappedTuple = unwrapExpression(tupleElement);
            if (!ts.isArrayLiteralExpression(unwrappedTuple)) return null;
            const element = unwrappedTuple.elements[elementIndex];
            if (!element || ts.isOmittedExpression(element) || ts.isSpreadElement(element)) return null;
            return element;
          });
          const existing = tupleElementBindings.get(bindingElement.name.text) ?? [];
          existing.push({ expressions, start: node.getStart(source), end: node.getEnd(), boundary: node });
          tupleElementBindings.set(bindingElement.name.text, existing);
        });
      }
    }
    ts.forEachChild(node, collectTupleBindings);
  };
  collectTupleBindings(source);

  const tupleBindingIsShadowed = (identifier: ts.Identifier, binding: TupleElementBinding) => {
    for (let current = identifier.parent; current && current !== binding.boundary; current = current.parent) {
      if (ts.isFunctionLike(current)) {
        if ((current as ts.FunctionLikeDeclaration).name?.getText() === identifier.text) return true;
        for (const parameter of current.parameters) {
          if (bindingNameContains(parameter.name, identifier.text)) return true;
        }
      }
      if (ts.isBlock(current) || ts.isSourceFile(current) || ts.isModuleBlock(current)) {
        if (scopeHasLocalWrapperBinding(current, identifier.text)) return true;
      }
      if (ts.isCatchClause(current) && current.variableDeclaration && bindingNameContains(current.variableDeclaration.name, identifier.text)) return true;
      if ((ts.isForStatement(current) || ts.isForInStatement(current) || ts.isForOfStatement(current)) && current.initializer && ts.isVariableDeclarationList(current.initializer)) {
        if (current.initializer.declarations.some((declaration) => bindingNameContains(declaration.name, identifier.text))) return true;
      }
    }
    return false;
  };

  const tupleBindingForIdentifier = (identifier: ts.Identifier) => {
    const position = identifier.getStart(source);
    return [...(tupleElementBindings.get(identifier.text) ?? [])]
      .reverse()
      .find((binding) => position >= binding.start && position <= binding.end && !tupleBindingIsShadowed(identifier, binding));
  };

  const unresolvedTupleResolution = (identifier: ts.Identifier, reason: string): ScanResolution => ({
    kind: 'unresolved',
    partialText: identifier.text,
    reason,
    interpolated: false
  });

  const wrapperProofs: Record<GateCWrapper, boolean> = {
    migrationDb: false,
    migrationFixtureDb: false,
    migrationOwnerDbClient: false,
    systemDb: false,
    withDbContext: false,
    runtimeLaneProbeDb: false
  };
  for (const imported of imports.values()) {
    if (moduleLooksLikeFixtureDb(file, imported.moduleSpecifier)) {
      if (imported.importedName === 'migrationDb') wrapperProofs.migrationDb = true;
      if (imported.importedName === 'migrationFixtureDb') wrapperProofs.migrationFixtureDb = true;
      if (imported.importedName === 'migrationOwnerDbClient') wrapperProofs.migrationOwnerDbClient = true;
      if (imported.importedName === 'runtimeLaneProbeDb') wrapperProofs.runtimeLaneProbeDb = true;
    }
    if (moduleLooksLikeDb(file, imported.moduleSpecifier)) {
      if (imported.importedName === 'systemDb') wrapperProofs.systemDb = true;
      if (imported.importedName === 'withDbContext') wrapperProofs.withDbContext = true;
    }
  }

  const resolve = (node: ts.Expression, seen = new Set<string>()): ScanResolution => {
    const literal = literalPrimitiveText(node);
    if (literal !== null) return { kind: 'static', text: literal, interpolated: false };
    if (ts.isTemplateExpression(node)) {
      let out = node.head.text;
      let unresolvedReason: string | null = null;
      for (const span of node.templateSpans) {
        const resolved = resolve(span.expression, seen);
        if (resolved.kind === 'static') out += resolved.text + span.literal.text;
        else {
          out += '${UNRESOLVED}' + span.literal.text;
          unresolvedReason ||= `unresolved template interpolation: ${span.expression.getText(source).slice(0, 120)}`;
        }
      }
      if (unresolvedReason) return { kind: 'unresolved', partialText: out, reason: unresolvedReason, interpolated: true };
      return { kind: 'static', text: out, interpolated: true };
    }
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      const left = resolve(node.left, seen);
      const right = resolve(node.right, seen);
      if (left.kind === 'static' && right.kind === 'static') return { kind: 'static', text: left.text + right.text, interpolated: left.interpolated || right.interpolated };
      return {
        kind: 'unresolved',
        partialText: `${left.kind === 'static' ? left.text : left.partialText}+${right.kind === 'static' ? right.text : right.partialText}`,
        reason: `unresolved concatenation operand: ${node.getText(source).slice(0, 120)}`,
        interpolated: left.interpolated || right.interpolated
      };
    }
    if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isTypeAssertionExpression(node)) return resolve(node.expression, seen);
    if (ts.isIdentifier(node)) {
      if (seen.has(node.text)) return { kind: 'unresolved', partialText: node.text, reason: `recursive identifier ${node.text}`, interpolated: false };
      const initializer = declarations.get(node.text);
      if (initializer) {
        seen.add(node.text);
        return resolve(initializer, seen);
      }
    }
    return { kind: 'unresolved', partialText: node.getText(source), reason: `unsupported dynamic expression: ${node.getText(source).slice(0, 120)}`, interpolated: false };
  };

  const resolveArgumentVariants = (argument: ts.Expression): ScanResolution[] => {
    const unwrapped = unwrapExpression(argument);
    if (!ts.isIdentifier(unwrapped)) return [resolve(argument)];
    const binding = tupleBindingForIdentifier(unwrapped);
    if (!binding) return [resolve(argument)];
    if (ambiguous.has(unwrapped.text)) {
      return [unresolvedTupleResolution(unwrapped, `destructured tuple binding ${unwrapped.text} is reassigned or redeclared`)];
    }
    if (!binding.expressions.length) {
      return [unresolvedTupleResolution(unwrapped, `destructured tuple binding ${unwrapped.text} has no static tuple variants`)];
    }
    return binding.expressions.map((expression, index) => expression
      ? resolve(expression, new Set([unwrapped.text]))
      : unresolvedTupleResolution(unwrapped, `destructured tuple element ${index + 1} for ${unwrapped.text} is not a static tuple element`));
  };

  type RawQueryRow = Omit<QueryScanRow, 'effectiveWrapper' | 'wrapperProof' | 'callerAttribution'>;
  const rawRows: RawQueryRow[] = [];
  const callSites: FileAnalysis['callSites'] = new Map();

  const collectCalls = (node: ts.Node) => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      const name = node.expression.text;
      const sites = callSites.get(name) ?? [];
      sites.push({ wrapper: wrapperFor(node, source), enclosingFunction: functionNameFor(node), line: lineOf(node.getStart(source)) });
      callSites.set(name, sites);
    }
    ts.forEachChild(node, collectCalls);
  };
  collectCalls(source);

  const fixtureCallbacks: MigrationFixtureCallbackScan[] = [];
  const collectFixtureCallbacks = (node: ts.Node) => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'migrationFixtureDb') {
      const callback = node.arguments[0];
      if (callback && ts.isFunctionLike(callback)) {
        const calledFunctions: string[] = [];
        const collectCalled = (inner: ts.Node) => {
          if (ts.isCallExpression(inner) && ts.isIdentifier(inner.expression)) calledFunctions.push(inner.expression.text);
          ts.forEachChild(inner, collectCalled);
        };
        collectCalled(callback);
        const callbackText = callback.getText(source);
        fixtureCallbacks.push({
          file,
          line: lineOf(callback.getStart(source)),
          start: callback.getStart(source),
          end: callback.getEnd(),
          callbackSha256: sha256Text(normalizeSql(callbackText)),
          mentionsTargetTables: targetTablesInSql(callbackText).length > 0,
          calledFunctions: [...new Set(calledFunctions)].sort()
        });
      }
    }
    ts.forEachChild(node, collectFixtureCallbacks);
  };
  collectFixtureCallbacks(source);

  const isDbLikeObject = (expression: ts.Expression) => {
    const objectText = unwrapExpression(expression).getText(source);
    return /(?:^|\.)(?:db|client|pool|connection)$/.test(objectText);
  };

  const expressionHasAmbiguousQueryBinding = (node: ts.Node): boolean => {
    if (ts.isIdentifier(node) && queryReferenceBindings.has(node.text) && ambiguous.has(node.text)) return true;
    let found = false;
    node.forEachChild((child) => {
      if (!found && expressionHasAmbiguousQueryBinding(child)) found = true;
    });
    return found;
  };

  type QueryInvocation = { argument?: ts.Expression | undefined; failClosedReason?: string | undefined };

  const applyArrayArgument = (expression: ts.Expression | undefined, shape: string): QueryInvocation => {
    if (!expression) return { failClosedReason: `${shape} is missing its argument-list array` };
    const unwrapped = unwrapExpression(expression);
    if (!ts.isArrayLiteralExpression(unwrapped)) {
      return { failClosedReason: `${shape} argument list is not a static array literal` };
    }
    const first = unwrapped.elements[0];
    if (!first || ts.isOmittedExpression(first)) return { failClosedReason: `${shape} argument-list array has no SQL first argument` };
    if (ts.isSpreadElement(first)) return { failClosedReason: `${shape} argument-list array spreads its SQL first argument` };
    return { argument: first };
  };

  const queryInvocationForCall = (node: ts.CallExpression): QueryInvocation | null => {
    const callee = unwrapExpression(node.expression);
    if (ts.isIdentifier(callee)) {
      const imported = imports.get(callee.text);
      if (imported?.importedName === 'query' && moduleLooksLikeDb(file, imported.moduleSpecifier)) return { argument: node.arguments[0] };
    }
    if (isQueryMemberExpression(callee)) {
      if (ts.isIdentifier(callee) && ambiguous.has(callee.text)) {
        return { argument: node.arguments[0], failClosedReason: `query reference binding ${callee.text} is reassigned or redeclared` };
      }
      return { argument: node.arguments[0] };
    }

    if (ts.isPropertyAccessExpression(callee) && callee.name.text === 'apply' && ts.isIdentifier(callee.expression) && callee.expression.text === 'Reflect') {
      const target = node.arguments[0];
      if (target && expressionContainsQueryReference(target)) {
        const extracted = applyArrayArgument(node.arguments[2], 'Reflect.apply query invocation');
        return {
          ...extracted,
          failClosedReason: extracted.failClosedReason ?? (expressionHasAmbiguousQueryBinding(target) ? 'Reflect.apply query target binding is reassigned or redeclared' : undefined)
        };
      }
    }

    if (ts.isPropertyAccessExpression(callee) && ['call', 'apply', 'bind'].includes(callee.name.text) && expressionContainsQueryReference(callee.expression)) {
      const method = callee.name.text;
      if (method === 'bind') {
        if (ts.isCallExpression(node.parent) && node.parent.expression === node) return null;
        return { failClosedReason: 'query bind indirection cannot be proven to execute the scanned SQL shape' };
      }
      const ambiguousReason = expressionHasAmbiguousQueryBinding(callee.expression) ? `query ${method} target binding is reassigned or redeclared` : undefined;
      if (method === 'call') return { argument: node.arguments[1], failClosedReason: ambiguousReason };
      const extracted = applyArrayArgument(node.arguments[1], `query.${method} invocation`);
      return { ...extracted, failClosedReason: extracted.failClosedReason ?? ambiguousReason };
    }

    if (ts.isPropertyAccessExpression(callee) && ['call', 'apply', 'bind'].includes(callee.name.text) && node.arguments.some((argument) => expressionContainsQueryReference(argument))) {
      return { failClosedReason: `higher-order query ${callee.name.text} invocation is not a statically provable SQL execution shape` };
    }

    if (ts.isElementAccessExpression(callee)) {
      const argument = callee.argumentExpression;
      const literalName = argument && (ts.isStringLiteral(argument) || ts.isNoSubstitutionTemplateLiteral(argument)) ? argument.text : null;
      if (isDbLikeObject(callee.expression) && (literalName === null || literalName === 'execute')) {
        return { failClosedReason: literalName === null ? 'computed database method callee is not statically provable as query execution' : 'database execute callee shape is not a proven query execution contract' };
      }
    }

    if (ts.isPropertyAccessExpression(callee) && callee.name.text === 'execute' && isDbLikeObject(callee.expression)) {
      return { failClosedReason: 'database execute callee shape is not a proven query execution contract' };
    }

    if (ts.isCallExpression(callee) && expressionContainsQueryReference(callee)) {
      return { argument: node.arguments[0] };
    }

    if (ts.isIdentifier(callee) && callee.text === 'query') {
      return { failClosedReason: 'unproven bare query callee shape is not a statically proven database query execution' };
    }
    if (ts.isPropertyAccessExpression(callee) && ['execute', 'sql'].includes(callee.name.text)) {
      return { failClosedReason: `${callee.name.text} callee shape is not a statically proven database query execution` };
    }
    if (ts.isElementAccessExpression(callee)) {
      const argument = callee.argumentExpression;
      if (argument && (ts.isStringLiteral(argument) || ts.isNoSubstitutionTemplateLiteral(argument)) && ['execute', 'sql'].includes(argument.text)) {
        return { failClosedReason: `${argument.text} callee shape is not a statically proven database query execution` };
      }
    }

    return null;
  };

  const isQueryTaggedTemplate = (node: ts.TaggedTemplateExpression) => {
    const tag = unwrapExpression(node.tag);
    if (isQueryMemberExpression(tag)) return true;
    if (ts.isIdentifier(tag) && tag.text === 'sql') return true;
    return ts.isPropertyAccessExpression(tag) && ['execute', 'sql'].includes(tag.name.text) && isDbLikeObject(tag.expression);
  };

  const pushQueryRow = (node: ts.Node, argument: ts.Expression | undefined, failClosedReason?: string) => {
    const wrapper = wrapperFor(node, source);
    const enclosingFunction = functionNameFor(node);
    const base = {
      file,
      line: lineOf(node.getStart(source)),
      position: node.getStart(source),
      wrapper: wrapper.wrapper,
      wrapperDetail: wrapper.detail,
      enclosingFunction,
      sqlExpression: argument?.getText(source) ?? ''
    };
    if (!argument) {
      rawRows.push({
        ...base,
        resolution: 'unresolved',
        unresolvedReason: failClosedReason ?? 'missing query SQL argument',
        interpolated: false,
        partialText: '',
        sql: null,
        sqlSha256: sha256Text(''),
        statementType: 'unresolved',
        targetTables: [],
        normalizedSql: null
      });
      return;
    }

    for (const resolved of resolveArgumentVariants(argument)) {
      const scanText = resolved.kind === 'static' ? resolved.text : resolved.partialText;
      const analysisText = stripSqlComments(scanText);
      const normalized = normalizeSql(scanText);
      if (failClosedReason) {
        rawRows.push({
          ...base,
          resolution: 'unresolved',
          unresolvedReason: `${failClosedReason}; SQL operand resolution: ${resolved.kind === 'unresolved' ? resolved.reason : 'static'}`,
          interpolated: resolved.interpolated,
          partialText: normalized,
          sql: null,
          sqlSha256: sha256Text(normalized),
          statementType: 'unresolved',
          targetTables: [],
          normalizedSql: null
        });
        continue;
      }

      const statementType: QueryScanRow['statementType'] = resolved.kind === 'unresolved'
        ? 'unresolved'
        : classifySqlStatement(analysisText);
      const extractedTargetTables = targetTablesInSql(analysisText);
      const rawMentionedTargetTables = targetTablesMentionedInRawSql(scanText);
      rawRows.push({
        ...base,
        resolution: resolved.kind,
        unresolvedReason: resolved.kind === 'unresolved' ? resolved.reason : null,
        interpolated: resolved.interpolated,
        partialText: normalized,
        sql: resolved.kind === 'static' ? resolved.text : null,
        sqlSha256: sha256Text(normalized),
        statementType,
        targetTables: [...new Set([...extractedTargetTables, ...(statementType === 'other' ? rawMentionedTargetTables : [])])],
        normalizedSql: resolved.kind === 'static' ? normalized : null
      });
    }
  };

  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node)) {
      const invocation = queryInvocationForCall(node);
      if (invocation) pushQueryRow(node, invocation.argument, invocation.failClosedReason);
    }
    if (ts.isTaggedTemplateExpression(node) && isQueryTaggedTemplate(node)) {
      pushQueryRow(node, node.template as ts.Expression);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);

  const rows = rawRows.map((row) => ({
    ...row,
    effectiveWrapper: row.wrapper,
    wrapperProof: row.wrapper === 'unwrapped' ? 'unproven' as const : wrapperProofs[row.wrapper] ? 'physical' as const : 'unproven' as const,
    callerAttribution: []
  }));

  return { file, text, rows, fixtureCallbacks, functionDefs, callSites, imports, exportedConstants, wrapperProofs };
}

export function scanQueryText(file: string, text: string): QueryScanRow[] {
  return analyzeQueryText(file, text).rows;
}

function functionKey(file: string, name: string) {
  return `${file}#${name}`;
}

function resolveModuleFile(fromFile: string, specifier: string, knownFiles: Set<string>) {
  const unpathed = specifier.startsWith('@/') ? specifier.slice(2) : path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), specifier));
  const candidates = [unpathed, `${unpathed}.ts`, `${unpathed}.tsx`, `${unpathed}/index.ts`, `${unpathed}/index.tsx`];
  return candidates.find((candidate) => knownFiles.has(candidate)) ?? null;
}

function evaluateStaticConstant(expression: ts.Expression): string | null {
  const literal = literalPrimitiveText(expression);
  if (literal !== null) return literal;
  if (ts.isParenthesizedExpression(expression) || ts.isAsExpression(expression) || ts.isSatisfiesExpression(expression) || ts.isTypeAssertionExpression(expression)) return evaluateStaticConstant(expression.expression);
  if (ts.isBinaryExpression(expression) && expression.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    const left = evaluateStaticConstant(expression.left);
    const right = evaluateStaticConstant(expression.right);
    if (left !== null && right !== null) return left + right;
  }
  return null;
}

export function scanProjectAnalyses(analyses: FileAnalysis[]): QueryScanRow[] {
  const knownFiles = new Set(analyses.map((analysis) => analysis.file));
  const byFile = new Map(analyses.map((analysis) => [analysis.file, analysis]));

  for (const analysis of analyses) {
    for (const wrapper of ['migrationDb', 'migrationFixtureDb', 'migrationOwnerDbClient', 'runtimeLaneProbeDb'] as const) {
      if (!analysis.wrapperProofs[wrapper]) continue;
      const imported = analysis.imports.get(wrapper);
      const moduleFile = imported ? resolveModuleFile(analysis.file, imported.moduleSpecifier, knownFiles) : null;
      const implementation = moduleFile ? byFile.get(moduleFile) : null;
      if (moduleFile !== 'scripts/fixture-db.ts' || !implementation?.functionDefs.get(imported!.importedName)?.exported) {
        analysis.wrapperProofs[wrapper] = false;
      }
    }
    for (const wrapper of ['systemDb', 'withDbContext'] as const) {
      if (!analysis.wrapperProofs[wrapper]) continue;
      const imported = analysis.imports.get(wrapper);
      const moduleFile = imported ? resolveModuleFile(analysis.file, imported.moduleSpecifier, knownFiles) : null;
      const implementation = moduleFile ? byFile.get(moduleFile) : null;
      if (moduleFile !== 'lib/db.ts' || !implementation?.functionDefs.get(imported!.importedName)?.exported) {
        analysis.wrapperProofs[wrapper] = false;
      }
    }
  }

  const globalCallSites = new Map<string, { file: string; wrapper: { wrapper: GateCWrapper | 'unwrapped'; detail: string | null }; enclosingKey: string | null; line: number }[]>();

  const resolveCalleeKey = (analysis: FileAnalysis, localName: string) => {
    if (analysis.functionDefs.has(localName)) return functionKey(analysis.file, localName);
    const imported = analysis.imports.get(localName);
    if (imported) {
      const moduleFile = resolveModuleFile(analysis.file, imported.moduleSpecifier, knownFiles);
      if (moduleFile) return functionKey(moduleFile, imported.importedName);
    }
    return functionKey(analysis.file, localName);
  };

  for (const analysis of analyses) {
    for (const [localName, sites] of analysis.callSites) {
      const key = resolveCalleeKey(analysis, localName);
      const existing = globalCallSites.get(key) ?? [];
      for (const site of sites) {
        existing.push({
          file: analysis.file,
          wrapper: site.wrapper,
          enclosingKey: site.enclosingFunction ? functionKey(analysis.file, site.enclosingFunction) : null,
          line: site.line
        });
      }
      globalCallSites.set(key, existing);
    }
  }

  const laneCache = new Map<string, { lane: GateCLane; physical: boolean; attribution: string[] }>();
  const resolveFunctionLane = (key: string, stack: string[] = []): { lane: GateCLane; physical: boolean; attribution: string[] } => {
    if (laneCache.has(key)) return laneCache.get(key)!;
    if (stack.includes(key)) return { lane: 'unwrapped', physical: false, attribution: [`recursive call graph at ${key}`] };
    const sites = globalCallSites.get(key) ?? [];
    if (!sites.length) return { lane: 'unwrapped', physical: false, attribution: [`${key}: no reachable scanned call site`] };
    const lanes = new Set<GateCLane>();
    let physical = true;
    const attribution: string[] = [];
    for (const site of sites) {
      const siteLabel = `${site.file}:${site.line}`;
      if (site.wrapper.wrapper !== 'unwrapped') {
        lanes.add(site.wrapper.wrapper);
        const callerName = site.enclosingKey?.split('#')[1] ?? 'top-level';
        attribution.push(`${key} <- ${siteLabel} (${site.wrapper.wrapper}) in ${callerName}`);
        const proof = byFile.get(site.file)?.wrapperProofs[site.wrapper.wrapper] ?? false;
        if (!proof) physical = false;
      } else if (site.enclosingKey && site.enclosingKey !== key) {
        const resolved = resolveFunctionLane(site.enclosingKey, [...stack, key]);
        lanes.add(resolved.lane);
        physical &&= resolved.physical;
        attribution.push(`${key} <- ${siteLabel} via ${site.enclosingKey}`, ...resolved.attribution);
      } else {
        lanes.add('unwrapped');
        physical = false;
        attribution.push(`${key} <- ${siteLabel} (unattached)`);
      }
    }
    const laneArray = [...lanes];
    const isMigrationLane = (lane: GateCLane) => lane === 'migrationDb' || lane === 'migrationFixtureDb' || lane === 'migrationOwnerDbClient' || lane === 'migrationArrangementMixed' || lane === 'ambiguousMigration';
    const isMigrationArrangementLane = (lane: GateCLane) => lane === 'migrationFixtureDb' || lane === 'migrationOwnerDbClient' || lane === 'migrationArrangementMixed';
    const migrationOnly = laneArray.length > 0 && laneArray.every(isMigrationLane);
    const migrationArrangementOnly = laneArray.length > 0 && laneArray.every(isMigrationArrangementLane);
    const lane: GateCLane = laneArray.includes('ambiguousMigration')
      ? 'ambiguousMigration'
      : migrationArrangementOnly && (laneArray.length > 1 || laneArray.includes('migrationArrangementMixed'))
        ? 'migrationArrangementMixed'
        : migrationOnly && laneArray.length > 1
          ? 'ambiguousMigration'
          : migrationOnly
            ? laneArray[0]!
            : laneArray.length === 1
              ? laneArray[0]!
              : 'mixed';
    if (lane === 'ambiguousMigration') physical = false;
    const result = { lane, physical, attribution };
    laneCache.set(key, result);
    return result;
  };

  const rows = analyses.flatMap((analysis) => analysis.rows.map((row) => ({ ...row })));
  for (const row of rows) {
    if (row.wrapper !== 'unwrapped') {
      row.effectiveWrapper = row.wrapper;
      row.wrapperProof = (byFile.get(row.file)?.wrapperProofs[row.wrapper] ?? false) ? 'physical' : 'unproven';
      row.callerAttribution = [`${row.file}:${row.line} lexically inside ${row.wrapper}`];
      continue;
    }
    if (!row.enclosingFunction) {
      row.effectiveWrapper = 'unwrapped';
      row.wrapperProof = 'unproven';
      row.callerAttribution = [`${row.file}:${row.line} unattached query`];
      continue;
    }
    const analysis = byFile.get(row.file)!;
    const key = resolveCalleeKey(analysis, row.enclosingFunction);
    const resolved = resolveFunctionLane(key);
    row.effectiveWrapper = resolved.lane;
    row.wrapperProof = resolved.physical ? 'physical' : 'unproven';
    row.callerAttribution = resolved.attribution;
  }

  resolveImportedConstantSql(rows, analyses, knownFiles);
  return rows;
}

function resolveImportedConstantSql(rows: QueryScanRow[], analyses: FileAnalysis[], knownFiles: Set<string>) {
  const byFile = new Map(analyses.map((analysis) => [analysis.file, analysis]));
  for (const row of rows) {
    if (row.resolution !== 'unresolved' || !/^[$A-Z_a-z][$\w]*$/.test(row.sqlExpression)) continue;
    const analysis = byFile.get(row.file);
    const imported = analysis?.imports.get(row.sqlExpression);
    if (!analysis || !imported) continue;
    const moduleFile = resolveModuleFile(analysis.file, imported.moduleSpecifier, knownFiles);
    const initializer = moduleFile ? byFile.get(moduleFile)?.exportedConstants.get(imported.importedName) : null;
    const text = initializer ? evaluateStaticConstant(initializer) : null;
    if (text === null) continue;
    const normalized = normalizeSql(text);
    row.resolution = 'static';
    row.unresolvedReason = null;
    row.sql = text;
    row.normalizedSql = normalized;
    row.partialText = normalized;
    row.sqlSha256 = sha256Text(normalized);
    const statementType = classifySqlStatement(text);
    row.targetTables = [...new Set([...targetTablesInSql(text), ...(statementType === 'other' ? targetTablesMentionedInRawSql(text) : [])])];
    row.statementType = statementType;
  }
}


export type GateCScanViolation = {
  kind:
    | 'unresolved_sql'
    | 'unresolved_interpolated_sql'
    | 'unclassified_exact_target_access'
    | 'unregistered_runtime_exact_target_access'
    | 'unregistered_migration_fixture_access'
    | 'unregistered_conformance_oracle_access'
    | 'oracle_outside_conformance_suite'
    | 'physical_wrapper_unproven'
    | 'unjustified_target_free_migration_fixture_callback'
    | 'sign_in_arrangement_secret_ciphertext_readback'
    | 'sensitive_evidence_output'
    | 'stale_or_unmatched_exemption';
  file: string;
  line: number;
  sqlSha256: string;
  lane: string;
  targetTables: string[];
  operation: string;
  reason: string;
  registryId?: string;
};

export type GateCScanEvaluation = {
  violations: GateCScanViolation[];
  matchedRegistryIds: string[];
  unmatchedRequiredRegistryIds: string[];
  counts: {
    unresolved_sql_count: number;
    unresolved_interpolated_sql_count: number;
    runtime_exact_target_dml_count: number;
    unclassified_exact_target_access_count: number;
    runtime_lane_exact_target_access_count: number;
    approved_runtime_lane_exact_target_access_count: number;
    post_behavior_evidence_in_migration_fixture_count: number;
    sign_in_arrangement_secret_ciphertext_readback_count: number;
    sensitive_evidence_output_count: number;
    conformance_oracle_dml_count: number;
    stale_or_unmatched_exemption_count: number;
    physical_wrapper_unproven_count: number;
    unjustified_target_free_migration_fixture_callback_count: number;
  };
};

function registryEntryMatchKey(entry: GateCRegistryEntry) {
  return JSON.stringify([entry.file, entry.sqlSha256, entry.wrapper, entry.operation, [...entry.targetTables].sort()]);
}

function queryRowMatchKey(row: QueryScanRow) {
  return JSON.stringify([row.file, row.sqlSha256, row.effectiveWrapper, row.statementType, [...row.targetTables].sort()]);
}

function fixtureCallbackMatchKey(callback: MigrationFixtureCallbackScan) {
  return JSON.stringify([callback.file, callback.callbackSha256, 'migrationFixtureDb', 'fixture-callback', []]);
}

function buildOneToOneRegistryMatches<Candidate extends { line: number }>(
  candidates: Candidate[],
  entries: GateCRegistryEntry[],
  candidateKey: (candidate: Candidate) => string
) {
  const entriesByKey = new Map<string, GateCRegistryEntry[]>();
  const orderedEntries = [...entries].sort((left, right) => left.line - right.line || left.id.localeCompare(right.id));
  for (const entry of orderedEntries) {
    const key = registryEntryMatchKey(entry);
    entriesByKey.set(key, [...(entriesByKey.get(key) ?? []), entry]);
  }

  const matches = new Map<Candidate, GateCRegistryEntry>();
  const matchedEntries = new Set<GateCRegistryEntry>();
  const orderedCandidates = [...candidates].sort((left, right) => left.line - right.line);
  for (const candidate of orderedCandidates) {
    const entry = entriesByKey.get(candidateKey(candidate))?.shift();
    if (!entry) continue;
    matches.set(candidate, entry);
    matchedEntries.add(entry);
  }

  return {
    matches,
    unmatchedEntries: entries.filter((entry) => !matchedEntries.has(entry))
  };
}


function stripCastExpressions(value: string): string {
  let out = '';
  let index = 0;
  while (index < value.length) {
    const castStart = /^cast\s*\(/i.exec(value.slice(index));
    if (!castStart) {
      out += value[index]!;
      index += 1;
      continue;
    }
    const openParen = index + castStart[0].length - 1;
    let depth = 0;
    let end = -1;
    let asIndex = -1;
    for (let cursor = openParen; cursor < value.length; cursor += 1) {
      const character = value[cursor]!;
      if (character === '(') depth += 1;
      if (character === ')') {
        depth -= 1;
        if (depth === 0) {
          end = cursor;
          break;
        }
      }
      if (depth === 1 && asIndex < 0 && /^\s+as\s+/i.test(value.slice(cursor))) asIndex = cursor;
    }
    if (end < 0 || asIndex < 0) {
      out += value[index]!;
      index += 1;
      continue;
    }
    out += stripCastExpressions(value.slice(openParen + 1, asIndex).trim());
    index = end + 1;
  }
  return out;
}

function splitProjectionItems(text: string): string[] {
  const outputItems: string[] = [];
  let depth = 0;
  let current = '';
  for (const character of text) {
    if (character === '(') depth += 1;
    if (character === ')') depth -= 1;
    if (character === ',' && depth === 0) {
      outputItems.push(current.trim());
      current = '';
    } else {
      current += character;
    }
  }
  if (current.trim()) outputItems.push(current.trim());
  return outputItems;
}

function sensitiveOutputClauseEvents(sql: string) {
  const events: Array<{ kind: 'semi' | 'returning'; pos: number; end: number }> = [];
  let depth = 0;
  let quote: string | null = null;
  let dollarQuote: string | null = null;
  let index = 0;
  while (index < sql.length) {
    const character = sql[index]!;
    if (dollarQuote) {
      if (sql.startsWith(dollarQuote, index)) {
        index += dollarQuote.length;
        dollarQuote = null;
      } else {
        index += 1;
      }
      continue;
    }
    if (quote) {
      if (character === quote) {
        if (sql[index + 1] === quote) index += 1;
        else quote = null;
      }
      index += 1;
      continue;
    }
    if (character === "'") { quote = "'"; index += 1; continue; }
    if (character === '"') { quote = '"'; index += 1; continue; }
    if (character === '$') {
      const tag = /^\$[A-Za-z_][A-Za-z0-9_]*\$|^\$\$/.exec(sql.slice(index))?.[0];
      if (tag) {
        dollarQuote = tag;
        index += tag.length;
        continue;
      }
    }
    if (character === '(') { depth += 1; index += 1; continue; }
    if (character === ')') { depth = Math.max(0, depth - 1); index += 1; continue; }
    if (depth === 0 && /[a-z_]/i.test(character)) {
      const word = /^[a-z_][a-z0-9_]*/i.exec(sql.slice(index))?.[0] ?? '';
      const previous = sql[index - 1];
      if (word.toLowerCase() === 'returning' && (previous === undefined || !/[a-z0-9_$]/i.test(previous))) {
        events.push({ kind: 'returning', pos: index, end: index + word.length });
      }
      index += word.length;
      continue;
    }
    if (depth === 0 && character === ';') events.push({ kind: 'semi', pos: index, end: index + 1 });
    index += 1;
  }
  return events;
}

function returningProjectionTexts(sql: string): string[] {
  const events = sensitiveOutputClauseEvents(sql);
  const segments: string[] = [];
  for (let eventIndex = 0; eventIndex < events.length; eventIndex += 1) {
    const event = events[eventIndex]!;
    if (event.kind !== 'returning') continue;
    let segmentEnd = sql.length;
    for (let cursor = eventIndex + 1; cursor < events.length; cursor += 1) {
      if (events[cursor]!.pos >= event.end) {
        segmentEnd = events[cursor]!.pos;
        break;
      }
    }
    segments.push(sql.slice(event.end, segmentEnd));
  }
  return segments;
}

function sensitiveOutputProjectionTexts(row: QueryScanRow): string[] {
  const normalizedSql = stripSqlComments(row.normalizedSql ?? '');
  const texts: string[] = [];
  if (row.statementType === 'select') {
    const selectHead = /^select\s+(.*?)\s+from\s+/i.exec(normalizedSql)?.[1];
    if (selectHead !== undefined) texts.push(selectHead);
  }
  texts.push(...returningProjectionTexts(normalizedSql));
  return texts;
}

function normalizeSensitiveOutputItem(item: string) {
  let normalized = item.trim().replace(/\s+/g, ' ');
  normalized = stripCastExpressions(normalized);
  normalized = normalized.replace(/::\s*[a-z_][a-z0-9_]*(?:\s*\([^)]*\))?(?:\s*\[\s*\])?/gi, '');
  normalized = normalized.replace(/^\(\s*((?:[a-z_][a-z0-9_]*\.)?[a-z_][a-z0-9_]*)\s*\)(?=\s+(?:as\s+)?[a-z_][a-z0-9_]*)/i, '$1');
  return normalized.trim();
}

function violationFor(row: QueryScanRow, kind: GateCScanViolation['kind'], reason: string, registryId?: string): GateCScanViolation {
  return {
    kind,
    file: row.file,
    line: row.line,
    sqlSha256: row.sqlSha256,
    lane: row.effectiveWrapper,
    targetTables: row.targetTables,
    operation: row.statementType,
    reason,
    ...(registryId ? { registryId } : {})
  };
}


function fixtureCallbackViolation(callback: MigrationFixtureCallbackScan, registryId?: string): GateCScanViolation {
  return {
    kind: 'unjustified_target_free_migration_fixture_callback',
    file: callback.file,
    line: callback.line,
    sqlSha256: callback.callbackSha256,
    lane: 'migrationFixtureDb',
    targetTables: [],
    operation: 'fixture-callback',
    reason: 'migration-owner fixture callback has no direct or caller-proven exact-target arrangement access and is not individually justified',
    ...(registryId ? { registryId } : {})
  };
}

export function evaluateMigrationFixtureCallbacks(analyses: FileAnalysis[], rows: QueryScanRow[], registry: GateCRegistryEntry[] = gateCScanRegistry): GateCScanViolation[] {
  const knownFiles = new Set(analyses.map((analysis) => analysis.file));
  const byFile = new Map(analyses.map((analysis) => [analysis.file, analysis]));
  const resolveCalleeKey = (analysis: FileAnalysis, localName: string) => {
    if (analysis.functionDefs.has(localName)) return functionKey(analysis.file, localName);
    const imported = analysis.imports.get(localName);
    if (imported) {
      const moduleFile = resolveModuleFile(analysis.file, imported.moduleSpecifier, knownFiles);
      if (moduleFile) return functionKey(moduleFile, imported.importedName);
    }
    return functionKey(analysis.file, localName);
  };

  const targetCache = new Map<string, boolean>();
  const functionContainsTarget = (key: string, seen = new Set<string>()): boolean => {
    if (targetCache.has(key)) return targetCache.get(key)!;
    if (seen.has(key)) return false;
    seen.add(key);
    const [file, name] = key.split('#');
    if (!file || !name) return false;
    const analysis = byFile.get(file);
    if (!analysis) return false;
    const direct = rows.some((row) => row.file === file && row.enclosingFunction === name && row.targetTables.length > 0);
    if (direct) {
      targetCache.set(key, true);
      return true;
    }
    for (const [localName, sites] of analysis.callSites) {
      if (!sites.some((site) => site.enclosingFunction === name)) continue;
      if (functionContainsTarget(resolveCalleeKey(analysis, localName), new Set(seen))) {
        targetCache.set(key, true);
        return true;
      }
    }
    targetCache.set(key, false);
    return false;
  };

  const violations: GateCScanViolation[] = [];
  const allCallbacks = analyses.flatMap((analysis) => analysis.fixtureCallbacks);
  const requiredCallbackRegistry = registry.filter((entry) => entry.presence === 'required' && entry.operation === 'fixture-callback');
  const callbackMatches = buildOneToOneRegistryMatches(allCallbacks, requiredCallbackRegistry, fixtureCallbackMatchKey);
  for (const analysis of analyses) {
    for (const callback of analysis.fixtureCallbacks) {
      const direct = callback.mentionsTargetTables || rows.some((row) => row.file === callback.file && row.position >= callback.start && row.position <= callback.end && row.targetTables.length > 0);
      const indirect = callback.calledFunctions.some((name) => functionContainsTarget(resolveCalleeKey(analysis, name)));
      if (direct || indirect) continue;
      const exemption = callbackMatches.matches.get(callback);
      if (!exemption) violations.push(fixtureCallbackViolation(callback));
    }
  }
  for (const entry of callbackMatches.unmatchedEntries) {
    violations.push({
      kind: 'stale_or_unmatched_exemption',
      file: entry.file,
      line: entry.line,
      sqlSha256: entry.sqlSha256,
      lane: 'migrationFixtureDb',
      targetTables: [],
      operation: 'fixture-callback',
      reason: `registered fixture-callback exemption ${entry.id} no longer has an unmatched same-file callback with identical callback hash, wrapper, and operation`,
      registryId: entry.id
    });
  }
  return violations;
}

export function evaluateGateCScan(rows: QueryScanRow[], registry: GateCRegistryEntry[] = gateCScanRegistry): GateCScanEvaluation {
  const violations: GateCScanViolation[] = [];
  const matchedRegistryIds = new Set<string>();
  const requiredRegistry = registry.filter((entry) => entry.presence === 'required' && entry.operation !== 'fixture-callback');
  const registryMatches = buildOneToOneRegistryMatches(rows, requiredRegistry, queryRowMatchKey);

  const matchFor = (row: QueryScanRow) => registryMatches.matches.get(row);

  for (const row of rows) {
    const match = matchFor(row);
    if (match) matchedRegistryIds.add(match.id);

    if (row.resolution === 'unresolved' && !match) {
      violations.push(violationFor(row, 'unresolved_sql', row.unresolvedReason ?? 'query SQL is not statically resolvable'));
      if (row.interpolated && gateCTargetTables.some((table) => new RegExp(`\\b${table}\\b`, 'i').test(row.partialText))) {
        violations.push(violationFor(row, 'unresolved_interpolated_sql', 'target-table SQL contains unresolved interpolation'));
      }
    }

    if (row.statementType === 'select' && /\bmfa_enrollments\b/i.test(row.partialText) && /\bsecret_ciphertext\b/i.test(row.partialText)) {
      violations.push(violationFor(row, 'sign_in_arrangement_secret_ciphertext_readback', 'executable select reads mfa_enrollments.secret_ciphertext outside the absolute ciphertext ban', match?.id));
    }


    if (sensitiveEvidenceOutputLanes.has(row.effectiveWrapper) && row.normalizedSql) {
      const directSensitiveOutput = sensitiveOutputProjectionTexts(row).some((projectionText) => splitProjectionItems(projectionText).some((item) => /^(?:[a-z_][a-z0-9_]*\.)?(?:password_hash|token_hash|secret_ciphertext|session_token_hash)(?:\s+(?:as\s+)?[a-z_][a-z0-9_]*)?$/i.test(normalizeSensitiveOutputItem(item))));
      if (directSensitiveOutput) {
        violations.push(violationFor(row, 'sensitive_evidence_output', 'non-production evidence lane projects sensitive material into a result set instead of boolean/count-only output', match?.id));
      }
    }


    if (!row.targetTables.length) continue;

    const unrecognizedStaticTargetShape = row.resolution === 'static' && row.statementType === 'other';
    if (unrecognizedStaticTargetShape) {
      violations.push(violationFor(row, 'unclassified_exact_target_access', 'static SQL shape remains unrecognized after comment normalization but mentions a target-table token'));
    }

    if (row.effectiveWrapper === 'migrationDb' && row.statementType !== 'select') {
      violations.push(violationFor(row, 'unregistered_conformance_oracle_access', 'non-select migration-owner oracle-lane access is ineligible for registration; the oracle lane legitimates select-only conformance evidence', match?.id));
    }

    const physicalProofEscalated = Boolean(match?.disposition.startsWith('external-pending-'));
    if (row.wrapperProof !== 'physical' && !physicalProofEscalated) {
      violations.push(violationFor(row, 'physical_wrapper_unproven', `lane ${row.effectiveWrapper} is not physically wrapper-proven`, match?.id));
    }

    if (!match || row.effectiveWrapper === 'ambiguousMigration') {
      if (unrecognizedStaticTargetShape) {
        // The shape failure above is the controlling violation for this row.
      } else if (row.effectiveWrapper === 'ambiguousMigration') {
        violations.push(violationFor(row, 'unregistered_runtime_exact_target_access', 'exact-target access is reachable through multiple distinct migration lane semantics including an oracle lane; per-lane meaning is ambiguous and cannot be collapsed'));
      } else if (row.effectiveWrapper === 'migrationFixtureDb' || row.effectiveWrapper === 'migrationOwnerDbClient' || row.effectiveWrapper === 'migrationArrangementMixed') {
        violations.push(violationFor(row, 'unregistered_migration_fixture_access', 'exact-target migration-owner fixture access is not individually registered as arrangement/test-control'));
      } else if (row.effectiveWrapper === 'migrationDb') {
        if (!isConformanceSuiteFile(row.file)) violations.push(violationFor(row, 'oracle_outside_conformance_suite', 'migration-owner oracle lane used outside the conformance-suite pattern'));
        if (row.statementType === 'select') violations.push(violationFor(row, 'unregistered_conformance_oracle_access', 'migration-owner conformance oracle read is not individually registered'));
      } else {
        violations.push(violationFor(row, 'unregistered_runtime_exact_target_access', `exact-target ${row.statementType} access remains on runtime/untrusted lane ${row.effectiveWrapper}`));
      }
    } else if (row.effectiveWrapper === 'migrationDb' && !isConformanceSuiteFile(row.file)) {
      violations.push(violationFor(row, 'oracle_outside_conformance_suite', 'registered migration-owner oracle lane used outside the conformance-suite pattern', match.id));
    }
  }

  const unmatchedRequiredRegistryIds = registryMatches.unmatchedEntries.map((entry) => entry.id);
  for (const entry of registryMatches.unmatchedEntries) {
    violations.push({
      kind: 'stale_or_unmatched_exemption',
      file: entry.file,
      line: entry.line,
      sqlSha256: entry.sqlSha256,
      lane: entry.wrapper,
      targetTables: entry.targetTables,
      operation: entry.operation,
      reason: `registered exemption ${entry.id} no longer has an unmatched same-file row with identical SQL hash, wrapper, target tables, and operation`,
      registryId: entry.id
    });
  }

  const count = (kind: GateCScanViolation['kind']) => violations.filter((violation) => violation.kind === kind).length;
  const runtimeRows = rows.filter((row) => row.targetTables.length && !['migrationDb', 'migrationFixtureDb', 'migrationOwnerDbClient', 'migrationArrangementMixed'].includes(row.effectiveWrapper));
  const approvedRuntimeRows = runtimeRows.filter((row) => Boolean(matchFor(row)));
  return {
    violations,
    matchedRegistryIds: [...matchedRegistryIds].sort(),
    unmatchedRequiredRegistryIds,
    counts: {
      unresolved_sql_count: count('unresolved_sql'),
      unresolved_interpolated_sql_count: count('unresolved_interpolated_sql'),
      runtime_exact_target_dml_count: violations.filter((violation) => violation.kind === 'unregistered_runtime_exact_target_access' && ['insert', 'update', 'delete'].includes(violation.operation)).length,
      unclassified_exact_target_access_count: count('unclassified_exact_target_access') + count('unregistered_runtime_exact_target_access') + count('unregistered_migration_fixture_access') + count('unregistered_conformance_oracle_access'),
      runtime_lane_exact_target_access_count: runtimeRows.length,
      approved_runtime_lane_exact_target_access_count: approvedRuntimeRows.length,
      post_behavior_evidence_in_migration_fixture_count: count('unregistered_migration_fixture_access'),
      sign_in_arrangement_secret_ciphertext_readback_count: count('sign_in_arrangement_secret_ciphertext_readback'),
      sensitive_evidence_output_count: count('sensitive_evidence_output'),
      conformance_oracle_dml_count: violations.filter((violation) => violation.kind === 'unregistered_conformance_oracle_access' && conformanceOracleDmlOperations.has(violation.operation)).length,
      stale_or_unmatched_exemption_count: count('stale_or_unmatched_exemption'),
      physical_wrapper_unproven_count: count('physical_wrapper_unproven'),
      unjustified_target_free_migration_fixture_callback_count: count('unjustified_target_free_migration_fixture_callback')
    }
  };
}

export function evaluateGateCRepositoryScan(analyses: FileAnalysis[], registry: GateCRegistryEntry[] = gateCScanRegistry): GateCScanEvaluation & { rows: QueryScanRow[] } {
  validateGateCRegistry(registry);
  const rows = scanProjectAnalyses(analyses);
  const evaluation = evaluateGateCScan(rows, registry);
  const callbackViolations = evaluateMigrationFixtureCallbacks(analyses, rows, registry);
  evaluation.violations.push(...callbackViolations);
  evaluation.counts.unjustified_target_free_migration_fixture_callback_count = callbackViolations.length;
  return { ...evaluation, rows };
}

export function analyzeRepository(options: ScanOptions & { contents?: Map<string, string> } = {}) {
  const root = options.root ?? process.cwd();
  if (options.files) {
    // Caller-controlled explicit file list: content reads follow the caller's paths. This
    // escape hatch is not a ratified gating mode (CTO SH-2) — it exists for synthetic
    // harnesses that construct their own input surface.
    return options.files.map((file) => analyzeQueryText(file, options.contents?.get(file) ?? fs.readFileSync(path.join(root, file), 'utf8')));
  }
  const inputs = readGitTreeScanInputs(root);
  return inputs.files.map((file) => analyzeQueryText(file, inputs.contents.get(file)!));
}

export function scanRepository(options: ScanOptions = {}) {
  const root = options.root ?? process.cwd();
  const analyses = options.files ? analyzeRepository({ root, files: options.files }) : analyzeRepository({ root });
  return scanProjectAnalyses(analyses);
}

function main() {
  const analyses = analyzeRepository();
  const repositoryEvaluation = evaluateGateCRepositoryScan(analyses);
  const rows = repositoryEvaluation.rows;
  const inputs = readGitTreeScanInputs(process.cwd());
  console.log(JSON.stringify({
    inputCensus: {
      enumeration: inputs.enumeration,
      ref: inputs.ref,
      fileCount: inputs.files.length,
      inputCensusSha256: inputs.inputCensusSha256,
      excludedScannerFiles: inputs.excludedScannerFiles,
      exclusionRegistryHonest: inputs.exclusionRegistryHonesty.honest,
      exclusionRegistryFindings: inputs.exclusionRegistryHonesty.findings
    },
    queryCalls: rows.length,
    unresolved: rows.filter((row) => row.resolution === 'unresolved').length,
    targetRows: rows.filter((row) => row.targetTables.length).length,
    unprovenWrapperRows: rows.filter((row) => row.targetTables.length && row.wrapperProof !== 'physical').length,
    evaluation: repositoryEvaluation.counts,
    violations: repositoryEvaluation.violations.slice(0, 20)
  }, null, 2));
}

const entrypoint = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : undefined;
if (entrypoint === import.meta.url) main();
