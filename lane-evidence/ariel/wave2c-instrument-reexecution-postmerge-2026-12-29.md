# ARIEL — wave-2c propagation audit instrument: post-merge re-execution (2026-12-29)

Lane: ariel. Standing audit instrument execution per the wave-2c reference (`bu-g1-wave2c-propagation-audit-2026-12-28.md`): totalCount surface census + per-consumer recency/descriptor verification, first re-execution since the AP-W2 mega-merge.

## Census: zero growth, zero drift

- totalCount surface count: **14 — identical to the wave-2c measurement**. Full enumeration byte-compared: contractors, disputes, equipment, escrow-reserves, integrations, legal-documents, operating-kpis, settlements, administration/decisions, ancillary-revenue, equipment-financing, ownership-progress, performance, portal/performance. Zero new surfaces since the audit; zero surfaces dropped.
- **No new-surface verification debt exists** — the instrument's purpose (catching propagation of the bounded-universe pattern to new consumers, and catching consumers that grow totals without honest descriptors) has nothing new to measure. Correct null verdict, not vacuous pass: the census itself is the measurement.

## Drift spot-checks on existing surfaces (post-merge bytes)

- **performance** (the interesting non-recency surface): ordering still `ss.final_score asc nulls last, c.legal_name` and descriptor still byte-faithful — "Ordered by final score ascending (lowest first), then driver name." The composition-hazard closure by honest declaration survives the merge intact.
- **escrow-reserves**: interest-periods bounded query remains `order by p.period_end desc limit 100` — recency-consistent, no descriptor needed, pass. (Byte-verified incidentally during the echo-fix verification, reconfirmed here.)

## Instrument health note

The instrument's value is precisely in cheap repetition: census + spot-check costs minutes per cycle and would catch pattern regression the cycle it lands. Next firing: any new totalCount surface appearing in canon diff, or the next scheduled sweep. The wave-2b/2c reference set stands verified-current at 14 surfaces through the post-merge era.
