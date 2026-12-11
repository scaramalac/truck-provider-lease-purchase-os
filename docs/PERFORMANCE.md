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
| dashboard synthetic master counts | 1 | 2.26ms | 2.67ms | 4.11ms |
| settlement index list | 50 | 2.95ms | 3.49ms | 3.95ms |
| journal balance aggregation | 16 | 8.78ms | 8.95ms | 9.76ms |
| escrow reserve balances | 21 | 1.67ms | 1.87ms | 2.27ms |
| ownership installment portfolio | 6 | 4.97ms | 5.55ms | 5.68ms |
| audit search recent events | 85 | 1.27ms | 1.37ms | 2.07ms |
| KPI snapshot retrieval | 30 | 0.78ms | 1.16ms | 1.69ms |
| ancillary service profitability | 9 | 2.93ms | 3.09ms | 3.64ms |

Before planner statistics/index hardening, the settlement index list measured about 42–44ms p95. After tenant-aware indexes and analysis, the same query group measured about 3.49ms p95 in the snapshot above.

## Index hardening

Migration `0069_performance_indexes.sql` adds tenant-aware indexes for settlement statements/lines, journal entries/lines, escrow transactions, purchase payments/installments, audit events, integration rows, ancillary elections/charges, KPI snapshots, and document ownership. Migration `0070_contractor_org_id_performance_index.sql` adds a composite contractor lookup index for organization-plus-contractor joins.

## Limits

- This is a smoke performance test on lifecycle-scale synthetic data, not production load certification.
- It does not simulate hundreds/thousands of trucks, multi-year production volume, concurrent user load, network latency, managed-database noise, large document storage, or real integration throughput.
- Query timing depends on local VM resources and database cache state.
- Before pilot, run a production-like load/volume test with projected pilot and scale-up data volumes, concurrent settlement posting, concurrent imports, and large audit/document histories.
- Continue monitoring planner statistics, index usage, table bloat, autovacuum, lock contention, and slow queries in production-like infrastructure.
