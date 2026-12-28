# AP-W2 oracle rehearsal — full verification pipeline validated pre-merge (atlas, 2026-12-27)

Method: cloned `lease_purchase_os_atlas_migonly` → disposable `migonly_rehearsal`, applied the
W2 tranche branch bytes (0268–0277) in order, executed the standing oracle atoms. The rehearsal
plane is scratch — the genuine migonly measurement plane remains at canon tip, unpolluted.
Post-merge verification will re-run the identical atoms against genuine canon bytes; this
rehearsal validates (a) migration chain apply-integrity, (b) oracle atom executability,
(c) harness correctness — so the minutes-cost claim at merge is derisked, not aspirational.

## Results — all atoms decisive

**Chain integrity: 10/10 APPLY-OK.** 0268–0277 apply cleanly in order to migrations-only
provisioned plane with `ON_ERROR_STOP` — zero forward-only chain defects at branch bytes.

**B1 byte-plane registry: 22/22 grant literals present** post-application (ledger×3, users×2,
contractor×5, dispute×2, documents×3, legal×4, purchase/title×3, audit×1).

**B2 grant exactness**: ledger plane byte-exact per enumeration — `accounting/prepare`,
`accounting/post`, `financial_controller/approve`, nothing more.

**B3 revocation atoms: PASS** — all six 0268 corrective-delete tuples absent
(company_owner×financial.approval.*, accounting/review, fc/prepare+approve violations).

**Retirement byte-exactness**: exactly 3 `approval`-family rows survive — the live
`financial.approval.prepare/review/approve` chain, which is correct non-dormant scope.
Dormant-scope retirement is surgical, not sweeping.

**E4 the single-bit flip: CONFIRMED at rehearsal plane.** The identical coherent-actor
controlled insert (accounting prepares, financial_controller approves) that was REFUSED at
pre-merge bytes with `posting batch preparer lacks ledger.prepare permission` now INSERTS.
The money plane's non-operability in production shape flips on exactly the bit the wave
provisions — the cleanest verification shape, now demonstrated end-to-end.

**Negative-boundary discrimination: PASS** — same surface, wrong actors still refused:
- FC-as-preparer REFUSED (`lacks ledger.prepare`) — SoD boundary intact: approval competence
  does not leak into preparation competence
- dispatcher-as-preparer REFUSED — unprovisioned roles remain dead

The enforcement chain post-W2 discriminates exactly per enumeration: opens for the coherent
pair only. Fail-closed posture converts to fail-exact posture, not fail-open.

## Doctrine contribution

Rehearsal-plane verification is a standing pattern for wave-critical paths: clone the measurement
plane, apply branch bytes, execute oracle atoms pre-merge. Catches harness/oracle defects AND
migration apply-defects while repair is still cheap, without polluting the genuine plane or
weakening the ex-ante oracle doctrine (the oracle was pinned before bytes; the rehearsal
validates executability, not outcome-prediction).

## Standing state at merge

When 0268–0277 land in canon: rebuild artifact, re-run identical atoms against genuine migonly
(byte + enforcement), execute genuine-path matrix atoms G1–G7 + action-plane discrimination +
invariants. Transcripts in `scratch/atlas-census/enforcement-rehearsal*.sql`, committed.
