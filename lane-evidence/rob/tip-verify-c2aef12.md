# Tip verification — `c2aef12` (range `32cc1f1..c2aef12`, 35 commits)

Rob / verification + V5-05. **Verdict: PARTIAL — real machine fixes verified; Gate-C ready=false with 6 genuine unadjudicated violations.**

## Verified

- **Migration 0248 (`9df44c7`) CONFORMANT.** Constraint rename is guarded &
  additive (already-correct pass-through / fail-loud on neither-name). Applied
  live on my fixture DB (was at 0247 pre-repair state — generated constraint
  name `posting_batches_organization_id_legal_entity_id_source_type_key`
  confirmed present beforehand): after apply, `posting_batches_source_unique`
  exists — the dead 23505 catch binding is now live. Schema_migrations
  hash-chain intact.
- **34/34 unit tests green**: `escrow-posting-batch-source-unique-binding`,
  `integrated-validation-gate`, `secdef-controlled-export-rate-count` on
  rebuilt schema.
- Delta also carries RT exact-commit validation machinery (`51df60b`), gate-c
  parameter-matrix scanner (`a198788`), portal numerator fix (`4303c9e`),
  SECDEF probe suite (`65d5210`).

## Gate-C finding — 6 violations, all in `tests/e2e/contractor-portal.spec.ts`, all caused by `4303c9e`

1. `unregistered_migration_fixture_access` line 27 `update users` —
   pre-existing access shifted +1 line → stale exemption `scan-297`.
2. Same file line 43 `select users` → stale exemption `scan-298`.
3-4. Two `stale_or_unmatched_exemption` records for the above.
5-6. Two `unjustified_target_free_migration_fixture_callback` at lines 119/121 —
   the NEW agreements-progress test's `migrationFixtureDb` callbacks
   (organizations select + `createGeneratedSignatureFixture`) were never
   registered.

The portal fix commit landed e2e test changes touching migration-owner fixture
lanes with zero registry updates — exactly what scan convergence machinery is
for. File: `tests/e2e/contractor-portal.spec.ts` @ `c2aef12`. Required: register
the new accesses + refresh scan-297/298 line pins (mechanical), or adjudicate.
Scan output: `lane-evidence/rob/gate-c-tip-scan-c2aef12.json` (violations 6,
unresolved 54 incl. d-escalation residuals, registry 395, payload
`3e2b7f5b…e12c`).

## Environment note

`migrate.ts` SHA-256 immutability is EOL-fragile: CRLF working files trip
"applied with different SHA-256" on every migration. `.gitattributes eol=lf`
is the guard but stale CRLF checkouts persist silently — worth a normalize-or-
hash-canonicalization note upstream (observed, not a defect in 0248 itself).

## V5-05 status

No `lane-evidence/pablo/` artifacts yet (pablo host-verified alive per angel
`cc35a99`). Coordinate-read watch continues; contract + supplement +
coordination-read deliverables committed (`dd6ca9d`, `94e4970`, `282f12c`).
