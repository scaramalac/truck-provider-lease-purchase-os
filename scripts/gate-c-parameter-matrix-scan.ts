import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import ts from 'typescript';

export type MatrixSecurityParameters = {
  permissionLiterals?: string[];
  roleLiterals?: string[];
  emailDomains?: string[];
};

export type MatrixApprovedCallSite = {
  line: number;
  enclosingFunction: string | null;
};

export type MatrixApprovedDynamicArgument = {
  line: number;
  parameter: string;
  expressionSha256: string;
  justification: string;
};

export type ArrangementHelperMatrixEntry = {
  helperId: string;
  file: string;
  functionName: string;
  bodySha256: string;
  approvedCallSites: MatrixApprovedCallSite[];
  securityParameters: MatrixSecurityParameters;
  approvedDynamicArguments?: MatrixApprovedDynamicArgument[];
  rationale: string;
};

export type ParameterMatrixViolation = {
  kind:
    | 'helper_missing'
    | 'helper_body_drift'
    | 'unapproved_call_site'
    | 'missing_approved_call_site'
    | 'nonstatic_security_argument'
    | 'unapproved_permission_literal'
    | 'unapproved_role_literal'
    | 'unapproved_email_domain'
    | 'stale_dynamic_exception'
    | 'unapproved_helper_reference'
    | 'unresolved_security_input'
    | 'mutable_security_const'
    | 'dynamic_code_primitive';
  helperId: string;
  file: string;
  line: number | null;
  detail: string;
};

function normalizeText(text: string) {
  return text.replace(/\s+/g, ' ').trim();
}

function sha256Text(text: string) {
  return createHash('sha256').update(text).digest('hex');
}

function lineOf(source: ts.SourceFile, position: number) {
  return source.getLineAndCharacterOfPosition(position).line + 1;
}

