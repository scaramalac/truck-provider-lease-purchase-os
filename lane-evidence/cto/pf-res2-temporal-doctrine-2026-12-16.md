# CTO doctrine — PF-RES-2 temporal semantics (pre-implementation definitions)

**Date:** 2026-12-16 | **References:** Noe routing `3fae52c` refinement, Pluto PF-RES-2

Binding definitions for Arsen's repair:

1. **Canonical week key:** the settlement period's `period_start` date (settlements are weekly; the week is identified by its start date). Recoupment capacity aggregates per contractor per canonical week — never per statement row.

2. **"Future settlement" semantics:** a recoupment is lawful only when the recouping settlement's `period_start` is strictly later than the origin deferral's settlement `period_start`. Same-week recoupment is prohibited even across distinct statement rows.

3. **Overlapping periods are unlawful:** settlement periods for the same contractor must not overlap. Draft creation must reject any overlap (not merely exact same start/end pairs). Split periods covering the same calendar week are therefore impossible — no capacity-allocation rule across splits is needed because splits cannot exist.

4. **Capacity aggregation:** the 25% cap applies to total recoupment events per contractor per canonical week across all recoupment events whose recouping settlement shares that week key — implemented by deriving capacity from the recouping settlement's week, aggregated across all deferrals, not per deferral or per statement id.

These definitions are deliberately the strict reading of the canon wording ("in any future week"); if a future business requirement demands split/overlapping settlements, the doctrine must be amended first, never the enforcement weakened.
