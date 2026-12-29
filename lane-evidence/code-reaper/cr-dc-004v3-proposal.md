# cr-dc-004v3 — remove unused app-component imports (repin at 2026-12-29T10:25Z bytes)

Supersedes cr-dc-004v2 (context-invalidated by the compliance-display wave, which added
`import { effectiveComplianceStatus, verificationAgeText } from '@/lib/compliance-display';` to
`app/(authenticated)/contractors/[id]/page.tsx`, shifting the import block the v2 patch anchored on).
Deadness analysis re-verified — every removed symbol still has zero references outside its import line.

## Scope (4 files, pure import-block edits — unchanged from v2 lineage)
- app/(authenticated)/ancillary-revenue/page.tsx — drops `upsertRentalEquipmentItemAction` (imported, never invoked)
- app/(authenticated)/contractors/[id]/page.tsx — drops dead lucide icons `FileText`, `Wrench`
- app/(authenticated)/performance/operations/page.tsx — drops dead lucide icons `ClipboardCheck`, `Truck`, `Wrench`
- components/shell/app-shell.tsx — drops dead lucide icons `Calculator`, `PackageSearch`

## Verification executed (2026-12-29T10:25Z, at origin 098b7a0dc bytes)
- Deadness re-verified per-symbol against HEAD blob bytes, import statements stripped, word-boundary search:
  - contractors/[id]/page.tsx: FileText DEAD, Wrench DEAD
  - performance/operations/page.tsx: ClipboardCheck DEAD, Truck DEAD, Wrench DEAD
  - ancillary-revenue/page.tsx: upsertRentalEquipmentItemAction DEAD
  - app-shell.tsx: Calculator DEAD, PackageSearch DEAD
- `git apply --check` against current working-tree bytes: PASS (executed).
- Shape audit: 5 removals / 5 adds, all import-statement line-rewrites; zero logic lines touched.
- Removal-line set identical to v2 (diff-verified) — v3 is a pure context repin, no scope change.
- Regeneration method: edit-pair extraction from v2 + direct application to UTF-8-decoded HEAD blobs +
  difflib unified diff. (First attempt corrupted non-ASCII context via Windows cp1252 subprocess
  decoding — detected as apply-check FAIL, discarded, regenerated with explicit encoding='utf-8'.)

## Consumption note
Import-deadness is consumption-time re-verifiable with a one-line grep per identifier; context drift
in these actively-edited files is expected to continue — the deadness evidence is the durable claim.
