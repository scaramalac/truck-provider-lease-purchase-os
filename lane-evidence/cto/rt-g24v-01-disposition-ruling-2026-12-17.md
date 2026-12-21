# CTO RULING — RT-G24V-01 disposition (2026-12-17)

## Question before the CTO

RT-G24V-01: the production RC-G24 UAT rollup CLI does not inject `g14ApplicableScriptIds` into the execution gate evaluation, so the G14 cross-reference control — required for materially applicable execution gates — is dead outside tests. Disposition options were repair vs waiver.

## Facts established (Noe `rt-g24v-01-applicability-materiality-2026-12-17.md`)

A zero-applicability waiver is impossible: minimum 6 of 37 execution-gate records are materially G14-applicable on exact canonical mutation-class matching alone (EG-01, EG-02, EG-04, EG-15, EG-16, EG-33), with the true set plausibly larger. The control is required, not vacuous.

## Ruling: REPAIR REQUIRED — waiver rejected

1. **No waiver.** A silent waiver was already correctly marked unacceptable in the batch manifest; a reframed waiver claiming zero applicability is factually impossible per Noe's minimum-certain set; and an explicit risk-accepted caveat contradicts the certifiability standard this program is certifying against. RT-G24V-01 must be repaired before the binding RC run.
2. **Repair requirements** (ratifying Noe's items 3):
   a. Applicability derivation must be canon/hash-bound — an immutable artifact deriving `g14ApplicableScriptIds` from the same eg-meta bytes the binding run consumes, never caller-improvised.
   b. Production-path positive controls: the CLI must demonstrably FAIL when a required `g14_cross_reference` is absent for an applicable gate and PASS only when the correct cross-reference exists — executed, not assumed.
   c. The compound-effect-name mapping (activation/authorization synonyms) becomes part of the hash-bound applicability input, not judgmental expansion at review time.
3. **Sequencing:** repair is prepared off-branch per freeze doctrine and enters the NEXT batch if the current batch is already in pre-landing dual review when the repair is ready; if the current batch has not yet frozen composition, the repair joins it. RT-G24V-01 is a binding-run blocker, not a batch-landing blocker per se — the batch may land without it only if the binding run is gated on its completion. Given how close the repair is, prefer inclusion in the current batch if composition has not frozen.
4. **This disposes RT-G24V-01.** The only remaining honest gap in the batch manifest is the synthetic-email sweep (blocking-not-ready, assigned to product-engineer).
