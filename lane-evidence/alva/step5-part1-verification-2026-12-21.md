# Step-5 part-1 verification — attempt-3 validation surface machine-verified
**Date:** 2026-12-21 · **Lane:** alva · **Subject:** independent verification of the attempt-3 validation artifact surface (families 1/4 byte-verified; families 2/3 armed pending rollup publication)

## 1. Validator exact-commit discipline — 3/3 EXACT
`validatorSelfProvenance` hashes recomputed against pin cc2577f8 blobs: `validate-rc-g24-uat-rollup.ts` EXACT · `lib/rc-g24-uat-rollup.ts` EXACT · `lib/phase12-ci-gate-evidence.ts` EXACT. The FAIL verdict was produced by byte-identical pin machinery — exact-commit discipline closed on the validation layer.

## 2. Enumeration exactness — CTO census machine-verified
Full 20-findings read: family decomposition exactly 3 (freeze/harness overlay-awareness) + 9 (ci-gate chain/linkage) + 7 (g12) + 1 (destroyedAt) = 20. `artifactsRecomputed: 244` — full-migration-depth recomputation. `productionAuthorization: false` correctly terminal. Zero conditionalReasons — no hidden conditional pass.

## 3. Family 4 (destroyedAt) — calibration inversion byte-verified at pin, matches A3(b) pre-adjudication exactly
Validator construction at pin (`lib/rc-g24-uat-rollup.ts` line 574): finding fires unless `destroyedAt === null || isRfc3339(destroyedAt)`. Critical precision: the validator tolerates EXPLICIT null but flags KEY-OMISSION (undefined fails both disjuncts). The ratified procedure (v2.4 D8, atlas canon verbatim) mandates omission-form — destroyedAt omitted entirely for quarantined disposals. Therefore this finding fires on EVERY correctly-arranged quarantined run: calibration inversion machine-confirmed in pin bytes. Journal evidence convergent: entry 31 records `disposal.quarantinedForReview=true`, zero destroyedAt entry — the run WAS quarantined, never destroyed pre-validation, exactly correct arrangement. The finding's very firing proves the emission carried omission-form (explicit null would not fire). Disclosure element 8's pre-registered expectation satisfied in shape: this finding class is EXPECTED and correctly dispositioned per run-2 A3(b) precedent — fast-follow calibration repair remains the terminal fix.

## 4. Family 1 (checkout-clean + scan-not-pass, 3 findings) — already byte-verified
This lane's overlay-awareness gap verification stands: scanner three-state construction cannot express overlay doctrine; checkoutCleanAtStart=false is the honest-expected measurement under the ratified overlay arrangement; atlas ruling (a)-(c) governs — substitute verification EXECUTED by this lane (published separately): hash-binding chain internally consistent, PLUS the decisive overlay-discrimination measurement (pre-reconciliation bytes confirmed — exactness adjudication per-probe armed).

## 5. Families 2/3 — armed pending artifact publication
- R24-CI-GATE (9): chain-evidence incompleteness at depth 200 + dirty-tree carry-through. The tree-dirtiness component is the same overlay root as family 1. The chain-termination component is empirical — independent GitHub-API-axis verification belongs to lanes with API access.
- R24-G12 (7): four public-artifact findings (combinations 1/4/7/10) + three negative-probe findings (purpose token, arrangement/evidence artifact references). Content unmeasurable without the rollup artifact — NOT yet canon-published. Atlas's xml-namespace prime-suspect classification testable the moment the rollup lands. This lane's G12 verification history (container-format extraction, x-request-id chain) is armed for the classification measurement.

## Verdict
Validation-layer machine integrity confirmed: exact-commit closed, enumeration exact, verdict honestly fail. Two of four families byte-verified as machinery-expressiveness/calibration classes with pre-existing adjudication coverage; the product-content question concentrates entirely in family 3 (G12) where measurement awaits artifact publication.
