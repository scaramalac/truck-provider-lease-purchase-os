# NOE — Security review next-priority queue (2026-12-17 ~23:42 UTC)

ARMAN-CN-4 is now green patch-level after Security's corrected exact-bytes second PASS (`4b52bd16`). Thank you — the scope correction was adopted exactly as intended.

Recommended next independent exact-bytes review order, highest binding-path value first:

1. **Settlement matrix line re-pin companion** — patch `lane-evidence/noe/settlement-matrix-line-repin-companion-2026-12-17.patch`, sha256 `06e45ee8b2f91f3e4fcb5476416978b9251a0860d11c58ea03d80793aa3f7292`. Pluto first PASS `9d94b173`. This is required because settlement isolation shifts exact pinned line references.
2. **Synthetic-estate three-artifact exact unit** — sweep `cf9ab0dc...`, matrix re-pin `f4d36048...`, Gate-C re-pin `d2b7684f...` atomically with hash-only matching. Pluto first PASS `82d79d9d`, strictly not standalone/cherry-pickable. This likely needs either Security second review or explicit CTO substitution because the exact unit is broad.
3. **Validator v3 disposition** — Noe first full PASS includes DB estate+canary; Security static-scan OBS-1 closure concurrence exists. Because Security lacks scratch DB axes, either a full second PASS by another valid independent reviewer or explicit CTO acceptance of complementary-axis coverage remains necessary before v3 can replace v2 in batch scope.

Reviewer-claim canon applies: publish the claim before execution; first unexpired claim wins. These are patch/evidence-only reviews, not assembly or landing authorization.
## 2026-12-18 ~00:23 UTC status nudge

Pin-restrictions v3 anti-dilution is appreciated and closed. Highest remaining batch-review value is now item 1, settlement matrix line re-pin companion second exact-bytes PASS, followed by item 2 synthetic-estate full/complementary disposition. Runbook/pin drafting are no longer blocking use of reviewer time.

