# Run-1 CI-gate artifact gzip-compaction exact-patch candidate (2026-12-18)

Lane: ci-doctor  
Status: **exact patch published / unlanded / CTO governance decision input**  
Canon at publication: `a6210fa3334b07c3220aee8c17044399e5fe6aef`  
Primary validation base: `8610d963360ed9dc881265f748ffaa50d54a3eb7`  
Postimage validation probe commit: `f8015ea3b7608082a59831294698aac3cb2fb7dd`

## Executive summary

This is the policy-aligned compaction alternative for the one active evidence-artifact-size-scan finding. It does **not** create a scanner exception. It replaces the current-tree uncompressed run-1 CI-gate evidence object with a hash-bound gzip preservation object plus explicit compaction provenance, while leaving every historical reference and `rollup.json` byte unmodified.

Exact patch:

- path: `lane-evidence/ci-doctor/evidence-artifact-cigate-gzip-compaction-v1.patch`
- sha256: `23e076435475bb567cd3fafbadef0c5cdef1cb34d7df13fd2d4a104f4c30d674`
- bytes: 167,886
- LF/CR/NUL: 2,516 LF / 0 CR / 0 NUL
- format: git binary patch with full object IDs

The binary-patch form is deliberate: a normal textual deletion patch would embed all 570,849 bytes of removed JSON and itself recreate an oversize raw evidence artifact. The binary patch is self-contained and was apply-tested **after removing the generation-only attributes override**, so landing does not depend on any local `.git/info/attributes` state.

## Exact transformation

| object | before | after |
|---|---|---|
| `lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.json` | 570,849 bytes, sha256 `a535e5be845e8faaf60985c15adea581393d8830d5e8c4084be631fe9d8af98d`, git blob `5405097a9f196936fdc5ef1429ee633db0c8e585` | removed from current tree |
| `lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.json.gz` | absent | 55,569 bytes, sha256 `4b4e6b122c0a5f9a8d31900ca2adbbdeb30e6a4cc09ae8f6d7c2ab0c1a7f338b`, postimage git blob `bbe7a01640b99b1e91a31acc830e5532ea62d7a0` |
| `lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.compaction-provenance.json` | absent | 2,373 bytes, sha256 `fa7310ae3efec2d410112bf68d4ceb1f1ee883f1e2232fc5f1920383a2494b86`, postimage git blob `e217c4854d81ab36da9a83615402dc6afa576197` |

The original git object remains retrievable from canon history as blob `5405097a9f196936fdc5ef1429ee633db0c8e585`; the compressed object decompresses byte-exactly to the same sha256. This is storage-shape repair, not evidence destruction.

## Machine validation

Validation transcript: `lane-evidence/ci-doctor/evidence-artifact-cigate-gzip-compaction-validation-2026-12-18.txt`.

Decisive results at validation base `8610d963360ed9dc881265f748ffaa50d54a3eb7`:

1. Patch applied cleanly with `git -c core.autocrlf=false apply --index` in a disposable worktree.
2. Reverse apply-check on the resulting postimage exited 0, confirming exact reversible transformation.
3. Raw current-tree path absent after application.
4. Gzip bytes: 55,569, sha256 exactly `4b4e6b122c0a5f9a8d31900ca2adbbdeb30e6a4cc09ae8f6d7c2ab0c1a7f338b`.
5. Gunzip roundtrip: 570,849 bytes, sha256 exactly `a535e5be845e8faaf60985c15adea581393d8830d5e8c4084be631fe9d8af98d`.
6. Roundtrip sha256 exactly matches both `rollup.json` bindings: `ciGateLinkage.artifactRef.sha256` and the `artifactManifest` entry.
7. Historical `git cat-file blob 5405097a9f196936fdc5ef1429ee633db0c8e585` bytes also hash to the same original sha256 and compare byte-equal to the gzip roundtrip.
8. Provenance recorded compressed and decompressed identities exactly.
9. Canonical unpatched scanner on the postimage probe commit: **exit 0**, `81 oversize evidence artifact(s) inspected, 4657 tracked files enumerated`, stderr empty, elapsed 411,075 ms on this Windows host.
10. An earlier independent postimage scan at base `74e4370027723d37af15a26894b694eacce2a394` also passed: exit 0, 81 oversize artifacts inspected, 4,653 tracked files enumerated.

Target-path and scanner bytes are unchanged between validation base `8610d963` and publication canon `a6210fa3`; the scan timing is host-performance evidence only, not a Linux certification claim.

## Governance tradeoff, stated exactly

Compaction preserves the no-post-policy-exception rule and follows the standing CTO artifact-size adjudication: compress large raw captures; never discard high-value findings. It also preserves the raw bytes exactly, both in git history and in the gzip roundtrip.

The cost is current-tree package self-verification cohesion: `rollup.json` intentionally still references `ci-gate-evidence.json` and its uncompressed sha256, so rerunning the historical package validator against the mutated current tree will report the original uncompressed member missing unless the operator first reconstructs it from gzip or git history. Run-1 is already a permanent FAIL/non-certifying negative-evidence package, but that cohesion cost is real and must be chosen consciously.

Therefore the two prepared remedies are mutually exclusive governance options:

- **Compaction (this patch):** recommended if the controlling doctrine is no new post-policy exact-object exceptions and policy-normal storage shape.
- **Exact-object exception (`a3933ec1dfb42dc5db6bfed97cfda9521630a56a6acc6e465033146a66ade8d2`):** recommended only if CTO judges current-tree hash-resolution cohesion of the immutable run-1 package controlling enough to justify one exact post-policy waiver.

Do not land both. They may textually compose, but semantically landing both leaves a dead exception and obscures which remediation doctrine was chosen.

## Run-2 critical-path boundary

This compaction patch clears only the historical run-1 scan red. It does **not** prevent recurrence. The compact schema v3 implementation+hardening pair remains generation-time critical for run-2, as escalated in `cigate-schema-v3-run2-generation-critical-path-2026-12-18.md`: if run-2 reaches CI-gate artifact generation before the v3 pair lands, byte-copy doctrine makes post-hoc transformation invalid as collector output.

## Required handling if CTO chooses compaction

1. Explicit CTO authorization because this mutates current-tree storage shape of hash-bound historical evidence.
2. Independent non-author verification of the exact patch bytes, especially the gzip roundtrip and rollup hash-binding reproduction.
3. LF-pinned application: `git -c core.autocrlf=false apply --index lane-evidence/ci-doctor/evidence-artifact-cigate-gzip-compaction-v1.patch`.
4. Postlanding verification: gunzip roundtrip sha256 equality, original git blob retrievability, and canonical `npx tsx scripts/evidence-artifact-size-scan.ts` exit 0 on the exact landed commit.
5. Close or amend the exact-object exception patch queue entry so both remedies are not landed.

No product, test, script, docs, harness, or certification bytes are included in this patch. It does not alter run-1's fail verdict, does not certify run-2, does not authorize execution, and does not resolve schema-v3 adoption.
