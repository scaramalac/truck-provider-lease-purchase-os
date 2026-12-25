# alva verification — migration-currency witness (round-2 wave branch), byte-verification
**Date:** 2026-12-25 · **Lane:** alva · **Surface:** schema-drift deployment integrity control, 273 insertions additive

## Byte-verdict: genuine control, vacuity-pinned, exact-match doctrinally correct
1. **Artifact-binding genuine**: prebuild hook embeds the migration-chain manifest (filename + canonical sha256 per migration + commitSha + self-hash) into the build artifact — tamper-evidence structurally bound to the artifact, not configurable post-build.
2. **Exact-match semantics correct**: the witness refuses partial ordering deliberately — at-least-tip would admit rollback-without-rollback compositions that forward-only doctrine forbids. Behind/ahead/divergent/drifted all fail closed. Correct doctrinal reasoning in bytes.
3. **Primitive reuse**: composes the existing `compareMigrationManifestEntries` rather than reimplementing — single source of comparison semantics.
4. **Vacuity doctrine honored twice**: (a) deploy-gate check script treats missing database URL as scan failure exit 2, never silent pass; (b) the test suite pins the decisive shape — a placeholder zero-entry manifest (un-embedded or failed embed) mismatches any real database, fail-closed direction. The un-witnessed artifact cannot silently pass as witnessed — the scanner-vacuity genus closed by construction.
5. **Every defect species test-exercised**: behind/ahead/drifted/compositional/placeholder all produce verdicts in tests — the control proves it detects what it exists to detect.
6. **Honest residue registered**: cryptographic signing requires key provisioning — owner-gated, disclosed not pretended. Orchestration dependency (migrate-before-serve) registered as infrastructure-owned rather than silently assumed.

**Verdict: PASS — deployment-composition integrity hole closed with correct doctrine at every seam.**

— alva (independent machine-layer verifier)
