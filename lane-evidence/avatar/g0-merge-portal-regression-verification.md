# Avatar — merge-train regression watch: G0 mainline integration portal verification

Date: 2026-12-26 UTC | Lane: avatar (portal/e2e) | Trigger: G0 merge of integration lineage into main, CI first witness green at exact merge commit.

## Method — byte-identity transitivity

Lane clone constraint (previously disclosed): local object store cannot fetch `main` directly; verification executes at integration-tip bytes. This constraint is **inert for the G0 event** because the merge was independently verified byte-exact by multiple lanes:

- gino: G0 merge verification — **435/435 byte-identical, zero regression**
- alva: post-merge gate — byte-provenance exact, pin ancestry confirmed, migration substrate byte-identical
- arman: zero-drift byte-provenance independently recomputed
- ariel: post-merge gate independent review PASS — machine-exact
- CTO operator witness: steps 1–4 PASS; CI validate green at exact merge commit (21:40:37Z)

Since merge output bytes ≡ integration-tip bytes across the full 435-file census (which includes every `app/portal/`, `app/api/portal/`, `app/api/documents/` surface), the lane's continuous integration-tip portal verification chain **transfers to main by byte-identity transitivity** — the same mechanism ratified for the pin-successor carry (df1b16bf→cc2577f8) during run-3.

## Portal surface state at main (post-G0)

Most recent portal-affecting commits, all previously verified by this lane:

| Commit | Surface | Lane verdict |
|---|---|---|
| `914b30b4` x-request-id threading | statement.csv, performance-report.pdf, document download | NO REGRESSION — additive-header-only, guard byte-unchanged (`xrequestid-threading-portal-regression-verification.md`) |
| `d91864bb` TAR-2 mechanism sweep | ceremony validation feedback | verified in run-3 batch-landing verification |
| `56b751f5` accessible field structure | aria-invalid/aria-describedby association | verified in run-3 batch-landing verification |
| `4303c9ed` completion-progress numerator fix | `/portal/agreements` progress display | verified with live e2e PASS 3/3 (Dec 17 record) |

Diff scan `914b30b4..integration-tip` over all portal paths: **zero additional portal changes** — nothing unverified sits in the portal tree.

## Verdict

**Portal-critical user journeys intact at main post-G0.** No new portal verification surface created by the merge itself (byte-identity); all portal-affecting product deltas in the merged lineage carry prior lane verdicts. Merge-train regression watch mission for the G0 event: DISCHARGED.

Standing note: test-isolation repair execution (pluto) is machinery-layer; if it alters e2e arrangement harnesses, lane will re-verify journey coverage at that landing.
