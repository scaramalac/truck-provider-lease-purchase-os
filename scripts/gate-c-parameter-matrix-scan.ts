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
    | 'unresolved_security_input';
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

function resolveModuleConst(source: ts.SourceFile, name: string): ts.Expression | null {
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    const isConst = (statement.declarationList.flags & ts.NodeFlags.Const) !== 0;
    if (!isConst) continue;
    for (const declaration of statement.declarationList.declarations) {
      if (ts.isIdentifier(declaration.name) && declaration.name.text === name && declaration.initializer) {
        return declaration.initializer;
      }
    }
  }
  return null;
}

function extractStringLiterals(expression: ts.Expression, source?: ts.SourceFile, depth = 0): { literals: string[]; static: boolean } {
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
  if (ts.isIdentifier(expression) && source && depth === 0) {
    const resolved = resolveModuleConst(source, expression.text);
    if (resolved) {
      return extractStringLiterals(resolved, source, depth + 1);
    }
  }
  return { literals: [], static: false };
}

export type ObservedNonStaticParameter = {
  parameter: string;
  expressionSha256: string;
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
  source: ts.SourceFile
): void {
  const parameterNames = helperParameterNames(definition);
  call.arguments.forEach((argument, index) => {
    const parameterName = parameterNames[index] ?? '';
    if (!SECURITY_INPUT_KEYS.includes(parameterName)) return;
    const extracted = extractStringLiterals(argument, source);
    if (!extracted.static) {
      site.nonStaticSecurityArgument = true;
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

export function observeArrangementHelper(root: string, file: string, functionName: string): ObservedHelper {
  const empty: ObservedHelper = { file, functionName, found: false, bodySha256: null, callSites: [], emailDomains: [], unapprovedReferences: [] };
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
            const extracted = extractStringLiterals(property.initializer, source);
            if (!extracted.static) {
              site.nonStaticSecurityArgument = true;
              site.nonStaticParameters.push({ parameter: key, expressionSha256: expressionHash(property.initializer) });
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
      extractPositionalSecurityArguments(node, definition, site, source);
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
  return { file, functionName, found: true, bodySha256, callSites, emailDomains, unapprovedReferences };
}

export function evaluateArrangementHelperAgainstMatrix(
  root: string,
  entry: ArrangementHelperMatrixEntry
): ParameterMatrixViolation[] {
  const violations: ParameterMatrixViolation[] = [];
  const observed = observeArrangementHelper(root, entry.file, entry.functionName);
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
  return matrix.flatMap((entry) => evaluateArrangementHelperAgainstMatrix(root, entry));
}
