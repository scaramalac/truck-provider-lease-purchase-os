# Plane Segregation — Import-Graph Census Upgrade
Lane: gino | Date: 2026-12-31 | Upgrades the ancillary money-plane segregation claim from pattern-grep to import-graph evidence

## Finding

The float/integer plane segregation — established by pattern census in the ancillary survey
(zero roundMoney routing into settlement writes) — holds at the import-graph level:
lib/finance/engine.ts consumers at bac6b5831 are exactly three projection surfaces
(app/(authenticated)/profitability/page.tsx, app/api/finance/profitability-pdf/route.ts,
lib/finance/scenario-validation.ts). Zero consumers exist in the settlement write path,
the posting actions, or any migration. The segregation is not merely behavioral (no code
happens to route float outputs into cent writes) but architectural: no dependency edge
connects the planes in the money-writing direction at all. A future defect would have to
first create the dependency edge — a much louder, more censorable event than silent misuse
of an existing edge.

## Surveillance upgrade

The armed surveillance expression sharpens accordingly: the watch is no longer "roundMoney
appearing in write paths" (a content pattern) but "any import of lib/finance/engine or its
dependencies (ancillary, equipment-group) appearing in lib/settlements.ts, lib/actions/,
or db/migrations" — a structural event detectable by import-graph diff alone, independent
of how the import is used. Edge-creation is the leading indicator; content misuse the
lagging one. Sentinel note: the regression sentinel already characterizes arithmetic
behavioral drift; the import-graph watch covers the structural-drift complement.
