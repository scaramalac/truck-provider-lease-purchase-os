import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Static-analysis instrument for the wave-2A throw-refusal repair of
 * lib/actions/settlements.ts. No database access — byte-level structural pins only.
 *
 * Byte-classification of the 49 extracted throw sites (in file order):
 *
 *  1 pre-write input validation (numeric freight mileage) — digest -> CONVERTED.
 *  2 pre-write ambiguous-active-schedule machinery witnesses — KEPT invariant.
 *  5 pre-write settlement-draft refusal gates (partial-week pass-through,
 *    payment-channel reconciliation, insufficient installments, insufficient
 *    settlement for exact pass-through, ancillary deferral) — digest -> CONVERTED.
 *  3 intra-write generated-line lineage witnesses (negative balance, floor
 *    deferral, tractor allocation intent) — KEPT invariant.
 *  2 pre-write approval-staging integrity witnesses (malformed recoupment line,
 *    impossible premature economic event) — KEPT invariant.
 *  1 missing-ledger-account configuration/machinery witness — KEPT invariant.
 *  9 pre-write correction/classification input, evidence, existence, lineage,
 *    and eligibility gates — digest -> CONVERTED.
 *  2 pre-write reversal legality/dependency gates (negative-balance consumption,
 *    documented-write-off terminality) — digest -> CONVERTED.
 *  3 intra-write reversal machinery witnesses (two missing session-token
 *    machinery checks and pre-existing reversal evidence) — KEPT invariant.
 *  2 intra-write but transactionally rollback-definite dependency-order gates
 *    (floor recoupment dependencies in reversal and void) — digest -> CONVERTED;
 *    the keys narrate the conflict, never write state.
 * 11 posting-chain machinery witnesses (missing legal entity, malformed tractor
 *    or credit lineage, missing session token, allocation mismatch, species
 *    lineage, legacy escrow compatibility evidence, ledger-control mismatch) —
 *    KEPT invariant.
 *  3 posting-time existence/authority gates (active schedule missing, legal or
 *    disclosure authorization unresolved, election not continuously effective) —
 *    digest -> CONVERTED.
 *  1 posting-time ancillary accounting-period existence gate — digest -> CONVERTED.
 *  1 pre-write write-off separation-of-duties authority gate — digest -> CONVERTED.
 *  2 write-off posting-chain configuration/machinery witnesses (missing legal
 *    entity, missing origin posting actors) — KEPT invariant.
 *  1 intra-write write-off completion race gate — digest -> CONVERTED to a
 *    neutral conflict key; withDbContext rolls the journal back structurally.
 *
 * Net posture: 25 refusal-definite operator-visible gates keyed; 24 invariant or
 * machinery crashes remain throws by design. The file has no useActionState-shaped
 * actions and no raw error.message passthrough; error text is used only in
 * pattern-matching extraction for internal classification before keyed redirects
 * or redirectOnEnforcementError.
 */

const source = readFileSync(join(process.cwd(), 'lib/actions/settlements.ts'), 'utf8');
const dbSource = readFileSync(join(process.cwd(), 'lib/db.ts'), 'utf8');

const CONVERTED_KEYS = [
  'invalid-loaded-miles',
  'invalid-empty-miles',
  'partial-week-settlement-pass-through',
  'purchase-payment-reconciliation-required',
  'insufficient-purchase-installments',
  'insufficient-settlement-for-pass-through',
  'ancillary-charge-deferral-required',
  'invalid-correction-event-type',
  'invalid-correction-approval-request-key',
  'correction-evidence-facts-mismatch',
  'correction-evidence-required',
  'correction-prior-approval-required',
  'pass-through-correction-not-found',
  'pass-through-correction-not-eligible',
  'classification-confirmation-not-found',
  'classification-confirmation-not-eligible',
  'reversal-dependency-order-required',
  'reversal-write-off-terminal',
  'void-dependency-order-required',
  'pass-through-schedule-not-active',
  'pass-through-authorization-unresolved',
  'pass-through-election-not-continuous',
  'ancillary-period-closed-or-missing',
  'write-off-separation-of-duties',
  'write-off-completion-conflict'
] as const;

