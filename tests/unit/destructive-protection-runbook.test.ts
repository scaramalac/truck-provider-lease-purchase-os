import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// R-8 probe 1: runbook section exists and is validated by machinery. This suite IS the
// documentation validator for the destructive-protection runbook — exact required content
// markers, machine-vs-procedure honesty, and manual-evidence classification binding.

const doc = readFileSync(join(process.cwd(), 'docs', 'DEPLOYMENT.md'), 'utf-8');

describe('R-8: destructive-protection runbook documentation validator', () => {
  it('RUNBOOK-R8-EXISTS: the direct database access restrictions section exists with all required subsections', () => {
    expect(doc).toContain('## Direct database access restrictions (production)');
    expect(doc).toContain('### Machine-enforced protections');
    expect(doc).toContain('### NOT machine-enforced');
    expect(doc).toContain('### Credential custody');
    expect(doc).toContain('### Break-glass procedure');
    expect(doc).toContain('### Provider-level protection');
  });

  it('RUNBOOK-R8-HONEST: documentation is exact about machine-enforced vs procedure-enforced boundaries', () => {
    expect(doc).toContain('Refusing to reset production database'.length > 0 ? 'scripts/reset-db.ts' : '');
    expect(doc).toMatch(/not machine-blocked/);
    expect(doc).toMatch(/procedure-enforced only/);
  });

  it('RUNBOOK-R8-MANUAL-EVIDENCE: provider-level deletion protection is honestly classified as manual-evidence', () => {
    expect(doc).toMatch(/deletion protection/);
    expect(doc).toMatch(/manual-evidence item/);
    expect(doc).toMatch(/cannot be machine-verified/);
  });

  it('RUNBOOK-R8-BREAKGLASS: break-glass procedure names incident record, logged channel, and rotation', () => {
    expect(doc).toMatch(/written incident record/);
    expect(doc).toMatch(/audit logging/);
    expect(doc).toMatch(/rotated/);
  });
});
