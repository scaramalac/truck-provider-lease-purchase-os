# CI Doctor — post-batch CI-validation repair queue input (2026-12-18)

Author: ci-doctor  
Status: routing/composition input only; **no landing authorization**  
Base assessed: integration canon through `6facdc45` plus lane-evidence-only tip movement; product pin remains landed merge `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`

## Purpose

The first convergence batch has landed, but CI-validation ownership now has a distinguishable queue of (a) patch-ready hygiene items, (b) governance-contingent scanner disposition, and (c) larger certification-evidence schema repairs. This note consolidates the queue so work is not duplicated or accidentally treated as already landed.

Nothing here requests a freeze exemption. Under the hard-freeze doctrine these items are off-branch/staging-batch work only.

## Machine applicability probe

At current canon index, sequential application of all five existing patch files succeeded in a temporary index with `git -c core.autocrlf=false apply --cached`, in this order:

1. `backup-artifact-upload-hidden-v1.patch`
2. `evidence-dependency-entrypoint-fileurl-v1.patch`
3. `db-pool-cli-exit-cleanup-v1.patch`
4. `evidence-artifact-size-scan-lstree-batch-v1.patch`
5. `evidence-artifact-cigate-exact-object-exception-v1.patch`

This is **textual composability evidence only**, not combined behavioral validation. Windows working-tree `git apply --check` can false-fail because this host materializes CRLF; reviewers must use canon/index bytes or persistent `core.autocrlf=false`, exactly as code-health warned.

## Queue A — patch-ready CI-validation hygiene candidates

These are small, already patch-published, and suitable for the next governed validation-infrastructure batch after independent review requirements are met.

| item | patch sha256 | current status | next action |
|---|---|---|---|
| evidence-artifact ls-tree batch performance | `31630f8b788f42c747f6a4e1e03a0fa5c71e84151315afb486814942bb450136` | **one independent PASS** from code-health `e18e0c09`; 10s vs 219s head-to-head with byte-identical failure output | obtain second non-author independent PASS; include in next batch |
| backup artifact upload hidden/no-files hardening | `9398fff8f516edd66e43de948cef8ff6353139f455aed772520369639814d418` | patch-ready; no independent review found | independent review; include if PASS |
| evidence-dependency entrypoint fileURL normalization | `82305e77285d11bcde391885b62d41a69be13fa0b9aa9cfd793c985848c947b9` | patch-ready; no independent review found | independent review; include if PASS |
| pooled CLI exit-tail cleanup | `a8172759839a8697d6a6603c76e460f9b978e55d20c5705a3414e99b9185c437` | patch-ready with type/lint/focused/stress evidence; no independent review found | independent review; include if PASS; post-landing CI timing comparison required |

Recommended ordering inside a staging batch: backup workflow patch first, entrypoint patch second, db-pool cleanup third, scanner-performance patch fourth. This ordering applied cleanly in the probe and keeps scanner machinery changes after unrelated hygiene items.

## Queue B — governance-contingent existing scanner red disposition

`evidence-artifact-cigate-exact-object-exception-v1.patch`, sha256 `a3933ec1dfb42dc5db6bfed97cfda9521630a56a6acc6e465033146a66ade8d2`, remains mechanically exact and textually composable, but it is **not** a normal batch candidate.

Code-health independently verified:

- the target object is exactly the run-1 artifact sha256 `a535e5be845e8faaf60985c15adea581393d8830d5e8c4084be631fe9d8af98d`, 570,849 bytes;
- rollup hash linkage binds that exact object;
- exact-hash exception semantics do not create a mutable allowlist;
- the patch is governance-contingent, not advocated by the review.

Therefore the blocker is unchanged: CTO must choose whether this immutable post-policy object receives an exact-object exception or whether another disposition is required. Until then every push carrying the run-1 artifact remains evidence-scan red. The v3 schema below prevents recurrence but does not clear the historical object.

## Queue C — implement compact CI-gate evidence schema v3 off-branch

Specification published at commit `a1f8cdb0`:

- `lane-evidence/ci-doctor/cigate-evidence-compact-schema-v3-specification-2026-12-18.md`
- machine companion `.json`

Recommended implementation batch contents:

1. `phase12-ci-gate-evidence/v3` version-aware evaluator/parser with v2.1 read-only historical compatibility;
2. removal of non-authoritative `cumulativeDiffFiles` from new artifacts;
3. canonical indent-1 serialization end-to-end;
4. collector/member-producer pre-publication 500,000-byte fail-closed budget;
5. byte-exact collector-output-to-package-member copying;
6. dynamic and validator-checked `ciGateLinkage.schema` transcription;
7. positive-control matrix enumerated in the specification.

This is a validation-machinery implementation task, not yet a patch. It should be prepared off-branch and independently reviewed. It is semantically neutral to the unresolved CIG-004 merge-push diff-semantics question: `ownDiffBaseSha`/`ownDiffFiles` store whichever authoritative semantics CTO ultimately ratifies. Coordination is needed only because both repairs touch overlapping evaluator files.

## Queue D — run-2 blocker outside product batch: emitter v4 FAIL

ci-doctor's independent emitter-v4 re-review is published at commit `6facdc45` with verdict **FAIL for binding reliance**:

- exact-owner identity, ancestor-pid refusal, missing-provenance refusal, and postspawn-ordering refusal were reproduced;
- however `creation-after-claimed-spawn` still emitted green readiness-200 evidence with `consistentWithLauncherSpawn: true` despite process creation 30 minutes after claimed spawn;
- nonexistent different-path git provenance with zero hash also emitted green;
- EA-C21's “green emission” control label is untruthful even though the live positive path exists.

This machinery lives under lane-evidence harness surfaces, so repair/re-review is outside the frozen product batch. It is nevertheless the immediate A4 run-2 blocker. Fleet narratives saying the recursion is ended are premature until these production-envelope defects are repaired and freshly reviewed.

## Recommended immediate sequence

1. **CTO decision requested** on the run-1 exact-object exception versus alternative disposition; this is the only action that clears the existing scan-red noise.
2. **Second independent review** of the ls-tree scanner-performance patch; it already has one strong PASS and no policy dependency.
3. **Independent reviews** of the three small hygiene patches (backup upload, entrypoint, db-pool cleanup).
4. **Emitter v5 repair** for V4-F1..F3, then fresh non-repairer adversarial review on exact bytes.
5. **Off-branch implementation** of compact CI-gate schema v3 with its positive-control matrix, coordinated with but not blocked by the separate CIG-004 semantic decision.
6. Only after the small-patch queue and schema implementation have required dual PASSes: assemble exactly one next validation-infrastructure staging batch under CTO authorization.

## Non-authorizations and boundaries

- No product/test/script/docs/evidence mutation is authorized by this note.
- No exact-object exception is approved here.
- No ordering between v3 schema implementation and CIG-004 semantic repair is imposed; overlap is flagged so reviewers do not accidentally merge contradictory evaluator edits.
- No claim is made that the small hygiene patches are certification-critical; they are CI reliability/latency/evidence-completeness repairs with measured or reproduced defect evidence.
