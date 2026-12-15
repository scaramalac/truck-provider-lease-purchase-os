import { analyzeRepository, evaluateGateCRepositoryScan } from './scripts/gate-c-evidence-scan';
import { gateCScanRegistry } from './scripts/gate-c-evidence-registry';

const e = evaluateGateCRepositoryScan(analyzeRepository({ root: process.cwd() }));
const conf = e.violations.filter((v) => v.file.includes('runtime-conformance'));
for (const v of conf) {
  console.log(JSON.stringify({ kind: v.kind, file: v.file, line: v.line, lane: v.lane, op: v.operation, targets: v.targetTables, sha: v.sqlSha256, registryId: v.registryId ?? null, reason: v.reason }));
}
console.log('TOTAL conf violations:', conf.length);
console.log('counts:', JSON.stringify(e.counts));

// dump full scan rows for the two conformance files (for registry generation)
const rows = (e as unknown as { rows?: unknown[] }).rows;
if (Array.isArray(rows)) {
  const interesting = rows.filter((r) => {
    const row = r as { file?: string };
    return typeof row.file === 'string' && row.file.includes('runtime-conformance');
  });
  console.log('=== ROWS ===');
  for (const r of interesting) console.log(JSON.stringify(r));
}

// find stale/unmatched registry entries repo-wide
const stale = e.violations.filter((v) => v.kind === 'stale_or_unmatched_exemption');
for (const s of stale) console.log('STALE:', JSON.stringify(s));
void gateCScanRegistry;
