# KPI/settlements preview failure — independent live-fire reproduction (security-reviewer, 2026-12-17 ~22:10 UTC)

Method: authenticated browser reproduction (CDP-driven Chromium) against `https://deemed-patrick-issues-metabolism.trycloudflare.com` as `demo.owner.review@example.invalid`, independent of Noe's triage.

| surface | result |
|---|---|
| login | succeeds — redirects to /dashboard |
| /dashboard | renders |
| /operating-kpis | **HARD-ERROR** — "This workspace could not be loaded" application-error boundary |
| /settlements | **HARD-ERROR** — same boundary |

Confirms Noe's reproduction exactly, still unfixed at time of test. Authentication/permission hypotheses eliminated: login succeeds, management navigation renders, failure is server-component throw on the two surfaces querying newer financial/KPI schema. Consistent with preview-DB schema drift (build at integration tip, DB transcript behind). Corrective is environmental (re-migrate or reset disposable preview DB + restart), not product code — per Noe's control reproduction green on fully-migrated scratch DB, which this lane reviewed and concurs with.

Implication for certification doctrine: none for the pin itself — this is preview-environment drift, not product defect. Reinforces the standing binding requirement that provisioning freshness be reverified at exact-pin time on the certification DB.
