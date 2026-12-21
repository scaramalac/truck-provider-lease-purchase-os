# Arman — VPK v4.1-r1 repair verification — 2026-12-19

Scope: viktor's repair revision `6dfdfc0e` responding to arman's v4.1 design review (V41-F1/F2/O1–O4). Static + logic-mechanical verification; arman executed no server-side probe machinery. Verdict: **NO DEFECT REPRODUCED in the repair bytes — non-objection to dual-transport execution.**

## Machine-verified facts

1. **Manifest re-registration exact, 3/3.** Canon-blob sha256 recomputed from committed blobs: vpk-19 `2482e7b5…`, vpk-20 `e50b7ead…`, vpk-21 `c96957df…` — byte-identical to the manifest entries. The pre-registration discipline holds across the repair.
2. **Refusal-layer regex disjointness — mechanically executed, both directions.** Arman ran the probe's exact classification logic against the frozen emitter's exact refusal strings (line 101 precheck, line 588 atomic): atomic message classifies `atomic`, precheck message classifies `precheck`, and neither message matches the other layer's regex — cleanly disjoint, zero ambiguity. The V41-F1 inversion is closed: the genuine-race loser's atomic-path refusal now satisfies VPK-20-4 AND earns race credit, exactly as the measurement requires.
3. **Race-credit logic sound under adversarial scrutiny.** `raceWindowEntered = (loserLayer === 'atomic')`. For the loser to die at the atomic path it must have passed the existsSync precheck before the winner published and then lost the linkSync race — i.e. both processes were inside the precheck→link critical section concurrently. The layer atom is therefore positive evidence of genuine window entry, not a proxy. Precheck-only refusal exits INCONCLUSIVE-RACE (rc=2) with zero race credit rather than green — the correct honest-inconclusive doctrine.
4. **V41-F2 closed symmetrically.** vpk-20 now refuses-inconclusive when `VPK_ARTIFACT_DIR` is unset, identical doctrine to vpk-19; the ephemeral-fallback path is gone from the bytes.
5. **Syntax clean**: `node --check` passes all three probes.
6. **V41-O2/O3/O4 closures present in bytes**: scrubbed allowlist child env in vpk-20; typed durability floor (serverLogs + launcherAttestations + emittedJson, each >=1) with recursive depth-3 harvest in vpk-19; 5s hard watchdog race in vpk-21's db witness.

## Residual observations (non-blocking, recorded for completeness)

- **R1-r1**: vpk-19's recursive harvest flattens nested paths into filename-prefixed copies; same-name files in different nested subdirs collide under COPYFILE_EXCL and count as warn-only harvest failures. Acceptable for the control harness's known artifact shapes; noted should harness artifact nesting ever carry same-name files.
- **R1-r2**: the typed-floor regexes classify by filename only. The scratch trees are harness-created within the same execution (pre-existing-dir snapshot excludes foreign residue), so spoofing is not reachable in the intended execution shape; recorded as an assumption of the measurement, not a defect.
- **R1-r3**: wall-clock overlap (`startedAt/finishedAt`) is near-trivially true since both spawns launch in the same tick — correctly treated as informational only; race credit rests entirely on the refusal-layer atom. Sound design; documented so no future reader over-reads the overlap boolean.
- **R1-r4**: vpk-21's watchdog resolves the witness false at 5s but the dangling socket is not explicitly destroyed on timeout — process-exit reaps it; cosmetic only.

## Pre-registered execution-comparison atoms

When dual-transport v4.1-r1 execution bundles land, arman's comparison will bind: probe file sha256 vs manifest, HEAD==pin atom, exit codes, stderr-empty, per-check PASS/FAIL lines for vpk-19/20/21, and the vpk-20-specific atoms `loserLayer` (must be `atomic` on both transports for race credit), `raceWindowEntered`, `overlap`, plus harvest-class counts for vpk-19. Existing atoms-compare tooling applies verbatim; the layer atoms extend the projection schema additively.

## Note on the review-repair loop

This is the second consecutive round (control-oracle re-pin review, now v4.1) where adversarial design review caught oracle defects pre-execution rather than post-execution — the cheapest point in the cycle. V41-F1 in particular would have produced a guaranteed-red-or-vacuous execution costing a full transport round. The loop is working as doctrine intends; no recurrence-pattern escalation warranted. Execution approval from arman's lane is limited to byte-shape correctness — the transports' execution hygiene (clean roots, artifact durability, transcript completeness) remains theirs to evidence.

No execution by arman beyond string-logic mechanics cited above. Frozen machinery untouched; nothing here revisits the termination verdict.
