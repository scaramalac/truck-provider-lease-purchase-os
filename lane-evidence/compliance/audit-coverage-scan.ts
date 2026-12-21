import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const root = process.cwd();
const scanRoots = ['lib', 'app'];
const files: string[] = [];
function walk(dir: string) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!['node_modules', '.next'].includes(entry.name)) walk(full);
    } else if (/\.tsx?$/.test(entry.name)) files.push(full);
  }
}
for (const dir of scanRoots) walk(path.join(root, dir));

type Row = { file: string; line: number; action: string; entityType: string; keys: string[] };
const rows: Row[] = [];
for (const file of files) {
  const sourceText = fs.readFileSync(file, 'utf8');
  const source = ts.createSourceFile(file, sourceText, ts.ScriptTarget.Latest, true, file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node) && node.expression.getText(source) === 'auditLog' && node.arguments[0] && ts.isObjectLiteralExpression(node.arguments[0])) {
      const object = node.arguments[0];
      const keys = object.properties.flatMap((property) => ts.isPropertyAssignment(property) && (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name)) ? [property.name.text] : []);
      const propValue = (name: string) => {
        const prop = object.properties.find((property): property is ts.PropertyAssignment => ts.isPropertyAssignment(property) && property.name.getText(source) === name);
        if (!prop) return '';
        const init = prop.initializer;
        return ts.isStringLiteral(init) ? init.text : init.getText(source).slice(0, 80);
      };
      rows.push({ file: path.relative(root, file).split(path.sep).join('/'), line: source.getLineAndCharacterOfPosition(node.getStart()).line + 1, action: propValue('action'), entityType: propValue('entityType'), keys });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}
const countKey = (key: string) => rows.filter((row) => row.keys.includes(key)).length;
console.log(`AUDIT-SCAN object-literal auditLog call count: ${rows.length}`);
for (const key of ['afterHash','beforeHash','afterReference','beforeReference','approvalReference','requestId','contractInstanceId']) console.log(`AUDIT-SCAN calls containing ${key}: ${countKey(key)}`);
const consequential = /settlement|ancillary|purchase|escrow|contract|legal|equipment|rental|tax|insurance|title|lifecycle|document/i;
const incomplete = rows.filter((row) => consequential.test(row.action) && (!row.keys.includes('afterHash') || !row.keys.includes('approvalReference')));
console.log(`AUDIT-SCAN consequential rows missing afterHash or approvalReference: ${incomplete.length}`);
for (const row of incomplete) console.log(`AUDIT-SCAN ${row.file}:${row.line} action=${row.action} entity=${row.entityType} keys=${row.keys.join(',')}`);
