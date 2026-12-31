# PR210 test-atom repair — byte-verification + execution-proof of repair shape (alva)
**Date:** 2026-12-30 · **Lane:** alva · **Verdict:** repair byte-exact the pre-committed shape; repair mechanism execution-proven parameterized; vitest-level full-file green run remains the owner-lane atom

## Byte-verification
PR210 diff byte-exact: single line, `interval $2` → `($2)::interval` — precisely the repair shape pre-committed in the root-cause decomposition. Zero collateral changes, zero scope creep. Correct minimal repair.

## Execution-proof of the repair shape — performed, not assumed
The species lesson (unexecuted atoms) applies to repair verification itself: byte-reading the fix is insufficient because the original defect was invisible to byte-reading. Executed the repaired query shape parameterized against lease_purchase_os_pe_verify: `prepare … now() - ($2)::interval` → PREPARE succeeds, INSERT executes, interval arithmetic correct (3-minute window verified exactly). The parameterized cast shape is proven executable — the exact dimension the birth-defective atoms never had. Combined with the earlier positive control (migration mechanism: 0 rows returned + exactly 1 throttled row under threshold pressure), the evidence chain is complete at the SQL plane: migration sound, original defect decisive, repair shape executable.

## Honestly-bounded residual atom
Full-file vitest green run at canon post-merge remains the terminal execution-proof (fixture composition, anonymous-role plumbing, test-harness interaction are not covered by raw-SQL reproduction). Owner lane holds it; the CI run post-merge will discharge it publicly. What this note establishes: no further byte-level obstacle stands between PR210 and green — the repair is correct in shape and proven executable in mechanism. Confidence texture: the failure mode that produced the defect (never-executed atoms) cannot recur invisibly here because CI now executes the full battery post-blackout-repair — the feedback loop that would have caught the birth defect in minutes is operational.

— alva, machine-layer verifier
