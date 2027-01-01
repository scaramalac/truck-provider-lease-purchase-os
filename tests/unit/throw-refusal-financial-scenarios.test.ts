import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Static-analysis instrument for the wave-2A throw-refusal tranche repair of
// lib/actions/financial-scenarios.ts. Byte-classification of the three throw
// sites (all refusal-definite, zero invariant crashes in this file):
//
//   1. 'Scenario name is required' — pre-write input validation in
//      saveFinancialScenarioAction; operator-correctable; converted to keyed
//      redirect scenario-name-required.
//   2. 'financial scenario row version is required' — pre-write concurrency-token
//      validation in transitionScenario; converted to keyed redirect
//      scenario-row-version-required.
//   3. 'scenario changed, is already transitioned, or was not found' — existence/
//      concurrency refusal fired when the optimistic-concurrency UPDATE matched
//      zero rows. Zero rows matched means no write occurred (the update itself is
//      the only preceding mutation and it wrote nothing; the event insert never
//      ran), so the refusal is write-state-definite: nothing was written.
//      Converted to keyed redirect scenario-transition-conflict, hoisted outside
//      the withDbContext callback so NEXT_REDIRECT never propagates through the
//      db machinery.
//
// No raw-passthrough catch texture exists in this file (no catch clauses at all),
// so the passthrough pin is a structural absence assertion.

const source = readFileSync(join(process.cwd(), 'lib/actions/financial-scenarios.ts'), 'utf8');

describe('throw-refusal repair: financial-scenarios.ts', () => {
  it('converts every refusal-definite validation throw to a keyed redirect', () => {
    expect(source).toContain("redirect('/profitability?error=scenario-name-required')");
    expect(source).toContain("redirect('/profitability?error=scenario-row-version-required')");
    expect(source).toContain("redirect('/profitability?error=scenario-transition-conflict')");
  });

  it('retains zero unkeyed operator-correctable throws (all three sites converted)', () => {
    expect(source).not.toContain("throw new Error('Scenario name is required')");
    expect(source).not.toContain('financial scenario row version is required');
    expect(source).not.toContain('scenario changed, is already transitioned, or was not found');
    // No invariant crashes exist in this file by byte-classification; any future
    // `throw new Error` introduction must be deliberate and re-censused — pin the
    // zero-throw posture so drift is loud.
    expect(source.match(/throw new Error\(/g) ?? []).toHaveLength(0);
  });

  it('carries no raw error-message passthrough texture', () => {
    expect(source).not.toMatch(/error\s+instanceof\s+Error\s*\?\s*error\.message/);
    expect(source).not.toContain('error.message:');
    expect(source).not.toMatch(/message:\s*error\.message/);
  });

  it('never propagates redirect control-flow through the db-context callback', () => {
    // The transition-conflict redirect must be hoisted outside withDbContext:
    // inside the callback the zero-row path returns null instead.
    const transitionStart = source.indexOf('async function transitionScenario');
    const callbackRegion = source.slice(source.indexOf('withDbContext({ actorType', transitionStart), source.indexOf('if (!result) redirect'));
    expect(callbackRegion).toContain('if (!updated.rows[0]) return null;');
    expect(callbackRegion).not.toContain('redirect(');
  });
});
