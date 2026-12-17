#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import ts from 'typescript';

const root = path.resolve(process.argv[2] ?? process.cwd());
const matrixPath = path.join(root, 'scripts/gate-c-parameter-matrix.ts');
const matrixText = fs.readFileSync(matrixPath, 'utf8');
const matrixSource = ts.createSourceFile('scripts/gate-c-parameter-matrix.ts', matrixText, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);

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
function stringArray(node) {
  if (!node || !ts.isArrayLiteralExpression(node)) return [];
  return node.elements.map((element) => stringValue(element)).filter((value) => value !== null);
}
function parseMatrix() {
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
            functionName: stringValue(propertyOf(element, 'functionName')),
            roleLiterals: stringArray(propertyOf(propertyOf(element, 'securityParameters'), 'roleLiterals')),
            permissionLiterals: stringArray(propertyOf(propertyOf(element, 'securityParameters'), 'permissionLiterals')),
            emailDomains: stringArray(propertyOf(propertyOf(element, 'securityParameters'), 'emailDomains'))
          });
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(matrixSource);
  return entries;
}

const entries = parseMatrix();
const files = [...new Set(entries.map((entry) => entry.file).filter(Boolean))];
const helpersByFile = new Map();
for (const entry of entries) {
  if (!entry.file || !entry.functionName) continue;
  if (!helpersByFile.has(entry.file)) helpersByFile.set(entry.file, new Set());
  helpersByFile.get(entry.file).add(entry.functionName);
}

const configPath = ts.findConfigFile(root, ts.sys.fileExists, 'tsconfig.json');
const config = configPath ? ts.readConfigFile(configPath, ts.sys.readFile) : { config: {} };
const parsed = ts.parseJsonConfigFileContent(config.config ?? {}, ts.sys, root);
const program = ts.createProgram(files.map((file) => path.join(root, file)), {
  ...parsed.options,
  noEmit: true,
  skipLibCheck: true
});
const checker = program.getTypeChecker();

const findings = [];
const coverage = {
  files: 0,
  sourceNodes: 0,
  elementAccesses: 0,
  computedPropertyNames: 0,
  allowedNumericElementReads: 0,
  allowedStaticNoncapabilityElementReads: 0,
  allowedWriteOnlyElementUses: 0,
  allowedObjectLiteralDataDefinitions: 0,
  helperReferences: 0,
  directHelperCalls: 0
};
const witnesses = [];

