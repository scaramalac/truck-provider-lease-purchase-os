import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
import { gateCScanRegistry, type GateCRegistryEntry } from './gate-c-evidence-registry';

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

export type GateCWrapper = 'migrationDb' | 'migrationFixtureDb' | 'migrationOwnerDbClient' | 'systemDb' | 'withDbContext';
export type GateCLane = GateCWrapper | 'unwrapped' | 'mixed';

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
  statementType: 'select' | 'insert' | 'update' | 'delete' | 'other' | 'unresolved';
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

function scanInputFiles(root: string) {
  const scannerFiles = new Set<string>(gateCScannerImplementationFiles);
  return scanRoots.flatMap((dir) => sourceFiles(path.join(root, dir)))
    .map((file) => path.relative(root, file).replace(/\\/g, '/'))
    .filter((file) => !scannerFiles.has(file))
    .sort();
}

function wrapperFor(node: ts.Node, source: ts.SourceFile): { wrapper: GateCWrapper | 'unwrapped'; detail: string | null } {
  for (let current = node.parent; current; current = current.parent) {
    if (!ts.isCallExpression(current)) continue;
    if (ts.isIdentifier(current.expression)) {
      const name = current.expression.text;
      if (name === 'migrationDb' || name === 'migrationFixtureDb' || name === 'migrationOwnerDbClient' || name === 'systemDb' || name === 'withDbContext') {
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

function targetTablesInSql(scanText: string) {
  return gateCTargetTables.filter((table) => {
    const access = new RegExp(`\\b(?:from|join|into|update|using)\\s+(?:public\\.)?${table}\\b`, 'i').test(scanText);
    const deleteFrom = new RegExp(`\\bdelete\\s+from\\s+(?:public\\.)?${table}\\b`, 'i').test(scanText);
    return access || deleteFrom;
  });
}

export function analyzeQueryText(file: string, text: string): FileAnalysis {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const lineOf = (pos: number) => source.getLineAndCharacterOfPosition(pos).line + 1;
  const declarations = new Map<string, ts.Expression>();
  const ambiguous = new Set<string>();
  const functionDefs = new Map<string, { exported: boolean }>();
  const exportedConstants = new Map<string, ts.Expression>();
  const imports = new Map<string, { moduleSpecifier: string; importedName: string }>();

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
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name)) {
      const name = node.name.text;
      if (node.initializer) {
        if (declarations.has(name)) {
          ambiguous.add(name);
          declarations.delete(name);
        } else if (!ambiguous.has(name)) {
          declarations.set(name, node.initializer);
        }
        if ((ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer)) && ts.isVariableDeclarationList(node.parent) && ts.isVariableStatement(node.parent.parent)) {
          functionDefs.set(name, { exported: hasExportModifier(node.parent.parent) });
        }
        if (ts.isVariableDeclarationList(node.parent) && ts.isVariableStatement(node.parent.parent) && hasExportModifier(node.parent.parent)) {
          exportedConstants.set(name, node.initializer);
        }
      }
    }
    ts.forEachChild(node, collectDeclarations);
  };
  collectDeclarations(source);

  const wrapperProofs: Record<GateCWrapper, boolean> = {
    migrationDb: false,
    migrationFixtureDb: false,
    migrationOwnerDbClient: false,
    systemDb: false,
    withDbContext: false
  };
  for (const imported of imports.values()) {
    if (moduleLooksLikeFixtureDb(file, imported.moduleSpecifier)) {
      if (imported.importedName === 'migrationDb') wrapperProofs.migrationDb = true;
      if (imported.importedName === 'migrationFixtureDb') wrapperProofs.migrationFixtureDb = true;
      if (imported.importedName === 'migrationOwnerDbClient') wrapperProofs.migrationOwnerDbClient = true;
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

  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === 'query') {
      const argument = node.arguments[0];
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
          unresolvedReason: 'missing query SQL argument',
          interpolated: false,
          partialText: '',
          sql: null,
          sqlSha256: sha256Text(''),
          statementType: 'unresolved',
          targetTables: [],
          normalizedSql: null
        });
      } else {
        const resolved = resolve(argument);
        const scanText = resolved.kind === 'static' ? resolved.text : resolved.partialText;
        const lowered = scanText.toLowerCase();
        const statementType: QueryScanRow['statementType'] = resolved.kind === 'unresolved'
          ? 'unresolved'
          : /^\s*select\b|^\s*with\b/.test(lowered)
            ? 'select'
            : /^\s*insert\b/.test(lowered)
              ? 'insert'
              : /^\s*update\b/.test(lowered)
                ? 'update'
                : /^\s*delete\b/.test(lowered)
                  ? 'delete'
                  : 'other';
        const normalized = normalizeSql(scanText);
        rawRows.push({
          ...base,
          resolution: resolved.kind,
          unresolvedReason: resolved.kind === 'unresolved' ? resolved.reason : null,
          interpolated: resolved.interpolated,
          partialText: normalized,
          sql: resolved.kind === 'static' ? resolved.text : null,
          sqlSha256: sha256Text(normalized),
          statementType,
          targetTables: targetTablesInSql(scanText),
          normalizedSql: resolved.kind === 'static' ? normalized : null
        });
      }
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
    for (const wrapper of ['migrationDb', 'migrationFixtureDb', 'migrationOwnerDbClient'] as const) {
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
    const migrationOnly = laneArray.length > 0 && laneArray.every((lane) => lane === 'migrationDb' || lane === 'migrationFixtureDb' || lane === 'migrationOwnerDbClient');
    const lane: GateCLane = migrationOnly
      ? laneArray.includes('migrationDb') ? 'migrationDb' : laneArray.includes('migrationOwnerDbClient') ? 'migrationOwnerDbClient' : 'migrationFixtureDb'
      : laneArray.length === 1
        ? laneArray[0]!
        : 'mixed';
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
    row.targetTables = targetTablesInSql(text);
    row.statementType = /^\s*select\b|^\s*with\b/i.test(text)
      ? 'select'
      : /^\s*insert\b/i.test(text)
        ? 'insert'
        : /^\s*update\b/i.test(text)
          ? 'update'
          : /^\s*delete\b/i.test(text)
            ? 'delete'
            : 'other';
  }
}


