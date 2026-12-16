# [ANGEL] Queue Item 3 — Performance Sanity Evidence

Tool: `scripts/frontend-performance-audit.ts` (production build on `http://127.0.0.1:3100`, Chromium navigation + resource timing after auth)
Data basis: seeded `lpos_rebuild_47c9` — 35 contractors, 30-vehicle perf fleet, 5,632 score snapshots, plus simulate-lifecycle output (5 more contractors, 40 settlements)
Output: `.frontend-performance/frontend-performance.json` (generated 2026-12-16T00:08:56Z)

## Verdict: FLAG — all 12 route render measurements exceed the 3s interactive bar

| route | viewport/theme | wallClock | DOMContentLoaded | load |
|---|---|---|---|---|
| /dashboard | 1440 light | **12656ms** | 12096 | 12276 |
| /dashboard | 390 dark | **8801ms** | 8261 | 8355 |
| /profitability | 1440 light | **13397ms** | 11298 | 11299 |
| /profitability | 390 dark | **11595ms** | 9205 | 9205 |
| /equipment-financing | 1440 light | 7503ms | 6947 | 7091 |
| /equipment-financing | 390 dark | 6866ms | 6292 | 6440 |
| /legal-documents | 1440 light | 9488ms | 6776 | 7056 |
| /legal-documents | 390 dark | 5134ms | 4219 | 4220 |
| /settlements | 1440 light | 10382ms | 9740 | 9741 |
| /settlements | 390 dark | 9820ms | 9266 | 9446 |
| /portal | 1440 light | 6339ms | 6160 | 6171 |
| /portal | 390 dark | 5310ms | 5218 | 5219 |

## Reading

- Worst: `/profitability` (~12–13s) and `/dashboard` (~9–13s) — the heaviest SSR pages under fleet-scale synthetic data. Even best-case `/legal-documents` mobile is >5s.
- `domContentLoaded` ≈ `load` ≈ `wallClock` → the cost is server-side render/query time, not client assets (transfer ~0 for repeat chunks).
- Caveats for adjudication: local Windows box, shared node_modules via junction, no CDN/edge cache, and cold-cache first hits; absolute numbers are pessimistic vs deployed infra, but the relative ordering (heavy analytic routes ≫ portal) is the signal. Recommend re-measuring on the deployed environment before treating as a blocker — but the >3s flag stands on every measurement.
- Note these are SSR renders under the seeded data volume; if the deployed site shows similar numbers, `/profitability` and `/dashboard` need query/index work or progressive loading.
