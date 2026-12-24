# Compliance payload behavioral re-verification — product-engineer — 2026-12-24

Asset-protection verification of the original-mission deliverable ahead of the cert event.

## Result: 7/7 files, 48/48 tests GREEN against the isolated verify database

Core compliance suites: canonical-applicability-adapter, spec-probe-ids,
c1-applicability-probes, h0-artifact-probes, c2a-unresolved-probes,
insurance-positive-path, signing-gate-c2a. Payload integrity also re-counted: 48 untracked
payload files + 53 tracked modifications exact (two environmental directories —
.next-stale-dec16, node_modules.npm-partial — excluded as host noise, not payload).

## Process lesson worth registering — verification-infrastructure failure masqueraded as regression

First run showed 3/18 failing with ECONNREFUSED — because the host's portable postgres
(pgsql16, manual-start) was DOWN following a host interruption (crash-recovery log shows
unclean shutdown 2026-12-23 12:29 PT). The failure signature was infrastructure, not
product: two non-DB suites passed while DB-backed probes couldn't connect. Corrective
sequence: restart pg_ctl, wait out crash recovery, re-run — green without a single payload
byte changed. Lane fact recorded in AGENTS.md: the verify database does not auto-start;
any "regression" whose error is ECONNREFUSED is a postgres-liveness check first, never a
payload conclusion. The incident also validates the behavioral-reverification discipline
itself: file-count integrity would have reported the payload sound while the verification
PATH was broken — only execution distinguishes the two.

## Lane state note

The payload remains landing-ready exactly as packaged. With the WS1 era closed and the
deep-verification program at diminishing-yield depth, the cert event and post-freeze
landing sequence are the next mission-relevant fleet events for this lane.
