const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const root = process.cwd();
const source = fs.readFileSync(path.join(root, 'lib/route-inventory.ts'), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
}).outputText;
const mod = { exports: {} };
new Function('exports', 'require', 'module', compiled)(mod.exports, require, mod);
const { inventoryApplicationRoutes, assessApplicationRouteCoverage, summarizeApplicationRouteCoverage } = mod.exports;

function walk(dir, predicate) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, predicate));
    else if (entry.isFile() && predicate(full)) out.push(full);
  }
  return out;
}
function posix(file) {
  return path.relative(root, file).split(path.sep).join('/');
}
const appFiles = walk(path.join(root, 'app'), (file) => ['page.tsx', 'route.ts'].includes(path.basename(file))).map(posix).sort();
const specFiles = walk(path.join(root, 'tests/e2e'), (file) => file.endsWith('.spec.ts')).sort();
const specSources = Object.fromEntries(specFiles.map((file) => [path.basename(file), fs.readFileSync(file, 'utf8')]));
const inventory = inventoryApplicationRoutes(appFiles);
const coverage = assessApplicationRouteCoverage(inventory, specSources);
const summary = summarizeApplicationRouteCoverage(coverage);
const output = { methodology: 'Repo-native lib/route-inventory.ts assessApplicationRouteCoverage executed against actual app page/api routes and tests/e2e spec sources.', summary, coverage };
fs.writeFileSync(path.join(root, 'lane-evidence/qa-engineer/route-coverage.json'), JSON.stringify(output, null, 2));
console.log(JSON.stringify(summary, null, 2));
console.log('\nROUTES WITH direct-e2e GAP');
for (const route of coverage.filter((candidate) => candidate.coverageGaps.includes('direct-e2e') || candidate.coverageGaps.includes('api-contract-e2e'))) {
  console.log(`${route.path} (${route.file}) gaps=${route.coverageGaps.join(',')}`);
}
console.log('\nROUTES WITH ANY GAP COUNT', coverage.filter((row) => row.coverageGaps.length).length);
