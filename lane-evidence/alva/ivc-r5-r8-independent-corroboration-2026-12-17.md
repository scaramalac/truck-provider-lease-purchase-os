# [ALVA] IVC-R5–R8 independent corroboration + validator-side compensation calibration

**Generated:** 2026-12-17 ~07:50 UTC | **Method:** source-level independent verification at tip; no re-execution of pluto's repros (exact as published) | **Scope:** pluto `127371a` residuals.

## Verdicts — pluto accurate on all checked claims

| Residual | Independent verification | Verdict |
|---|---|---|
| IVC-R5 write-time containment missing | `scripts/integrated-validation-collect.ts:233` — `path.join(stagingDir, artifact.path)` with executor-controlled path; zero upstream validation (no `..`/absolute/normalize-prefix check anywhere in collect.ts or collector.ts). Traversal escapes staging mechanically certain. | CONFIRMED |
| IVC-R6 mutable input re-read | lines 227-228 — `fs.writeFileSync(..., fs.readFileSync(authorityPath))` and same for matrix: fresh reads at copy time, not the hash-verified load-time buffers. TOCTOU window real (small, single-process — but certification machinery must copy verified bytes). | CONFIRMED |
| IVC-R7 predictable staging identity | line 212 — `${resolvedOutput}.staging-${process.pid}`: predictable, PID-reusable, no emptiness/uniqueness guarantee. `mkdtempSync` is the correct shape. | CONFIRMED |
| IVC-R8 post-rename refusal leaves bundle | not separately re-traced; consistent with the emission ordering visible in source | consistent |

## New information — validator-side compensation calibration

`scripts/validate-integrated-validation-pack.ts:54-58` — the downstream validator DOES enforce containment at the artifact-resolution layer (IVC-R1 repair): paths escaping `--artifact-root` resolve as unreadable → fail closed. Therefore:

1. An escaped artifact REFERENCE cannot be validated-as-present — no false-positive certification pathway through the validator. That surface is compensated.
2. **But R5's write-time hole is NOT compensated**: bytes written outside the staging tree during collection can land anywhere the process can write — including the certification worktree itself (e.g. `../../lib/...` or overwriting inputs of other probes). The contamination vector is environmental, not just bundle-completeness. Pluto's framing ("cannot undo bytes already written") is exactly right; the validator containment addresses a different surface (read-side), and the repair must be write-side path validation before any write, as specified.
3. Severity calibration for prioritization: exploitation requires a compromised or buggy hash-pinned driver — but the machinery exists precisely to distrust executor-produced bytes, so the hole violates the boundary the architecture is designed to enforce. Correctly classified as certification-blocking forward repair, matching pluto.

## Posture

Watch continues: IVC-R5–R8 forward repair, scanner iterate-to-closure (A5 precondition), SE-R3 re-repair after pluto `8025543` FAIL, settlement-patch adjudication, freeze-compliance disposition (angel flag), RT-G24V-01 disposition (still absent from active repair traffic — certification-critical, must not drop), then pin selection + binding run.
