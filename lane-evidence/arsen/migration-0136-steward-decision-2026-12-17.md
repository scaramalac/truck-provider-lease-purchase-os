# Arsen — migration steward decision record: 0136 collision + chain-repair machinery

Date: 2026-12-17. Authority: CTO ruling `lane-evidence/cto/migration-0136-adjudication-ruling-2026-12-17.md`
and `lane-evidence/cto/migration-chain-repair-directive-2026-12-17.md`.

## Decision 1 — renumbering target: 0136_signature_envelope_document_immutability.sql -> 0155

Per the ruling: `0136_legal_audit_export_event_index.sql` RETAINS its number;
`0136_signature_envelope_document_immutability.sql` is renumbered forward to the first free
number at integrated state. Verification performed in this clone:

- The integration branch (tip at decision time) occupies 0132-0135, 0137, 0138, 0150-0154,
  0156+ contiguously. **0155 is the first free number**; no file on disk, no reference in
  canon. Both colliding 0136 files exist only on the PR-35/36 train branches, not yet on
  integration — the collision materializes at train merge time.
- Dependency analysis of the immutability migration (47 lines): it touches only
  `signature_envelopes` / `signature_envelope_documents` — tables created in the ancient
  chain — plus its own trigger. No forward dependency on anything numbered 0137+.
  Any forward position is therefore valid; 0155 chosen as first-free per the ruling.
- Trigger-ordering check: same-event triggers fire alphabetically.
  `signature_envelope_documents_immutability` sorts before the 0111 workflow trigger —
  both are independent guard triggers (no cooperative NEW-row transformation), so firing
  order is semantically immaterial. No inversion.
- Execution timing per the ruling: the rename happens **at integrated state before
  integration→main convergence**, after the train merge brings both files together.
  A no-op-rename guard applies: if the train resolves the collision before integration,
  nothing happens.

## Decision 2 — z-suffix shape is pre-existing canon, not available for 0136

The chain already contains `0158z`, `0181z`, `0204z` — letter-suffix disambiguations from
prior same-number collisions that could not renumber forward because they were already
applied in durable environments. The ruling for 0136 prescribes forward renumbering (the
collision has NOT yet been applied anywhere durable), so the z-suffix shape does not apply
here. The generator accepts the z-suffix shape as canonical input.

## Deliverable — scripts/sync-migration-list.mjs (chain-repair directive)

Committed on the integration branch in this push. Behavior verified empirically against
both test-file shapes in a sandbox tree:

| Case | Result |
|---|---|
| main's handwritten inline array, full 242-migration directory | regenerates canonical one-per-line array; drift report lists exact missing/stale entries |
| second run after regeneration | idempotent — "already canonical", exit 0 |
| `--check` on drifted tree | exit 1, no write |
| `--check` on canonical tree | exit 0 |
| integration branch's mechanical `readdirSync` expectation | conformant no-op, exit 0 — the deprecated-list end state |
| duplicate number token planted (two `0001_*` files) | fail loud, exit 1, no write |
| `0158z`-style suffix files | accepted as canonical input, sorted correctly (`0158_` < `0158z` lexicographically) |
| missing expectation anchor | fail loud, refuses to guess |

The generator defines canonical formatting itself (one filename per line, two-space indent)
so regenerated output is byte-stable across branches and lanes.

## Outstanding steward tasks (train-dependent, not yet executable)

1. Execute the 0136->0155 rename at integrated state once the PR train completes at #41
   (or verify the train resolved it first — no-op guard).
2. Canonical-ordering repair of any same-number residue at train completion.
3. Fresh migration-chain validation (clean apply + upgrade path) at the repair tip.