const DYNAMIC_NUMERIC_KEYS = new Set(['invalid-loaded-miles', 'invalid-empty-miles']);

const CONVERTED_THROW_TEXT = [
  'must be a nonnegative number',
  'settlement pass-through tractor payments are authorized only for whole 7-day settlement periods',
  'purchase installment funding channel conflict',
  'insufficient unconsumed purchase schedule installments',
  'insufficient settlement for exact whole-week tractor payment',
  'ancillary pass-through charges cannot be partially or fully deferred',
  'correction event type is invalid',
  'correction approval request key is invalid',
  'correction evidence does not match machine-verified correction facts',
  'correction approval requires prepared typed correction evidence',
  'correction approval requires exact prior lifecycle lineage',
  'pass-through correction candidate is missing exact settlement linkage',
  'pass-through correction candidate fails machine-verified zero-recognition facts',
  'classification confirmation requires an inferred legacy charge',
  'classification confirmation is limited to zero-revenue pass-through charges',
  'settlement reversal blocked: the negative-balance obligation originated by this settlement has recovery application',
  'settlement reversal blocked: the negative-balance obligation originated by this settlement has been closed by documented write-off',
  'settlement reversal blocked: a protected-floor deferral originated by this settlement has unreversed recoupment events',
  'settlement void blocked: a protected-floor deferral originated by this draft has unreversed recoupment events',
  'settlement pass-through requires an active purchase schedule',
  'purchase-schedule legal or disclosure authorization is unresolved',
  'settlement pass-through election is not continuously effective',
  'missing open accounting period for ancillary responsible legal entity',
  'the principal who prepared this write-off cannot complete it',
  'write-off completion race: the lifecycle is no longer in prepared status'
] as const;

const INVARIANT_THROW_TEXT = [
  'ambiguous active purchase schedules for settlement pass-through deduction',
  'negative-balance recovery line requires exact balance and source lineage',
  'protected-floor recoupment line requires exact deferral and source lineage',
  'tractor settlement line requires exact purchase schedule allocation intent',
  'protected-floor recoupment staging lines lack deferral lineage, negative amount, or documented source reference',
  'protected-floor recoupment events must not exist before settlement posting',
  'Authenticated session token is required',
  'settlement-funded purchase payment already has reversal evidence',
  'Truck Provider legal entity missing',
  'ambiguous tractor-payment settlement lines are not postable',
  'tractor-payment settlement line is missing machine-readable purchase schedule linkage',
  'tractor-payment settlement line is missing exact installment allocation intent',
  'tractor-payment allocation intent does not exactly equal the settlement deduction',
  'purchase-credit forfeiture settlement line is missing machine-readable purchase schedule linkage',
  'negative-balance recovery line lineage does not resolve to an obligation row',
  'legacy security-escrow settlement line cannot post: compatibility account evidence is missing and account expansion is prohibited',
  'settlement pass-through payable ledger control does not match tractor-payment deduction evidence',
  'write-off completion blocked: origin settlement posting actors are missing from the control-plane record'
] as const;

