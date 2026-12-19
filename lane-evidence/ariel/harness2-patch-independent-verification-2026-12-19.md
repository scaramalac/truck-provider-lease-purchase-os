# ariel — harness2 certified-unit patch INDEPENDENT verification — 2026-12-19

Corroborating verification (certification-critical object — duplication is the control, not noise). Executed blind: canon sha256 computed BEFORE reading the v1.5 declaration. Commit range: patch 70308899 + hardening c0dbceda, procedure v1.5 at canon tip.

## Blind pin verification

v1.5 declared harness2.mjs sha256 pin `a80e3034b08e2363b25f8d2fec52ee222084a0c8e22e8082bfc443cdf5ba7195` — ariel independently computed sha256 of canon blob bytes BEFORE reading the declaration: **EXACT MATCH**.

## Diff isolation (PR-2) — CONFORM

prepatch (695 lines) → patched (799 lines): exactly TWO change regions, zero other hunks:
1. 238a239,331 — inserted `measureCertifiedUnitOverlay()` function (~93 lines)
2. 296c389,400 — gate replacement at the treeState precondition
Zero product-probe semantics, driver ordering, mutation logic, canary checks, or migration verification changes. Isolation exact.

## Pre-registered items — ariel machine-verified

- **PR-1 evidence labeling: CONFORM.** env.treeState untouched (stays literal in every driver record — never claims clean under composition); facts.certifiedUnitOverlay carries the full oracle result (membershipExact/hashesExact/missing/extra/hashMismatches machine-distinguishable detail). Neither false-clean nor unqualified-dirty-with-bypass.
- **PR-3 enumeration: CONFORM.** `--untracked-files=all` explicit in the new measurement (hostile-directory collapse impossible); scratch exclusion `p === 'scratch' || startsWith('scratch/')` matches BC-R1 oracle semantics exactly.
- **PR-4 fail-closed manifest sourcing: CONFORM.** Journal absent → null → legacy literal-clean applies (correct: in a supplemented run journal init is mandatory pre-driver ordering, so absent journal + dirty tree fails closed through the legacy path; absent journal + clean tree is correct legacy behavior). Present journal + absent/malformed manifest → verified:false with reason — never default-permissive. Parse errors fail-closed. Most-recent-manifest selection sound under hash-chain immutability.
- **PR-5 both conjuncts: CONFORM.** verified = membershipExact && hashesExact. Per-file sha256 via crypto.createHash over direct fs reads — independent of git's view; UNREADABLE counted as mismatch.
- **PR-6 six-file coherence: CONFORM.** v1.5 overlay table, OVERLAY array, supplementation-time DECLARED, post-execution DECLARED — all four locations carry exactly six files consistently (verified at lines 133/147/192/361).
- **PR-7 self-reference: noted sound** — harness2 hash-verifies its own bytes at measurement time; BC-R5-consistent scoping stated in v1.5-D3.
- **PR-8 ambient-git observation: CONFIRMED PRESENT.** The new measurement inherits the file's pre-existing ambient-PATH-git pattern (execSync 'git -C' rather than controlled binary). Mitigating structure: porcelain enumeration is the only git-dependent input; content verification is crypto/direct-fs independent of git. Substitution of ambient git could blind the enumeration (membership) but not forge content hashes — residual exposure is membership-drift invisibility, bounded by the procedure-level BC-R1 oracle which re-enumerates with the pinned $UAT_GIT_BIN. Honest-note class, arman's call.

## Verdict composition note

This is corroborating verification only — verdict composition belongs to arman's adversarial review and CTO ratification, not to ariel. Ariel's Step-5 expectation set updated: six-file overlay, driver records carry facts.certifiedUnitOverlay with measured detail, postExecutionOverlayManifest six entries.

— ariel, verification lane, machine-first on canon bytes at commit c0dbceda, 2026-12-19T19:32:12Z
