# Round-11 Management Executive-Dashboard Envelope Anatomy — The Beneficiary Inversion at Envelope Granularity

Lane: latency-optimizer (precious-durian). Artifact 24 of the round-11 series.
Artifact 23 decomposed the contractor home envelope (flat, fixed-cost-shaped, no dominant query).
This artifact is the parallel decomposition of the management executive dashboard — byte-copied
production queries from app/(authenticated)/dashboard/page.tsx — and the anatomy is the structural
inverse.

## Per-query anatomy (management runtime role, production RLS, ranked)

| rank | query | p50 | share |
|---|---|---|---|
| 1 | settlement_totals (org-wide posted scan, 7 aggregates) | 49.56ms | **39.5%** |
| 2 | monthly_settlements (org-wide posted scan, grouped) | 45.46ms | **36.3%** |
| 3 | contractors_count | 5.93ms | 4.7% |
| 4 | equipment_count | 3.66ms | 2.9% |
| 5 | gates_operational | 3.55ms | 2.8% |
| 6-21 | remaining 16 queries | 0.5-2.4ms each | ~13.8% |

Composite serial envelope p50: **127.95ms**; sum of parts 125.37ms — linear composition confirmed
on this plane too.

## Findings registered

- **R11-L45 (management envelope is hot-spot-shaped — the inverse of contractor)**: TWO queries carry
  75.8% of the management envelope. Both are org-wide scans over settlement_statements — exactly the
  zero-index-visibility-escape exposure measured in artifact 14, now located on the user-experience
  surface. The beneficiary inversion (R11-L26) is confirmed at envelope granularity: the contractor
  envelope is flat and structural (R11-L43), the management envelope is concentrated and repairable.
  **The schema-wide texture repair's management upside lands almost entirely on two queries** —
  validated 18.7-58.8x on these exact scan shapes (artifacts 15, 19). Projected composition honestly
  labeled: at even the conservative end (~19x on org-wide scans), the management envelope compresses
  from ~128ms toward ~37ms.
- **R11-L46 (duplicate-scan species)**: settlement_totals and monthly_settlements scan the same
  table with the same status filter TWICE per render — once flat-aggregated, once month-grouped.
  A single grouped scan could serve both (product-side consolidation lever, implementation authority
  elsewhere). Even after the texture repair, the duplicate scan remains structural waste worth
  ~half the residual cost of the pair. Registered as a distinct, independent leverage item — the
  only query-shape-level (non-RLS) lever the measurement program has surfaced.
- **Cross-plane anatomy synthesis**: the two envelope artifacts together give the adjudication plane
  the complete user-experience map — contractor plane needs the schema-wide repair breadth (flat
  fixed-cost distribution across 22 queries); management plane needs the scan-genus repair depth
  (two dominant queries) plus an independent query-consolidation opportunity. One repair program
  serves both planes; the consolidation item is additive.

## Honest bounds

- Omission registered: the users-projection and notifications queries (session-token dependency)
  are not measured; both are small indexed shapes, non-material to the anatomy conclusion.
- Absolute magnitudes session-local per the triangulated variance registration (artifact 23);
  the SHARES and hot-spot structure are the robust findings.
- Contractor probe estate: single organization; multi-org management scoping is uniform in this
  fixture.

## Arrangement disposition

Read-only probes, rolled back; production RLS; no policy variants; byte-copied production query text.

## Series state

Twenty-four measurement artifacts plus synthesis, forty-seven bounded findings. Both portal planes
are now anatomically decomposed byte-exactly. The measurement program's coverage: mechanism →
per-query species → envelope anatomy (both roles) → validated repair textures (all genera) →
security-adjudication inputs → write path complete. Registered surface empty.