describe('throw-refusal repair — lib/actions/settlements.ts', () => {
  it('pins every converted refusal-definite gate to its registered kebab-case key', () => {
    expect(CONVERTED_KEYS.length).toBe(25);
    for (const key of CONVERTED_KEYS) {
      expect(key).toMatch(/^[a-z0-9]+(-[a-z0-9]+)+$/);
      expect(source).toContain(key);
      if (!DYNAMIC_NUMERIC_KEYS.has(key)) {
        expect(source).toContain(`redirect('/settlements?error=${key}')`);
      }
    }
    expect(source).toContain("key === 'loadedMiles' ? 'invalid-loaded-miles' : 'invalid-empty-miles'");
  });

  it('pins converted validation gates fire before the first mutation context where they are form-input validation', () => {
    const mileageKey = source.indexOf('invalid-loaded-miles');
    const firstDbContext = source.indexOf('await withDbContext({');
    const correctionEventKey = source.indexOf('invalid-correction-event-type');
    const correctionAction = source.indexOf('export async function advancePassThroughCorrectionApprovalAction');
    expect(mileageKey).toBeGreaterThan(-1);
    expect(mileageKey).toBeLessThan(firstDbContext);
    expect(correctionEventKey).toBeGreaterThan(-1);
    expect(correctionEventKey).toBeLessThan(correctionAction);
  });

  it('pins the converted digest-throw text is gone from throw texture', () => {
    for (const text of CONVERTED_THROW_TEXT) {
      expect(source).not.toContain(`throw new Error('${text}`);
      expect(source).not.toContain(`throw new Error(\`${text}`);
    }
  });

  it('pins exactly the 24 invariant/machinery crashes remain throws by design', () => {
    const throwSites = source.match(/throw new Error\(/g) ?? [];
    expect(throwSites.length).toBe(24);
    for (const message of INVARIANT_THROW_TEXT) {
      expect(source).toContain(`throw new Error('${message}')`);
    }
    expect(source).toContain('throw new Error(`missing ledger account ${code}`)');
  });

  it('pins repeated invariant witnesses at their exact site multiplicity', () => {
    expect(source.match(/throw new Error\('ambiguous active purchase schedules for settlement pass-through deduction'\)/g)?.length).toBe(2);
    expect(source.match(/throw new Error\('Authenticated session token is required'\)/g)?.length).toBe(4);
    expect(source.match(/throw new Error\('Truck Provider legal entity missing'\)/g)?.length).toBe(2);
  });

  it('pins no raw internal error passthrough reaches the operator', () => {
    expect(source).not.toMatch(/return[^;\n]*error\.message/);
    expect(source).not.toMatch(/redirect\([^\n]*error\.message/);
    expect(source).not.toMatch(/redirect\([^\n]*\$\{error/);
    expect(source).not.toMatch(/message\s*:\s*error\.message/);
    const messageLines = source.split('\n').filter((line) => line.includes('error.message'));
    expect(messageLines.length).toBeGreaterThan(0);
    for (const line of messageLines) {
      expect(line).toMatch(/const message = error instanceof Error|String\(error instanceof Error/);
    }
    expect(source).toContain(".includes('duplicate key')");
    expect(source).toContain(".includes('requires documented contractual");
  });

  it('pins conflict keys are write-state-neutral and transactionality makes intra-write keyed refusals rollback-definite', () => {
    for (const key of CONVERTED_KEYS) {
      expect(key).not.toMatch(/(succeeded|completed-successfully|not-written|rolled-back|write-failed)/);
    }
    expect(source).not.toContain('no closure was recorded by this attempt');
    const fnStart = dbSource.indexOf('export async function withDbContext');
    const fnSlice = dbSource.slice(fnStart, fnStart + 3000);
    expect(fnSlice).toContain("await client.query('begin')");
    expect(fnSlice).toContain("await client.query('commit')");
    expect(fnSlice).toContain("await client.query('rollback')");
  });

  it('pins redirectOnEnforcementError and privileged-step-up carve-out channels are preserved', () => {
    const enforcementChannels = source.match(/redirectOnEnforcementError\(error, '\/settlements'/g) ?? [];
    expect(enforcementChannels.length).toBe(11);
    const stepUpKeys = source.match(/error=privileged-step-up-required/g) ?? [];
    expect(stepUpKeys.length).toBe(5);
  });

  it('pins redirect-shaped success texture is preserved', () => {
    for (const fragment of [
      'redirect(`/settlements?freight=',
      'redirect(`/settlements?draft=',
      'redirect(`/settlements?approved=',
      'redirect(`/settlements?posted=',
      'redirect(`/settlements?reversed=',
      'redirect(`/settlements?voided=',
      'redirect(`/settlements?writeOff='
    ]) {
      expect(source).toContain(fragment);
    }
  });
});
