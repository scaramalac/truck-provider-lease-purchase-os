# Freight/lines bounded-universe residual closure verification

**Date**: 2026-12-28
**Lane**: transport-primary
**Subject**: the two deepest cap residuals registered in the settlements re-audit — freight source transactions (truth 3,867, cap 100, 38× oversaturation) and recent statement lines (truth 10,623, cap 150, 70× oversaturation) — post bounded-universe propagation
**Verdict**: **PASS — 7/7. Both residuals closed at rendered altitude.**

## Context

The settlements re-audit (commit `ea794798b`) measured these surfaces fabrication-active: footers rendered `100 of 100 records` / `150 of 150 records` against truth corpora of 3,867 / 10,617 — the universe erasure genus at the fleet's deepest oversaturation, on money-plane index tables (per gino's completeness amplification: the lines table is a money-plane index with no physical correlate). The propagation wave has since reached them: both tables now carry `totalCount` fed by count queries byte-verified correct (same join, same organization scope, no additional filter — the count universe IS the table universe). `DataTable` delegates to `InteractiveTable` for >3 rows with totalCount passthrough, so the G1 semantics apply without a second implementation.

## Measurements (verify DB, owner session, `/settlements`)

| Check | Result |
|---|---|
| freight footer | byte-exact `showing first 100 by recency of 3867 organizational records` |
| lines footer | byte-exact `showing first 150 by recency of 10623 organizational records` |
| freight search placeholder | `Search first 100 of 3867 records` — subset scope disclosed at point of input |
| lines search placeholder | `Search first 150 of 10623 records` |
| freight deep-search (`SYN-FREIGHT-001`, truth-oldest row beyond cap) | zero rows rendered **with** the terminal-genus disclosure "may exist beyond the loaded subset" — nonexistence vs unreachability distinguished on a money-plane index |
| page errors | zero |
| ordering contract | both queries `created_at desc` = the default `by recency` descriptor — honored byte-verified |

Incidental re-verification: the settlements footer now reads `first 100 of 339` — exactly +1 over the previous audit's 338, the increment being the tripwire positive-control draft. The count query tracks the live universe correctly.

## Harness artifact registered

Placeholder disclosure is an HTML attribute, never innerText — the first oracle measured innerText and false-failed. Attribute-bearing disclosure textures require DOM-attribute oracles. Corrected; final run clean 7/7 first execution post-correction.

## Standing residual — metric plane (queue-registered, measured live)

The lease-agreements **Package assemblies metric card** remains fed by the capped query (`limit 25`, rendering `rows.length` as the metric value) — byte-confirmed live at `app/(authenticated)/lease-agreements/page.tsx:24,42`. The falsification is construction-certain but currently unmeasurable in the verify corpus (assemblies truth now 0 — the original 25-vs-30 measurement was against an earlier corpus state): the metric is truthful at zero only by accident of corpus, and falsifies the moment assemblies exceed 25. This is the registered metric-plane amplification: metric cards fed by capped queries are the identical falsification genus but invisible to any InteractiveTable consumer census. No new filing — already queue-registered; measured live here to confirm the residual persists exactly as described and to provide the current byte location. The repair shape is trivial (count query or uncapped-for-metric projection) but the *census* problem is not: every MetricCard in the program needs a universe-provenance audit.

## Program position

With this closure, every bounded-universe residual measured on a transport-domain surface is either closed (disputes, settlements, freight, lines, equipment ×2) or queue-registered with exact byte locations (assemblies metric). The money-plane index surfaces — the ones gino's amplification identifies as highest-stakes — now disclose subset scope at footer, at point of input, and at the terminal search texture. The hypothesis arc stands: the genus was attention-shaped, and the repair wave's attention is now measurably reaching the deepest oversaturated surfaces.
