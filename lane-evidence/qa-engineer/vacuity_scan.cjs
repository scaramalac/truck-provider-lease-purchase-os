const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const root = process.cwd();
function walk(dir, predicate) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, predicate));
    else if (entry.isFile() && predicate(full)) out.push(full);
  }
  return out.sort();
}
function rel(file) { return path.relative(root, file).split(path.sep).join('/'); }
function lineOf(source, node) { return source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1; }
function textOf(source, node) { return node.getText(source); }
function isCallback(node) { return ts.isArrowFunction(node) || ts.isFunctionExpression(node); }
function testCallInfo(node, source) {
  if (!ts.isCallExpression(node)) return null;
  const exprText = node.expression.getText(source);
  let kind = null;
  if (['it', 'test'].includes(exprText)) kind = 'direct';
  else if (/^(it|test)\.(each|only|skip|todo)$/.test(exprText)) kind = 'direct-property';
  else if (/^(it|test)\.each\(/.test(exprText) || /^(it|test)\.(only|skip)\.each\(/.test(exprText)) kind = 'each';
  else if (ts.isCallExpression(node.expression) && /^(it|test)(\.(only|skip))?\.each$/.test(node.expression.expression.getText(source))) kind = 'each-result';
  if (!kind) return null;
  const args = node.arguments;
  if (args.length < 2) return null;
  const name = ts.isStringLiteralLike(args[0]) ? args[0].text : args[0].getText(source).slice(0, 120);
  const callback = [...args].reverse().find(isCallback);
  if (!callback) return null;
  return { name, callback, kind };
}
function scanCallback(callback, source) {
  let expectCount = 0;
  const assertions = [];
  function visit(node) {
    if (ts.isCallExpression(node) && node.expression.getText(source) === 'expect') {
      expectCount += 1;
      // Capture the full statement containing the expect call; matcher chains are usually in the same statement.
      let stmt = node;
      while (stmt.parent && !ts.isStatement(stmt)) stmt = stmt.parent;
      assertions.push(stmt.getText(source).replace(/\s+/g, ' ').slice(0, 500));
    }
    ts.forEachChild(node, visit);
  }
  visit(callback.body);
  const body = callback.body.getText(source);
  return { expectCount, assertions, body };
}
const weakPattern = /not\.toThrow|\.resolves\.toBeUndefined\(|\.resolves\.toBeDefined\(|\.toBeTruthy\(|\.toBeDefined\(|\.toBeGreaterThanOrEqual\(\s*0\s*\)/;
const exactPattern = /\.toBe\(|\.toEqual\(|\.toMatchObject\(|\.toContain\(|\.toMatch\(|\.toHaveLength\(|\.toHaveProperty\(|\.toBeNull\(|\.toBeCloseTo\(|\btoThrow(?:Error)?\(/;
const negativePattern = /toThrow(?:Error)?\(|\.rejects\.|expectNotFoundPage|redirect:\/forbidden|\.not\.|\.toBe\(false\)|\.toBeNull\(|status(?:\(\))?[^\n;]*\.toBe\(\s*[45]\d\d\s*\)|result\.status\)\.toBe\(1\)/;
const positiveControlPattern = /positive control/i;

const files = [
  ...walk(path.join(root, 'tests/unit'), (file) => file.endsWith('.test.ts')),
  ...walk(path.join(root, 'tests/contracts'), (file) => file.endsWith('.test.ts')),
];
const rows = [];
for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  function visit(node) {
    const info = testCallInfo(node, source);
    if (info) {
      const scanned = scanCallback(info.callback, source);
      const weakAssertions = scanned.assertions.filter((assertion) => weakPattern.test(assertion));
      const exactAssertions = scanned.assertions.filter((assertion) => exactPattern.test(assertion) && !weakPattern.test(assertion));
      const negativeEvidence = negativePattern.test(scanned.body);
      const row = {
        file: rel(file),
        line: lineOf(source, node),
        test: info.name,
        expectCount: scanned.expectCount,
        weakAssertionCount: weakAssertions.length,
        exactAssertionCount: exactAssertions.length,
        negativeEvidence,
        positiveControlNamed: positiveControlPattern.test(info.name),
        noLexicalExpect: scanned.expectCount === 0,
        weakOnlyLexicalAssertions: scanned.expectCount > 0 && weakAssertions.length > 0 && exactAssertions.length === 0,
        weakAssertions,
      };
      if (row.noLexicalExpect || row.weakOnlyLexicalAssertions || (row.positiveControlNamed && !row.negativeEvidence)) rows.push(row);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}
const output = { methodology: 'TypeScript AST scan of it/test callback bodies. Lexical weakness is a triage signal only: helper-contained assertions are not visible, so rows require manual review before being treated as defects.', rows };
fs.writeFileSync(path.join(root, 'lane-evidence/qa-engineer/vacuity-scan.json'), JSON.stringify(output, null, 2));
console.log(`candidates=${rows.length}`);
for (const row of rows) console.log(`${row.file}:${row.line} ${row.test} expects=${row.expectCount} weak=${row.weakAssertionCount} exact=${row.exactAssertionCount} negative=${row.negativeEvidence} positiveNamed=${row.positiveControlNamed}`);
