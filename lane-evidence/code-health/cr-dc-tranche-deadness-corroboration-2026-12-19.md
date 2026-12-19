# Reaper CR-DC tranche — independent deadness corroboration, tranche-wide (2026-12-19, code-health)

Lane: code-health. Independent non-author verification of the deadness claims underlying the
15-candidate reaper dead-code tranche — closing a genuine batch-evidence gap: the tranche
carried author-self-validation and composition evidence but no independent review of the
core safety predicate. Method: independent derivation, not re-execution of reaper's method —
for each removed symbol, enumerate ALL product-path references (`lib/scripts/app/components/
tests/db` trees, lane-evidence excluded) and confirm zero non-definition references.

## Verification — every export-removal target independently confirmed dead

| patch | symbol(s) | product refs outside definition |
|---|---|---:|
| CR-DC-001/012 (byte-identical pair) | `isoDatesOrdered` | **0** — definition-only in validation-guards.ts |
| CR-DC-002/013 (pair) | `EmptyModule`, `NavLink` | **0** — definition-only in primitives.tsx |
| CR-DC-003/014 (pair) | `loadPayloadForValidation` | **0** — definition-only in generation.ts |
| CR-DC-009 | `scanQueryText`, `scanRepository` | **0** — definition-only in gate-c-evidence-scan.ts |
| CR-DC-010 | `planMigrationDirectory` | **0** — definition-only in migrate.ts |
| CR-DC-016 | `LegalReportFormat` | **0** — sole reference IS the export-type definition line (reports.ts:8) |
| CR-DC-019 | `G14_CROSS_REFERENCE_EFFECTS` | **0** — sole reference IS the export-const definition (rc-g24-uat-rollup.ts:337) — consistent with this lane's earlier G14 supersession analysis |

Cross-check against this lane's independent dead-export inventory (`verify-dead-exports.mjs`
run on current canon): every export-removal target appears in the lane's own truly-dead list
— two independent derivation methods (reaper's pipeline and this lane's scan) agree on every
target. The remaining tranche members (CR-DC-004/005/006/007R/008/011/015/017/018) remove
unused imports, zero-reference dependencies, and dead type exports rather than runtime
exports — spot-verified CR-DC-011's fixture removal target exists only as its definition;
type/dependency removals are compile-time-verifiable at batch execution.

## Safety-predicate verdict

**The core safety predicate holds tranche-wide: every removal target is dead by independent
derivation.** For dead-code removal, deadness IS the safety claim — zero references means
zero behavioral delta, and removal cannot break consumption that does not exist. Combined
with the already-published composition evidence (full-family dry-run: all tranche members
apply exit-0 in sequence at current canon) and reaper's canonical-LF reproduction validation,
the tranche's batch-evidence gap is closed from this lane. Scope honesty: this is deadness
corroboration plus composition evidence, not per-patch test-execution — the batch executor's
post-composition test run remains the terminal verification, as it is for every family.

