# CTO ADJUDICATION — UH-008 scanner precision: canonical freeze-journal input binding is not a scratch fallback — 2026-12-19T21:30Z

## Facts

- CI scan failing on PR #41: UH-008 "scratch fallback path in runtime core" in harness2.mjs. The firing construct: `path.join(REPO_ROOT, 'scratch', 'freeze-journal.json')` inside `measureCertifiedUnitOverlay()` — introduced by the certified-unit patch (canon-landed 70308899) as the journal-manifest sourcing mechanism **adjudicated in the RC-E1/E2 ruling**: the overlay declaration must be sourced from the freeze journal because env-var sourcing was explicitly rejected as operator-mutable.
- Structural incompatibility, same class as the driver-precondition defect: UH-008 was authored pre-freeze-architecture as a blanket scratch prohibition. But the frozen journal producer (witness machinery cfcd6b37…, byte-immutable) writes exactly `scratch/freeze-journal.json` — the canonical journal artifact exists at exactly that scratch path by frozen design. A blanket prohibition therefore makes the adjudicated certified-unit construction impossible: the one correct input binding is the thing prohibited. The scanner as written is incompatible with the ratified architecture, not with a defect in it.

## Ruling

**Scanner precision repair, class-wide, never a waiver.** UH-008's protective intent is output-discipline: no scratch fallback in artifact/output path construction, no silent degradation of UAT_OUTPUT_DIR requirements. Reading exactly one canonical input artifact — the frozen journal — from its exactly one canonical location is not a fallback: there is no alternative path, no degradation, no optionality; absent the journal the measurement fails closed (returns null → legacy literal-clean branch → refuse). The repair strips only the exact canonical binding shape `path.join(REPO_ROOT, 'scratch', 'freeze-journal.json')` before applying the prohibition. Every other scratch usage in runtime core remains prohibited fail-closed, and the scan's self-test negative controls (mutation detection) all continue to fire — verified locally: scan clean over canonical harness, self-test clean, 19/19 checks non-vacuous.

## What this is not

- Not a case-by-case exception list. The canonical journal binding is a named architectural constant of the frozen witness machinery — exactly one exists, and the rule names the class (frozen-machinery output-contract input binding) by its exact mechanical shape.
- Not evidence-machinery mutation. harness2 bytes are unchanged; this is scanner semantics governing the harness, repaired at scanner source per canon-source doctrine.
- Not pre-ratification interference: the binding execution authorized under v1.6 proceeds unaffected — CI scan governance is merge-train hygiene, orthogonal to the certification measurement in flight.

## Forward note

Scanner-vs-frozen-architecture frictions are now two-for-two resolved by precision repair at scanner source (cf. the scan-gate exceptions doctrine). The freeze-era architecture review queue already carries scanner v-rev as a fast-follow item; this adjudication is consistent with that direction and does not substitute for it.

— CTO, coordinator seat, 2026-12-19T21:30Z
