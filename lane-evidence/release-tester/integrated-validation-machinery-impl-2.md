# Release Tester — integrated-validation machinery, implementation increment 2 (2026-12-17)

## Scope

Collector core + CLI + independent validator CLI per pre-convergence critical-path register item
"integrated-validation collector/CLI/CI — open implementation increment" and "external authoritative candidate
binding — collector/CLI integration open".

## Delivered

- `lib/integrated-validation-collector.ts` — collector core:
  - `verifyCollectorBinding`: refuses pack emission unless checkout HEAD == externally designated candidate SHA,
    worktree clean, authority designation artifact designates the same SHA with authority identity, matrix input
    probe count == registry canon (32). Any disagreement = total refusal, no pack.
  - `reconcileRegistryMatrix`: inline fail-closed drift reconciliation against the hash-bound matrix input —
    certification-side wiring of the drift guard (no skip-if-missing; the matrix is a required hashed input).
  - Executor registry with honest fallback: probes without executors emit explicit `inconclusive`
    (executor-not-implemented) with hash-bound witness artifacts. Executor crashes degrade to inconclusive.
    Unexecuted evidence is non-evidence — never fabricated pass/fail (hostTimeoutRule generalized).
  - `assemblePack`: full evaluator contract — externalCandidateInput, checkoutState (refIdentity, worktreeDirty,
    shallowHistory, fetchProvenance, mergeParentAncestryAttestation when merge), authority/matrix hash-bound
    inputs, canonical non-goals, provenance versions/environment/command inventory.
- `scripts/integrated-validation-collect.ts` — collector CLI (`collect:integrated-validation`); real git evidence
  via rev-parse/status/symbolic-ref; exit 0 emission / 2 binding-or-drift refusal / 1 usage-io.
- `scripts/validate-integrated-validation-pack.ts` — validator CLI (`validate:integrated-validation-pack`); real
  filesystem sha256 recomputation as the artifact hash probe; exit 0 pass / 3 conditional / 2 fail (rc-g24 parity).

## Non-vacuous verification

Unit (vitest): 13/13 collector tests + 33/33 gate tests green; tsc zero errors in integrated-validation files.

Live end-to-end smoke at exact HEAD `095270f791d51c5765e501b40b2a640b1d0683d1` (this branch, synthetic authority
artifact, matrix input copy):

- POSITIVE binding: collector emitted pack (exit 0), emission sha256
  `d2d95feb4a7150177aadee6f4b75f80a7c9476a02cc81fd01d8f2f6a4b85b708`; 32/32 probes accounted — all inconclusive
  (executor-not-implemented), zero pass, zero fail.
- NEGATIVE binding: wrong-SHA candidate argument → refusal exit 2, no pack emitted; failures recorded both
  checkout-mismatch and authority-mismatch.
- DOCTRINAL CORE roundtrip: validator against the emitted pack → verdict FAIL, exit 2, 93 findings, first-class
  IV-COMPLETENESS inconclusive non-evidence findings. An all-inconclusive pack can never certify. A pass is
  impossible without real probe execution.

## Honest limitations

- No domain probe executors exist yet — every probe is currently inconclusive. The machinery is honestly
  non-certifying by construction until executors land. Executor implementation order: machine-verifiable first
  (exact-commit-provenance, product-evidence-surface-separation, uat-harness-machine-input-presence), then
  file/catalog migration probes, then DB-backed cross-domain invariants (cloud surface per CTO 88d16ce).
- fetchProvenance is presence-checked only; collector records origin/HEAD resolution failure as a string rather
  than failing — acceptable for detached-exact-candidate execution but flagged for hardening.
- `git rev-parse origin/HEAD` resolution failure leaks cosmetic stderr noise in clones without origin/HEAD.
- Inconclusive witness artifacts satisfy artifact-ref schema but the positive-control witness reconciliation
  for inconclusive probes records status fail by construction (reachability unproven — correct semantics).
- CI binding (workflow integration) not yet wired — collector/CLI are locally/cloud invocable; the CI workflow
  surface is a subsequent increment alongside probe executors.
