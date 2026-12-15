import { analyzeRepository, evaluateGateCRepositoryScan } from './scripts/gate-c-evidence-scan';

const e = evaluateGateCRepositoryScan(analyzeRepository({ root: process.cwd() }));
console.log('TOTAL violations repo-wide:', e.violations.length);
const byKind = new Map<string, number>();
for (const v of e.violations) byKind.set(v.kind, (byKind.get(v.kind) ?? 0) + 1);
for (const [k, n] of [...byKind.entries()].sort()) console.log(`  ${k}: ${n}`);
for (const v of e.violations.slice(0, 30)) console.log(`  ${v.kind} | ${v.file}:${v.line} | ${v.reason.slice(0, 90)}`);
console.log('counts:', JSON.stringify(e.counts));
