import { analyzeRepository, evaluateGateCRepositoryScan } from './scripts/gate-c-evidence-scan';
const e = evaluateGateCRepositoryScan(analyzeRepository({ root: process.cwd() }));
const conf = e.violations.filter((v) => v.file.includes('runtime-conformance'));
for (const v of conf) {
  console.log(`${v.kind} | ${v.file}:${v.line} | lane=${v.lane} | op=${v.operation} | targets=${v.targetTables.join(',')} | sha=${v.sqlSha256.slice(0, 12)}`);
}
console.log('TOTAL conf violations:', conf.length);
console.log('counts:', JSON.stringify(e.counts));
