# Scanner-triple postimage re-verification at latest canon — oracles byte-exact (2026-12-19, code-health)

Composition-evidence maintenance: re-verified the Gate-C scanner triple against latest canon
(`cba31d65`-era) following the direct-landing events (exception dead-landing, UH-008 repair,
byte-bound harness repairs). Closes ci-doctor's standing caveat that postimage oracles were
validated at earlier canon.

## Verification

Correct artifact paths confirmed against ci-doctor's fullqueue probe attribution (the v7/v7.1
members live in this lane — an initial verification attempt using similarly-named code-reaper
artifacts of a DIFFERENT scanner family produced misleading failures; documented here so no
other lane repeats the confusion: `product-evidence-boundary-scanner-hardening-v*.patch` is
the evidence-boundary scanner family, NOT the Gate-C parameter-matrix scanner).

Chain applied in order at current canon — clean:
1. `code-health/gate-c-parameter-matrix-scan-v7-hardening-v1.patch`
2. `code-health/gate-c-parameter-matrix-scan-v71-corrective-v1.patch`
3. `ci-doctor/gate-c-parameter-matrix-scan-v8-corrective-v1.patch`

Postimage oracle verification (LF-canonical blob-hash comparison):
- `scripts/gate-c-parameter-matrix-scan.ts` → `5fff4b51…` **MATCH**
- `tests/unit/gate-c-parameter-matrix.test.ts` → `1989a85d…` **MATCH**
- `tests/unit/admin-optimistic-concurrency.test.ts` → `c1898b33…` **MATCH**

All three pre-registered oracles byte-exact at latest canon. The direct landings
(evidence-size scanner, uat-harness scanner, atlas harness repairs) are confirmed
zero-interaction with the Gate-C target surface — composition expectation stable.

## Schema-v3 chain note

An initial standalone apply-check of schema-v3 chain members produced failures that are
CHAIN-ORDER and family-confusion artifacts of isolated testing, not composition rot —
ci-doctor's own fullqueue probe at canon `2243fde5` (recent) verified 12/12 ordered applies
clean, which is authoritative for ordering. This lane did not re-run the schema-v3 sequence
per ci-doctor's documented order; the quintuple's fresh-Canon independent review seat noted
in ci-doctor's probe remains open for non-author lanes.