export type GateCScanViolation = {
  kind:
    | 'unresolved_sql'
    | 'unresolved_interpolated_sql'
    | 'unclassified_exact_target_access'
    | 'unregistered_runtime_exact_target_access'
    | 'unregistered_migration_fixture_read'
    | 'unregistered_conformance_oracle_read'
    | 'oracle_outside_conformance_suite'
    | 'physical_wrapper_unproven'
    | 'unjustified_target_free_migration_fixture_callback'
    | 'sign_in_arrangement_secret_ciphertext_readback'
    | 'sensitive_conformance_oracle_output'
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
    sensitive_conformance_oracle_output_count: number;
    stale_or_unmatched_exemption_count: number;
    physical_wrapper_unproven_count: number;
    unjustified_target_free_migration_fixture_callback_count: number;
  };
};

function sameStringSet(left: readonly string[], right: readonly string[]) {
  return JSON.stringify([...left].sort()) === JSON.stringify([...right].sort());
}

function registryEntryMatchesRow(entry: GateCRegistryEntry, row: QueryScanRow) {
  return entry.file === row.file
    && entry.line === row.line
    && entry.sqlSha256 === row.sqlSha256
    && entry.wrapper === row.effectiveWrapper
    && entry.operation === row.statementType
    && sameStringSet(entry.targetTables, row.targetTables);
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
  for (const analysis of analyses) {
    for (const callback of analysis.fixtureCallbacks) {
      const direct = callback.mentionsTargetTables || rows.some((row) => row.file === callback.file && row.position >= callback.start && row.position <= callback.end && row.targetTables.length > 0);
      const indirect = callback.calledFunctions.some((name) => functionContainsTarget(resolveCalleeKey(analysis, name)));
      if (direct || indirect) continue;
      const exemption = registry.find((entry) => entry.presence === 'required'
        && entry.operation === 'fixture-callback'
        && entry.file === callback.file
        && entry.line === callback.line
        && entry.sqlSha256 === callback.callbackSha256
        && entry.wrapper === 'migrationFixtureDb');
      if (!exemption) violations.push(fixtureCallbackViolation(callback));
    }
  }
  for (const entry of registry) {
    if (entry.presence !== 'required' || entry.operation !== 'fixture-callback') continue;
    const matched = analyses.some((analysis) => analysis.fixtureCallbacks.some((callback) => callback.file === entry.file
      && callback.line === entry.line
      && callback.callbackSha256 === entry.sqlSha256
      && entry.wrapper === 'migrationFixtureDb'
      && entry.targetTables.length === 0));
    if (!matched) {
      violations.push({
        kind: 'stale_or_unmatched_exemption',
        file: entry.file,
        line: entry.line,
        sqlSha256: entry.sqlSha256,
        lane: 'migrationFixtureDb',
        targetTables: [],
        operation: 'fixture-callback',
        reason: `registered fixture-callback exemption ${entry.id} no longer exactly matches file+line+callback hash+wrapper+operation`,
        registryId: entry.id
      });
    }
  }
  return violations;
}

