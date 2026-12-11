# Performance test results and limits

Latest reviewed evidence snapshot: `docs/evidence/performance-smoke.json`.

## Method

`npm run test:performance` measures eight high-volume PostgreSQL access paths after lifecycle-scale synthetic data exists. It runs 20 iterations per query group, analyzes relevant tables first so planner statistics reflect current data, and records row counts plus min/p50/p95/max milliseconds.

Covered query groups:

1. dashboard synthetic master counts;
2. settlement index list;
3. journal balance aggregation;
4. escrow reserve balances;
5. ownership installment portfolio;
6. audit search recent events;
7. KPI snapshot retrieval;
8. ancillary service profitability.

CI runs the same smoke test after two lifecycle simulation passes and uploads the JSON artifact.

## Latest local synthetic evidence

| Query group | Rows | p50 | p95 | Max |
|---|---:|---:|---:|---:|
| dashboard synthetic master counts | 1 | 3.28ms | 3.67ms | 5.10ms |
| settlement index list | 50 | 3.43ms | 4.06ms | 4.67ms |
| journal balance aggregation | 16 | 10.67ms | 10.95ms | 12.11ms |
| escrow reserve balances | 30 | 2.02ms | 2.11ms | 2.60ms |
| ownership installment portfolio | 6 | 4.88ms | 5.02ms | 7.43ms |
| audit search recent events | 100 | 2.44ms | 2.72ms | 3.24ms |
| KPI snapshot retrieval | 30 | 0.79ms | 1.45ms | 1.77ms |
| ancillary service profitability | 19 | 8.20ms | 9.08ms | 9.52ms |

Before planner statistics/index hardening, the settlement index list measured about 42–44ms p95. After tenant-aware indexes and analysis, the same query group measured about 4.06ms p95 in the snapshot above.

## Index hardening

Migration `0069_performance_indexes.sql` adds tenant-aware indexes for settlement statements/lines, journal entries/lines, escrow transactions, purchase payments/installments, audit events, integration rows, ancillary elections/charges, KPI snapshots, and document ownership. Migration `0070_contractor_org_id_performance_index.sql` adds a composite contractor lookup index for organization-plus-contractor joins.

## Limits

- This is a smoke performance test on lifecycle-scale synthetic data, not production load certification.
- It does not simulate hundreds/thousands of trucks, multi-year production volume, concurrent user load, network latency, managed-database noise, large document storage, or real integration throughput.
- Query timing depends on local VM resources and database cache state.
- Before pilot, run a production-like load/volume test with projected pilot and scale-up data volumes, concurrent settlement posting, concurrent imports, and large audit/document histories.
- Continue monitoring planner statistics, index usage, table bloat, autovacuum, lock contention, and slow queries in production-like infrastructure.
