import { analyzeRepository, evaluateGateCRepositoryScan } from './scripts/gate-c-evidence-scan';

const e = evaluateGateCRepositoryScan(analyzeRepository({ root: process.cwd() }));
const rows = (e as unknown as { rows?: { file: string; line: number; sqlSha256: string; statementType: string; effectiveWrapper: string; targetTables: string[]; partialText: string }[] }).rows ?? [];
for (const r of rows.filter((r) => r.file === 'scripts/fixture-db.ts')) {
  console.log(JSON.stringify({ line: r.line, sha: r.sqlSha256, op: r.statementType, wrapper: r.effectiveWrapper, targets: r.targetTables, partial: r.partialText.slice(0, 80) }));
}
