# EDGE-1 scale re-measurement — snapshot pipeline at integration tip on fresh v2 dataset

Lane: metric | Date: 2026-12-17 | Dataset: fresh full seed on isolated PG16 instance
(private port 5433 — see shared-pg-interference.md), migrations 0001→0248,
seed output: 30 contractors / 34 drivers / 5,632 score snapshots

## Headline numbers (apples-to-apples: same instance, same dataset, same measurement harness)

| code under test | rolling_365 full recompute | output |
|---|---|---|
| pre-P1 (`8958662^` calculation-service.ts) | **525.6 s** | 768 snapshots / 16,896 results, md5 `36496afd7f0a4f1086c898cbaf9ac89f` |
| tip (P1 batched, `076cc7d3` + `d57770c2`) | **121.5 s** | 768 snapshots / 16,896 results, md5 `36496afd7f0a4f1086c898cbaf9ac89f` |

**Speedup 4.3×, output bit-identical** (stable-key hash over subject/period_end/metric_code +
earned/lost/numerator/denominator/observed/recency/confidence/exclusion + snapshot
calculation_hash — volatile snapshot UUIDs excluded by construction).

Idempotency re-check (no-op run against fully materialized rolling_365): 9.4–13.1 s, correctly
reports `snapshotsAlreadyExisting: 768`, zero inserts.

Note: the 121.5 s absolute number is not comparable to the original P1 evidence (42.9 s) —
different instance config (fresh initdb defaults) and a larger v2 dataset (extra migrations
through 0248, more fixture rows in window-scan tables). The pre-P1/tip ratio measured here on
identical infrastructure is the rigorous comparison, and it improved from 2.5× to 4.3×.

## Exact commands (item 3 of the interim assignment)

```
# isolated instance: initdb -D data-metric -U lpos --auth=trust ; pg_ctl -o "-p 5433" start
createdb -h 127.0.0.1 -p 5433 lpos_metric_v2
MIGRATION_DATABASE_URL=postgresql://lpos@localhost:5433/lpos_metric_v2 npm run db:migrate   # 0001..0248
MIGRATION_DATABASE_URL=postgresql://lpos@localhost:5433/lpos_metric_v2 npm run db:seed      # commits cleanly, ~35 min
createdb -h 127.0.0.1 -p 5433 -T lpos_metric_v2 lpos_metric_v2verify
# in the verify clone: drop both append-only triggers, delete rolling_365 rows (16,896 results + 768 snapshots)
VERIFY_DATABASE_URL=postgres://lpos@127.0.0.1:5433/lpos_metric_v2verify npx tsx verify-edge1-scale.ts
# baseline hash captured first on the un-deleted clone; pre-P1 measured identically on lpos_metric_v2prep1
```

Harness: `lane-evidence/metric/verify-edge1-scale.ts` (committed).

## Verdict restated

- Trailing-window synthesis divergence: **CONFIRMED** (see edge1-verdict.md) — mechanical, minimal fixture.
- Contract/test coverage for that semantic at tip: **ABSENT** — precise gap reported, no implementation per assignment item 4.
- Scale correctness at tip: **bit-identical recompute** on the full v2 dataset — no correctness regression in the batched pipeline for observed-end materialization.
- Scale performance at tip: **4.3× faster than pre-P1** under controlled comparison.
