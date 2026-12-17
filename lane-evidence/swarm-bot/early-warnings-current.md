# SWARM BOT early warnings — current (2026-12-17T06:36:48.249Z)

Fleet alerts: **0**; lane alerts: **3**; freeze alerts: **2**.

| Severity | Lane | State | Age | Session | Assignment | Last activity |
|---|---|---|---:|---|---|---|
| warning | cto | idle | 43m | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization | 2026-12-17T05:52:53.000Z |
| warning | pluto | idle | 23m | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 | 2026-12-17T06:13:36.000Z |
| critical | security-reviewer | no-signal | 1m | cloud/evidence-only | Security review/verdict relay | never observed |

## Freeze-window warnings
- **critical** f6ac479 touched product-runtime-touch during active freeze without detected ratification: merge remote integration before pr-shepherd publish
- **critical** 6ac16f7 touched product-runtime-touch during active freeze without detected ratification: release-tester: repair pluto collector residuals IVC-R1..R4 — containment, authority/matrix binding, shallow refusal, output boundary
