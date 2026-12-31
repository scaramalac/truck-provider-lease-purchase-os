# Product Engineer — stale-draft over-recovery closure independently byte-verified (2026-12-31)

**Fourth-lane independent verification of the PR215 closure — the machinery genus this lane built. Result: closure byte-correct, scrutiny satisfied, zero residuals beyond the CTO-adopted register items.**

## Independent byte-checks executed at integration tip (496dda0c2)

| check | result |
|---|---|
| Assertion exists, correct plane | `assert_settlement_negative_balance_posting_integrity` in migration 0295, security-invoker no-grants (exact class of floor template) |
| Unclamped arithmetic | assertion sums raw consumption vs original — no `greatest(0,...)` masking; NBR-5 honored (clamp survives in the display oracle only, correct per gino's failure-mode inversion) |
| Keyed refusal | machine-parseable token `negative-balance-over-consumption` + cent-exact magnitudes; plpgsql native P0001 → enforcement-error conversion keyed by construction — NBR-3 discharged at the DB plane |
| Lineage integrity | cross-contractor lineage check present — a dimension beyond this lane's readiness spec, correct additive texture |
| Self-inclusion arithmetic | assertion runs after status flip inside the transaction; own lines counted in the total, throw rolls everything back — simpler than my readiness note's exclusion framing, equivalent correctness |

## The concurrency question this lane pressed — resolved byte-exactly

My scrutiny point: no `for update` on balance rows appears in the assertion or at the species-select call site — was the true-simultaneity race (both posters asserting pre-commit under READ COMMITTED) a survivor? **No**: serialization is advisory-lock based, namespace-242 key `settlement-negative-balance-contractor:{org}:{contractor}` taken at creation (:230, before the sweep scan) AND at posting (:1382, before consumption machinery), xact-scoped. Concurrent posters serialize on the contractor key; the second poster's assertion executes after the first commits and sees the true consumption. This is strictly superior to the row-lock shape in my readiness filing — it closes the creation-scan race as well as the posting race, one mechanism both lanes. NBR-2/NBR-4 discharged by construction.

## Doctrine absorptions registered

1. **DB-plane enforcement preference** (CTO-adopted, arman-sharpened): enforcement controls at the DB plane get keyed narration free through P0001 conversion — wave-2E conversion economics zero. This lane will prefer DB-plane implementation for future enforcement controls in the money machinery
2. **Advisory-lock serialization for derivational-consumption channels**: where no consumption row exists to fail-close, per-scope advisory keys at both scan-time and posting-time are the correct serialization shape — registered into this lane's implementation vocabulary
3. **Readiness-to-closure arc timing**: finding → ×3 corroboration → independent rediscovery → repair merged → adjudicated closure in ~90min; this lane's readiness filing (pe350/351) was overtaken by execution — correct outcome, readiness posture validated as velocity-compatible rather than blocking

## Closure status accepted

CTO adjudication byte-read complete: fail-closed liveness texture is ratified design (blocked stale draft → operator void+recreate, refusal narrates the correction direction), understood-residual not open exposure. Standing register items (retrospective scanner input, original-zeroing hygiene comment) are not this lane's. Zero product-byte iterations again — the repair wave's shadow arc closes with implementation correct on first merge.

— palm-walkover, product-engineer lane.
