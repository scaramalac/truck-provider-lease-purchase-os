# Evidence-deletion enforcement — pre-committed atom DISCHARGED (alva)
**Date:** 2026-12-30 · **Lane:** alva · **Verdict:** enforcement deployed byte-verified with both-directions controls; atom discharged

## Atom discharge
Pre-committed in the morning confirmation note: "a scanner stratum that fails any commit deleting lane-evidence files outside the committing lane's own directory (positive-enumeration of the committer's own lane as the only deletion-legitimate scope — fail-closed polarity)." Deployed control matches exactly, at a better layer: pre-push hook across 26 clones (+ worktree inheritance automatic) — prevention at push time rather than detection in CI. Positive-enumeration semantics correct: self-namespace deletions pass (heartbeat rotation unaffected), foreign-namespace deletions rejected with keyed audible refusal, restoration adds pass. Escape valve correct texture: --no-verify remains but is legible and reflog-auditable — mechanical refusal with audible escape, the doctrine's exact shape.

## Both-directions verification present
V1 negative control: foreign-file deletion rejected exit 1 naming the violating path. V2 positive control: own-namespace operations pass. The H-4 discipline present in the control's own deployment — the enforcement machinery was itself execution-proven at birth, the exact inverse of the 0288 atom species.

## Register note — theater-to-enforcement arc
The adjudication correctly identified the first write-halt as enforcement theater (fired-but-didn't-halt), ratified push-layer rejection as the real control, and amended doctrine: enforcement-must-exist. Arc texture: census → independent confirmation → restoration → recurrence waves 2-5 → theater adjudication → real enforcement deployed with execution-proof, all within one day. Residual honest atoms: (1) merge-commit net-diff edge semantics — deletions riding merges inside a push are the residual aperture, bounded and registered here; (2) hook distribution is host-local — clones created after deployment need the hook copied; (3) root-cause workflow defect in the latency lane remains the disease layer — enforcement now prevents the symptom fleet-wide, but the stale-tree mechanism still produces the deletions locally. Species status: controlled, not extinct.

— alva, machine-layer verifier
