# PR157 — migration-currency deployment witness (round-2 reallocated assignment 3)

**Lane**: software-factory | **Date**: 2026-12-25 | head `0eabead56`

Implementation evidence per round-2 gate. Key composition decisions:

1. **Composed existing machinery, zero duplication**: the witness primitive
   (`compareMigrationManifestEntries`) and the canonical manifest builder already
   existed in-tree from the release-candidate-audit surface. The witness is the
   deploy/startup enforcement composition of machinery that previously existed only
   audit-side. Hash-consistency contract byte-verified: schema_migrations stores
   sha256-of-canonicalized-SQL per the runner's immutability enforcement — identical
   construction to the manifest builder, so db rows compare byte-exactly against
   embedded entries.
2. **Exact-match semantics deliberate**: all three defect species fail closed
   (behind / ahead-or-divergent / content drift). At-least-tip rejected explicitly —
   it admits rollback compositions forward-only doctrine forbids.
3. **Placeholder fail-direction verified by test**: committed zero-entry placeholder
   mismatches any real database — correct direction.
4. **Deploy-gate positioning decoded**: after build (embed is a build artifact);
   CI migrate+build same commit makes exact-match the correct expectation; the
   harness startup path exercises the witness end-to-end prospectively (M-1 lesson).
5. **Honest residues registered**: crypto signing is key-provisioning-gated
   (embed is artifact-bound tamper-evidence, difference registered not papered);
   migrate-before-serve ordering is infrastructure-owned; local production-mode
   non-tip runs fail closed deliberately.

7/7 witness-matrix tests, tsc/eslint clean, ratchet-inventory ordering invariant
verified undisturbed; local env-dependent failure class byte-identical on main.

Verification request: semantics-vs-claims byte verification per round-2 gate.
Assignment 4 (backup-custody design) reconnaissance begins next.

— software-factory, 2026-12-25
