import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
import { readGitTreeFiles } from './git-tree-inputs';

export type EvidenceDependencyFinding = {
  kind: 'evidence-import' | 'evidence-filesystem-read' | 'evidence-fixture-candidate' | 'evidence-process-invocation';
  file: string;
  line: number;
  message: string;
};

const FILESYSTEM_METHODS = new Set([
  'readFileSync',
  'readFile',
  'openSync',
  'existsSync',
  'readdirSync',
  'readdir',
  'statSync',
  'stat',
  'accessSync',
  'access',
  'createReadStream'
]);

const PROCESS_METHODS = new Set([
  'exec',
  'execSync',
  'execFile',
  'execFileSync',
  'spawn',
  'spawnSync'
]);

export const CERTIFICATION_EVIDENCE_CONSUMERS = new Map<string, string>([
  ['scripts/evidence-artifact-size-scan.ts', 'certification evidence scanner intentionally consumes lane-evidence artifacts as explicit external evidence inputs'],
  ['scripts/uat-harness-scan.ts', 'certification evidence scanner intentionally consumes Atlas harness artifacts as explicit external evidence inputs'],
  ['scripts/daily-report.mjs', 'fleet reporting tool intentionally reads lane-evidence as its declared input domain']
]);

function unwrapExpression(expression: ts.Expression): ts.Expression {
  let current = expression;
  while (ts.isAsExpression(current) || ts.isSatisfiesExpression(current) || ts.isParenthesizedExpression(current)) {
    current = current.expression;
  }
  return current;
}

function expressionName(expression: ts.Expression): string {
  if (ts.isIdentifier(expression)) return expression.text;
  if (ts.isPropertyAccessExpression(expression)) return expression.name.text;
  return '';
}

function containsLaneEvidenceLiteral(node: ts.Node): boolean {
  if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) && node.text.includes('lane-evidence/')) {
    return true;
  }
  if (ts.isTemplateExpression(node) && node.head.text.includes('lane-evidence/')) return true;
  let found = false;
  ts.forEachChild(node, (child) => {
    if (!found && containsLaneEvidenceLiteral(child)) found = true;
  });
  return found;
}

function propertyAccessParts(expression: ts.Expression): { root: string; property: string } | null {
  if (!ts.isPropertyAccessExpression(expression)) return null;
  const parts: string[] = [];
  let current: ts.Expression = expression;
  while (ts.isPropertyAccessExpression(current)) {
    parts.unshift(current.name.text);
    current = current.expression;
  }
  if (!ts.isIdentifier(current)) return null;
  return { root: current.text, property: parts.join('.') };
}

