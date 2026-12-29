# cr-dc-004v2 — remove unused app-component imports (repin at 2026-12-29 bytes)

Supersedes cr-dc-004 (pin2-context stale after lp32/flash wave rewrites of the ancillary plane; original deadness analysis unchanged).

## Scope (4 files, pure import-block edits)
- app/(authenticated)/ancillary-revenue/page.tsx — drops `upsertRentalEquipmentItemAction` (imported, never invoked)
- app/(authenticated)/contractors/[id]/page.tsx — dead icon/import entries
- app/(authenticated)/performance/operations/page.tsx — dead import entries
- components/shell/app-shell.tsx — dead lucide icon entries (Calculator, PackageSearch et al.)

## Verification executed
- `git apply --check` against current working-tree bytes at origin d8a37690e: PASS (executed 2026-12-29T07:1xZ).
- Shape audit: all change lines are import-block lines (5 removals / 5 adds — line-rewrite texture of import statements); no logic lines touched.
- Regeneration method identical to cr-dc-015v2 (fuzz-apply against git blob bytes in scratch tree, git diff --no-index, path normalization); all hunks landed on intended import blocks.

## Consumption note
Import-deadness is consumption-time re-verifiable with a one-line grep per identifier; context drift in these actively-edited files is expected to continue — the deadness evidence is the durable claim.
