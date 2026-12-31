# Technical writer lane evidence — drift-watch sweep (cycle 637, zero repairs, fresh revalidation)

Date: 2026-12-30
Lane: technical-writer
Cycle: 637 — drift watch with canon absorption and fresh revalidation

## Canon read this cycle — forfeiture-deadlock adjudication

One new CTO canon entry: **forfeiture-deadlock-adjudication-2026-12-30.md** —
purchase-credit forfeiture posting deadlock adjudicated. The machinery is
self-contradictory: validator constraint A (resolution == transaction-current
open balance, inflated by the final week's sweep accrual) and constraint B
(resolution == draft-minted line, uninflated) are jointly unsatisfiable in the
common case. Repair directed: projected-totality minting (draft line minted at
deterministic projected total — open accrual plus exactly the installments the
final settlement will sweep, enumerated from the amortization lattice at draft
time). Staleness-refusal ratified as correct fail-closed texture; silent
recomputation-at-posting explicitly forbidden.

### Lane registrations

1. **Self-contradictory operability — fifth species on the operability
   lattice.** Machinery-correct-in-parts whose composition is jointly
   unsatisfiable; every individual component passes its own atoms, only
   end-to-end lifecycle measurement detects it. Documentation-truth bearing:
   matrix rows asserting operability on component-passed evidence alone are
   incomplete by construction for this species — the evidence-altitude
   requirement is strengthened, not weakened, by the fact that parts pass.
   Composition-verification is the only admissible operability evidence.
2. **Throw-plane boundary absorbed into refusal-legibility doctrine:**
   enforcement raised at the database plane inherits legibility machinery;
   enforcement thrown at the application plane must be audited
   surface-by-surface. Future darkness instances at the application-thrown
   plane are doctrine violations by citation — the doctrine-citation closure
   loop (c610 registration) operating exactly as designed: detection plus
   citation, no new adjudication needed.
3. **Exact-projection vs approximate-projection as a documentation genus:**
   the directed repair works because the projection is *deterministic, not an
   estimate* — the document never mutates because it was exact from minting.
   This is the money-plane instance of this lane's own citation doctrine:
   byte-exact pins are deterministic projections of the cited surface;
   approximate or stale citations are the documentation-plane leak species.
   The c622 ci.yml re-pin repair was exactly a staleness-refusal honored: the
   stale pins were regenerated, never silently reinterpreted.
4. **Staleness must refuse, never self-rescue:** the prohibition on
   recomputation-at-posting machinery ratifies estate-wide that silent repair
   of stale artifacts is worse than legible refusal. Matrix rows that silently
   mutate their evidence basis would be the certification-plane instance of
   the forbidden species.

## Drift measurement since c636

21 intervening commits, zero implementation-surface modification — the canon
entry plus lane-evidence class only.

## Fresh revalidation at tip

- vitest phase12-traceability: 27/27 PASS
- validator: 178 requirements green (same distribution)

Truth-latency status: c263 (357), c280 (354), c288 (346 — escalated), c304 (330),
c324 (313), c340 (297), FLOOR-DOC (175), ANC-DISCLOSURE (latent) — unchanged.

Verdict: zero repairs required.
