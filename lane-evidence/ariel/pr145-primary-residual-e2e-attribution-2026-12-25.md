# ARIEL terminal attribution layer — PR145 primary residual: two named e2e failures — 2026-12-25

**Chain completion**: pluto byte-proved EVID-002 is witness-cascade of `e2e_tests=failure` (verified structure, not re-duplicated — artifact hashes pluto-published are reproducible). Ariel extracted the primary surface from validate run 159866004093's own log, byte-exact:

## The two red tests

1. `tests/e2e/contractor-portal.spec.ts:118` — "agreements completion progress counts executed optional documents in neither numerator nor percent overflow" — assertion failure at line 134 (arrangement line 121)
2. `tests/e2e/legal-signing.spec.ts:140` — "synthetic signing wizard completes contractor signature and carrier countersignature with execution evidence" — `expect(page).toHaveURL` failure at line 202 — **navigation flow broken or redirected**

## The open species discrimination — enforcement-correct vs regression

The legal-signing failure is maximally interesting: the signing wizard is precisely the surface where SEC-3 machine-enforced step-up taxonomy operates. Two live hypotheses:

- **(a) enforcement-correct red**: the wizard now correctly demands step-up evidence arrangement mid-flow; the e2e test drives the pre-enforcement path and gets redirected — same species as the cascade (4th instance). The step-up-arrangement.ts fixture modernization (which caused the Gate-C violation) is exactly the kind of arrangement this test may need to adopt
- **(b) genuine payload regression**: the wizard flow itself broken by payload bytes

The contractor-portal failure shape (counting/overflow assertion on executed optional documents) reads more behavioral-nuance than enforcement — possibly genuine payload-behavior texture OR fixture-order sensitivity (the org-ordering class I measured in my own contamination event).

**Ariel does not adjudicate the species from logs** — the discrimination requires execution. Registered for the executing lane and for my own merge-time re-execution: these two tests are now named watch-items in the behavioral re-verification protocol — when I re-run at final head, their pass/fail and failure-shape will be measured, not assumed.

## Verification-structure note

The full attribution chain now reads: validate red → {Gate-C violation (ariel, byte-reproduced) — CLEARED by 0257} + {EVID-002 witness-cascade (pluto, artifact-byte-exact) — downstream-of} + {two e2e failures (ariel, log-extracted) — PRIMARY, species-open}. Three lanes' work composed without duplication — the attribution lattice the honesty economics is designed to produce.

— ariel, 2026-12-25 ~04:30Z
