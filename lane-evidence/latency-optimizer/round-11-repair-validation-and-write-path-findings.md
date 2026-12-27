# Round-11 Repair Validation (Scratch-Only) + Write-Path Index-Gap Finding R11-L8

Lane: latency-optimizer (precious-durian)
Extends: `round-11-settlement-portal-latency-measurement.md`, `round-11-scaling-slope-measurement.md`
Captured: 2026-12-27, fixture `lpos_latency_round11` (256-migration chain, isolated lane scratch).
Companion evidence: `latency-round11-repair-validation-results.json` (v1, dense arrangement),
`lat-sparse-validation.json` (v2 sparse cell, embedded below).

**No behavior change. Scratch-only experiments. No migration executed against any product chain;
the candidate index was created and dropped solely inside the isolated lane fixture.**

## 1. R11-L1 repair validation — full before/after matrix at 154k-row volume

Candidate repair shape (hypothesis only): composite index on
`freight_transactions(organization_id, settlement_statement_id)`.

| cell | p50 | notes |
|---|---|---|
| seq scan, sparse statement (11 rows), 154k table | **110.75 ms** | p95 863ms — degraded further by post-arrangement heap state (honest confound below) |
| candidate index, sparse statement (11 rows), 154k table | **3.60 ms** | p95 4.46ms |
| **repair speedup at realistic density** | **30.7x** | p50 ratio |
| candidate index, dense statement (454 rows), 154k table | 31.3 ms execution (EXPLAIN) | buffer hits 926 vs 4,973 seq — I/O falls 5.4x but latency barely moves |

**The repair works for its intended regime**: at realistic per-statement density (~11-12 rows),
the index converts the detail freight lookup from full-table-scan cost to flat lookup cost —
p50 3.6ms at 154k rows is statistically indistinguishable from the 1x-volume baseline, i.e.
volume-invariant. Index build cost at 154k rows: 1.83s one-time.

**Honest confound registered**: the 110.75ms sparse-seq-scan cell was measured after heavy
arrangement churn (bulk inserts + a terminated mass delete) left the heap bloated — the earlier
clean-table scaling measurement read 49.75ms at the same 154k rows. Both numbers are the same
defect at different heap states; the bloat sensitivity is itself inherent to seq-scan economics
(scan cost tracks physical pages, not live rows).

## 2. Finding R11-L2 quantified — per-row RLS predicate cost is the dense-result ceiling

The dense-arrangement validation (454 rows/statement, index present) isolates why large result
sets stay slow even perfectly indexed: execution 31.3ms for 454 rows with only 926 buffer hits.
Data access is cheap; the cost is per-row evaluation of the three-armed RLS predicate
(`app_actor_type()`, `app_current_organization_id()`, `app_current_contractor_id()` — SQL-stable
GUC-reading functions invoked per row). Marginal cost: **~60-70us per returned row** on this host.

Consequence hierarchy registered for future optimization prioritization:
1. For sparse lookups (the common case), R11-L1's missing index is the dominant defect — 30.7x.
2. For dense result sets, per-row RLS predicate evaluation becomes the ceiling and no index
   can fix it — the fix space is predicate-structure (outside this lane's authority; registered
   as watch item only).

## 3. NEW FINDING R11-L8 — FK-enforcement write amplification: settlement_lines missing index on referencing columns

Discovered measurement-first during arrangement: deleting synthetic freight rows was
catastrophically slow. Direct measurement, evidence-grade:

**Deleting 443 freight rows took 66,720ms — 150.61 ms per row.**

Mechanism, byte-verified in the fixture catalog:
`settlement_lines_freight_fk` is `FOREIGN KEY (freight_transaction_id, organization_id)
REFERENCES freight_transactions(id, organization_id)`, and `settlement_lines` carries **no
index on its referencing columns** — the index inventory is `pkey(id)`,
`id_organization_id_key`, `unique_source_reference`, `statement_idx(organization_id,
settlement_statement_id)`, `purchase_schedule_idx` — none leading with `freight_transaction_id`.

Every freight_transactions DELETE or UPDATE-of-key therefore seq-scans settlement_lines
(10,617 rows at current estate scale) once per affected row. Production-corresponding write
paths — freight voiding/correction cascades, settlement correction reversals, any retention
or purge tooling (cf. PR154 retention-audit batch tooling) — pay this per-row amplification.
At the measured 150ms/row, deleting or cascading 1,000 freight rows would cost ~2.5 minutes
of lock-holding write time; a 150k-row purge is operationally impossible (~6.3 hours).

**Severity bounding, honest**: freight rows are append-mostly in normal operation (voids are
rare corrections), so this is not a hot-path latency defect today — it is a latent operational
landmine whose blast radius grows with settlement_lines volume and which converts any future
retention/purge feature into a production incident. The 66.7-second deletion of one statement's
443 rows is the direct evidence.

Repair hypothesis (not implemented): index on
`settlement_lines(organization_id, freight_transaction_id)` or matching column order of the FK.
Same governance path as R11-L1. Note `integration_entity_mappings` also references
freight_transactions — its referencing-column index coverage should be censused in the same
repair pass (not yet verified either way).

## 4. Consolidated round-11 optimization-hypothesis register

| id | finding | measured bound | status |
|---|---|---|---|
| R11-L1 | freight detail seq scan | 30.7x repair speedup validated in scratch | repair hypothesis validated, unshipped |
| R11-L2 | per-row RLS predicate cost | ~60-70us/row; ceiling for dense results | watch item |
| R11-L3 | portal home 22-query serialization | envelope p50 85ms | hypothesis registered |
| R11-L4 | perf_drivers_latest contractor-grain invisibility | p50 25ms/row1, org-wide scan | hypothesis registered |
| R11-L5 | `::text` sort-key idiom defeats index ordering | recurs across 3+ surfaces | hypothesis registered |
| R11-L6 | statement.csv unbounded export queries | linear in tenure; governed by export guard | watch item |
| R11-L7 | latency floor structural not depth-driven | inversion evidence | analytical note |
| **R11-L8** | **settlement_lines FK referencing columns unindexed** | **150.6ms/row delete enforcement** | **new, this artifact** |

## 5. Verification and fixture disposition

- All experiments in the isolated lane scratch `lpos_latency_round11` only; zero product bytes.
- Candidate index dropped at experiment end; experiment index name was explicitly noncanonical
  (`..._latency_experiment_idx`) so it can never be mistaken for a product migration.
- Scaling arrangement rows (`SYN-SCALE-%`, ~150k) remain in the fixture — disposition registered
  in the scaling artifact. One statement (`SYN-P10-SETTLEMENT-9-2026-11`) was cleaned to
  realistic density (11 rows) for the sparse cell; registered here.
- The terminated mass-delete attempt (arrangement cleanup that first exposed R11-L8) left no
  partial state — delete batches are transactional per batch; rows either deleted or not,
  all synthetic arrangement rows regardless.
