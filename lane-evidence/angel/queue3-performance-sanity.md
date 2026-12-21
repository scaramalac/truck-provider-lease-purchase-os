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

## Re-measure 2026-12-16 — canonical tip2 substrate (ffe489a)

Tool: `scripts/frontend-performance-audit.ts` — same method, production build on `http://127.0.0.1:3100`
Data basis: `lpos_angel_tip2` — canonical seed at tip (30 contractors, 34 drivers, 5,632 score snapshots, 8 legal workflows, enriched `a35300a` settlement lineage); migrations through 0241
Output: `.frontend-performance/frontend-performance.json` (generated 2026-12-16T11:34:27Z, appVersion `tip2-ffe489a`)

| route | viewport/theme | prior (rebuild_47c9) | tip2 wallClock | DOMContentLoaded | load | >3s? |
|---|---|---|---|---|---|---|
| /dashboard | 1440 light | 12656ms | **11025ms** | 10501 | 10631 | YES |
| /dashboard | 390 dark | 8801ms | **3254ms** | 2734 | 2784 | YES |
| /profitability | 1440 light | 13397ms | **3845ms** | 1876 | 1879 | YES |
| /profitability | 390 dark | 11595ms | **3810ms** | 1512 | 1513 | YES |
| /equipment-financing | 1440 light | 7503ms | 2079ms | 1110 | 1130 | no |
| /equipment-financing | 390 dark | 6866ms | 1910ms | 1102 | 1102 | no |
| /legal-documents | 1440 light | 9488ms | 2350ms | 1363 | 1363 | no |
| /legal-documents | 390 dark | 5134ms | 2319ms | 1569 | 1569 | no |
| /settlements | 1440 light | 10382ms | **8681ms** | 8172 | 8174 | YES |
| /settlements | 390 dark | 9820ms | **7347ms** | 6839 | 6955 | YES |
| /portal | 1440 light | 6339ms | 1489ms | 628 | 677 | no |
| /portal | 390 dark | 5310ms | 963ms | 297 | 355 | no |

### Reading (tip2)

- **Verdict: FLAG persists but materially improved** — 5/12 measurements still >3s wall-clock (was 12/12). Best-case routes (`/portal`, `/equipment-financing`, `/legal-documents`) are now under the bar at 1–2.4s.
- Remaining heavy routes: `/settlements` (7.3–8.7s, worst sustained), `/profitability` (~3.8s), `/dashboard` (11.0s first-hit light / 3.25s dark).
- `/dashboard` 1440-light was the first navigation of the run and carries server cold-start (chunk compile + first SSR); the 3.25s dark-viewport re-measure of the same page is nearer steady-state but still marginally over the bar.
- `responseEnd`/`domContentLoaded` ≈ `wallClock` on the heavy routes → cost remains server-side render/query time, not client assets.
- Delta vs Dec 15 run is large (~2–6x faster on most routes) at comparable data scale; plausibly attributable to landed index/query work and fixture differences (rebuild_47c9 also carried simulate-lifecycle output: +5 contractors, 40 settlements). Same caveats as before: local Windows box, no CDN, junctioned node_modules — relative ordering is the signal; re-measure on deployed infra before blocker adjudication.
- `/settlements` and `/profitability` are the sustained hot spots; `/dashboard` needs a warm-cache repeat to separate cold-start from steady-state.
- Fixture note: owner/contractor `password_hash` on tip2 reset to a known local value to run the audit (synthetic; noted).

### Warm-repeat distribution 2026-12-16 (~12:00 UTC) — per pluto triage

Method: 5 repeated navigations per route after 1 explicit warm-up, fresh prod server on tip2 (same build `ffe489a`, warm second session). Metrics: `responseEnd` (server SSR completion) + wall-clock-to-load. Output: `.frontend-performance/warm-repeat.json`.

| route | median responseEnd | median wall | p95 responseEnd | p95 wall | >3s? |
|---|---|---|---|---|---|
| /settlements | **3364ms** | 3422ms | 3407ms | 3555ms | YES |
| /dashboard | 1015ms | 1085ms | 1302ms | 1330ms | no |
| /profitability | 509ms | 572ms | 784ms | 946ms | no |

- **`/settlements` confirmed as the sole sustained hotspot** — median `responseEnd` 3.36s ≈ wall 3.42s → ~3.3s is pure server-side time before the first byte lands client-side. Not cold-start (warm server), not networkidle artifact (responseEnd itself exceeds). Consistent with pluto's static signal: serial page queries + correction/classification candidates with correlated `approval_events` subqueries keyed by formatted `source_reference`. **This is the only route where a real optimization/ adjudication decision is owed.**
- `/dashboard` 11.0s cold first-hit confirmed as pollution: warm median 1.0s, p95 1.3s.
- `/profitability` 3.8s wall-clock confirmed as `networkidle` tail: document-ready ~0.5s warm. Pluto's metric-definition-artifact classification borne out empirically.
- Remaining caveat per pluto: no approved performance budget names a metric/threshold, so `>3s` is a flag not a binding gate (RC-G22 is evidence-only). This warm-repeat data is the required-evidence shape (median/p95, warm server, exact commit + fixture manifest) minus the budget itself.
