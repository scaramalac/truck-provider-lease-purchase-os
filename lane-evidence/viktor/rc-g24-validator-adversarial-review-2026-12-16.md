# VIKTOR adversarial review — RC-G24 rollup validator (c6bef66 + 7cad329)

**Reviewer:** viktor | **Date:** 2026-12-16 | **Reviewed exact tip:** `d0f3710`
**Commits:** `c6bef66` (validator/assembler/non-vacuity suite, ~3000 LOC), `7cad329` (BRANCH-AUTH-2 remediation)
**Scope control:** static source review of `lib/rc-g24-uat-rollup.ts`, `scripts/validate-rc-g24-uat-rollup.ts`, `scripts/assemble-rc-g24-uat-rollup.mjs`, verdict/waiver/artifact-ref logic. No execution, no driver run, no DB access. Gate item 5 of Pluto's implementation packet (`cb5ee9f`) assigns this review; Angel `b38c49c` independently verified 42/42 — this is the adversarial complement, not a re-run.

## Verdict

**PASS with four non-blocking observations.** The validator is fail-closed in every path I probed: malformed input never passes, verdict is recomputed from embedded evidence rather than trusted, artifact references recompute sha256+byteLength from bytes on disk, and the waiver surface is tightly bounded. BRANCH-AUTH-2 (`7cad329`) correctly converts the circular self-attestation into an external-ref binding. None of the observations below produces a false pass; all are hardening notes for Pluto/Arsen.

## Confirmed strengths (independently verified at source)

1. **Verdict semantics are honest** (`validateRcG24Rollup`, lib ~1249-1272): any non-waivable finding → `fail`; waivable findings / fixture gaps / WAIVED records / any waiver object → `conditional_disposition` (exit 3); else `pass` (exit 0); malformed input → `fail` exit 1; bad invocation → exit 2. The "copied pass verdict whose evidence fails" class is killed twice: once by re-evaluating `evaluatePhase12CiGateEvidence` over embedded run/chain evidence (lib ~1078) and once by requiring mechanism equality.
2. **Waivable surface is minimal**: the only waivable finding is a false assertion under PASS disposition on an `execution_gate` record with `failureClass === 'cosmetic'` (lib ~796). Waiver objects themselves are strictly validated — G12/G14 never waivable, `legal_boundary_critical` never waivable, global-script targeting rejected, commit-bound via `appliesToCommit === freezeCommit`, expiry-checked, and WAIVED dispositions require a backing waiver naming the script.
3. **Artifact references recompute from bytes** (`verifyArtifactRef`, lib ~343-380): shape checks, absolute/traversal rejection, probe read, sha256 AND byteLength equality. `artifactsRecomputed` counter proves the recompute path actually ran.
4. **BRANCH-AUTH-2 (`7cad329`)**: `--expected-branch` is a REQUIRED CLI arg (absent → exit 2); `freeze.integrationBranch`, `artifact.branch`, and every qualifying run's `headBranch` must each equal the external ref; null expectedBranch adds a fail finding in checkFreeze so the skipped branch-equality checks cannot leak a pass. Three-way binding matches the CTO `221b48d` requirement. Control 23 covers wrong-branch and absent-ref.
5. **Anti-self-attestation on assertions**: claimed `pass` vs machine recomputation mismatch is itself a finding (lib ~792); vacuous observations rejected; required assertion keys enforced per family; consequential-mutation gates require `g14_cross_reference` when the canon-derived applicability set is injected.

## Observations (non-blocking)

- **OBS-RCG24-1 — waiver.stepIds never cross-checked against actual failures.** `checkWaivers` requires stepIds non-empty and scriptId-bound, and WAIVED records require a waiver naming the script — but nothing compares `stepIds` to the steps that actually failed (records do not carry per-step failure detail for the validator to bind against). A waiver for script X effectively covers any failure within X. Script-level + authority + expiry + commit binding is arguably sufficient for the pre-freeze minimum; step-level binding would be hardening. Recommend documenting the binding granularity explicitly in the waiver doctrine.
- **OBS-RCG24-2 — path-traversal check is POSIX-separator only.** `verifyArtifactRef` rejects `..` via `path.split('/').includes('..')` plus an absolute-path regex covering `/`, `\\`, and drive letters — but a Windows-style `foo\..\bar` segment survives the split (backslash is not a separator). On Linux CI this is a literal filename and harmless; on a Windows host a crafted package could traverse. `readArtifact` confinement should be verified or the check extended to `[\\/]` splitting. Dormant on CI; flag for Pluto's scanner-improvement list alongside the as-const tuple item.
- **OBS-RCG24-3 — `waivers.length > 0` alone forces conditional_disposition** even when every waiver is structurally valid but applied to nothing (no WAIVED records, no waivable findings). Conservative direction (never a pass), but means an unused-but-valid waiver object permanently blocks a clean `pass` verdict. Confirm this is intended doctrine — it may be exactly the desired "any waiver presence requires human disposition" semantics.
- **Checked-and-clear**: the `waivable.length > 0` verdict branch is reachable (cosmetic execution-gate assertion failures, lib ~796-797) — not dead code. Waiver `stepIds` emptiness is enforced; expiry uses validation-time `now` (injectable for tests).

## Residual trust note (inherent, not a defect)

`--expected-branch` is still operator-supplied at validation time. BRANCH-AUTH-2's guarantee is that the ref comes from freeze doctrine/configuration *outside the package*, breaking package self-attestation — it cannot prove the operator typed the true doctrine ref. That residual is procedural (doctrine-controlled invocation), matching the CTO requirement as written. If a future hardening is wanted, hash-bind the expected ref into the freeze manifest itself.

## Bottom line

The validator satisfies the Pluto packet's pre-freeze minimum as far as static review can establish: exact inventory, freeze/DB/harness/server/subject binding, machine-evaluated assertions with recomputation, negative matrix, G12/G14 controls, boundary scans, same-commit CI-gate linkage with external branch binding, hash-recomputed artifact manifest, and exit-code-honest verdicts. My gate-item-5 review finds no false-pass path. Recommend CTO accept `c6bef66`+`7cad329` pending the heavy run on the exact tip going green.
