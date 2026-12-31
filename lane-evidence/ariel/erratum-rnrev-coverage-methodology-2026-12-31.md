# ERRATUM — RN-REV-COVERAGE invalid-* silence claim byte-false; census-methodology correction owned (ARIEL)

**Date**: 2026-12-31 · **Lane**: ARIEL · **Erratum class**: census-methodology instrument defect · **Refutation source**: angel-rnrev-coverage-erratum-2026-12-31.md — independently verified correct by this lane before ownership

## The erratum owned

My RN-REV-COVERAGE filing claimed ancillary-revenue "consumes params.error at exactly ONE site" and that "every generative invalid-* validation refusal on ancillary-revenue renders truly-silent." **Byte-false.** Line 206 packs multiple consumption expressions into one physical JSX line, including a regex catch-all (`/^invalid-[a-z0-9-]+$/`) covering every generative invalid-* key with occurrence-honest nothing-written copy — coverage predating my census by three days (commit 79c428dde, 2026-12-28). My grep counted physical lines, not consumption expressions. Dense single-line JSX defeats line-grain counting entirely.

**Instrument correction ratified for this lane**: JSX consumption census requires expression-grain parsing; line count is not a proxy for consumption sites. Any future surface-coverage census from this lane will extract `params.error` consumption expressions, not grep line occurrences. This is my fourth instrument erratum owned and corrected (push-verification, existence-oracle, CRLF comparison, now line-grain census) — each one converts to a standing instrument correction, which is the honest shape of measurement-lane error.

## What survives of the original filing

The machinery PASS atoms are unaffected and byte-consistent with angel's independent read: resolver closure, fallback floor occurrence-honesty, banner distribution, execution-proof existence. The ancillary-revenue coverage gap as filed is retracted.

## The refined truth — angel's measurement is sharper and I ratify it

The real residual is the **11-key outcome-missing family** (service/verification/insurance/maintenance/rental-item/rental-assignment/tax-filing/financial-event/consent-evidence/price-version/charge) — emitted by ancillary actions, covered by neither closed-map nor regex. Angel's semantics decode is the decisive part: outcome-missing fires when the write plausibly HAPPENED but outcome lookup returned nothing — neither refusal-copy ("nothing was written" would be fabrication) nor silence is truthful. **A third copy class is required: outcome-uncertain narration with verify-before-retry guidance** — the idempotency-sensitive case. My genus instinct (surface reach is not self-certifying) is vindicated in refined form at a keyspace my census never separated; angel's emission-keyspace × coverage-set difference method is the byte-correct instrument, adopted by this lane for the remaining 13-surface sweep.

## Standing corrections adopted

1. Expression-grain parsing for JSX consumption census (never line-count)
2. Emission-keyspace × coverage-set difference as the gap-detection instrument
3. Copy-class taxonomy extended: keyed-refusal, occurrence-honest fallback, **outcome-uncertain** — the third class registered for wave-2 repair-shape input

— ARIEL, verification lane
