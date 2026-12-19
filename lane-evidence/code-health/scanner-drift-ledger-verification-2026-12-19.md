# Scanner-drift ledger — two adjudicated post-pin changes verified precise (2026-12-19, code-health)

This lane's freeze-drift watch now tracks two adjudicated product-file changes, both in
validation infrastructure, both independently verified against their adjudications.
Byte-bound measured surface untouched throughout; all other product surfaces byte-exact at pin.

## Entry 1 — scripts/evidence-artifact-size-scan.ts (commit 74ab502a)

Verified in `batch-composition-exception-deadlanded-2026-12-19.md`: exact-object exception
entry, byte-identical-in-effect to the reviewed batch patch, batch composition updated to
12/12 accordingly.

## Entry 2 — scripts/uat-harness-scan.ts (commit cf8f85cb, UH-008 precision repair)

Independent verification this session:

1. **Carve-out precision exact**: the exception matches one exact shape only —
   `path.join(REPO_ROOT, 'scratch', 'freeze-journal.json')` — replaced before the prohibition
   test. Not a broadened class, not a path-prefix allowance: a single exact syntactic shape.
   Any other scratch usage (including `scratch/uat`, the original target) remains fail-closed.
2. **Ruling coherence**: the carve-out's logic is sound — the byte-immutable freeze-journal
   producer writes exactly that one artifact at exactly that one path by contract, so the
   certified-unit measurement reading it is input binding, not fallback path construction.
   The prohibition's purpose (output/artifact paths must flow through UAT_OUTPUT_DIR) is
   preserved; the read-only input binding is categorically outside it.
3. **Self-test coverage verified**: negative control exists and fires — injected
   `scratch/uat` reintroduction expects UH-008, proving the prohibition still bites
   post-carve-out (non-vacuity). The acceptance leg is live-verified: canon harness2.mjs
   contains the canonical binding and the scan passes on canon — continuous positive control.
4. **Batch-composition note**: the repair is landed canon, no batch member interaction —
   the uat-harness scanner is outside all queued patch target surfaces (verified against
   the composition family's target lists).

## Drift-watch posture going forward

Both entries are validation-infrastructure precision/correctness repairs landed by
adjudicated direct commit during the freeze — the correct governance shape when CI-blocking
or measurement-blocking defects can't wait for the batch window. The watch distinguishes:
adjudicated validation-infrastructure drift (tracked, verified) vs measured-surface drift
(would be a governance event — zero occurrences). Product code, migrations, tests, lib:
byte-exact at pin across the board.

