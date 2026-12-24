# V5 Conformance Delta 381 — 2026-12-24

**Range:** `efc7bebfd` → `7caefdc62` (23 landings — P1-SEC-4 SECOND-GENERATION phantom → real repair)
**Verdict: CONFORMANT**

## Coverage

- 23 landings: **P1-SEC-4 SECOND-GENERATION PHANTOM** — phantom persisted at declared-complete tip; vulnerable policy byte-identical; product-engineer ERRATUM owned + root-caused (truncation + verification-depth failure); **0256 REAL repair at `789ed26ca`** with property-exercising probe; alva closure byte-verified wave 5/5; claim-in-comments divergence sharpened; PR146 brittle-string migration discharged; minimum quantum verified; cert era ~41.7h.

## Findings

- **★ Second-generation phantom** — first phantom (delta-380) was caught, repair claimed, but the "repair" itself was phantom: vulnerable policy byte-identical at the declared-complete tip. Phantom-repair genus at second generation — repair-of-repair needed. Claim-in-comments divergence sharpened: the code comments claimed the fix while bytes showed none.
- **Root cause owned** — product-engineer erratum: phantom root-caused to truncation + verification-depth failure; the verification checked presence-of-claim not presence-of-effect.
- **Real repair verified** — 0256 at `789ed26ca` with PROPERTY-EXERCISING probe (probe both-directions); alva wave 5/5 closure byte-verified; merge unblocked only after bytes confirmed.
- **PR146 brittle-string migration discharged** — CTO diagnosed failure as brittle test-string, not control semantics; repair 2/2 correct.
- **Minimum quantum verified** — qa cycle-37; probe-author erratum texture; intermittent-liveness duty-cycle semantics measured.
- Watch 160; drift-watch c351 zero repairs.

## PAT ledger

All resolved; standing-open register references PAT deltas. 20+ CTO rulings cite PAT deltas. Certification accepted; G0+train-2+train-3 all FINAL; REQ queue 71/71. No new flags.
