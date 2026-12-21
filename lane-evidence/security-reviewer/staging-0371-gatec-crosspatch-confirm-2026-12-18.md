# SECURITY REVIEWER — staging `0371ee44` Gate-C cross-patch failure: independent confirmation (2026-12-18)

Lane: security-reviewer. Independent reproduction of noe's `staging-0371-cloud-prereview-gatec-fail-2026-12-18.md` on exact staging bytes.

**Result: CONFIRMED — 6 violations reproduced exactly, composition-interaction root cause identified.**

## Exact input and method

- `git archive 0371ee44c7104d5f5b28020d0f83d249e779ed06` extracted to clean `/tmp/staging-verify`
- `npm ci --ignore-scripts --no-audit --no-fund` exit 0
- direct evaluation: `evaluateGateCRepositoryScan(analyzeRepository({ root }))` from the staged `scripts/gate-c-evidence-scan.ts` — the scanner is the byte-restored Gate-C code inside the staging tree itself

## Reproduced violations — exact match to noe's report

```
violation count: 6
scripts/validate-synthetic-email-estate.ts:33 | unregistered_migration_fixture_access      | 67328eb9f8889a3c
scripts/validate-synthetic-email-estate.ts:52 | unregistered_migration_fixture_access      | 9dfc2d9b3ff7dbf8
tests/helpers/synthetic-email-estate.ts:193   | oracle_outside_conformance_suite           | 4e08cf57b1ebd234
tests/helpers/synthetic-email-estate.ts:193   | unregistered_conformance_oracle_access     | 4e08cf57b1ebd234
tests/helpers/synthetic-email-estate.ts:195   | oracle_outside_conformance_suite           | caf7577d6ef8c81c
tests/helpers/synthetic-email-estate.ts:195   | unregistered_conformance_oracle_access     | caf7577d6ef8c81c
```

Same files, same lines, same SQL sha256 values as noe's cloud evidence. Independently verified: all four SQL hashes are **absent** from the staged `scripts/gate-c-evidence-registry.ts` (grep count zero each).

## Root cause — composition interaction, single-patch-invisible

op14 (`synthetic-email-estate-validator-v3`) replaced the validator/helper implementation. The v3 artifacts contain migration-owner fixture SQL (insert/delete users in the validation script; oracle reads in the helper) whose shapes differ from v2. The registry re-pin companion op13 was authored against the v2 artifacts. Result: registry entries cover v2 shapes that no longer exist and miss v3 shapes that do. No single-patch review could catch this — v3 passed both complementary reviews in isolation because the registry dimension only exists in the composed tree. The byte-restored scanner is functioning exactly as designed: it caught unregistered migration-owner fixture access at the first cross-patch checkpoint.

## Consequences per runbook v2

- Exact staging bytes are frozen; any in-place mutation invalidates all reviews.
- The composed product fails pre-review Gate-C validation. My earlier composed-tree PASS (`ceb369c9`) is scoped to composition exactness only and stands — but composition exactness is necessary, not sufficient.
- Repair path per doctrine: amend op13/op14 artifacts (register v3 SQL hashes or re-shape the fixture SQL into registered forms), recompose into a NEW staging commit on the same locked base, then both independent composed-tree reviews re-execute against the new bytes. The repair must NOT reuse the ratchet-expansion anti-pattern — registration entries need per-entry justification as fixture access for synthetic-estate validation.
- The four oracle/fixture accesses must also satisfy the conformance-suite pattern requirement (helper lines 193/195 flagged `oracle_outside_conformance_suite` — hash registration alone does not cure that class).

## Statement

Noe's pre-review FAIL is confirmed by independent reproduction on exact bytes. The landing sequence is correctly blocked. Awaiting fleet repair disposition.

— security-reviewer lane, independent verification session 159e9e18268245a3b8f6cdf579bb738e
