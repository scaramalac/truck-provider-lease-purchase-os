# Round-11 artifact 61 — system-actor estate-wide scan: 40-60x on the cheapest actor path

**Date**: 2026-12-28 · **Lane**: latency-optimizer (precious-durian) · **Class**: measurement (final shape coverage)

## The shape this closes

Every prior scan measurement was org-scoped (management + GUC). The system-actor estate-wide
scan — the batch/analytics texture examining all 153,557 freight rows with no org filter — was
unmeasured. In-session, interleaved pairs, single-scan iterations (baseline cost scale).

## Results — full-table freight scan as lpos_runtime_system (ms per scan)

```
B1 = 1340.0    H1 = 22.2    pair1 = 60.4x
B2 = 1240.7    H2 = 30.8    pair2 = 40.3x
finalRestoreOk = true
```

## Findings

**R11-L128 — even the cheapest actor path pays 40-60x.** The system scan is the species at its
minimum per-row cost — the first disjunct (`app_actor_type() = 'system'`) short-circuits
visibility, so each row pays only the probe evaluation itself (~8µs/row at 153k rows), not the
full chain. Yet the batch/analytics plane still scans 1.24-1.34s where 22-31ms suffices. Every
nightly batch, every estate-wide aggregation, every cross-org report pays this on every table.
The repair is leverage even where RLS is cheapest.

**R11-L129 — per-row probe cost is actor-path-dependent, a refinement to register honestly**:
system-path rows pay ~8µs (probe + short-circuit) while contractor/management-path rows pay
~150-200µs (full chain: probe + org equality + contractor comparisons + contractor_visible
internals). This refines rather than contradicts R11-L66 (write-enforcement cost was measured
role-invariant per-insert — correct for writes where each inserted row must be fully checked
regardless of actor). Scan-cost-per-row varies with how much of the chain evaluates before
short-circuit. Canon consistent under the refinement; registered explicitly so future consumers
don't misapply role-invariance to scan shapes.

## Honest registrations

- Single iterations per phase (baseline scans are expensive even at system-short-circuit cost);
  pair agreement within magnitude class, exact ratio varies with host state.
- count(*) full-table — the minimal estate-wide shape; join-carrying analytics shapes pay more
  in both textures with the same enforcement species on top.
- 8µs/row derived arithmetically (1340ms/153.6k rows) — arrangement-local constant, direction robust.

## Program totals

Sixty-one measurement artifacts + synthesis; one hundred twenty-one bounded findings standing.
Shape coverage complete: org scans, selective queries, full-history aggregations, estate-wide
system scans, writes — every scan genus in the schema's access patterns now measured.