export function scanSourceForEvidenceDependencies(file: string, sourceText: string): EvidenceDependencyFinding[] {
  const source = ts.createSourceFile(file, sourceText, ts.ScriptTarget.Latest, true, file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const findings: EvidenceDependencyFinding[] = [];
  const variableInitializers = new Map<string, ts.Expression[]>();
  const filesystemAliases = new Set<string>();
  const processAliases = new Set<string>();
  const namedFunctions = new Map<string, ts.FunctionLikeDeclaration>();

  function report(kind: EvidenceDependencyFinding['kind'], node: ts.Node, message: string): void {
    const position = source.getLineAndCharacterOfPosition(node.getStart(source));
    findings.push({ kind, file, line: position.line + 1, message });
  }

  function addVariableExpression(name: string, expression: ts.Expression): void {
    const unwrapped = unwrapExpression(expression);
    const existing = variableInitializers.get(name) ?? [];
    if (!existing.includes(unwrapped)) existing.push(unwrapped);
    variableInitializers.set(name, existing);
  }

  function addBinding(alias: string, imported: string, moduleName: string): void {
    if (moduleName === 'node:fs' || moduleName === 'fs') {
      if (FILESYSTEM_METHODS.has(imported)) filesystemAliases.add(alias);
    }
    if (moduleName === 'node:child_process' || moduleName === 'child_process') {
      if (PROCESS_METHODS.has(imported)) processAliases.add(alias);
    }
  }

  function objectPropertyInitializer(objectExpression: ts.ObjectLiteralExpression, propertyName: string): ts.Expression | null {
    for (const property of objectExpression.properties) {
      if (!ts.isPropertyAssignment(property)) continue;
      const name = property.name;
      const matches = (ts.isIdentifier(name) || ts.isStringLiteral(name)) && name.text === propertyName;
      if (matches) return unwrapExpression(property.initializer);
    }
    return null;
  }

  function resolveObjectProperty(expression: ts.Expression, propertyName: string, seen = new Set<string>()): ts.Expression | null {
    const unwrapped = unwrapExpression(expression);
    if (ts.isObjectLiteralExpression(unwrapped)) return objectPropertyInitializer(unwrapped, propertyName);
    if (ts.isIdentifier(unwrapped) && !seen.has(unwrapped.text)) {
      seen.add(unwrapped.text);
      for (const initializer of variableInitializers.get(unwrapped.text) ?? []) {
        const resolved = resolveObjectProperty(initializer, propertyName, new Set(seen));
        if (resolved) return resolved;
      }
    }
    return null;
  }

  function rememberFunction(node: ts.Node): void {
    if (ts.isFunctionDeclaration(node) && node.name) {
      namedFunctions.set(node.name.text, node);
    }
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer && ts.isFunctionLike(node.initializer)) {
      namedFunctions.set(node.name.text, node.initializer as ts.FunctionLikeDeclaration);
    }
  }

  function collectBindings(node: ts.Node): void {
    rememberFunction(node);

    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const moduleName = node.moduleSpecifier.text;
      const clause = node.importClause;
      if (clause?.namedBindings && ts.isNamedImports(clause.namedBindings)) {
        for (const element of clause.namedBindings.elements) {
          addBinding(element.name.text, (element.propertyName ?? element.name).text, moduleName);
        }
      }
    }

    if (ts.isVariableDeclaration(node)) {
      if (ts.isIdentifier(node.name) && node.initializer) {
        addVariableExpression(node.name.text, node.initializer);
      }

      if (ts.isObjectBindingPattern(node.name) && node.initializer) {
        const initializer = unwrapExpression(node.initializer);
        let moduleName = '';
        if (ts.isCallExpression(initializer) && ts.isIdentifier(initializer.expression) && initializer.expression.text === 'require' && initializer.arguments[0] && ts.isStringLiteral(initializer.arguments[0])) {
          moduleName = initializer.arguments[0].text;
        }
        for (const element of node.name.elements) {
          if (!ts.isIdentifier(element.name)) continue;
          const propertyName = element.propertyName;
          const imported = propertyName
            ? (ts.isIdentifier(propertyName) || ts.isStringLiteral(propertyName) ? propertyName.text : '')
            : element.name.text;
          if (moduleName && imported) addBinding(element.name.text, imported, moduleName);
          if (!moduleName && imported && FILESYSTEM_METHODS.has(imported)) filesystemAliases.add(element.name.text);
          if (!moduleName && imported) {
            const resolved = resolveObjectProperty(initializer, imported);
            if (resolved) addVariableExpression(element.name.text, resolved);
            else if (containsLaneEvidenceLiteral(initializer)) addVariableExpression(element.name.text, initializer);
          }
        }
      }

      if (ts.isArrayBindingPattern(node.name) && node.initializer) {
        const initializer = unwrapExpression(node.initializer);
        node.name.elements.forEach((element, index) => {
          if (!ts.isBindingElement(element) || !ts.isIdentifier(element.name)) return;
          const arrayLiteral = ts.isArrayLiteralExpression(initializer) ? initializer : null;
          const item = arrayLiteral?.elements[index];
          if (item && ts.isExpression(item)) addVariableExpression(element.name.text, item);
          else if (containsLaneEvidenceLiteral(initializer)) addVariableExpression(element.name.text, initializer);
        });
      }

      if (ts.isIdentifier(node.name) && node.initializer) {
        const initializer = unwrapExpression(node.initializer);
        const access = propertyAccessParts(initializer);
        if (access) {
          const property = access.property.split('.').at(-1) ?? '';
          if (FILESYSTEM_METHODS.has(property)) filesystemAliases.add(node.name.text);
          if (PROCESS_METHODS.has(property)) processAliases.add(node.name.text);
        }
      }
    }

    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken && ts.isIdentifier(node.left)) {
      addVariableExpression(node.left.text, node.right);
    }

    ts.forEachChild(node, collectBindings);
  }
  collectBindings(source);

  let aliasesChanged = true;
  while (aliasesChanged) {
    aliasesChanged = false;
    for (const [name, initializers] of variableInitializers.entries()) {
      for (const initializer of initializers) {
        if (!ts.isIdentifier(initializer)) continue;
        if ((FILESYSTEM_METHODS.has(initializer.text) || filesystemAliases.has(initializer.text)) && !filesystemAliases.has(name)) {
          filesystemAliases.add(name);
          aliasesChanged = true;
        }
        if ((PROCESS_METHODS.has(initializer.text) || processAliases.has(initializer.text)) && !processAliases.has(name)) {
          processAliases.add(name);
          aliasesChanged = true;
        }
      }
    }
  }

  function nearestNamedFunction(node: ts.Node): { name: string; declaration: ts.FunctionLikeDeclaration } | null {
    let current: ts.Node | undefined = node.parent;
    while (current) {
      if (ts.isFunctionLike(current)) {
        const declaration = current as ts.FunctionLikeDeclaration;
        if (declaration.name && ts.isIdentifier(declaration.name)) return { name: declaration.name.text, declaration };
        const parent = current.parent;
        if (parent && ts.isVariableDeclaration(parent) && ts.isIdentifier(parent.name)) return { name: parent.name.text, declaration };
        return null;
      }
      current = current.parent;
    }
    return null;
  }

  function functionParameterIndex(declaration: ts.FunctionLikeDeclaration, parameterName: string): number {
    return declaration.parameters.findIndex((parameter) => ts.isIdentifier(parameter.name) && parameter.name.text === parameterName);
  }

  function parameterMayReceiveLaneEvidence(identifier: ts.Identifier, seen: Set<string>): boolean {
    const owner = nearestNamedFunction(identifier);
    if (!owner) return false;
    const index = functionParameterIndex(owner.declaration, identifier.text);
    if (index < 0) return false;
    const key = `parameter:${owner.name}:${index}`;
    if (seen.has(key)) return false;
    seen.add(key);
    let found = false;
    const visitCalls = (node: ts.Node): void => {
      if (found) return;
      if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === owner.name) {
        const argument = node.arguments[index];
        if (argument && expressionMayResolveToLaneEvidence(argument, new Set(seen))) found = true;
      }
      ts.forEachChild(node, visitCalls);
    };
    visitCalls(source);
    return found;
  }

  function expressionMayResolveToLaneEvidence(expression: ts.Expression, seen = new Set<string>()): boolean {
    const unwrapped = unwrapExpression(expression);
    if (containsLaneEvidenceLiteral(unwrapped)) return true;
    if (ts.isIdentifier(unwrapped)) {
      const key = `identifier:${unwrapped.text}`;
      if (seen.has(key)) return false;
      seen.add(key);
      for (const initializer of variableInitializers.get(unwrapped.text) ?? []) {
        if (expressionMayResolveToLaneEvidence(initializer, new Set(seen))) return true;
      }
      return parameterMayReceiveLaneEvidence(unwrapped, seen);
    }
    if (ts.isPropertyAccessExpression(unwrapped)) {
      const resolved = resolveObjectProperty(unwrapped.expression, unwrapped.name.text);
      if (resolved) return expressionMayResolveToLaneEvidence(resolved, new Set(seen));
      return expressionMayResolveToLaneEvidence(unwrapped.expression, new Set(seen));
    }
    if (ts.isElementAccessExpression(unwrapped)) {
      const target = unwrapped.expression;
      const argument = unwrapExpression(unwrapped.argumentExpression);
      if (ts.isIdentifier(target)) {
        let arrayResolved = false;
        for (const initializer of variableInitializers.get(target.text) ?? []) {
          const candidate = unwrapExpression(initializer);
          if (!ts.isArrayLiteralExpression(candidate)) continue;
          arrayResolved = true;
          if (ts.isNumericLiteral(argument)) {
            const item = candidate.elements[Number(argument.text)];
            if (item && ts.isExpression(item)) {
              if (expressionMayResolveToLaneEvidence(item, new Set(seen))) return true;
              continue;
            }
            if (containsLaneEvidenceLiteral(candidate)) return true;
          } else if (containsLaneEvidenceLiteral(candidate)) {
            return true;
          }
        }
        if (arrayResolved) return false;
      }
      return expressionMayResolveToLaneEvidence(target, new Set(seen));
    }
    if (ts.isBinaryExpression(unwrapped)) {
      return expressionMayResolveToLaneEvidence(unwrapped.left, new Set(seen)) || expressionMayResolveToLaneEvidence(unwrapped.right, new Set(seen));
    }
    if (ts.isCallExpression(unwrapped)) {
      return unwrapped.arguments.some((argument) => expressionMayResolveToLaneEvidence(argument, new Set(seen)));
    }
    if (ts.isTemplateExpression(unwrapped)) {
      return unwrapped.templateSpans.some((span) => expressionMayResolveToLaneEvidence(span.expression, new Set(seen)));
    }
    if (ts.isArrayLiteralExpression(unwrapped)) {
      return unwrapped.elements.some((element) => ts.isExpression(element) && expressionMayResolveToLaneEvidence(element, new Set(seen)));
    }
    if (ts.isObjectLiteralExpression(unwrapped)) {
      return containsLaneEvidenceLiteral(unwrapped);
    }
    if (ts.isConditionalExpression(unwrapped)) {
      return expressionMayResolveToLaneEvidence(unwrapped.whenTrue, new Set(seen)) || expressionMayResolveToLaneEvidence(unwrapped.whenFalse, new Set(seen));
    }
    return false;
  }

  function isFilesystemCallee(expression: ts.Expression): string {
    const name = expressionName(expression);
    if (FILESYSTEM_METHODS.has(name) || filesystemAliases.has(name)) return name || expression.getText(source);
    return '';
  }

  function isProcessCallee(expression: ts.Expression): string {
    const name = expressionName(expression);
    if (PROCESS_METHODS.has(name) || processAliases.has(name)) return name || expression.getText(source);
    return '';
  }

  function visit(node: ts.Node): void {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      if (node.moduleSpecifier.text.includes('lane-evidence/')) {
        report('evidence-import', node, `module dependency on lane-evidence path '${node.moduleSpecifier.text}'`);
      }
    }

    if (ts.isCallExpression(node)) {
      if (node.expression.kind === ts.SyntaxKind.ImportKeyword && node.arguments.some((argument) => expressionMayResolveToLaneEvidence(argument))) {
        report('evidence-import', node, 'dynamic import resolves to lane-evidence input');
      }

      const filesystemName = isFilesystemCallee(node.expression);
      const isRequire = ts.isIdentifier(node.expression) && node.expression.text === 'require';
      if ((filesystemName || isRequire) && node.arguments.some((argument) => expressionMayResolveToLaneEvidence(argument))) {
        report('evidence-filesystem-read', node, `${filesystemName || 'require'} receives a lane-evidence path`);
      }

      const processName = isProcessCallee(node.expression);
      if (processName && node.arguments.some((argument) => expressionMayResolveToLaneEvidence(argument))) {
        report('evidence-process-invocation', node, `${processName} invokes a command using a lane-evidence path`);
      }
    }

    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer && ts.isArrayLiteralExpression(unwrapExpression(node.initializer))) {
      const variableName = node.name.text;
      if ((variableName.endsWith('_REPO_CANDIDATES') || variableName.includes('FIXTURE_CANDIDATES')) && containsLaneEvidenceLiteral(node.initializer)) {
        report('evidence-fixture-candidate', node, `repository fixture candidate list ${variableName} includes lane-evidence`);
      }
    }

    ts.forEachChild(node, visit);
  }
  visit(source);
  return findings;
}

