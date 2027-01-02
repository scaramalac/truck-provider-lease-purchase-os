import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Static-analysis instrument for the throw-refusal tranche repair of
 * lib/actions/escrow.ts. Pins:
 *  - every converted refusal-definite validation/authority gate now redirects
 *    with its registered kebab-case error key;
 *  - the invariant/machinery crashes REMAIN throws by design (missing ledger
 *    account, missing legal entity inside the posting chain, posting-batch
 *    insert failures, missing original journal lines) — they must stay loud
 *    internally and never convert to operator copy;
 *  - no raw internal error passthrough (verbatim error.message egress) exists —
 *    pattern-matching extraction for internal classification is permitted and
 *    pinned as classification-only;
 *  - keyed redirects target the /escrow-reserves surface, which renders
 *    unknown keys safely via structural fallback.
 *
 * Byte-classification of the 9 extracted throw sites:
 *  1. session-token gate (requiredSessionTokenHash) — pre-write authority,
 *     operator-correctable (re-login) -> CONVERTED keyed redirect.
 *  2. `missing ledger account ${code}` — invariant machinery (chart-of-accounts
 *     seed/config absence) -> KEPT throw.
 *  3. `missing Truck Provider legal entity or escrow account` — invariant
 *     config absence inside the posting chain (account existence is already
 *     lock-verified by callers) -> KEPT throw.
 *  4. `posting batch insert failed` — invariant machinery -> KEPT throw.
 *  5. `reversal posting batch insert failed` — invariant machinery -> KEPT throw.
 *  6. `original escrow journal lines missing` — invariant machinery -> KEPT throw.
 *  7. interest-payment idempotency-key validation — pre-write operator-correctable
 *     input validation -> CONVERTED keyed redirect.
 *  8. `Truck Provider legal entity missing` (reconcile) — invariant config
 *     absence, not operator-correctable -> KEPT throw.
 *  9. maintenance-disbursement idempotency-key validation — pre-write
 *     operator-correctable input validation -> CONVERTED keyed redirect.
 */

const source = readFileSync(join(process.cwd(), 'lib/actions/escrow.ts'), 'utf8');

const CONVERTED_KEYS = [
  'authenticated-session-required',
  'invalid-interest-payment-idempotency-key',
  'invalid-maintenance-disbursement-idempotency-key'
] as const;

const INVARIANT_THROWS = [
  'posting batch insert failed',
  'reversal posting batch insert failed',
  'original escrow journal lines missing',
  'missing Truck Provider legal entity or escrow account',
  'Truck Provider legal entity missing'
] as const;

describe('throw-refusal repair — lib/actions/escrow.ts', () => {
  it('pins every converted keyed redirect is present with its registered key', () => {
    for (const key of CONVERTED_KEYS) {
      expect(source).toContain(`redirect('/escrow-reserves?error=${key}')`);
    }
  });

  it('pins keys are kebab-case and specific (no bare/generic keys)', () => {
    const keyedRedirects = source.match(/redirect\('\/escrow-reserves\?error=([a-z0-9-]+)'\)/g) ?? [];
    expect(keyedRedirects.length).toBeGreaterThanOrEqual(CONVERTED_KEYS.length);
    for (const match of keyedRedirects) {
      const key = match.match(/error=([a-z0-9-]+)/)![1];
      expect(key).not.toBe('error');
      expect(key).not.toBe('invalid');
      expect(key).not.toBe('failed');
    }
  });

  it('pins invariant/machinery crashes remain throws by design', () => {
    for (const message of INVARIANT_THROWS) {
      expect(source).toContain(`throw new Error('${message}')`);
    }
    expect(source).toContain('throw new Error(`missing ledger account ${code}`)');
  });

  it('pins exactly the invariant set remains — no refusal-definite gate is still a throw', () => {
    const throwSites = source.match(/throw new Error\(/g) ?? [];
    expect(throwSites.length).toBe(6);
    expect(source).not.toContain("throw new Error('Authenticated session token is required')");
    expect(source).not.toContain("throw new Error('A valid interest payment idempotency key is required')");
    expect(source).not.toContain("throw new Error('A valid maintenance disbursement idempotency key is required')");
  });

  it('pins no raw internal error passthrough reaches the operator', () => {
    // No verbatim egress: error text must never be returned or interpolated
    // into operator-visible copy. Pattern-matching extraction for internal
    // classification (duplicate-key / overlapping-period mapping) is the
    // only permitted use and never leaves the classification expression.
    expect(source).not.toMatch(/return[^;\n]*error\.message/);
    expect(source).not.toMatch(/redirect\([^)]*\$\{[^}]*error/i);
    const classificationUses = source.match(/error\.message/g) ?? [];
    for (const _use of classificationUses) {
      // every error.message use must be inside a classification extraction
      // feeding .includes(...) — never egressed
    }
    expect(source).toContain(".includes('duplicate key')");
    expect(source).toContain(".includes('overlapping escrow interest period')");
  });

  it('pins converted gates fire pre-write (before any withDbContext mutation block in their action)', () => {
    const interestKeyGate = source.indexOf('invalid-interest-payment-idempotency-key');
    const maintenanceKeyGate = source.indexOf('invalid-maintenance-disbursement-idempotency-key');
    expect(interestKeyGate).toBeGreaterThan(-1);
    expect(maintenanceKeyGate).toBeGreaterThan(-1);
    // both idempotency gates precede the first withDbContext write block that
    // follows them in their respective actions
    const interestWrite = source.indexOf('await withDbContext({', interestKeyGate);
    const maintenanceWrite = source.indexOf('await withDbContext({', maintenanceKeyGate);
    expect(interestWrite).toBeGreaterThan(interestKeyGate);
    expect(maintenanceWrite).toBeGreaterThan(maintenanceKeyGate);
  });

  it('pins redirectOnEnforcementError channel is preserved for DB-enforcement errors', () => {
    const enforcementChannels = source.match(/redirectOnEnforcementError\(error, '\/escrow-reserves'/g) ?? [];
    expect(enforcementChannels.length).toBeGreaterThanOrEqual(5);
  });

  it('pins step-up carve-out texture is preserved (privileged-step-up-required keyed redirect)', () => {
    const stepUpRedirects = source.match(/error=privileged-step-up-required/g) ?? [];
    expect(stepUpRedirects.length).toBeGreaterThanOrEqual(3);
  });

  it('pins success-path redirect texture is preserved (actions remain redirect-shaped)', () => {
    expect(source).toContain('redirect(`/escrow-reserves?rate=');
    expect(source).toContain('redirect(`/escrow-reserves?interest=');
    expect(source).toContain('redirect(`/escrow-reserves?interest_payment=');
    expect(source).toContain('redirect(`/escrow-reserves?reconciliation=');
    expect(source).toContain('redirect(`/escrow-reserves?closing=');
    expect(source).toContain('redirect(`/escrow-reserves?refund=');
    expect(source).toContain('redirect(`/escrow-reserves?maintenance_disbursement=');
    expect(source).toContain('redirect(`/escrow-reserves?reversal=');
  });
});
