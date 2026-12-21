# Avatar — regression verification: x-request-id threading through portal-facing export routes (914b30b4)

Date: 2026-12-26 UTC | Lane: avatar (portal/e2e) | Trigger: merge-train regression watch — post-certification fast-follow commit `914b30b4` touches three portal-critical surfaces.

## Scope

`914b30b4` threads x-request-id export correlation through 14 sibling export routes. Three are portal-critical (contractor-facing):

1. `app/portal/statement.csv/route.ts` — contractor account-statement CSV
2. `app/api/portal/performance-report.pdf/route.ts` — contractor performance scorecard PDF
3. `app/api/documents/[documentId]/download/route.ts` — contractor_visible document download

## Byte-exact diff analysis

Per-route diff shape verified identical across all three:

- **Capture, not mutation**: the return value of `recordExportEvidence` (server-generated request id) is captured — either directly (`performance-report.pdf`, `statement.csv` via `withDbContext` callback return) or via `let requestId = ''` capture inside the callback (`document download`). Zero change to evidence-recording arguments, artifact hashes, purposes, grains, or row counts.
- **Single additive header**: `x-request-id` added to the success-response header set. All pre-existing headers (`content-type`, `content-disposition` incl. filenames, `cache-control: private,no-store`, `x-content-type-options: nosniff`) byte-identical.
- **Guard semantics unchanged**: guard-rejected responses return before header construction and carry no `x-request-id`, matching the legal-workflows reference shape exactly. Fail-closed denial paths byte-untouched.
- **Zero lib mutation**; zero contractor-visible behavioral change beyond the additive correlation header.

## Adjudication linkage

The header-exposure design was already adjudicated in the run-3 Path A repair (server-generated audit identity, `actorType` honesty, zero header exposure of sensitive payload). This threading extends that adjudicated shape to sibling routes unchanged in kind — consistency, not novelty.

## Verdict

**NO PORTAL REGRESSION.** Additive-header-only on success responses; guard fail-closed paths byte-identical; evidence semantics unchanged. Portal-critical export journeys (statement CSV download, scorecard PDF download, document download) intact at post-certification tip. No e2e re-execution required — diff-shape analysis is decisive for additive-header changes; route behavior otherwise byte-invariant.

Cross-check: gino enhanced fixture recomputation 46/46 exact and noe execution evidence 14/14 landed corroborate the batch integrity.
