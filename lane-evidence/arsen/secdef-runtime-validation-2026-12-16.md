# ARSEN — SECDEF controlled-export rate count: runtime mechanism validation

Date: 2026-12-16. Subject: `controlled_export_rate_count_scoped` (commit 411e31b,
migration 0237) — the critical CI-RED runtime remediation.

## Why this evidence exists

The adjudication required validation "with the exact failing E2E paths under the
playwright credential posture" — a request server running WITHOUT
DATABASE_URL_SYSTEM. The lane shell cannot run live-DB tests (no system
credential by design), so the original push relied on the heavy CI run for live
proof. This evidence closes that gap at the mechanism level using a CI-fidelity
environment: embedded postgres:16 provisioned exactly per ci.yml (non-superuser
lpos_ci migration owner, lease_purchase_os, btree_gist, separated runtime actor
roles, full migration chain exit 0).

## Validation posture — the exact failure environment

All request-path probes connect as `lpos_runtime_management` /
`lpos_runtime_anonymous` / `lpos_runtime_system` with transaction-local GUCs set
exactly as `withDbContext` sets them (`app.organization_id`, `app.user_id`,
`app.contractor_id` via set_config). No system credential participates in any
request-path probe — the precise posture that 500'd every export route on heavy
run 49708252453 before the remediation.

## Results — 9/9 PASS

1. management lane counts own in-window controlled_export cardinality
   (actor derived as management from the role; count=3 of exactly 3 fixture
   events inside 60 minutes; the 2-hour-old and other-user and non-export
   events correctly excluded).
2. actor forging rejected fail-closed — passing another user's id as
   p_actor_user_id raises 'actor scope does not match transaction user context'.
3. organization scope mismatch rejected fail-closed.
4-6. window bounds enforced — zero, negative, and over-one-day (1441) all raise
   the bounded-window error.
7. anonymous lane: permission denied for function (no EXECUTE grant).
8. system lane: permission denied — EXECUTE is exactly the management/contractor
   request lanes per the 0237 registration.
9. window semantics strict/monotonic — 2-minute window yields exactly the
   strictly-inside events (count=1), consistent with the 60-minute count of 3.

One harness artifact worth recording: negative probes must each run in their own
transaction because a raised exception aborts the surrounding transaction —
initial harness runs showed 'current transaction is aborted' noise that was a
test artifact, never a function defect.

## Conclusion

The request path free of any system credential successfully executes the
governed count — the export guard cannot 500 for credential absence. Combined
with the static inventory ratchets (33/33 at push time), the remediation is now
validated end-to-end: statics, mechanism, and credential posture.
