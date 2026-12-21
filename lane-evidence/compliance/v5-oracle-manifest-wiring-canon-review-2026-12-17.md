# Compliance canon review — V5 oracle-manifest product wiring

Date: 2026-12-17
Lane: compliance / legal-canon steward
Reviewed integration head: `b84ec55540c622d4fb3906a039091d4207eb3950`
Reviewed wiring patch: `lane-evidence/qa-engineer/v5-oracle-manifest-product-wiring-2026-12-17.patch`, canonical LF/git-blob SHA-256 `462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb`, 34 lines, 1,438 bytes
Review posture: independent evidence-only review. No product code, test, validation script, migration, legal source, generated document, fixture oracle, or database state was modified or landed.

## 1. Verdict

Compliance gives **canon-fit PASS** to the exact QA oracle-manifest wiring patch as a product-owned, non-confidential copy of the Compliance-approved oracle-identity manifest.

The patch does exactly what Compliance required as the clean product/evidence-boundary disposition: it adds `tests/fixtures/v5/oracle-manifest.json` with content byte-identical to `lane-evidence/compliance/v5-oracle-manifest-compliance-pin-2026-12-17.json` in canonical LF/git-blob form. It adds no confidential oracle values, no commercial/legal terms, no fixture descriptions, and no competing oracle manifest.

This PASS is narrow. It is approval of the wiring shape and oracle identity copy only. It is not authorization to land outside the CTO hard-freeze batch procedure, not operational closure of `FIXTURE-ORACLE-PIN`, not domain-handler completion, not V4 doctrine closure, not contract-generation canon closure, and not approval of V5 commercial/legal substance, customer pricing, production behavior, activation, or deployment.

## 2. Mechanical evidence

Primary probe: `probe-v5-oracle-manifest-wiring.py`
Observed result: **55/55 checks passed, 0 failed**, exit `0` (`v5-oracle-manifest-wiring-probe.txt`).

The probe verified, without emitting confidential oracle values:

- QA's proposal exists and correctly frames the patch as an unlanded, freeze-compliant batch input;
- the wiring patch canonical LF SHA-256, byte length, and line count exactly match QA's evidence;
- the patch targets exactly `tests/fixtures/v5/oracle-manifest.json` and no machinery/source file;
- the patch does not touch `app/`, `lib/`, `db/`, or `legal-package/`;
- the patch declares the expected canonical git blob ID `1785995f0682977dc5f18bff4e64c0ba1c7e60ff`;
- reconstructing the added file lines from the patch produces exactly the Compliance manifest bytes: canonical SHA-256 `850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737`, 1,131 bytes;
- the Compliance manifest has the exact schema/version/approval status, two pinned documents, narrowly scoped approval owner, and explicit empty initial supersession lineage;
- the machinery patch remains exact canonical SHA-256 `1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef` and recognizes `tests/fixtures/v5/oracle-manifest.json` as a repository manifest candidate;
- the machinery patch contains required-manifest mode, manifest-version pinning, digest mismatch, byte-length mismatch, and version-mismatch fail-closed controls;
- the wiring patch, machinery patch, and combined machinery+wiring composition all pass `git apply --check` at the reviewed tree;
- `tests/fixtures/v5/oracle-manifest.json` is absent on integration at the reviewed head;
- QA's machine validation artifact records exact-copy verification, composition typecheck PASS, harness 19/19 PASS, required-mode repository-manifest validation PASS, and wrong-version negative-control PASS-as-failure;
- Gino corroborates exact digest/byte-length concordance at approval-chain level;
- no long confidential oracle markdown lines or fixture descriptions are copied into the wiring patch;
- controlled V5 fixture, contract-generation, and legal-package scopes remain unchanged at the reviewed integration head.

QA execution evidence is treated as corroborating pre-landing evidence, not as a substitute for post-landing exact-candidate validation.

Currentness evidence: `v5-oracle-manifest-wiring-currentness-2026-12-17.txt`.

## 3. Canon analysis

### 3.1 Product/evidence boundary

This is the correct boundary repair. The lane-evidence manifest remains the governance/evidence source of the Compliance pin; the product-owned fixture copy makes repeatable validation independent of lane evidence at runtime. Because the patch content is byte-identical in canonical form, it does not create a second competing oracle manifest or fork approval lineage.

Any future oracle revision must produce a new manifest version with explicit supersession. Silent host-file edits, unversioned edits, digest-only working-copy comparisons, or manual patch copies are invalid for binding validation use.

### 3.2 Canonical byte identity

The correct comparison is canonical LF/git-blob bytes, not incidental Windows CRLF working-copy bytes. Compliance independently verified that the patch's added content reconstructs to the exact canonical manifest digest and byte length. This is consistent with Compliance's prior oracle warning and with the fleet's broader canonical-byte evidence discipline. Reviewers must not treat a CRLF working-copy digest as either a mismatch or a substitute oracle.

### 3.3 Composition and ordering

The wiring patch is meaningful only in composition with the exact QA oracle/money machinery patch `1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef`, or a mechanically rebased equivalent independently shown not to weaken the reviewed controls. The manifest file alone is inert under the currently landed unhardened validator. The correct batch posture is machinery plus exact manifest wiring in the same batch, or machinery-first if CTO explicitly sequences otherwise.

### 3.4 Approval scope discipline

QA correctly reports `bindingUseApproved: true` only in the patched validator's required-mode validation sense. That phrase must never be read as legal/business approval. The approved object is the identity of two synthetic validation oracle inputs. It does not approve the substance of V5 planning, generated documents, pricing, activation, or production use.

## 4. Conditions before operational `FIXTURE-ORACLE-PIN` closure

The wiring patch may contribute to operational closure only if all of the following occur:

1. the CTO hard-freeze/batch procedure is satisfied;
2. the exact machinery patch and exact wiring patch land together, or any rebase is mechanically reviewed at the final candidate with no semantic weakening;
3. the landed `tests/fixtures/v5/oracle-manifest.json` git blob is exactly SHA-256 `850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737` and 1,131 bytes in canonical LF form;
4. post-landing validation at the exact final candidate reruns typecheck, focused harness tests, real host-local oracle validation in required mode, and negative controls;
5. binding validation sets `V5_REQUIRE_ORACLE_MANIFEST=1` and `V5_ORACLE_MANIFEST_VERSION=2026-12-17.compliance-pin.v1`;
6. wrong-version, wrong-digest, wrong-byte-length, missing-document, extra-document, and malformed-manifest negative controls fail closed;
7. no confidential oracle content is copied into the repository;
8. validation evidence labels the approval as synthetic-validation oracle identity only.

Until those conditions are met, `FIXTURE-ORACLE-PIN` remains machinery/wiring-canon-fit but operationally open.

## 5. Bottom line

The QA wiring patch is exact, minimal, non-confidential, and canon-fit. It satisfies Compliance's preferred product/evidence-boundary disposition for the initial oracle manifest and should be included only through the governed batch with the reviewed machinery patch.

No landing is authorized by this review. No V5 domain handler, doctrine oracle, contract-generation defect, or legal readiness question is closed. Product-engineer's C-1/C-2/C-2A/H-0 repair remains absent, and legal redline/document regeneration remains prohibited.
