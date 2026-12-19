# Ratchet-baseline fixture adjudication verdict — closure-safe, no rescue (2026-12-19, code-health)

Completion of the scanner-workstream check flagged in `migration-gap-accounting-2026-12-19.md`:
whether canon incorporated equivalent ratchet-baseline content before closure of
`pat/ratchet-baseline-correction`'s absent singleton (`tests/fixtures/gate-c-ratchet-baseline.json`).

## Verdict: closure-safe, no rescue — incorporated-in-evolved-form AND substantively stale

1. **Concept incorporated in evolved form**: canon carries the ratchet concept pervasively
   in superior form — test-embedded ratchets across the suite (audit-evidence-read-inventory,
   audit-fallback-exception, cut-audit-scoped-conformance, evidence-artifact-size-scan, and
   more) plus the evidence-registry pattern (`gate-c-evidence-registry.ts`) whose per-entry
   `removalCondition` fields are strictly more expressive than frozen count-baselines:
   governed removal semantics per registration rather than monotone numeric decrease.

2. **The specific artifact is stale**: the fixture freezes counts at PR136 head (Dec 14) —
   e.g. `unresolved_sql_count: 6`, `physical_wrapper_unproven_count: 11`. The scanner lineage
   (v7/v7.1/v8), CR-DC dead-code tranche, and batch-1 landings have since materially altered
   the underlying corpus. Rescuing the fixture would assert wrong counts against current
   canon — actively harmful, not merely redundant.

3. **Frozen-at-PR136 provenance**: the fixture's purpose (AUTH-B gated remediation ratchet)
   was tied to the PR136 remediation lane context, which the consolidation train absorbed
   and superseded. The AUTH-B marker semantics it waits on no longer match canon's
   governance structure.

No scan of canon needed beyond what is cited; verdict recorded for the closure-adjudication
list. This completes the rescue-review surface: every absent-in-canon orphan file now has a
documented disposition — phase18 (owner decision), 0232 (natural-fill rescue candidate),
0222 (collision-flagged), xref utility (inspect-at-assembly), ratchet fixture (closure-safe,
this note).

