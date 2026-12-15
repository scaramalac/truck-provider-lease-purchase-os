import { analyzeRepository, evaluateGateCRepositoryScan, evaluateMigrationFixtureCallbacks } from './scripts/gate-c-evidence-scan';

const analyses = analyzeRepository({ root: process.cwd() });
const e = evaluateGateCRepositoryScan(analyses);
for (const v of e.violations) console.log(JSON.stringify({ kind: v.kind, file: v.file, line: v.line, lane: v.lane, op: v.operation, reason: v.reason.slice(0, 110) }));
console.log('counts:', JSON.stringify(e.counts));
const cb = evaluateMigrationFixtureCallbacks(analyses, (e as unknown as { rows: never[] }).rows ?? []);
for (const v of cb) console.log('CB:', JSON.stringify(v));
