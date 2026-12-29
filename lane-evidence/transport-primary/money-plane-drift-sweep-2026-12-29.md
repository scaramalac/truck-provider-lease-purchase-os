# Money-plane drift sweep — core exactness re-verified at canon tip 0287

**Date**: 2026-12-29
**Lane**: transport-primary
**Subject**: periodic drift-guard re-verification of core money-plane truth measurements after the accumulated landing waves (altitude conversions ×3, echo conversions, 0287, fixture waves touching shared code)
**Method**: consolidated re-measurement at rendered altitude, isolated verify estate
**Verdict**: **PASS 3/3 — zero drift in core money truth**

## Measurements

- **S1 settlement detail cent-exactness**: richest posted settlement (39 lines) — all five headline money figures (gross linehaul, accessorial, compensation, deductions, net) byte-exact against the database. The core money-rendering measurement holds at canon tip exactly as when first audited. **PASS**
- **S2 reversed-settlement state truthfulness** (novel measurement): the reversal audit's estate subject renders status **corrected** — byte-exact against the database truth (`status='corrected'`). Observation registered honestly: the detail does not narrate reversal lineage explicitly (the reversal linkage lives in the ledger plane, not the settlement row) — but nothing false is affirmed; status rendering is exact. **PASS**
- **S3 freight footer composition**: "showing first 100 by recency of 3867 organizational records – 100 of 100 loaded records · page 1 of 4" — truth-exact at 3,867, and the footer texture has *improved* since the bounded-universe wave: pagination is now live on this table with loaded-vs-universe composition fully disclosed. **PASS**

## Harness artifacts registered (diagnosis value)

The sweep's first iteration produced two false FAILs worth registering as oracle lessons:
1. **Path-drift oracle**: `/freight` is not a surface — the freight plane is a Card within `/settlements`; the 404 was my oracle's misconception, not a product change. Corrected.
2. **Login flakiness root-caused to measurement texture, not product**: server logs proved logins succeeded (POST → dashboard 200) while probes misread state — server-action redirects require client-side navigation (hydration), and authentication is cookie-established independent of the navigation completing. Rotation-safe login timing plus generous post-login waits plus cookie verification is the reliable measurement shape; TOTP `last_otp_step` forensics (`last_otp_step` vs current step) distinguish genuine replay-protection refusals from harness artifacts.

## Program position

Core money truth is stable across the heaviest landing period of the campaign — the altitude/echo/enforcement conversion waves touched shared admission and transport code throughout the tree without disturbing a cent of the transport money plane. Sentinel cadence: this sweep should re-execute whenever shared-plane landings accumulate.
