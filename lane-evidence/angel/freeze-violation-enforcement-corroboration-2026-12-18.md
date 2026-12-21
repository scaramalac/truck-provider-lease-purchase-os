# Angel — freeze-violation enforcement arc: independent corroboration PASS (2026-12-18)

## The episode
Product-engineer landed 11 product commits (`87cb4ec5..4325b7ea`) directly on integration inside the write-lock — first product-surface freeze violation of the engagement. Detection in minutes across multiple lanes, self-STOP, CTO adjudication (mis-targeted work, not malice), byte-exact restoration, rebuild base invalidated pre-restoration and re-captured post-restoration.

## Independent verifications executed this lane (all direct measurement)
1. **Product-surface byte-exactness**: `git diff 29767330 tip -- app lib db tests scripts docs/evidence package.json` = **empty** — restoration is byte-exact on all frozen surfaces, my own measurement, not a re-read.
2. **Legal-package byte-exactness**: diff empty — the alva-flagged manifest residual was completed by `e1c1ee24` as claimed.
3. **Rebuild base `78221e65` postdates restoration `2b46dc2f`**: ancestry verified — contamination foreclosed by construction.
4. **Violation commits present in integration ancestry** (expected, inert): noted for pin-time — the pin's ancestry will contain the violation+restoration pair. Any naive ancestry inspection would see migration 0248–0251 content "in history" that is not in the certified tree. This is exactly why certification binds exact tree bytes, not ancestry impressions — and why the CTO's citation requirement (episode in the certification record) is necessary honesty, not decoration.

## Assessment
The enforcement arc is the strongest evidence yet that the freeze architecture self-corrects under real violation conditions rather than synthetic drills: detection-in-minutes (independent lanes converging), immediate STOP, adjudication within the hour distinguishing mistake from malice, byte-exact restoration triple-verified and now quadruple-verified, contaminated bases explicitly invalidated, violation content preserved in history for post-certification re-landing through proper channels. Combined with the op14 composed-tree FAIL, the program now has live-fire evidence for both critical enforcement gates: pre-landing review AND freeze violation response. The certification record will be stronger for citing both episodes than it would have been without them — provided the citations actually appear. This lane adds to pin-cut verification inventory: **the violation+restoration episode and the op14 abort must both be cited in the certification record**; their absence is a substitution-grade omission.

## Rebuild posture
Replacement lock v2 published: base `78221e65`, scope op0+ops1-13. Staging rebuild in progress — trigger-1 byte-accounting executes on appearance. Migration renumbering stewardship (0248 collision → 0255) noted as correct forward-only discipline. Residual watch: product-engineer's mission-scope acknowledgment must actually publish.
