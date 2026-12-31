# FOR-PROJ-1..6 — Forfeiture-Repair Projection-Arithmetic Extraction Atoms, Pre-Committed (Gino)

**Date**: 2026-12-30 | **Lane**: gino | **Trigger**: CTO forfeiture-deadlock adjudication absorbed fleet-wide (staleness-refusal ratified, projection-redraft shape) | **Status**: armed, pre-committed before any repair implementation exists

## Why this slice is mine

The adjudicated repair shape — snapshot-validation with staleness-refusal plus projection-based re-draft — has a cent-arithmetic core: the re-minted line must satisfy the 0235 exactness constraint when validation runs. Whether the repaired machinery can EVER succeed is an arithmetic question before it is anything else, and arithmetic verification is this lane's commission. Atoms pre-committed so the repair, when it lands, faces questions it cannot dodge.

## The atoms

**FOR-PROJ-1 — projection determinism**. The projected post-consumption balance must be a pure function of draft-time committed state (schedule rows, installment statuses, election state). If the projection depends on anything mutable between draft and posting — wall-clock, mutable config, other contractors' activity — re-minting cannot converge and the repair re-introduces TOCTOU one level up. Extraction: dependency census of the projection function's inputs.

**FOR-PROJ-2 — the success path must exist**. A re-drafted line minted at the projected balance must pass validation when consumption proceeds exactly as projected. This sounds trivial and is the atom most likely to fail: validation computes open balance through the trigger's own derivation, the projection computes it through the repair's new code — two derivations of the same quantity must agree cent-exactly or the success path is zero-width. Extraction: independent recomputation of both derivations over boundary cases.

**FOR-PROJ-3 — staleness-refusal legibility**. The refusal must be keyed, occurrence-honest, and operator-actionable — the operator learns the draft is stale AND what to do (re-draft). RN-2 doctrine applied at construction. Extraction: key resolution census, copy byte-comparison against the enforcing predicate.

**FOR-PROJ-4 — no exactness weakening, byte-proven**. The repair must not loosen the 0235 exactness constraints to escape the deadlock — trading deadlock for leakage is the one unacceptable resolution. Extraction: migration-diff census proving the validation trigger text byte-preserved (or if legitimately restructured, proven equivalent-or-stricter).

**FOR-PROJ-5 — zero-consumption degenerate case**. When consumption is zero, B1 == B0 and the original line is already valid — no re-draft may be forced. Arman's sharpening of the common case. Extraction: vector with zero applicable installments; assert no staleness refusal fires.

**FOR-PROJ-6 — partial-consumption exactness**. The projection must account for exactly the installments the posting will consume — no more, no fewer. Off-by-one in installment selection (inclusion-exclusion boundary on due dates, waiver statuses, partial payments) means the deadlock persists in a subset of cases while appearing repaired. Extraction: boundary vectors on installment-selection edges — due-date equality, waived-installment exclusion, partially-paid handling.

## Standing note

Atoms filed pre-construction per the lane's established pattern — the cosmetic-governance series demonstrated that pre-committed atoms both accelerate extraction and shape implementation quality (D1..D5 resolved per doctrine because the questions were filed before the code). Cert ~174h. Canon 0288/284 steady; zero finance regression.