function lineOf(source, node) {
  return source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
}
function addFinding(file, source, kind, node, detail) {
  findings.push({ file, line: lineOf(source, node), kind, detail });
}
function addWitness(file, source, kind, node, detail) {
  witnesses.push({ file, line: lineOf(source, node), kind, detail });
}
function text(node, source) {
  return node.getText(source).replace(/\s+/g, ' ').slice(0, 160);
}
function numericType(type) {
  if (!type) return false;
  if (type.flags & ts.TypeFlags.NumberLike) return true;
  if (type.isUnion && type.isUnion()) return type.types.every((part) => numericType(part));
  return false;
}
function isNumericExpression(node) {
  const unwrapped = ts.skipParentheses(node);
  if (ts.isNumericLiteral(unwrapped)) return true;
  try {
    return numericType(checker.getTypeAtLocation(unwrapped));
  } catch {
    return false;
  }
}
function inside(outer, inner) {
  if (outer === inner) return true;
  let current = inner.parent;
  while (current) {
    if (current === outer) return true;
    current = current.parent;
  }
  return false;
}
function isWriteOnlyElementAccess(node) {
  const parent = node.parent;
  return parent && ts.isBinaryExpression(parent) && parent.operatorToken.kind === ts.SyntaxKind.EqualsToken && inside(parent.left, node);
}
function isDestructuringTarget(node) {
  let current = node;
  while (current.parent) {
    const parent = current.parent;
    if (ts.isBinaryExpression(parent) && parent.operatorToken.kind === ts.SyntaxKind.EqualsToken && inside(parent.left, current)) return true;
    if (!(ts.isObjectLiteralExpression(parent) || ts.isArrayLiteralExpression(parent) || ts.isPropertyAssignment(parent) || ts.isSpreadAssignment(parent) || ts.isShorthandPropertyAssignment(parent))) return false;
    current = parent;
  }
  return false;
}
function capabilityString(value) {
  return ['constructor', 'prototype', '__proto__', 'eval', 'Function'].includes(value);
}
function reflectiveOrProcessCapabilityString(value) {
  return ['getPrototypeOf', 'getOwnPropertyDescriptor', 'getOwnPropertyDescriptors', 'defineProperty', 'defineProperties', '__defineGetter__', '__defineSetter__', 'getBuiltinModule', 'binding', '_linkedBinding', 'dlopen', 'mainModule', 'chdir'].includes(value);
}
function propertyAccessName(node, source) {
  if (ts.isPropertyAccessExpression(node)) return node.name.text;
  if (ts.isElementAccessExpression(node) && ts.isStringLiteralLike(node.argumentExpression)) return node.argumentExpression.text;
  return null;
}
function objectStaticMethod(node, source) {
  if (!ts.isPropertyAccessExpression(node) && !ts.isElementAccessExpression(node)) return null;
  return propertyAccessName(node, source);
}
function processStaticMethod(node, source) {
  if (!ts.isPropertyAccessExpression(node) && !ts.isElementAccessExpression(node)) return null;
  return propertyAccessName(node, source);
}
function primitiveWriteValue(node) {
  const unwrapped = ts.skipParentheses(node);
  return ts.isStringLiteralLike(unwrapped)
    || ts.isNumericLiteral(unwrapped)
    || unwrapped.kind === ts.SyntaxKind.TrueKeyword
    || unwrapped.kind === ts.SyntaxKind.FalseKeyword
    || unwrapped.kind === ts.SyntaxKind.BigIntLiteral;
}
function writeOnlySimpleAssignment(node) {
  const parent = node.parent;
  if (!(parent && ts.isBinaryExpression(parent) && parent.operatorToken.kind === ts.SyntaxKind.EqualsToken && inside(parent.left, node))) return null;
  return parent;
}
function helperDeclarationName(node, helperNames) {
  const parent = node.parent;
  if (!parent) return false;
  if (ts.isFunctionDeclaration(parent) && parent.name === node) return helperNames.has(node.text);
  if (ts.isVariableDeclaration(parent) && parent.name === node) return helperNames.has(node.text);
  return false;
}
function directHelperCallee(node) {
  return node.parent && ts.isCallExpression(node.parent) && node.parent.expression === node;
}
function typePositionUse(node) {
  let current = node.parent;
  while (current) {
    if (ts.isTypeNode?.(current)) return true;
    if (ts.isTypeQueryNode?.(current)) return true;
    if (ts.isTypeReferenceNode?.(current)) return true;
    if (ts.isExpressionWithTypeArguments?.(current)) return true;
    if (ts.isImportTypeNode?.(current)) return true;
    if (ts.isStatement?.(current) || ts.isSourceFile(current)) return false;
    current = current.parent;
  }
  return false;
}
function approvedStaticLocalImportCall(node) {
  if (!ts.isCallExpression(node) || node.expression.kind !== ts.SyntaxKind.ImportKeyword) return false;
  if (node.arguments.length !== 1) return false;
  const specifier = ts.skipParentheses(node.arguments[0]);
  return ts.isStringLiteralLike(specifier) && (specifier.text.startsWith('@/') || specifier.text.startsWith('./') || specifier.text.startsWith('../'));
}
function normalizeImportToFile(importer, specifier) {
  if (!specifier.startsWith('.')) return null;
  const base = path.posix.normalize(path.posix.join(path.posix.dirname(importer), specifier));
  for (const extension of ['', '.ts', '.tsx', '/index.ts']) {
    if (files.includes(base + extension)) return base + extension;
  }
  return null;
}