function listSourceFiles(root: string): string[] {
  const results: string[] = [];
  const scanRoots = ['app', 'components', 'db', 'deploy', 'infra', 'lib', 'scripts', 'tests'];
  const extensions = new Set(['.ts', '.tsx', '.js', '.mjs', '.cjs']);
  function walk(relativeDirectory: string): void {
    const absoluteDirectory = path.join(root, relativeDirectory);
    if (!fs.existsSync(absoluteDirectory)) return;
    for (const entry of fs.readdirSync(absoluteDirectory, { withFileTypes: true })) {
      const relative = path.posix.join(relativeDirectory, entry.name);
      if (entry.isDirectory()) {
        if (['node_modules', '.next', 'build', 'coverage', 'lane-evidence'].includes(entry.name)) continue;
        walk(relative);
      } else if (entry.isFile() && extensions.has(path.extname(entry.name))) {
        results.push(relative);
      }
    }
  }
  for (const scanRoot of scanRoots) walk(scanRoot);
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (entry.isFile() && extensions.has(path.extname(entry.name)) && !entry.name.endsWith('.d.ts')) {
      results.push(entry.name);
    }
  }
  return [...new Set(results)].sort();
}

// Hermetic enforcement surface per CTO SH-2: enumeration and content derive from
// the git tree at the scanned ref — never the working tree. Filter semantics
// replicate listSourceFiles byte-exactly, including the root-level .d.ts
// exclusion quirk (walk-included .d.ts files under scan roots are scanned,
// root-level ones are not) — conversion preserves behavior, quirks included.
export function scanGitTreeForEvidenceDependencies(root: string, ref = 'HEAD'): EvidenceDependencyFinding[] {
  const scanRoots = ['app', 'components', 'db', 'deploy', 'infra', 'lib', 'scripts', 'tests'];
  const extensions = new Set(['.ts', '.tsx', '.js', '.mjs', '.cjs']);
  const excludedDirs = new Set(['node_modules', '.next', 'build', 'coverage', 'lane-evidence']);
  const filter = (file: string): boolean => {
    const segments = file.split('/');
    const isRootFile = segments.length === 1;
    const underScanRoot = scanRoots.some((scanRoot) => file.startsWith(`${scanRoot}/`));
    if (!isRootFile && !underScanRoot) return false;
    if (segments.some((segment) => excludedDirs.has(segment))) return false;
    if (!extensions.has(path.posix.extname(file))) return false;
    if (isRootFile && file.endsWith('.d.ts')) return false;
    return true;
  };
  const inputs = readGitTreeFiles(root, { ref, filter });
  const findings: EvidenceDependencyFinding[] = [];
  for (const file of [...new Set(inputs.files)].sort()) {
    if (CERTIFICATION_EVIDENCE_CONSUMERS.has(file)) continue;
    findings.push(...scanSourceForEvidenceDependencies(file, inputs.contents.get(file) ?? ''));
  }
  return findings;
}

export function scanTreeForEvidenceDependencies(root: string): EvidenceDependencyFinding[] {
  const findings: EvidenceDependencyFinding[] = [];
  for (const file of listSourceFiles(root)) {
    if (CERTIFICATION_EVIDENCE_CONSUMERS.has(file)) continue;
    findings.push(...scanSourceForEvidenceDependencies(file, fs.readFileSync(path.join(root, file), 'utf8')));
  }
  return findings;
}

function main(): void {
  const refIndex = process.argv.indexOf('--ref');
  const ref = refIndex !== -1 ? process.argv[refIndex + 1] ?? 'HEAD' : 'HEAD';
  const findings = scanGitTreeForEvidenceDependencies(process.cwd(), ref);
  const result = {
    schema: 'product-evidence-dependency-scan/v2',
    findingCount: findings.length,
    findings,
    allowlistedCertificationConsumers: [...CERTIFICATION_EVIDENCE_CONSUMERS.entries()].map(([file, justification]) => ({ file, justification }))
  };
  console.log(JSON.stringify(result, null, 2));
  if (findings.length > 0) process.exit(1);
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  main();
}
