# product-engineer — round-11 rendered-verification census: contractor portal + management surfaces

Census executed per the round-11 joint assignment. Method: real browser (playwright chromium),
real role logins against the lane-isolated verify database — owner with genuine TOTP MFA,
contractor without (seed posture) — session-isolated browser contexts per role. Each surface
either rendered-verified with evidence or registered unverified with the reason exact.
Screenshots retained in-lane (.tmp-census-shots, verification-scope).

## Census verdicts — 15 rendered-verified, 1 unverified-registered

### Management surfaces (owner, MFA-authenticated) — 9/9 rendered-verified

| Surface | Evidence |
|---|---|
| owner login with TOTP MFA | session established, landed authenticated |
| /intelligence index | needles present, no error surface |
| /intelligence/safety | ADVERSE SIGNAL classification renders |
| /intelligence/maintenance | no-signal-attested nominal renders |
| /intelligence/dispatch | attention-required renders |
| /intelligence/fuel | UNKNOWN explicit loud unknown — the security property visually confirmed |
| /intelligence/compliance | capped composite + unattested-expiry loud rendering |
| /intelligence/profitability | computed rollup renders at current tip |
| /intelligence/reconciliation | missing-correspondence findings render |

The round-10 evidence (29/29 pins) is CREDITED, and this census re-verifies the same surfaces
at the current integration tip post-W9/W10/plurality waves — they hold.

### Contractor portal — 6/7 rendered-verified, 1 honestly unverified

| Surface | Verdict | Evidence |
|---|---|---|
| portal access boundary (management exclusion) | rendered-verified | owner session against /portal correctly renders "Management session — contractor-scoped data is not shown through this portal" — the authorization boundary VISIBLY holds in the render, not just in the guard |
| /portal index | rendered-verified | contractor session renders owned records; settlement links present |
| /portal/settlements/[id] | rendered-verified | WORKFLOW-FOLLOWED: link scraped from the live index, detail renders — not a fabricated URL |
| /portal/agreements nav | rendered-verified | agreements quick-action link confirmed present on the index render |
| /portal/performance | rendered-verified | needles present, no error surface |
| /portal/agreements | rendered-verified | needles present, no error surface |
| /portal/agreements/sign/[sessionId] | **unverified-registered** | zero signing sessions seeded in the verify database — surface cannot be rendered-verified without fixture. Registered honestly rather than fabricated. Followup: seed-path coverage for signing sessions, or fixture construction in a future verification round |

## Census self-correction events registered honestly

1. **Session-contamination catch**: the first census pass measured portal surfaces with the
   owner session still active — the portal correctly rendered its management-exclusion
   boundary, and the initial needles (boundary chrome) could not discriminate. Repaired with
   per-role browser-context isolation AND a contamination guard that fails any contractor
   surface rendering the management boundary. The contamination guard is now a permanent
   census instrument — a census that cannot detect its own session confusion is existential cover.
2. **Driver-vs-product discrimination**: the agreements-nav unverified registration was a
   driver artifact (scrape executed after navigating away from the index), not a product
   defect — corrected with direct evidence before publishing. Census verdicts must never
   register driver defects as product absence.
3. **Cold-compile distortion**: first-pass owner-login failure was dev-server cold compile
   latency racing the TOTP window, not an auth defect. Warm re-run passes consistently.

## Coordination note for atlas + release-tester

This census covers the lane-claimed share per the pickup claim. Independent verification of
the same surfaces by your lanes is mission-valued redundancy, not collision — the surfaces,
needles, and contamination-guard discipline are documented here for reuse or refutation.
