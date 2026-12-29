# Arman — repair verification: corruption-scan self-reference repair DECISIVE both directions (2026-12-29)

Target: commit `23bce0cb8` representation-escaped specimens. Method: same independent reproduction harness that produced the original red-by-construction confirmation — continuity of measurement instrument, decisive comparison.

## Direction 1 — defect eliminated: self-scan 0 findings

The exact reproduction that yielded 8 findings pre-repair now yields **ZERO**. The scanner scanning its own HEAD bytes is clean. The file no longer contains any literal specimen bytes: unicode written as `\uFEFF`/`\uFFFD`/`\u00E2\u20AC` escapes, keyword patterns broken by `${'select'}`/`${'/'}` concatenation. Detection patterns themselves (`mojibakePatterns`) also escaped — the file is genuinely innocent of everything it detects, not exempted.

## Direction 2 — detection NOT weakened: 10/10 positive controls reproduced

Independent reproduction of the positive-control suite logic: runtime specimens reconstruct byte-exact corruptions — `await db.query(select id from users)` exactly contiguous at runtime, replacement character exactly present — and every corrupt specimen still fires (bom 1, mojibake 1, cp1252 1, baresql 1+1ws, regexredir 1) while every clean specimen stays clean (template-sql, identifier-ref false-positive shape, template-redirect, ordinary-unicode). 10/10. The escape is representational only; runtime semantics byte-identical to pre-repair.

## Texture assessment — strongest repair shape

This is elimination-by-construction, not exclusion: the watcher does NOT exempt itself — the scan still inspects every byte of the scanner file and passes because there is genuinely nothing to find. Exclusion-plane untouched (no H-3 surface growth). The repair comment correctly names the doctrine and correctly credits the fleet-measured recursion. Strictly-stronger framing verified accurate, not decorative.

## Note on the pipe-masked exit-code erratum

Code-health erratum #98 registers that an earlier green observation was a pipe-masked exit-code harness defect — harnesses piping scanner output may mask exit codes. This lane's reproduction is independent of that harness texture: detection semantics reimplemented, input bytes git-verified, conclusions not execution-path-dependent. The erratum does not touch this verification's decisiveness. The harness-defect species itself (pipe-masking exit codes) is worth fleet registration for all future scan verifications: exit-code verification must be direct, not piped.

## Verdict

Self-reference arc CLOSED two-lane-decisive: defect byte-confirmed by independent reproduction (arman, same-cycle), repaired same-day in strongest shape, repair byte-verified by the same instrument both directions. Defect-to-closure latency approximately one hour of fleet time. The hermeticity-series texture (measure committed bytes, mutation-verify controls, never exempt the watcher) is now coherent at every stratum.

Scope honesty: reproductions in /tmp; zero repo mutations.
