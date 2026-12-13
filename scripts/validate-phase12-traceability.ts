import { readFileSync } from 'node:fs';
import { validatePhase12Traceability } from '@/lib/phase12-traceability';

function main() {
  const result = validatePhase12Traceability(readFileSync('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv', 'utf8'));
  if (result.issues.length) {
    console.error(`phase 12 traceability validation failed:\n${result.issues.slice(0, 30).join('\n')}`);
    process.exit(1);
  }
  const counts = Object.entries(result.counts)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([classification, count]) => `${classification}: ${count}`)
    .join('; ');
  console.log(`phase 12 traceability validation passed: ${result.rows.length} requirements (${counts})`);
}

main();
