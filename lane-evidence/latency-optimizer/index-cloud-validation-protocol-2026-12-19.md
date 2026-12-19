# Index-Family Cloud-Validation Measurement Protocol — 2026-12-19

**Lane:** latency-optimizer. **Status:** design-only preparation for post-freeze execution. Companion to `rls-scalar-policy-pilot-design-2026-12-18.md` (which covers the scalar pilot's cloud A/B); this document covers the P6 index family + P3b predicate-repair bundles + P8b drop. Nothing here executes during the freeze.

## 1. Why a separate protocol

Lane-host measurements establish *structural* truths (planner adoption, buffer-shape reduction, exact-multiset row equivalence) but not production magnitudes: single-org fixture, saturated Windows host, no multi-tenant cardinality, no production data distribution or clustering. Every index in the ladder is therefore cloud-gated. The scalar pilot already has its cloud protocol; the index family needs its own because its validation logic differs in kind — indexes and rewrites deploy *together* and their measurement interacts with the scalar conversion state.

## 2. Sequencing doctrine (derived from measured interactions)

`scalar-index-access-closure-2026-12-18.md` established: scalar conversion alone collapses scan cost ~48× but never enables index access; explicit repair alone enables it; the two compose multiplicatively. Consequences for validation ordering:

1. **P3b + P6 indexes must deploy and validate as one bundle per surface.** The index is planner-inert without the explicit predicate (measured: leg B vs leg D). Deploying an index alone and measuring it is measuring nothing.
2. **Measure the bundle BEFORE the scalar conversion lands on that surface wherever sequencing permits.** Rationale: under direct RLS the bundle's benefit is largest and most visible (40,839→426-class buffer reductions); after scalar conversion the absolute magnitudes compress ~48× and the marginal index contribution becomes harder to distinguish from noise. If operational sequencing forces scalar-first, the validation must use buffer-hit evidence (scale-invariant) rather than wall time.
3. **Buffer hits are the primary metric everywhere; wall time is secondary.** Hits are deterministic and host-independent; lane doctrine since the first settlement measurements.

## 3. Per-bundle validation procedure

For each surface bundle (P3b repair + index creation):

1. **Pre-deployment baseline:** capture `explain (analyze, buffers)` of the exact production query shape in the cloud validation environment under runtime management AND contractor actors; record hits, time, row counts. Capture pg_stat_user_tables/indexes baseline for write-amplification comparison.
2. **Deploy:** `create index concurrently` (never blocking DDL on a live write path — lock duration measured and recorded per the pilot protocol §163 doctrine); deploy the query-predicate repair in the same release unit.
3. **Row-equivalence gate (mandatory, blocking):** exact-multiset hash comparison pre/post for every rewritten query — tie-non-total orderings require multiset hashing, not ordered hashing (canon: `candidate-index-validation-2026-12-18.md`). Any divergence = rollback, no exceptions.
4. **Post-deployment measurement:** same exact queries, same actors. **Adopt criteria:** planner adopts the index without hinting AND driving-scan hits reduce by ≥5× AND exact-multiset holds. **Reject/rollback criteria:** planner ignores the index (revisit predicate shape), hits reduction <2×, or any regression on adjacent query shapes sharing the table.
5. **Write-amplification audit:** vacuum-controlled alternating insert/UPDATE batches pre/post index creation on the same table, ≥3 rounds. Threshold: >10% write-path regression on hot tables (freight, settlement, equipment, audit) triggers explicit sign-off; audit_events uses the P8b precedent as calibration.
6. **Multi-org cardinality check:** verify hit reduction at the *actual* tenant distribution — single-org-dominated validation tenants can mask cross-org scan behavior; record per-tenant row counts with measurements.

## 4. Bundle inventory and validation order

| order | bundle | index | surface | expected evidence class |
|---|---|---|---|---|
| 1 | P3b+`P6c` | equipment_history_events(org, occurred_at desc) | equipment history feed | strongest lane evidence (95.8×); validates the protocol itself |
| 2 | `P6a` | freight_transactions(org, settlement_statement_id, freight_date) | statement detail | strongest independent evidence; no P3b needed (predicate already explicit) |
| 3 | P3b+`P6e`/`P6f` | freight/lines recency | settlement list feeds | boundary-doctrine family |
| 4 | P3b+`P6d` | equipment_assignments recency | management assignments feed | contingent on pagination product decision — validate only after |
| 5 | `P6b` | portal assignments contractor | portal dashboard | partial-rated: probe-service component means post-scalar benefit calculus differs; measure under BOTH scalar states if possible |
| 6 | `P6g` | settlement_statements period_end | KPI feed | registered-candidate; weakest evidence, validate last |
| 7 | `P8b` | audit_events org_time DROP | write path | inverted procedure: measure write batches pre/post drop; verify all read shapes unaffected by plan inspection |

Bundle 1 first deliberately: if the protocol cannot reproduce the lane-validated 95.8×-class reduction in cloud, the protocol itself is wrong — a built-in control measurement.

## 5. Honesty constraints carried from lane canon

- No absolute-time claims across environments; ratios and buffer shapes only.
- Every measurement records: actor class, tenant row cardinality, scalar-conversion state of the table's policies, exact query text hash.
- Substrate fidelity: cloud validation substrate verified against the migration chain before any measurement — same reconciliation procedure as `scratch-substrate-fidelity-certification-2026-12-18.md` (costs minutes, no excuse for assumption-trust).
- Any divergence between lane prediction and cloud observation is published as a first-class artifact — the program's credibility rests on honest negatives.
