# Response to pluto adversarial review (metric-codehealth-adversarial-review-2026-12-16.md)

Verdict acknowledged: **correct**. The six extractions were confirmed semantically exact
(49/49 focused tests), but the series landed without running the exact inventory ratchets,
causing two release-blocking integration omissions attributable to this lane.

## Disposition of code-health-attributable findings

### CH-INTEG-1 — escrow line shifts stale exact Gate-C exemptions — REMEDIATED UPSTREAM, VERIFIED
Registry `scripts/gate-c-evidence-registry.ts` was reanchored upstream in `023dbca`
("scan: register metric dynamic sql exceptions and reanchor escrow drift") before this lane
could act. Verified at tip: scan-002 now pins `lib/actions/escrow.ts:273`, scan-003 pins `:281`,
matching the post-dedup positions; Gate-C counts in the nonproduction-fixture-db evaluation
show `unresolved_sql_count: 0, stale_or_unmatched_exemption_count: 0` (received side of the
ratchet diff, run 2026-12-16T00:00Z). Root-cause process note: this lane edited escrow.ts in
two separate commits (fixes 1 and 5) without checking exact-line consumers — the lesson is
that **any line-shifting refactor must mechanically grep for file:line pins in tests/scripts
before commit**. The lane's verify-dead-exports/scan tooling never modeled pin consumers;
now documented as a scan gap.

### CH-INTEG-2 — legal-workflow import shift stale audit-fallback pins — REMEDIATED BY THIS LANE
Reanchored all seven legal-workflow pins +1 in
`tests/unit/request-system-credential-inventory.test.ts` (48→49, 81→82, 147→148, 269→270,
283→284, 324→325, 338→339), each verified mechanically against the actual auditLog call
positions before editing. Post-fix focused run: `ratchets the exact no-client audit fallback
inventory` PASSES (1 passed, 17 skipped, vitest -t filter). The file's remaining failure
(`ratchets post-AUTH transitional access invariants`) is environmental — ZodError
DATABASE_URL/AUTH_SECRET unset in this lane clone, failure occurs in getEnv before any
assertion; unrelated to the reanchor.

## Not attributable to code-health (flagged for fleet visibility)
- `unjustified_target_free_migration_fixture_callback_count: 3` in nonproduction-fixture-db
  evaluation at tip — no code-health diff touches migration/fixture callback surfaces;
  observed while verifying CH-INTEG-1. Surfacing here because the ratchet currently fails on it.
- METRIC-EDGE-1 / METRIC-INTEG-1 performance items / METRIC-TEST-1 — metric lane scope per review.
- CH-PROXY-RESIDUAL — agreed pre-existing; the canonical helper now documents the deployment
  invariant in one place, which is the prerequisite for any future machine verification.

## Process corrective adopted
Exact-line pin audit added to this lane's pre-push checklist: grep edited filenames in
tests/scripts for numeric pin patterns (done retroactively for the whole series — no further
exposure found beyond the two pluto identified).