function findFunctionDefinition(source: ts.SourceFile, name: string): ts.FunctionLikeDeclaration | null {
  let found: ts.FunctionLikeDeclaration | null = null;
  const visit = (node: ts.Node) => {
    if (found) return;
    if (ts.isFunctionDeclaration(node) && node.name?.text === name) {
      found = node;
      return;
    }
    if (ts.isVariableStatement(node)) {
      for (const declaration of node.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name) && declaration.name.text === name && declaration.initializer && ts.isFunctionLike(declaration.initializer)) {
          found = declaration.initializer as ts.FunctionLikeDeclaration;
          return;
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

function enclosingFunctionName(node: ts.Node): string | null {
  let current: ts.Node | undefined = node.parent;
  while (current) {
    if (ts.isFunctionLike(current)) {
      const named = current as ts.FunctionLikeDeclaration;
      if (named.name && ts.isIdentifier(named.name)) return named.name.text;
      const parent = current.parent;
      if (parent && ts.isVariableDeclaration(parent) && ts.isIdentifier(parent.name)) return parent.name.text;
      return null;
    }
    current = current.parent;
  }
  return null;
}

function bindingPatternContainsName(nameNode: ts.BindingName, name: string): boolean {
  if (ts.isIdentifier(nameNode)) return nameNode.text === name;
  return nameNode.elements.some((element) => ts.isBindingElement(element) && bindingPatternContainsName(element.name, name));
}

type ScopedBinding =
  | { kind: 'resolved'; declaration: ts.VariableDeclaration; isConst: boolean }
  | { kind: 'unresolvable' }
  | { kind: 'unbound' };

function resolveScopedBinding(useNode: ts.Node, name: string): ScopedBinding {
  let current: ts.Node | undefined = useNode;
  while (current) {
    const parent: ts.Node | undefined = current.parent;
    if (!parent) break;
    if (ts.isFunctionLike(parent)) {
      for (const parameter of parent.parameters) {
        if (bindingPatternContainsName(parameter.name, name)) return { kind: 'unresolvable' };
      }
    }
    const scopeStatements: readonly ts.Statement[] | null = ts.isBlock(parent) || ts.isSourceFile(parent) || ts.isModuleBlock(parent)
      ? parent.statements
      : ts.isCaseBlock(parent)
        ? parent.clauses.flatMap((clause) => [...clause.statements])
        : null;
    if (scopeStatements) {
      for (const statement of scopeStatements) {
        if (!ts.isVariableStatement(statement)) continue;
        for (const declaration of statement.declarationList.declarations) {
          if (!bindingPatternContainsName(declaration.name, name)) continue;
          if (!ts.isIdentifier(declaration.name)) return { kind: 'unresolvable' };
          const isConst = (statement.declarationList.flags & ts.NodeFlags.Const) !== 0;
          if (!declaration.initializer) return { kind: 'unresolvable' };
          return { kind: 'resolved', declaration, isConst };
        }
      }
    }
    current = parent;
  }
  return { kind: 'unbound' };
}

const MUTATING_ARRAY_METHODS = new Set(['push', 'pop', 'shift', 'unshift', 'splice', 'sort', 'reverse', 'fill', 'copyWithin']);

export type ConstCorruptionScan = {
  mutatedNames: Map<string, number[]>;
  escapedNames: Map<string, number[]>;
  dynamicCodePrimitives: { line: number; primitive: string }[];
};

function scanConstCorruption(source: ts.SourceFile, exemptCallees: Set<string>): ConstCorruptionScan {
  const mutatedNames = new Map<string, number[]>();
  const escapedNames = new Map<string, number[]>();
  const dynamicCodePrimitives: { line: number; primitive: string }[] = [];
  const note = (map: Map<string, number[]>, name: string, node: ts.Node) => {
    const lines = map.get(name) ?? [];
    lines.push(lineOf(source, node.getStart(source)));
    map.set(name, lines);
  };
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node)) {
      if (ts.isIdentifier(node.expression) && node.expression.text === 'eval') {
        dynamicCodePrimitives.push({ line: lineOf(source, node.getStart(source)), primitive: 'eval' });
      }
      const exemptCallee = ts.isIdentifier(node.expression) && exemptCallees.has(node.expression.text);
      if (ts.isPropertyAccessExpression(node.expression) && ts.isIdentifier(node.expression.expression) && MUTATING_ARRAY_METHODS.has(node.expression.name.text)) {
        note(mutatedNames, node.expression.expression.text, node);
      }
      if (!exemptCallee) {
        for (const argument of node.arguments) {
          if (ts.isIdentifier(argument)) note(escapedNames, argument.text, node);
          if (ts.isSpreadElement(argument) && ts.isIdentifier(argument.expression)) note(escapedNames, argument.expression.text, node);
        }
      }
    }
    if (ts.isNewExpression(node)) {
      if (ts.isIdentifier(node.expression) && node.expression.text === 'Function') {
        dynamicCodePrimitives.push({ line: lineOf(source, node.getStart(source)), primitive: 'new Function' });
      }
      for (const argument of node.arguments ?? []) {
        if (ts.isIdentifier(argument)) note(escapedNames, argument.text, node);
        if (ts.isSpreadElement(argument) && ts.isIdentifier(argument.expression)) note(escapedNames, argument.expression.text, node);
      }
    }
    if (ts.isBinaryExpression(node) && node.operatorToken.kind >= ts.SyntaxKind.FirstAssignment && node.operatorToken.kind <= ts.SyntaxKind.LastAssignment) {
      const left = node.left;
      if (ts.isElementAccessExpression(left) && ts.isIdentifier(left.expression)) {
        note(mutatedNames, left.expression.text, node);
      }
      if (ts.isPropertyAccessExpression(left) && ts.isIdentifier(left.expression)) {
        note(mutatedNames, left.expression.text, node);
      }
      if (ts.isIdentifier(left)) {
        note(mutatedNames, left.text, node);
      }
    }
    if (ts.isDeleteExpression(node)) {
      const target = node.expression;
      if (ts.isElementAccessExpression(target) && ts.isIdentifier(target.expression)) {
        note(mutatedNames, target.expression.text, node);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return { mutatedNames, escapedNames, dynamicCodePrimitives };
}

function isFrozenInitializer(expression: ts.Expression): boolean {
  return ts.isCallExpression(expression)
    && ts.isPropertyAccessExpression(expression.expression)
    && ts.isIdentifier(expression.expression.expression)
    && expression.expression.expression.text === 'Object'
    && expression.expression.name.text === 'freeze'
    && expression.arguments.length === 1;
}

type LiteralExtraction = { literals: string[]; static: boolean; mutableConst?: { name: string; lines: number[] } };

function extractStringLiterals(
  expression: ts.Expression,
  source: ts.SourceFile | undefined,
  corruption: ConstCorruptionScan | undefined,
  depth = 0
): LiteralExtraction {
  if (ts.isStringLiteral(expression) || ts.isNoSubstitutionTemplateLiteral(expression)) {
    return { literals: [expression.text], static: true };
  }
  if (ts.isArrayLiteralExpression(expression)) {
    const literals: string[] = [];
    for (const element of expression.elements) {
      if (ts.isStringLiteral(element) || ts.isNoSubstitutionTemplateLiteral(element)) {
        literals.push(element.text);
      } else {
        return { literals, static: false };
      }
    }
    return { literals, static: true };
  }
  if (isFrozenInitializer(expression)) {
    return extractStringLiterals((expression as ts.CallExpression).arguments[0]!, source, corruption, depth);
  }
  if (ts.isIdentifier(expression) && source && depth === 0) {
    const binding = resolveScopedBinding(expression, expression.text);
    if (binding.kind === 'resolved') {
      const mutableLines = corruption
        ? [...(corruption.mutatedNames.get(expression.text) ?? []), ...(corruption.escapedNames.get(expression.text) ?? [])]
        : [];
      const frozen = isFrozenInitializer(binding.declaration.initializer!);
      if (mutableLines.length > 0 && !frozen) {
        return { literals: [], static: false, mutableConst: { name: expression.text, lines: mutableLines } };
      }
      if (!binding.isConst) {
        return { literals: [], static: false, mutableConst: { name: expression.text, lines: mutableLines } };
      }
      return extractStringLiterals(binding.declaration.initializer!, source, corruption, depth + 1);
    }
    return { literals: [], static: false };
  }
  return { literals: [], static: false };
}

export type ObservedNonStaticParameter = {
  parameter: string;
  expressionSha256: string;
  mutableConst?: { name: string; lines: number[] };
};

export type ObservedCallSite = {
  line: number;
  enclosingFunction: string | null;
  permissionLiterals: string[];
  roleLiterals: string[];
  nonStaticSecurityArgument: boolean;
  nonStaticParameters: ObservedNonStaticParameter[];
  unresolvedInput: boolean;
};

export type ObservedHelper = {
  file: string;
  functionName: string;
  found: boolean;
  bodySha256: string | null;
  callSites: ObservedCallSite[];
  emailDomains: string[];
  unapprovedReferences: { line: number }[];
  dynamicCodePrimitives: { line: number; primitive: string }[];
};

const SECURITY_INPUT_KEYS = ['permissions', 'roleCode', 'permission'];

function extractInputObjectArgument(call: ts.CallExpression): ts.ObjectLiteralExpression | null {
  for (const argument of call.arguments) {
    if (ts.isObjectLiteralExpression(argument) && argument.properties.some((property) =>
      (ts.isPropertyAssignment(property) || ts.isShorthandPropertyAssignment(property)) && ts.isIdentifier(property.name) && SECURITY_INPUT_KEYS.includes(property.name.text)
    )) {
      return argument;
    }
  }
  return null;
}

function helperParameterNames(definition: ts.FunctionLikeDeclaration): string[] {
  return definition.parameters.map((parameter) => ts.isIdentifier(parameter.name) ? parameter.name.text : '');
}

function extractPositionalSecurityArguments(
  call: ts.CallExpression,
  definition: ts.FunctionLikeDeclaration,
  site: ObservedCallSite,
  source: ts.SourceFile,
  corruption: ConstCorruptionScan
): void {
  const parameterNames = helperParameterNames(definition);
  call.arguments.forEach((argument, index) => {
    const parameterName = parameterNames[index] ?? '';
    if (!SECURITY_INPUT_KEYS.includes(parameterName)) return;
    const extracted = extractStringLiterals(argument, source, corruption);
    if (!extracted.static) {
      site.nonStaticSecurityArgument = true;
      site.nonStaticParameters.push({ parameter: parameterName, expressionSha256: sha256Text(normalizeText(argument.getText(source))), ...(extracted.mutableConst ? { mutableConst: extracted.mutableConst } : {}) });
      return;
    }
    if (parameterName === 'permissions' || parameterName === 'permission') site.permissionLiterals.push(...extracted.literals);
    if (parameterName === 'roleCode') site.roleLiterals.push(...extracted.literals);
  });
}

function extractEmailDomains(bodyText: string): string[] {
  const domains = new Set<string>();
  const pattern = /@([a-z0-9][a-z0-9.-]*\.[a-z]{2,})/gi;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(bodyText)) !== null) {
    domains.add(match[1]!.toLowerCase());
  }
  return [...domains].sort();
}

export function observeArrangementHelper(root: string, file: string, functionName: string, exemptCallees?: Set<string>): ObservedHelper {
  const empty: ObservedHelper = { file, functionName, found: false, bodySha256: null, callSites: [], emailDomains: [], unapprovedReferences: [], dynamicCodePrimitives: [] };
  const absolute = path.join(root, file);
  if (!fs.existsSync(absolute)) {
    return empty;
  }
  const text = fs.readFileSync(absolute, 'utf8');
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const definition = findFunctionDefinition(source, functionName);
  if (!definition) {
    return empty;
  }
  const bodyText = definition.getText(source);
  const bodySha256 = sha256Text(normalizeText(bodyText));
  const emailDomains = extractEmailDomains(bodyText);
  const inputObjectShaped = helperParameterNames(definition).includes('input');
  const corruption = scanConstCorruption(source, exemptCallees ?? new Set([functionName]));

  const expressionHash = (expression: ts.Expression) => sha256Text(normalizeText(expression.getText(source)));

  const callSites: ObservedCallSite[] = [];
  const unapprovedReferences: { line: number }[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === functionName) {
      const site: ObservedCallSite = {
        line: lineOf(source, node.getStart(source)),
        enclosingFunction: enclosingFunctionName(node),
        permissionLiterals: [],
        roleLiterals: [],
        nonStaticSecurityArgument: false,
        nonStaticParameters: [],
        unresolvedInput: false
      };
      const positionalInput = inputObjectShaped && node.arguments[1] && ts.isObjectLiteralExpression(node.arguments[1])
        ? node.arguments[1] as ts.ObjectLiteralExpression
        : null;
      const inputObject = positionalInput ?? extractInputObjectArgument(node);
      if (inputObject) {
        for (const property of inputObject.properties) {
          if (ts.isSpreadAssignment(property)) {
            site.nonStaticSecurityArgument = true;
            site.nonStaticParameters.push({ parameter: 'input', expressionSha256: expressionHash(property.expression) });
            continue;
          }
          if (ts.isShorthandPropertyAssignment(property)) {
            if (SECURITY_INPUT_KEYS.includes(property.name.text)) {
              site.nonStaticSecurityArgument = true;
              site.nonStaticParameters.push({ parameter: property.name.text, expressionSha256: expressionHash(property.name) });
            }
            continue;
          }
          if (!ts.isPropertyAssignment(property) || !ts.isIdentifier(property.name)) continue;
          const key = property.name.text;
          if (key === 'permissions' || key === 'roleCode') {
            const extracted = extractStringLiterals(property.initializer, source, corruption);
            if (!extracted.static) {
              site.nonStaticSecurityArgument = true;
              site.nonStaticParameters.push({ parameter: key, expressionSha256: expressionHash(property.initializer), ...(extracted.mutableConst ? { mutableConst: extracted.mutableConst } : {}) });
            }
            if (key === 'permissions') site.permissionLiterals.push(...extracted.literals);
            if (key === 'roleCode') site.roleLiterals.push(...extracted.literals);
          }
        }
      } else if (inputObjectShaped) {
        const inputArgument = node.arguments[1];
        site.unresolvedInput = true;
        site.nonStaticSecurityArgument = true;
        site.nonStaticParameters.push({
          parameter: 'input',
          expressionSha256: inputArgument ? expressionHash(inputArgument) : sha256Text('<missing>')
        });
      }
      extractPositionalSecurityArguments(node, definition, site, source, corruption);
      callSites.push(site);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);

  const referenceWalk = (node: ts.Node) => {
    if (ts.isIdentifier(node) && node.text === functionName) {
      const parent = node.parent;
      const isDeclarationName = (ts.isFunctionDeclaration(parent) || ts.isVariableDeclaration(parent)) && (parent as ts.FunctionDeclaration | ts.VariableDeclaration).name === node;
      const isDirectCallee = ts.isCallExpression(parent) && parent.expression === node;
      let typePosition = false;
      let ancestor: ts.Node | undefined = node.parent;
      while (ancestor) {
        if (ts.isTypeQueryNode(ancestor) || ts.isTypeReferenceNode(ancestor) || ts.isTypeAliasDeclaration(ancestor) || ts.isParameter(ancestor) && (ancestor as ts.ParameterDeclaration).type) {
          typePosition = true;
          break;
        }
        if (ts.isCallExpression(ancestor) || ts.isVariableDeclaration(ancestor) || ts.isPropertyAccessExpression(ancestor) || ts.isArrowFunction(ancestor) || ts.isFunctionDeclaration(ancestor)) break;
        ancestor = ancestor.parent;
      }
      if (!isDeclarationName && !isDirectCallee && !typePosition) {
        unapprovedReferences.push({ line: lineOf(source, node.getStart(source)) });
      }
    }
    ts.forEachChild(node, referenceWalk);
  };
  referenceWalk(source);

  callSites.sort((a, b) => a.line - b.line);
  return { file, functionName, found: true, bodySha256, callSites, emailDomains, unapprovedReferences, dynamicCodePrimitives: corruption.dynamicCodePrimitives };
}

export function evaluateArrangementHelperAgainstMatrix(
  root: string,
  entry: ArrangementHelperMatrixEntry,
  exemptCallees?: Set<string>
): ParameterMatrixViolation[] {
  const violations: ParameterMatrixViolation[] = [];
  const observed = observeArrangementHelper(root, entry.file, entry.functionName, exemptCallees);
  const fail = (kind: ParameterMatrixViolation['kind'], line: number | null, detail: string) => {
    violations.push({ kind, helperId: entry.helperId, file: entry.file, line, detail });
  };

  if (!observed.found) {
    fail('helper_missing', null, `registered arrangement helper ${entry.functionName} not found in ${entry.file}`);
    return violations;
  }

  if (observed.bodySha256 !== entry.bodySha256) {
    fail('helper_body_drift', null, `normalized helper body sha256 ${observed.bodySha256} does not match pinned ${entry.bodySha256}; semantic drift in a registered arrangement helper requires renewed adjudication`);
  }

  const approvedKeys = new Set(entry.approvedCallSites.map((site) => `${site.line}|${site.enclosingFunction ?? ''}`));
  const observedKeys = new Set(observed.callSites.map((site) => `${site.line}|${site.enclosingFunction ?? ''}`));
  for (const site of observed.callSites) {
    const key = `${site.line}|${site.enclosingFunction ?? ''}`;
    if (!approvedKeys.has(key)) {
      fail('unapproved_call_site', site.line, `call site at line ${site.line} in ${site.enclosingFunction ?? '<module scope>'} is not in the approved parameter matrix; new arrangement-helper callers require renewed adjudication`);
    }
  }
  for (const site of entry.approvedCallSites) {
    const key = `${site.line}|${site.enclosingFunction ?? ''}`;
    if (!observedKeys.has(key)) {
      fail('missing_approved_call_site', site.line, `approved call site at line ${site.line} is no longer present; the matrix is stale and must be re-pinned with adjudication`);
    }
  }

  const approvedPermissions = new Set(entry.securityParameters.permissionLiterals ?? []);
  const approvedRoles = new Set(entry.securityParameters.roleLiterals ?? []);
  const approvedDomains = new Set(entry.securityParameters.emailDomains ?? []);
  const approvedDynamic = entry.approvedDynamicArguments ?? [];
  const matchedDynamic = new Set<number>();
  for (const site of observed.callSites) {
    for (const nonStatic of site.nonStaticParameters) {
      const exceptionIndex = approvedDynamic.findIndex((exception) =>
        exception.line === site.line
        && exception.parameter === nonStatic.parameter
        && exception.expressionSha256 === nonStatic.expressionSha256
      );
      if (exceptionIndex >= 0) {
        matchedDynamic.add(exceptionIndex);
      } else if (nonStatic.mutableConst) {
        fail('mutable_security_const', site.line, `const array '${nonStatic.mutableConst.name}' resolved in security position is mutated or escapes to unanalyzable code at line(s) ${nonStatic.mutableConst.lines.join(', ')}; the matrix certifies initializer contents, not runtime mutation — indirect permission arrays must be immutable and unshadowed`);
      } else if (site.unresolvedInput && nonStatic.parameter === 'input') {
        fail('unresolved_security_input', site.line, 'input object is not a statically analyzable object literal; hidden security input through IIFE/factory/variable expressions fails closed');
      } else {
        fail('nonstatic_security_argument', site.line, `security-significant argument '${nonStatic.parameter}' is not statically resolvable and matches no semantically bound approved-dynamic exception`);
      }
    }
    if (site.nonStaticSecurityArgument && site.nonStaticParameters.length === 0) {
      fail('nonstatic_security_argument', site.line, 'security-significant argument is not statically resolvable; the parameter matrix only approves static literals');
    }
  }
  approvedDynamic.forEach((exception, index) => {
    if (!matchedDynamic.has(index)) {
      fail('stale_dynamic_exception', exception.line, 'approved-dynamic exception no longer matches a non-static observation; the matrix is stale and must be re-pinned with adjudication');
    }
  });
  for (const reference of observed.unapprovedReferences) {
    fail('unapproved_helper_reference', reference.line, `registered arrangement helper is referenced outside a direct call at line ${reference.line}; aliasing, rebinding, or indirect invocation of registered helpers is prohibited`);
  }
  for (const primitive of observed.dynamicCodePrimitives) {
    fail('dynamic_code_primitive', primitive.line, `dynamic evaluation primitive '${primitive.primitive}' in pinned arrangement-helper file; dynamic code execution bypasses the static call-site model and is prohibited in scanned surfaces`);
  }

  for (const site of observed.callSites) {
    for (const literal of site.permissionLiterals) {
      if (!approvedPermissions.has(literal)) {
        fail('unapproved_permission_literal', site.line, `permission literal '${literal}' is not in the approved matrix set; broader arrangement permission grants require renewed adjudication`);
      }
    }
    for (const literal of site.roleLiterals) {
      if (!approvedRoles.has(literal)) {
        fail('unapproved_role_literal', site.line, `role literal '${literal}' is not in the approved matrix set; broader arrangement role grants require renewed adjudication`);
      }
    }
  }
  for (const domain of observed.emailDomains) {
    if (!approvedDomains.has(domain)) {
      fail('unapproved_email_domain', null, `email domain '${domain}' appears in helper body but is not in the approved matrix set; arrangement identities must remain reserved synthetic domains`);
    }
  }
  return violations;
}

export function evaluateParameterMatrix(
  root: string,
  matrix: ArrangementHelperMatrixEntry[]
): ParameterMatrixViolation[] {
  const exemptCallees = new Set(matrix.map((entry) => entry.functionName));
  return matrix.flatMap((entry) => evaluateArrangementHelperAgainstMatrix(root, entry, exemptCallees));
}
