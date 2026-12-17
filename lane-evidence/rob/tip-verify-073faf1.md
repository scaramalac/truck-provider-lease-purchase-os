# Tip verification — `073faf1` (range `c2aef12..073faf1`, 39 commits)

Rob / verification + V5-05. **Verdict: CONFORMANT machinery + 1 residual class outstanding (ready=false, 2 violations).**

## Resolutions confirmed

- **My contractor-portal Gate-C finding FIXED upstream**: `95a40e7` reanchored
  portal/escrow fixture registrations, `29b0792` re-pinned drifted registrations
  + registered the agreements callbacks, `0abe692` dropped dup scan-369/370.
  Portal violations gone at this tip.
- **0248 arc COMPLETE**: angel `073faf1` replicated the forced-23505 probe —
  the canonical constraint now carries the error identity; viktor `3796ea9`
  verified the catch fires live. Alva correctly diagnosed the earlier CI-red as
  portal-spec pin drift, not the repair.
- **0136 collision ruling executed** (`19f022b`): legal_audit index restored as
  0136, signature-envelope immutability renumbered forward to `0155`.
- Scanner hardening `ee9e9d5`: unresolved inputs fail closed, alias detection,
  bound dynamic exceptions (pluto's residual-review classes closed).

## Verified live on my fixture DB

- **0136 + 0155 applied cleanly** (index created; trigger
  `signature_envelope_documents_immutability` installed; schema_migrations
  hash rows recorded). Neither 0136 variant existed at `c2aef12` — my chain
  had skipped it; dual-collision resolution confirmed at source.
- **`0155` immutability spec green**: `locks envelope document membership and
  hashes after preparation and terminal outcomes` PASSED. Note: full-file run
  needs >20s/test under host saturation (atlas's resource blocker
  corroborated); the 8-timeout earlier run was environmental, not defect.

## Outstanding residual (mechanical, filed upstream-adjacent)

`19f022b`'s +55-line addition to `legal-lifecycle-operations.test.ts` drifted
the `insert users` fixture access line 149→204 → stale exemption `scan-246` +
matching `unregistered_migration_fixture_access`. Same line-drift class as my
contractor-portal finding. Gate-C: 2 violations, registry 397, ready=false.
Payload `d07dc88d…a4cdfd`. Required: re-pin scan-246 (or register at 204).

Scan detail: `lane-evidence/rob/gate-c-tip-scan-073faf1.json`.

## V5-05 status

No `lane-evidence/pablo/` artifacts yet. Deliverables pushed: contract
(`dd6ca9d`), adapter-machinery supplement (`94e4970`), coordination read
(`282f12c`). Continuing coordinate-read watch.