for (const file of files) {
  const absolute = path.join(root, file);
  const bytes = fs.readFileSync(absolute);
  const sha256 = crypto.createHash('sha256').update(bytes).digest('hex');
  const source = program.getSourceFile(absolute) ?? ts.createSourceFile(file, bytes.toString('utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const helperNames = helpersByFile.get(file) ?? new Set();
  const syntaxKindCounts = {};
  coverage.files += 1;

  const visit = (node) => {
    syntaxKindCounts[ts.SyntaxKind[node.kind]] = (syntaxKindCounts[ts.SyntaxKind[node.kind]] ?? 0) + 1;
    coverage.sourceNodes += 1;

    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const specifier = node.moduleSpecifier.text;
      if (['node:vm', 'vm', 'node:module', 'module'].includes(specifier)) {
        addFinding(file, source, 'dynamic-module-capability-import', node, `import of dynamic module capability '${specifier}'`);
      }
      const target = normalizeImportToFile(file, specifier);
      if (target) addFinding(file, source, 'registered-helper-cross-file-import', node, `registered arrangement-helper file imports registered file '${target}'`);
    }

    if (node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)) {
      addFinding(file, source, 'helper-export-boundary', node, 'registered arrangement-helper file contains an export boundary');
    }

    if (ts.isIdentifier(node) && ['eval', 'Function', 'Reflect', 'require'].includes(node.text)) {
      addFinding(file, source, 'dynamic-code-or-module-capability-reference', node, `capability identifier '${node.text}'`);
    }
    if (ts.isIdentifier(node) && helperNames.has(node.text)) {
      coverage.helperReferences += 1;
      if (directHelperCallee(node)) {
        coverage.directHelperCalls += 1;
      } else if (!helperDeclarationName(node, helperNames) && !typePositionUse(node)) {
        addFinding(file, source, 'helper-copy-pass-or-embed', node, `registered helper '${node.text}' is referenced outside direct call/declaration`);
      }
    }

    if ((ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node))) {
      const member = propertyAccessName(node, source);
      if (member && capabilityString(member)) {
        addFinding(file, source, 'constructor-prototype-capability-access', node, `capability property '${member}' referenced in '${text(node, source)}'`);
      }
      const objectMethod = objectStaticMethod(node, source);
      if (objectMethod && ['getPrototypeOf', 'getOwnPropertyDescriptor', 'getOwnPropertyDescriptors', 'defineProperty', 'defineProperties', '__defineGetter__', '__defineSetter__'].includes(objectMethod)) {
        addFinding(file, source, 'reflective-descriptor-capability-access', node, `Object.${objectMethod} reflective/descriptor capability`);
      }
      const processMethod = processStaticMethod(node, source);
      if (processMethod && ['getBuiltinModule', 'binding', '_linkedBinding', 'dlopen', 'mainModule', 'chdir'].includes(processMethod)) {
        addFinding(file, source, 'process-capability-or-state-access', node, `process.${processMethod} capability/state surface`);
      }
      if (member && ['__defineGetter__', '__defineSetter__'].includes(member)) {
        addFinding(file, source, 'accessor-mutation-capability-access', node, `${member} accessor mutation surface`);
      }
    }

    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      if (approvedStaticLocalImportCall(node)) {
        addWitness(file, source, 'static-local-dynamic-import', node, `static first-party module import '${text(node, source)}'`);
      } else {
        addFinding(file, source, 'dynamic-import', node, `unapproved dynamic import '${text(node, source)}'`);
      }
    }

    if (ts.isElementAccessExpression(node)) {
      coverage.elementAccesses += 1;
      const argument = ts.skipParentheses(node.argumentExpression);
      if (ts.isStringLiteralLike(argument) && capabilityString(argument.text)) {
        addFinding(file, source, 'constructor-prototype-capability-access', argument, `computed capability key '${argument.text}'`);
      } else if (writeOnlySimpleAssignment(node)) {
        const assignment = writeOnlySimpleAssignment(node);
        if (primitiveWriteValue(assignment.right)) {
          coverage.allowedWriteOnlyElementUses += 1;
          addWitness(file, source, 'write-only-element-use', node, `write-only computed fixture mutation with primitive non-null value '${text(node, source)}'`);
        } else {
          addFinding(file, source, 'write-only-dynamic-key-nonprimitive-value', node, `write-only computed key is unproven and assigned value is not a primitive non-null value '${text(node, source)}'`);
        }
      } else if (isNumericExpression(argument)) {
        coverage.allowedNumericElementReads += 1;
        addWitness(file, source, 'numeric-element-read', node, `numeric-typed index '${text(argument, source)}' cannot spell a capability property`);
      } else if (ts.isStringLiteralLike(argument)) {
        coverage.allowedStaticNoncapabilityElementReads += 1;
        addWitness(file, source, 'static-noncapability-element-read', node, `static non-capability key '${argument.text}'`);
      } else {
        addFinding(file, source, 'unclassified-computed-element-key', node, `computed element key '${text(argument, source)}' is neither numeric-typed nor write-only nor static non-capability`);
      }
    }

    if (ts.isBindingElement(node)) {
      const property = node.propertyName ?? (ts.isIdentifier(node.name) ? node.name : null);
      const key = property && (ts.isIdentifier(property) || ts.isStringLiteral(property)) ? property.text : null;
      if (key && (capabilityString(key) || reflectiveOrProcessCapabilityString(key))) {
        addFinding(file, source, 'static-binding-capability-destructuring', node, `binding destructuring acquires capability property '${key}'`);
      }
    }

    if ((ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node))) {
      const key = ts.isIdentifier(node.name) || ts.isStringLiteral(node.name) ? node.name.text : null;
      if (key === '__proto__') {
        addFinding(file, source, 'prototype-mutation-object-literal', node, 'object literal __proto__ property is a prototype mutation channel');
      }
      if (key && (capabilityString(key) || reflectiveOrProcessCapabilityString(key)) && isDestructuringTarget(node)) {
        addFinding(file, source, 'static-assignment-capability-destructuring', node, `assignment destructuring acquires capability property '${key}'`);
      }
    }

    if (ts.isComputedPropertyName(node)) {
      coverage.computedPropertyNames += 1;
      const parent = node.parent;
      if (parent && ts.isBindingElement(parent)) {
        addFinding(file, source, 'computed-binding-destructuring', node, `computed binding destructuring '${text(node, source)}'`);
      } else if (isDestructuringTarget(node)) {
        addFinding(file, source, 'computed-assignment-destructuring', node, `computed assignment destructuring '${text(node, source)}'`);
      } else if (parent && ts.isPropertyAssignment(parent) && parent.name === node) {
        coverage.allowedObjectLiteralDataDefinitions += 1;
        addWitness(file, source, 'object-literal-data-definition', node, `object-literal data definition '${text(node, source)}'`);
      } else {
        addFinding(file, source, 'unclassified-computed-property-name', node, `computed property name '${text(node, source)}' outside approved write/definition positions`);
      }
    }

    if (ts.isBinaryExpression(node) && node.operatorToken.kind !== ts.SyntaxKind.EqualsToken && ts.isElementAccessExpression(ts.skipParentheses(node.left))) {
      addFinding(file, source, 'compound-computed-element-readwrite', node, `compound/destructuring computed assignment reads before write '${text(node, source)}'`);
    }

    ts.forEachChild(node, visit);
  };
  visit(source);

  coverage[file] = { sha256, bytes: bytes.byteLength, syntaxKindCounts };
}

const result = {
  schemaVersion: 'gmr3-arrangement-helper-compensating-audit/v2',
  root,
  matrix: {
    path: 'scripts/gate-c-parameter-matrix.ts',
    sha256: crypto.createHash('sha256').update(matrixText).digest('hex'),
    entries: entries.length,
    files: files.length
  },
  verdict: findings.length === 0 ? 'pass' : 'fail',
  findingCount: findings.length,
  findings,
  coverage,
  witnesses: witnesses.slice(0, 100),
  witnessCount: witnesses.length,
  notes: [
    'read-only parser-backed audit; no files are written',
    'numeric element reads are permitted only when TypeScript reports a numeric key type because numeric keys cannot spell constructor/prototype capability names',
    'write-only simple-equals computed fixture mutations are allowed only when the assigned value is syntactically literal primitive and non-null, so dynamic __proto__ cannot mutate the receiver prototype; object-literal data definitions remain narrow write-position exceptions; compound assignments and acquisition positions fail',
    'static first-party dynamic imports are classified separately from data/blob/nonliteral/external module construction and are permitted only as test-subject loading',
    'unclassified computed forms fail closed'
  ]
};
console.log(JSON.stringify(result, null, 2));
process.exitCode = findings.length === 0 ? 0 : 1;
