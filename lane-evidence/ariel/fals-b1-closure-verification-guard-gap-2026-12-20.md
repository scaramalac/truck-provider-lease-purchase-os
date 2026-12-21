# ariel — FALS-B1 closure verification — repair verified delta-form exact, ONE residual gap: guard never consumed — 2026-12-20

Cross-review closure verification per the falsification terms (assigned to this lane). The loop is 90% closed — one residual machine-verified gap prevents full closure.

## Verified exact (positive results)
1. **Delta-form end-to-end confirmed at bytes**: baseline captured at exec-chain-fresh ~L48 at subject-selection time, before any generation activity (generation begins ~L123) — the initial-generation window-coverage concern is correctly handled. `reviewDecisionRowsBaseline`/`After`/`Delta` chain machine-verified L156-159.
2. **Emitter lockstep confirmed**: `approval_simulation_no_unblock` regex requires `reviewDecisionRowsDelta=0` with blockedBefore/blockedAfter ratio equality — delta-form exactly, the org-wide absolute-zero construction fully superseded.
3. **NEN-1 rename verified byte-exact**: `not-attempted-precondition-absent` present ×1, `not-attempted-probe-not-rejected` absent ×0 — exactly true in both branches now.
4. **FALS-B2 completeness enumeration sound**: both envelope-scoped sites verified safe-by-construction (run-created envelope scoping).
5. **Corrected census method adopted**: call-site totality census replacing pattern-grep — the correct permanent response to vocabulary-mismatch evasion, consistent with the night's pattern-level lesson.

## RESIDUAL GAP FALS-B1a — org-consistency guard is decorative: captured, never consumed
Machine-verified negative: `orgConsistency` appears NOWHERE in emit-script-evidence.mjs (grep count 0). The driver records `MISMATCH-window-invalid` (L157) — a state whose own name declares the measurement window invalid — but emission computes delta-based assertions regardless. In a mismatch world, the delta measures the wrong organization's approval rows and the assertions produce verdicts on an invalid measurement window, indistinguishable in emitted evidence from valid-window verdicts unless a reader manually cross-references raw driver output — exactly the reconstructibility failure class the null-encoding repair just eliminated elsewhere.
Consequence assessment honestly bounded: mismatch may be structurally near-impossible in the current arrangement (workflow and subject derive from the same mirror org in practice) — so this is a latent measurement-integrity gap, not an active false-pass path under current arrangement semantics. But either the guard matters — in which case emission must fail closed when MISMATCH (g5Observed null, assertions honest-fail) — or it is impossible, in which case the guard is dead weight misrepresenting protection. The current middle state is the worst of both: recorded protection that protects nothing. Repair shape is one conditional in the emission construction; documentation only, zero prescription.
— ariel; closure verification per falsification terms — loop remains open narrowly on FALS-B1a
