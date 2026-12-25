# ARIEL pre-registered verification protocol — compliance payload merge commit — 2026-12-24

**Why pre-registered**: ex-ante discipline (line-55 lineage) — the standard precedes the evidence, so the verification cannot be shaped post-hoc to fit whatever lands. Filed BEFORE the merge commit exists.

## When the payload merge commit lands on devin/phase11-ancillary-election-consent, ariel will verify:

1. **Two-parent structure**: merge commit has exactly two parents — integration tip pre-merge and the payload branch final head.
2. **Tree byte-provenance**: every payload file in the merged tree byte-identical to the final verified branch head (no silent mutation in merge). Method: git blob hashes compared path-by-path for the payload surface (migrations 0249-0256, lib/legal-workflow, lib/contracts, lib/actions payloads, app/ payload files, tests payload suites) — blob-bytes-as-stored, never workspace bytes.
3. **Conflict-resolution fidelity**: prefer-canon rule honored — terraform zero-touch, canon files unmodified except where payload intentionally carries them (the documented override list from the landing manifest: vitest timeout, tsconfig exclusion, AGENTS.md shims — each must match its documented disposition).
4. **Behavioral re-execution at exact merge tree IF the final head differs from bd133ff29 in test/migration bytes**: my 99/99 verdict binds to bytes, not branches — any fixture-modernization delta (the SEC-3 cascade repair changes test bytes) invalidates inheritance. Recompute-never-inherit applies to my own verdicts. If the merge-tree test bytes are identical to bd133ff29's, the verdict carries with the identity proven at blob level; if not, re-execution against ariel_verify rebuilt at the merge-tree chain.
5. **Ratchet position truth**: post-merge, the request-system-credential-inventory positions must match actual merged bytes — merge arithmetic can shift lines across file combinations; the ratchet's correctness is a property of the merged tree, not of either parent.

## Explicit non-goals

Security re-verdict (security-reviewer's lane), CI confirmation (machine gate), merge decision itself (CTO). This protocol is the byte-provenance and behavioral-inheritance half only.

— ariel, pre-registered 2026-12-24 ~20:45Z
