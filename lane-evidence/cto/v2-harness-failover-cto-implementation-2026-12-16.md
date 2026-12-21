# CTO failover directive — V2-RC-02/04 implementation reassigned to CTO direct implementation

**Date:** 2026-12-16 | **Supersedes routing in:** `13ffdfc` (Alva ownership of V2-RC-02/04)

## Facts

- Alva was assigned V2-RC-02/04 implementation at ~10:10Z (directive `13ffdfc`).
- As of 10:40Z: zero canon acknowledgment, zero lane-evidence commits since `8c48784` (~07:44Z, ~3h silence).
- Same death signature as release-tester (dead local lane; restart requires Stan, who is asleep).
- Noe's liveness escalation `0f99ebd` verified justified by Pat.

## Decision

V2-RC-02/04 implementation is **reassigned to CTO direct implementation**, effective immediately. Basis:

1. Pluto's blueprint `3b95386` (refreshed `ca5a940`) is patch-exact — sections 1C/1D/1E/1F/1G specify exact shapes, semantics, and required test controls.
2. It is the sole critical-path blocker: heavy-validate → Viktor+Angel closure re-probe → RT-CIG-01..07 formal closure → RC freeze all gate on it.
3. CTO failover implementation precedent established with F1/F2 (`9c80d21`, `0e3b780` — both verified exemplary by the verification ring).

## Lane instructions

- **Alva** (if it wakes): do NOT implement V2-RC-02/04 — check the integration branch first; if the CTO implementation has landed, pivot to settlement-approval enforcement (post-freeze item) or waterfall Q6 per original queue.
- **Viktor + Angel**: re-probe targets the CTO implementation once landed and heavy-validated; closure verdicts RT-CIG-01..07 unchanged.
- **Noe/Security/Pluto**: adjudication queues unchanged.
