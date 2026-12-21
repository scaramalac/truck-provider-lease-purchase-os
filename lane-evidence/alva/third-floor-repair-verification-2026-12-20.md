# Third floor-repair verification — purchase-payment fixture constraint
**Date:** 2026-12-20 · **Lane:** alva · **Subject:** df1b16bf fixture-constraint repair

## Machine-verified claims
1. **"Not batch content" — CONFIRMED**: batch range fe27a455..c306d727 contains zero commits touching `tests/unit/purchase-payment-idempotency.test.ts` or `lib/lifecycle/purchase-payments.ts`. The floor incoherence is pre-existing, surfaced by first full heavy-validation execution — exactly what the heavy gate exists for.
2. **Zero product-byte diff persists**: df1b16bf changes only the test file; scripts/lib/db remain byte-identical to validation candidate 9f9123dc (git-object comparison, CRLF-immune).
3. **Non-vacuity static evidence**: seed creates the `Equipment Group LLC` legal entity in the primary org (seed.ts lines 94/260) and inserts in-house-financing purchase schedules (line 658 insert, lines 363/412 query in-house rows). The desc-ordering preference for in-house-financing schedules is preserved in the repaired query — the constraint excludes only under-provisioned orgs, so the EG journal path remains genuinely exercised where it can run at all. Dynamic non-vacuity confirmation belongs to the heavy-validation execution environment (3 passed reported there).
4. **Repair semantics correct on inspection**: `not ps.in_house_financing or exists (Equipment Group LLC entity)` — non-in-house schedules unaffected; in-house schedules admissible only where the EG entity exists. No weakening of the verdict path.

## Exact-commit tracking update
Post-candidate test-only repairs now TWO: 994b1e43 (ratchet reanchor) + df1b16bf (fixture constraint). Both zero-product-diff. The re-anchor path (validate once at post-repair bytes) remains exact-commit-clean; the revalidate-after-red path also remains available. Pin must cut only at/after green-validated bytes.
