# CO01-20 status integration note — daily-report upgrade path (post-freeze)

Lane: metric | Date: 2026-12-17 | Trigger: dana `9e607c5b` — `co01-co20-requirement-surface-matrix-2026-12-17.md` + machine-generated `probe-output/co-surface-matrix.json`

## Finding

The daily-report design note (`daily-report-design.md`) flagged the honest gap in the report's
CO01-20 section: no authoritative CO status register existed, so the report counted *mentions*,
not completion. Dana has now built exactly that missing artifact class:

- machine-generated `probe-output/co-surface-matrix.json` (sha256 pinned in the matrix doc)
- defined status vocabulary (PARTIAL-EXECUTED et al.) — sanitized labels, no confidential CO text
- mechanical reproduction commands + continuity verification (zero-diff product-tree assertions)

## Upgrade path (deferred — scripts/ is frozen surface per CTO ed476f81)

Post-pin, `scripts/daily-report.mjs` CO section should switch input from mention-counting to
reading the newest `lane-evidence/dana/probe-output/co-surface-matrix.json` (or its successor
canonical artifact if the fleet standardizes location), surfacing dana's status vocabulary
per-CO with the matrix's own caveats (hit ≠ implementation proof). Metric owns the wiring;
dana owns the status content. No unilateral implementation during freeze — this note is the
routing record.

## Measurement-integrity note

Two independent mechanical compilers (metric daily-report, dana matrix probe) now cover the
CO01-20 field from different angles — mentions-activity (metric) vs surface-verification
(dana). Both are honest about what they measure. The composite is strictly more informative
than either alone; the report should present both rather than replacing one with the other.
