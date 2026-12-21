# Viktor PF-RES closure probes — pre-fix baseline (tip 0f511a0, pre-0247)

Run: `npx tsx lane-evidence/viktor/pf-res-closure-probes/closure-probes.tmp.mts`
Result: **6/12 passed (2 informational)** — all three Alva residual findings independently
reproduced live against the dev DB; every control green.

| Probe | Result | Meaning |
|---|---|---|
| F1 deferral on posted origin | FAIL — INSERTED | hole present |
| F1 deferral on corrected origin | FAIL — INSERTED | hole present |
| F1 deferral on void origin | FAIL — INSERTED | hole present |
| F1 deferral on pending_review/approved | NOTE — INSERTED | informational; scope question if fix is draft-only vs non-draft |
| F1 deferral on draft origin | PASS — INSERTED | positive control |
| F2 null-lineage reversal | FAIL — INSERTED | hole present: erodes balances w/o pairing |
| F2 paired reversal | PASS — INSERTED | control |
| F2 wrong-amount reversal | PASS — REJECTED | exact-amount check intact |
| F3 paired orphan excluded | FAIL — assert raised '1 events lack matching line' | hole present |
| F3 unpaired orphan flagged | PASS — assert raised | non-vacuity control |
| F3 source paired-exclusion | FAIL — no reverses_event_id in orphan_events block | static corroboration |

Post-closure expectation: all 6 FAILs flip PASS; F1 draft control, F2 paired/wrong-amount,
F3 unpaired-flagged stay green. F1 pending_review/approved NOTES recorded for adjudication
if the landed gate is draft-only (facts frozen at pending_review would be stricter).

Sibling suite `pf-res-rereview-probes/review-probes.tmp.mts` refactored to F-1-compatible
fixtures (deferral on draft origin -> post origin) — re-verified 8/8 green on this tip.
