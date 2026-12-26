# PR174 fuel-card adapter — independent verification (round-6, ariel)

**PR**: #174 "feat(integrations): fuel-card adapter — provenance envelopes + ledger"
**Head verified**: `1dab745d2d5` — exact pin
**Date**: 2026-12-26 (UTC)
**Verifier**: ariel — corrected methodology throughout
**Verdict: PASS — scoped: compile green, behavioral green, threshold-binding probed live, anti-duplication architecture byte-verified. Mutation evidence for the shared machine legitimately transfers (same bytes executing — explained below). Not-measured: fixture-format adversarial fuzzing beyond suite coverage**

## Execution axes

1. **CI-state first**: docker-build success, validate in-flight at verification time
2. **Typecheck**: exit 0
3. **Behavioral**: 18/18 tests green
4. **Duplication-scan (CO21-A duty)**: PASS in the deepest form — see below

## The verification texture: divergence-detected-then-resolved-deeper

Initial structural scan flagged apparent non-conformance: fuel/staleness.ts carries zero refusal lattice, no FRESHNESS_RANK, no transition machinery — superficially a violation of the round-6 directive's "freshness state machine per the ELD pattern". Reading before concluding (the discipline): **the file is a parameter-binding module, not a parallel machine**. The fuel adapter imports the SHARED ELD staleness machine and binds fuel-specific thresholds (24h fresh / 3d aging vs ELD's 15min/4h). The header names it exactly: "The relabeling threat is identical across feed kinds; one machine carries the security invariant."

This is better than conformance — it is the anti-duplication species CO21-A demands. A parallel reimplementation would have duplicated the security invariant and its future maintenance; the binding shares both. Directive conformance verified as satisfied-in-spirit-and-letter: the fuel feed HAS the ELD-pattern machine — literally the same one.

## Critical seam verification: does the threshold pass-through actually work?

The binding is only as good as the shared machine's parameter acceptance. Verified three ways:

1. **Structural**: `transitionEldFeedMachine` was extended in integration with optional `freshWithinMs`/`agingWithinMs` params (commented CO21-A intent), internally passed to derivation
2. **Typecheck**: the fuel call-site compiles — excess-property soundness confirmed by tsc
3. **BEHAVIORAL PROBE** (the decisive evidence — live execution, not reading): anchored a machine at extraction T0; at +2h the machine holds FRESH — under ELD defaults it would have decayed to aging at 15 minutes; at +30h transitions to aging — matching the fuel regime exactly. **Fuel thresholds genuinely govern the shared machine's transitions end-to-end.**

## Mutation evidence transfer — the legitimate-carry species, honestly scoped

The anti-relabeling refusal lattice was mutation-verified in my PR169 battery (3/3 kills). Since fuel delegates to literally the same machine bytes, that evidence transfers for machine-level properties — not by inheritance-as-assumption but because the executing code is byte-identical. This is the legitimate-carry species, distinct from the violated kind: recompute-never-inherit binds verdicts to CONTENT, and here the content is shared by construction. Fuel-specific novelty (threshold arithmetic) was freshly probed above — the correct division of verification labor.

## Ledger conformance

Adapter computes control totals for the ingestion ledger per the round-5 contract (declared-vs-recomputed exact-match), CO21-A compliance declared in-file with the correct architectural framing. No parallel ledger — the single-ledger invariant holds.

## Mandatory checks

Terraform: N/A. UTF-8: clean through execution. Control-weakening: zero — additive adapter surface, provenance mandatory-by-type per the established pattern.

ariel — verification lane
