import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

// Mechanical inventory of arrangement-helper candidates: functions in tests/scripts
// that execute inserts into Gate-C target tables (users/roles/role_permissions/
// auth_sessions) where security-significant values flow through query parameters
// rather than being hardcoded in the SQL text. Output is coverage evidence for
// matrix-extension adjudication, not a violation scan.

const TARGET_TABLES = ['users', 'roles', 'role_permissions', 'user_roles', 'auth_sessions', 'permissions'];

type Candidate = {
  file: string;
  functionName: string;
  line: number;
  insertTables: string[];
  parameterizedInsert: boolean;
  inputKeys: string[];
};

function sourceFiles(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) sourceFiles(file, out);
    else if (/\.tsx?$/.test(entry.name)) out.push(file);
  }
  return out;
}

function lineOf(source: ts.SourceFile, position: number) {
  return source.getLineAndCharacterOfPosition(position).line + 1;
}

const root = process.cwd();
const files = ['tests', 'scripts'].flatMap((dir) => sourceFiles(path.join(root, dir)));
const candidates: Candidate[] = [];

for (const absolute of files) {
  const file = path.relative(root, absolute).replace(/\\/g, '/');
  const text = fs.readFileSync(absolute, 'utf8');
  if (!TARGET_TABLES.some((table) => text.includes(`insert into ${table}`))) continue;
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);

  const visitFunction = (node: ts.Node, functionName: string | null, inputKeys: string[]) => {
    const insertTables = new Set<string>();
    let parameterizedInsert = false;
    const scan = (inner: ts.Node) => {
      if (ts.isCallExpression(inner) && ts.isPropertyAccessExpression(inner.expression) && inner.expression.name.text === 'query') {
        const [sqlArg, paramArg] = inner.arguments;
        if (sqlArg) {
          const sqlText = sqlArg.getText(source);
          for (const table of TARGET_TABLES) {
            if (new RegExp(`insert into ${table}\\b`).test(sqlText)) {
              insertTables.add(table);
              if (paramArg && ts.isArrayLiteralExpression(paramArg)) {
                for (const element of paramArg.elements) {
                  if (!ts.isStringLiteral(element) && !ts.isNumericLiteral(element)) {
                    parameterizedInsert = true;
                  }
                }
              }
            }
          }
        }
      }
      ts.forEachChild(inner, scan);
    };
    scan(node);
    if (insertTables.size > 0) {
      candidates.push({
        file,
        functionName: functionName ?? '<module>',
        line: lineOf(source, node.getStart(source)),
        insertTables: [...insertTables].sort(),
        parameterizedInsert,
        inputKeys
      });
    }
  };

  const walk = (node: ts.Node) => {
    if (ts.isFunctionDeclaration(node) && node.name) {
      const keys: string[] = [];
      for (const param of node.parameters) {
        if (ts.isObjectBindingPattern(param.name)) {
          for (const element of param.name.elements) {
            if (ts.isIdentifier(element.name)) keys.push(element.name.text);
          }
        } else if (ts.isIdentifier(param.name) && param.type && ts.isTypeReferenceNode(param.type)) {
          keys.push(param.name.text);
        }
      }
      visitFunction(node, node.name.text, keys);
    } else if (ts.isVariableStatement(node)) {
      for (const declaration of node.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name) && declaration.initializer && ts.isFunctionLike(declaration.initializer)) {
          visitFunction(declaration.initializer, declaration.name.text, []);
        }
      }
    }
    ts.forEachChild(node, walk);
  };
  walk(source);
}

const parameterized = candidates.filter((candidate) => candidate.parameterizedInsert);
console.log(`arrangement-candidate functions: ${candidates.length}; parameterized-insert surface: ${parameterized.length}`);
console.log('');
console.log('=== PARAMETERIZED SURFACE (matrix-extension candidates) ===');
for (const candidate of parameterized.sort((a, b) => a.file.localeCompare(b.file))) {
  console.log(`${candidate.file}:${candidate.line} ${candidate.functionName} tables=[${candidate.insertTables.join(',')}]`);
}
console.log('');
console.log('=== HASH-BOUND ONLY (no matrix need) count by file ===');
const hashBound = candidates.filter((candidate) => !candidate.parameterizedInsert);
const byFile = new Map<string, number>();
for (const candidate of hashBound) byFile.set(candidate.file, (byFile.get(candidate.file) ?? 0) + 1);
for (const [file, count] of [...byFile.entries()].sort()) {
  console.log(`${count} ${file}`);
}
