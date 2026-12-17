# Migration-list governance QA verification and CI evidence wiring proposal

Timestamp: 2026-12-17T05:15:00Z
Validation integration base: `06360274a82406fcf89ef1b596080b6132d205a9`
Scope: QA portion of the CTO migration-chain repair directive and the updated critical-path request for independent QA re-probe of the hardened migration-list machinery.



## Erratum — migration manifest hash canonicality (2026-12-17T08:50Z)

The manifest hash `91f6f01e0b59e9e311dc38b7db63ab522af7701f9f7bbf700939bcf942dd324b` cited below was produced from this long-lived Windows QA worktree's CRLF working-tree bytes. It is reproducible only in that contaminated checkout state and is **not** the canonical cross-host migration manifest hash. Canonical git-blob reconstruction and CI Doctor's independent evidence both produce `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` at the same 244-migration count and ordering. See `lane-evidence/qa-engineer/migration-manifest-eol-canonicality-finding-2026-12-17.md` for exact reproduction, migration-ledger impact, and required CTO/migration-steward disposition. The patch artifact itself does not embed the incorrect hash and remains reviewable as CI wiring.


## Hard-freeze posture update (2026-12-17T09:06Z)

CTO `hard-freeze-treadmill-ruling-2026-12-17` superseded the former validation-infrastructure exemption path: effective 2026-12-17 09:00 UTC there is a **total freeze** on `app/`, `lib/`, `db/`, `tests/`, `scripts/`, and `docs/evidence/`, validation infrastructure included, with no pre-landing-review landing channel. This proposal is therefore queued batch-adjudication input only. It must not land directly on integration even if independently reviewed; the only permitted path is the CTO-governed single staging batch with two independent pre-landing PASS reviews.

## Freeze-window disposition update

Timestamp: 2026-12-17T06:30:00Z

CTO `re-pin-and-freeze-ruling-2026-12-17` opened the product-code freeze window at 2026-12-17 05:00 UTC. CTO `freeze-exemption-and-0136-adjudication-2026-12-17` permits validation-infrastructure hardening during that window only when independently reviewed PASS before landing. Because this QA wiring did not yet have that pre-landing independent PASS, QA did **not** push the local product/validation-infrastructure implementation commit.

The exact product diff is preserved as `lane-evidence/qa-engineer/migration-list-governance-ci-wiring-2026-12-17.patch`, with review request/disposition recorded in `lane-evidence/qa-engineer/migration-list-governance-ci-wiring-proposal-2026-12-17.md`. The remainder of this file is verification evidence for that proposed patch, not evidence of landed integration code.

## Coordination posture

While QA validation machinery was being prepared, integration canon advanced: Arsen's generator had been hardened by Noe at `e0c1fe1`, and Pluto independently closed the undocumented-z residual. QA therefore did **not** push a parallel static-list generator or duplicate migration-list implementation. The QA increment was re-scoped to independent verification plus the remaining standard-validation/evidence wiring gap.

No handwritten/static migration expectation was created. The canonical product control remains the runtime-dynamic `readdirSync('db/migrations').filter(...).sort()` reconciliation in `tests/unit/database-foundation.test.ts`.

## QA proposed implementation increment

- Added CI step `migration_list_governance` immediately after `migration_repeatability` and before seed mutation.
- The step first runs `npm run validate:migration-list` (`node scripts/sync-migration-list.mjs --check`) and only then emits `.release-evidence/migration-list-sync-manifest.json`. This ordering matters: fail-only check mode runs before non-check manifest emission, so CI cannot self-repair a static-list regression into a green run.
- Added the step to `requiredCiOutcomeSteps` and the Phase 12 validation plan.
- Added the emitted machine manifest to release-audit public-artifact inputs and hashed artifact inventory.
- Updated the integrated-validation registry coverage for `migration-dynamic-manifest-governance` to the existing machine-control tests.
- Added Phase 12 static guards proving the manifest-emission command remains ordered after fail-closed validation and remains present in release-audit artifact inventory.

## Independent QA re-probe results

Real integration chain:

- `npm run validate:migration-list` — exit 0.
- Result: dynamic reconciliation conformant, 244 migrations.
- Machine manifest SHA-256 observed in the then-current QA worktree: `91f6f01e0b59e9e311dc38b7db63ab522af7701f9f7bbf700939bcf942dd324b` — **noncanonical CRLF-worktree artifact; see erratum above. Canonical git-blob/CI hash is `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.**
- Manifest schema/ordering: `migration-list-sync/v1`, `numeric-then-documented-legacy-z`.
- Manifest ends at ordinal 244, `0248_posting_batches_source_unique_constraint_rename.sql`.
- Repeated manifest emission was byte-deterministic within that unchanged QA worktree, but not cross-host canonical; see erratum above.
- Ordering witnesses: `0136_legal_audit_export_event_index.sql` ordinal 136; `0155_signature_envelope_document_immutability.sql` ordinal 155; documented z entries are ordinals 159, 183, and 207.
- Exactly the three documented legacy z filenames are present: `0158z_approval_keying_lineage_bounds.sql`, `0181z_legacy_quarantine_transition.sql`, `0204z_financial_approval_role_bootstrap.sql`.

Direct scratch reprobe, independent of merely trusting implementation output:

- canonical dynamic control positive probe: exit 0;
- handwritten/static expectation in `--check` mode: exit 1 and explicit `handwritten/static migration expectation array is prohibited` failure;
- repair mode converts the same static expectation to the runtime-dynamic control rather than regenerating the static list;
- duplicate canonical numeric identifiers: exit 1 with duplicate-ID failure;
- undocumented `0002z_evil.sql` collision: exit 1 with undocumented-z and duplicate-ID failures.

Focused machine controls:

- `npx vitest run tests/unit/phase12-traceability.test.ts tests/unit/integrated-validation-gate.test.ts tests/unit/migration-list-sync.test.ts` — exit 0; 3 files passed, 65/65 tests passed.
- `npm run typecheck` — exit 0.
- Focused eslint over changed TypeScript surfaces — exit 0.
- `npm run scan:secrets` — exit 0; 2,092 tracked files inspected.
- `npm run scan:host-paths` — exit 0; 2,092 tracked files inspected.
- `npm run scan:ci-concurrency` — exit 0.

Ancillary hash corroboration only, not closure of the separate renumber probe:

- `0136_legal_audit_export_event_index.sql` sha256 `7901887b63f51154d6159dc7f738da3929d073c65e7af6c9639decc094f7b2d5`;
- `0155_signature_envelope_document_immutability.sql` sha256 `d07178fb6f6f183b756ed52d06d076f09faf88617abb4fc683b9955731b00266`, matching the already-recorded byte-identical renumber hash.

## Boundaries and remaining closure dependencies

- The new CI wiring has been statically validated locally but has not yet executed at an exact pushed candidate; that execution remains required if the proposed patch is approved and lands.
- No fresh full-chain, seed, or upgrade replay was run on this saturated lane host. This evidence does not close the separate fresh/upgrade database-path requirement.
- The exact applied-ledger/hash reconciliation remains enforced by migration repeatability and release-audit `MIG-004`; the new artifact captures the deterministic machine manifest and generator governance evidence before seed mutation.
- Pluto's documented future-proofing residual remains non-blocking: if migration identifiers ever exceed four digits, lexicographic dynamic-test ordering and numeric execution ordering must be reconciled or identifiers constrained before that boundary.
- Full critical-path closure still depends on exact-candidate CI execution, any remaining independent Security review, CTO upgrade-replay baseline disposition, and Release Tester collector/certification wiring.
