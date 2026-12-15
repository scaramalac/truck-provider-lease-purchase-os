import { analyzeRepository, evaluateGateCRepositoryScan } from './scripts/gate-c-evidence-scan';
import { gateCScanRegistry } from './scripts/gate-c-evidence-registry';

const e = evaluateGateCRepositoryScan(analyzeRepository({ root: process.cwd() }));
const rows = (e as unknown as { rows?: any[] }).rows ?? [];
const conf = rows.filter((r) => typeof r.file === 'string' && r.file.includes('runtime-conformance'));
console.log('=== SCANNER ROWS (runtime-conformance) ===');
for (const r of conf) {
  console.log(JSON.stringify({ file: r.file, line: r.line, lane: r.lane, op: r.operation, targets: r.targetTables, sha: r.sqlSha256, registryId: r.registryId ?? r.matchedRegistryId ?? null, status: r.status ?? null }));
}
console.log('=== REGISTRY ENTRIES (runtime-conformance) ===');
for (const g of gateCScanRegistry.filter((x) => x.file.includes('runtime-conformance'))) {
  console.log(JSON.stringify({ id: g.id, line: g.line, sha: g.sqlSha256, wrapper: g.wrapper, op: g.operation, targets: g.targetTables, presence: g.presence }));
}
