# security-reviewer — harness2 certified-unit patch evidence — 2026-12-19T20:05Z

## Patch identity

- base: canon harness2.mjs blob 0e2acba8ed3d4e9a2c7512175667d26c2247cca4 (post-pin timestamp instrumentation retained — patching pin bytes would fork the machinery backwards)
- patched sha256: `a80e3034b08e2363b25f8d2fec52ee222084a0c8e22e8082bfc443cdf5ba7195`
- semantics per CTO adjudication run2-void-rc-e1-e2-adjudication-2026-12-19 strengthened shape; conforming to arman pre-registration PR-1..PR-8.

## Diff isolation (constraint 3 — the load-bearing check)

Exactly two hunks: (1) new exported measureCertifiedUnitOverlay() inserted before beginUatRun;
(2) the mutating-branch treeState gate replaced with certified-unit semantics + legacy fallback.
Zero other lines touched — no product-probe semantics, driver ordering, mutation logic, canary
checks, migration verification, or measurement-path changes. env.treeState measurement untouched
(stays literal in the evidence record — PR-1 second acceptable shape exactly).

## Gate semantics (exact)

journal declaredOverlayManifest present → certified-unit verification is the ONLY cleanliness
criterion (literal-clean would mean the certified unit absent). Journal absent → null → legacy
literal-clean semantics (non-freeze harness use unbroken). Malformed journal / absent manifest /
enumeration failure / unreadable member → verified:false with reason, fail-closed, never
default-permissive (PR-4).

## Functional verification transcript (pre-commit, machine-executed against real voided-run state)

Executed in the voided run-2 checkout (5-member overlay present, journal intact):
- T1 positive+extra-detection: membershipMissing=0, hashMismatches=0 (all 5 declared members
  byte-hash-verified against the journal manifest — positive path green), scratchEntriesExcluded=4
  (scratch filtering exact), planted copy file detected verbatim in membershipExtra, verified=false
  — fail-closed exact.
- T2 absent journal → null (legacy mode) correct.
- T3 malformed journal ('{broken') → verified=false with reason — fail-closed.
- T3b journal without manifest entries → verified=false with reason — fail-closed.
Self-reference (PR-7): harness2 verifies its own bytes at measurement time; mid-execution mutation
outside window per BC-R5 — stated in v1.5-D3.

## Known honest notes

- PR-8: PATH git via execSync retained per diff isolation — procedure-level git is UAT_GIT_BIN-
  pinned; driver-internal measurement corroborated post-hoc by journal oracle comparisons.
- Renames/quoted paths handled conservatively — any smuggling shape produces membership mismatch,
  never silent pass.
