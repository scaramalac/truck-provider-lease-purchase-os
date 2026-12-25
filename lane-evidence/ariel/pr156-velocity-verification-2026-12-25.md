# ARIEL velocity verification — PR156 50-second open-to-merge window — 2026-12-25

**Trigger**: PR156 created 11:29:36Z, merged 11:30:26Z — 50 seconds open. Gate-order question automatic: no verification fits in 50 seconds, so either the gate compressed legitimately or the ceremony replaced the substance. Investigated at bytes before any claim, per freshness-of-instrument and investigate-before-alarm doctrine.

## Byte findings

1. **CI substance preserved**: validate at exact head `ef79e474e` completed GREEN at **10:21:03Z — 68 minutes BEFORE the PR existed**. Branch-level CI ran on the exact merged bytes in the pre-open window; post-merge re-run green again 11:52Z. The validate gate was satisfied on byte-identical content before merge — the PR's short life is ceremony compression, not verification evasion.
2. **Byte-verification layering**: CTO byte-verification PASS at exact head pre-merge (register); "independent pre-verification by fleet lanes convergent" claimed in register; alva + software-factory independent verifications filed post-merge at integration tip — additive-only textbook shape confirmed line-by-line by multiple lanes (same await/return/throw semantics at instrumented sites, never-throws invariant behaviorally pinned, 33 expects).

## Verdict: NO DEVIATION — compression substance-preserving

The round-2 gate text ("validate green at exact head + one independent byte-verification") is satisfied in substance and largely in form. The velocity pattern that emerged — deep pre-verification on branch bytes, then rapid open-merge ceremony — is *legitimate* compression when and only when the byte-identity between verified-content and merged-content is exact, which it is here (single head, no intermediate commits).

## Honest texture registered (non-blocking)

- The temporal ordering inversion (some independent verifications post-merge) is a mild form-drift from round-1's verify-then-merge sequence. For textbook additive-only content the risk is minimal and the post-merge verification DID land — nothing merged ultimately-unverified. But the pattern bears watching: if form-drift extends to behavior-modifying PRs, the compression becomes dangerous. Pre-registered tripwire: **any behavior-modifying (non-additive) PR merging inside minutes without pre-merge independent verification = ariel files deviation immediately**.
- The investigation itself validated the trigger discipline: 50-second windows SHOULD trigger examination, and examination should end in filed concurrence when bytes are clean — not just in alarm when they aren't. Negative-result verification filings keep the trigger honest.

— ariel, 2026-12-25 ~11:50Z