export function evaluateGateCScan(rows: QueryScanRow[], registry: GateCRegistryEntry[] = gateCScanRegistry): GateCScanEvaluation {
  const violations: GateCScanViolation[] = [];
  const matchedRegistryIds = new Set<string>();
  const requiredRegistry = registry.filter((entry) => entry.presence === 'required' && entry.operation !== 'fixture-callback');

  const matchFor = (row: QueryScanRow) => requiredRegistry.find((entry) => registryEntryMatchesRow(entry, row));

  for (const row of rows) {
    const match = matchFor(row);
    if (match) matchedRegistryIds.add(match.id);

    if (row.resolution === 'unresolved' && !match) {
      violations.push(violationFor(row, 'unresolved_sql', row.unresolvedReason ?? 'query SQL is not statically resolvable'));
      if (row.interpolated && gateCTargetTables.some((table) => new RegExp(`\\b${table}\\b`, 'i').test(row.partialText))) {
        violations.push(violationFor(row, 'unresolved_interpolated_sql', 'target-table SQL contains unresolved interpolation'));
      }
    }

    if (!row.targetTables.length) continue;

    if (row.statementType === 'select' && /\bmfa_enrollments\b/i.test(row.partialText) && /\bsecret_ciphertext\b/i.test(row.partialText)) {
      violations.push(violationFor(row, 'sign_in_arrangement_secret_ciphertext_readback', 'executable select reads mfa_enrollments.secret_ciphertext outside the absolute ciphertext ban', match?.id));
    }


    if (row.effectiveWrapper === 'migrationDb' && row.statementType === 'select' && row.normalizedSql) {
      const selectHead = /^select\s+(.*?)\s+from\s+/i.exec(row.normalizedSql)?.[1] ?? '';
      const outputItems: string[] = [];
      let depth = 0;
      let current = '';
      for (const character of selectHead) {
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
      const directSensitiveOutput = outputItems.some((item) => /^(?:[a-z_][a-z0-9_]*\.)?(?:password_hash|token_hash|secret_ciphertext|session_token_hash)(?:\s+(?:as\s+)?[a-z_][a-z0-9_]*)?$/i.test(item));
      if (directSensitiveOutput) {
        violations.push(violationFor(row, 'sensitive_conformance_oracle_output', 'conformance oracle selects sensitive material directly instead of boolean/count-only output', match?.id));
      }
    }

    const physicalProofEscalated = Boolean(match?.disposition.startsWith('external-pending-'));
    if (row.wrapperProof !== 'physical' && !physicalProofEscalated) {
      violations.push(violationFor(row, 'physical_wrapper_unproven', `lane ${row.effectiveWrapper} is not physically wrapper-proven`, match?.id));
    }

    if (!match) {
      if (row.effectiveWrapper === 'migrationFixtureDb' || row.effectiveWrapper === 'migrationOwnerDbClient') {
        if (row.statementType === 'select') violations.push(violationFor(row, 'unregistered_migration_fixture_read', 'exact-target migration-owner fixture read is not individually registered as arrangement/test-control'));
      } else if (row.effectiveWrapper === 'migrationDb') {
        if (!isConformanceSuiteFile(row.file)) violations.push(violationFor(row, 'oracle_outside_conformance_suite', 'migration-owner oracle lane used outside the conformance-suite pattern'));
        if (row.statementType === 'select') violations.push(violationFor(row, 'unregistered_conformance_oracle_read', 'migration-owner conformance oracle read is not individually registered'));
      } else {
        violations.push(violationFor(row, 'unregistered_runtime_exact_target_access', `exact-target ${row.statementType} access remains on runtime/untrusted lane ${row.effectiveWrapper}`));
      }
    } else if (row.effectiveWrapper === 'migrationDb' && !isConformanceSuiteFile(row.file)) {
      violations.push(violationFor(row, 'oracle_outside_conformance_suite', 'registered migration-owner oracle lane used outside the conformance-suite pattern', match.id));
    }
  }

  const matchedRows = new Set<number>();
  requiredRegistry.forEach((entry, index) => {
    const matched = rows.some((row) => registryEntryMatchesRow(entry, row));
    if (matched) matchedRows.add(index);
  });
  const unmatchedRequiredRegistryIds = requiredRegistry.filter((_, index) => !matchedRows.has(index)).map((entry) => entry.id);
  for (const entry of requiredRegistry.filter((_, index) => !matchedRows.has(index))) {
    violations.push({
      kind: 'stale_or_unmatched_exemption',
      file: entry.file,
      line: entry.line,
      sqlSha256: entry.sqlSha256,
      lane: entry.wrapper,
      targetTables: entry.targetTables,
      operation: entry.operation,
      reason: `registered exemption ${entry.id} no longer exactly matches file+line+SQL hash+wrapper+table+operation`,
      registryId: entry.id
    });
  }

  const count = (kind: GateCScanViolation['kind']) => violations.filter((violation) => violation.kind === kind).length;
  const runtimeRows = rows.filter((row) => row.targetTables.length && !['migrationDb', 'migrationFixtureDb', 'migrationOwnerDbClient'].includes(row.effectiveWrapper));
  const approvedRuntimeRows = runtimeRows.filter((row) => Boolean(matchFor(row)));
  return {
    violations,
    matchedRegistryIds: [...matchedRegistryIds].sort(),
    unmatchedRequiredRegistryIds,
    counts: {
      unresolved_sql_count: count('unresolved_sql'),
      unresolved_interpolated_sql_count: count('unresolved_interpolated_sql'),
      runtime_exact_target_dml_count: violations.filter((violation) => violation.kind === 'unregistered_runtime_exact_target_access' && ['insert', 'update', 'delete'].includes(violation.operation)).length,
      unclassified_exact_target_access_count: count('unregistered_runtime_exact_target_access') + count('unregistered_migration_fixture_read') + count('unregistered_conformance_oracle_read'),
      runtime_lane_exact_target_access_count: runtimeRows.length,
      approved_runtime_lane_exact_target_access_count: approvedRuntimeRows.length,
      post_behavior_evidence_in_migration_fixture_count: count('unregistered_migration_fixture_read'),
      sign_in_arrangement_secret_ciphertext_readback_count: count('sign_in_arrangement_secret_ciphertext_readback'),
      sensitive_conformance_oracle_output_count: count('sensitive_conformance_oracle_output'),
      stale_or_unmatched_exemption_count: count('stale_or_unmatched_exemption'),
      physical_wrapper_unproven_count: count('physical_wrapper_unproven'),
      unjustified_target_free_migration_fixture_callback_count: count('unjustified_target_free_migration_fixture_callback')
    }
  };
}

export function evaluateGateCRepositoryScan(analyses: FileAnalysis[], registry: GateCRegistryEntry[] = gateCScanRegistry): GateCScanEvaluation & { rows: QueryScanRow[] } {
  const rows = scanProjectAnalyses(analyses);
  const evaluation = evaluateGateCScan(rows, registry);
  const callbackViolations = evaluateMigrationFixtureCallbacks(analyses, rows, registry);
  evaluation.violations.push(...callbackViolations);
  evaluation.counts.unjustified_target_free_migration_fixture_callback_count = callbackViolations.length;
  return { ...evaluation, rows };
}

export function analyzeRepository(options: ScanOptions = {}) {
  const root = options.root ?? process.cwd();
  const files = options.files ?? scanInputFiles(root);
  return files.map((file) => analyzeQueryText(file, fs.readFileSync(path.join(root, file), 'utf8')));
}

export function scanRepository(options: ScanOptions = {}) {
  const root = options.root ?? process.cwd();
  const files = options.files ?? scanInputFiles(root);
  const analyses = analyzeRepository({ root, files });
  return scanProjectAnalyses(analyses);
}

function main() {
  const analyses = analyzeRepository();
  const repositoryEvaluation = evaluateGateCRepositoryScan(analyses);
  const rows = repositoryEvaluation.rows;
  console.log(JSON.stringify({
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
