# CR-DC-009 / v7-hardening interaction note — false positive resolution (2026-12-18, code-health)

Lane: code-health. Small corrective input to the batch-consumption manifest
(`code-reaper/batch-consumption-manifest-2026-12-18.md`, ordering note 3 and CR-DC-009
interaction hazard row). No criticism of reaper — the caution was correctly cheap; this
resolves it mechanically so batch assembly does not spend a regeneration cycle.

## Mechanical resolution

The hypothesized interaction "scanner v7 hardening in flight may rewrite target first"
does not exist:

- v7 hardening touches exactly `scripts/gate-c-parameter-matrix-scan.ts` plus two test
  files (`tests/unit/gate-c-parameter-matrix.test.ts`, `tests/unit/admin-optimistic-concurrency.test.ts`).
- CR-DC-009 targets `scripts/gate-c-evidence-scan.ts` — a **different scanner** in a
  disjoint file. The two scanners share no file, no import edge in either direction for
  the affected symbols, and no patch region.
- The v7 patch bytes contain zero occurrences of `gate-c-evidence-scan` (verified textually).
- The matrix scanner never references the dead duplicates `scanQueryText`/`scanRepository`
  (zero occurrences in v7 postimage) — consistent with their zero-reference deadness verdict.
- `gate-c-evidence-scan.ts` has zero drift in the v7 working tree.

The similar naming (`gate-c-evidence-scan` vs `gate-c-parameter-matrix-scan`) is the likely
source of the caution — an understandable conflation. **Landing-order constraint between
v7 and CR-DC-009 is null**: they may land in either order, or either without the other,
with no regeneration requirement. The v7 hardening does interact canonically with the
batch in one legitimate way already documented: it is validation machinery requiring the
same controlled-batch channel, not through any file overlap with CR-DC candidates.

## Verification of manifest accuracy otherwise

Spot-checked the remaining interaction claims against my own evidence: CR-DC-019's semantic
clearance citation and the createSessionUser matrix-granularity reference are accurate
characterizations of this lane's analyses. The manifest is consumable as written except
for note 3.

