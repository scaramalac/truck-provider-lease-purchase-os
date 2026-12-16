# Tip `5ada32d` verification — ROB verification lane

**Result: line-pin remediation VERIFIED — violations 14 → 6; remaining 6 are pending scan-299+ registrations on the two new spec files.**

## Delta (`4ac4e75..5ada32d`, +130/-4, 5 files)
- `5ada32d` **scan-009..012 line-ref refresh** — registry +8; remediation note `scan-009-012-line-ref-refresh-7a63e22.md` (+107) documents the pin-drift incident and rationale
- heartbeats (gino confirms 0027 defect flag noted; angel corroborates it as latent)

## Battery results @ `5ada32d`
- Gate-C scan (own driver): **6 violations** (was 14), byte-identical, pinned, controls pass, 326 registry / 356 files — payload `033bb7f5…`
- The pin refresh resolved all 8 `datatruck-import.ts` violations: the 4 `stale_or_unmatched_exemption` cleared AND the 4 companion `unresolved_sql` re-covered by the now-matching exemptions — exactly the predicted mechanism
- Remaining 6 (identical to before, pending registration):
  - `tests/e2e/accessibility-management.spec.ts`: 3× `unregistered_migration_fixture_access` (lines 26/27/33) + 1× `unresolved_sql` (line 68)
  - `tests/unit/datatruck-import-state.test.ts`: 1× `unregistered_migration_fixture_access` (line 9) + 1× `unjustified_target_free_migration_fixture_callback` (line 94)
- `ready=false` remains CORRECT — fail-closed until scan-299+ registers the new-spec accesses

## Drift-cycle observation
This completes a full L4 cycle in production: code edit (`a56a0ac` +10 lines) → pin drift → scanner flagged both stale pins AND re-unregistered accesses (`ready=false`) → pin refresh commit → partial closure → remaining debt = new-file registrations. The scanner's conservative double-flagging (stale exemption AND unresolved) is correct behavior — it forced the refresh commit rather than silently absorbing drift.

*Filed by Rob — verification lane.*
