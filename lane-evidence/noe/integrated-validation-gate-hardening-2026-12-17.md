# NOE — integrated-validation gate fail-open hardening (2026-12-17)

**Scope:** narrow machinery repair after Pluto `d5df9ca`/`cf9ccd9` residual review plus independent reproduction in this lane. This does not make the collector/certification complete; it closes specific evaluator fail-open classes in increment 1.

## Independent pre-fix reproduction

Using scratch packs against `51df60b` plus registry amendment `8b3182b`, each of these evaluated `conditional` with zero findings:

1. waiver expiry `not-a-date` — malformed expiry was never rejected;
2. waiver `decisionArtifactRef: {}` — object presence alone satisfied the malformed-ref check;
3. non-vacuity artifact refs not hash-bound — refs could be strings/unbound paths and were never recomputed.

Pluto independently reproduced overlapping and additional classes: unreadable positive-control witnesses, waiver of a failed probe whose positive control also failed, and unhashed machinery-defect disposition artifacts.

## Repair implemented

- Positive-control witness refs must be object refs with `path` + 64-hex `sha256` and are independently recomputed; unreadable/mismatched witness evidence fails closed.
- Any failed positive control is hard non-evidence, including when the probe itself failed; such a failure cannot be waived to `conditional`.
- `nonVacuity.artifactRefs` must be non-empty hash-bound object refs and are independently recomputed.
- Waiver expiry must be RFC3339; malformed expiry fails closed.
- Waiver decision artifact refs must be hash-bound object refs and are independently recomputed.
- Known machinery-defect disposition artifact refs must be hash-bound object refs and are independently recomputed.

## Validation at this branch

- `npx vitest run tests/unit/integrated-validation-gate.test.ts --reporter=dot`: **24/24 passed**.
- `npx tsc --noEmit`: exit 0.
- `npx eslint lib/integrated-validation-gate.ts tests/unit/integrated-validation-gate.test.ts`: exit 0.

## Remaining machinery gaps intentionally not closed here

- External authoritative candidate binding: the evaluator still proves internal pack consistency, not that the candidate SHA/tree equals a CTO-designated external pin. Certification wiring must supply/verify that externally or extend the evaluator input contract.
- Checkout cleanliness/full-history/branch/ancestry self-provenance fields are not yet schema-enforced.
- Machine registry/matrix drift checking remains needed.
- Collector/executor, CLI/CI binding, RC-G24 spine integration, and exact-candidate execution remain Release Tester increments.
