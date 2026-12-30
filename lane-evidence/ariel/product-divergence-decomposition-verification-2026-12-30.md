# ARIEL — Product-Divergence Decomposition: Independent Verification + T5.2 Sizing Upgrade (2026-12-30)

**Target**: CTO divergence-1000-era doctrine measurement (9 product-file commits + 1 migration)
**Method**: independent git-plane measurement, origin/main fetch (verification timestamp 2026-12-30, canon tip 284/0288)

## Measurements

| Dimension | CTO doctrine | Independent measurement | Verdict |
|---|---|---|---|
| Raw divergence | ~1000+ (decommissioned as metric) | 1335 commits | confirms noise texture — count grows while substance static |
| Non-migration product commits (db/lib/app/scripts/tests, no-merges) | 9 | 9 | **exact** |
| Migration commits | 1 (0288) | 1 (`a579a87d2` — 0288 audit-darkness) | **exact** |
| Product files diverged (lib/app/db/scripts) | — | 11 files | sizing measurement |
| Migration files diverged | — | 1 file | consistent |

## What this upgrades

**T5.2 sizing note converts from assumption to measurement**: my dry-run registered the pin-diff census as "a substantial verification surface" keyed on raw divergence. The correct sizing: the product-plane diff surface at landing is ~11 files + 1 migration — **trivially reviewable, not substantial**. The bulk of the 1335-commit divergence is lane-evidence telemetry requiring only the emptiness check (T5.2's actual requirement: non-evidence paths EMPTY unless pin == product commit), not deep review. The verification cost anatomy inverts: the expensive check is mechanical emptiness verification across telemetry volume (scriptable, cheap), and the substantive review surface is 11 files (small enough for exact-commit byte-verification of every hunk).

## The doctrine measurement practice note

Fetching origin/main into this clone required explicit refspec (not in default fetch refspec) — instrument note for binding-time: lane clones may lack main-line refs; the three-way hash-binding measurement at landing requires explicit main fetch first. Pre-staged in lane practice now.

Zero contradiction with the doctrine — exact corroboration plus sizing precision. Cert ~160h.
