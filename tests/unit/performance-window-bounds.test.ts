import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const pageSource = readFileSync(join(process.cwd(), 'app/(authenticated)/performance/page.tsx'), 'utf8');
const correlationSource = readFileSync(join(process.cwd(), 'lib/performance/financial-correlation.ts'), 'utf8');

// Regression: every "12 months" lookback predicate must be bounded on BOTH sides —
// exclusive lower bound `> ($2::date - interval '12 months')` (or `latest` anchor for
// the report CTE) and an inclusive upper bound at the selected period end. The audit
// found command-center cards counting events/inspections dated AFTER the selected
// period end because the lower bound was the only predicate.
function windowLines(source: string) {
  return source.split('\n').filter((line) => line.includes("interval '12 months'"));
}

describe('rolling 12-month window bounds', () => {
  it('command-center page bounds every 12-month window on both sides', () => {
    const lines = windowLines(pageSource);
    expect(lines.length).toBeGreaterThanOrEqual(8);
    for (const line of lines) {
      expect(line).toMatch(/>\s*\(\$2::date - interval '12 months'\)/);
      expect(line).toMatch(/<=\s*\$2::date/);
    }
  });

  it('profitability report windows stay two-sided at the latest anchor', () => {
    const lines = windowLines(correlationSource).filter((line) => line.includes('period_end') || line.includes('incident_date') || line.includes('offered_at') || line.includes('inspection_date') || line.includes('due_date'));
    expect(lines.length).toBeGreaterThanOrEqual(5);
    for (const line of lines) {
      expect(line).toContain('latest.period_end');
    }
  });
});
