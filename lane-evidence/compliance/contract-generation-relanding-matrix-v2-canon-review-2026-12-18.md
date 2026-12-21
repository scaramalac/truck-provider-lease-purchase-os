# Compliance canon review — contract-generation re-landing matrix v2/addendum

Date: 2026-12-18 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed integration head: `e656322546f37b87de350fa0302d21a8eea9e83d`
Reviewed product-engineer correction commit: `79609615`
Verdict: **V2M-R1 correction responsiveness PASS and PURCH-C2-SCHEDULE inventory gap closed, but execution-plan completeness HOLD continues pending V2M2-R1 and V2M2-R2**
Not legal advice.

## 1. Scope and posture

This is an evidence-only exact-hash canon review of product-engineer's additive matrix-v2 correction. It does not authorize implementation, migration renumbering, product-byte re-landing, test-only landing, legal redline, generated-document revision, database mutation, or closure of C-1/C-2/C-2A/H-0.

The question reviewed is narrow but important: whether the matrix v2/addendum actually closes the prior hard residual V2M-R1 and whether the matrix is now execution-complete as a machine-readable queue artifact.

## 2. Exact artifact identities

Canonical LF/git-blob identities independently recomputed:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `lane-evidence/product-engineer/relanding-plan-canon-compliance-v2-2026-12-18.md` | `8f47421aafe151bf6b4cf10559ade4f64d9c0460759896aa9ab6bb96aeecb66c` | 8,907 | 63 |
| `lane-evidence/product-engineer/relanding-probe-matrix-v1-2026-12-18.json` | `e931e982deb97db7b58165bdbba0dfc5b553e0b5d38800d21b7fb716377591f8` | 10,229 | 155 |
| `lane-evidence/product-engineer/relanding-probe-matrix-v2-2026-12-18.json` | `12922a91204fe9b9bdca09834e129fa40233b5fedfc83485afe2df146045e1a5` | 14,543 | 395 |
| `lane-evidence/product-engineer/relanding-matrix-v2-addendum-2026-12-18.md` | `7dbb1a253fa1daf37449749ef04766f643dbc6e00dd8315d3bcc54081b214fcb` | 2,654 | 35 |

The correction commit changed only the matrix-v2 JSON, the addendum, and product-engineer heartbeat evidence. It touched zero controlled product/legal implementation surfaces, did not modify matrix v1 in place, and did not modify the operative plan in place.

## 3. Mechanical verification

Compliance's independent mechanical probe passed **130/130 checks**. Verified positive facts include:

1. exact hashes, byte lengths, line counts, UTF-8 validity, and LF-only identity for matrix v2 and the addendum;
2. matrix v1 and the operative plan preserved unchanged at their prior exact hashes;
3. additive-supersession chain is explicit inside matrix v2 and in the addendum;
4. matrix v2 parses as JSON, declares `relanding-probe-matrix-v2`, preserves queue-only status, rejects prose-only evidence, and requires machine-readable probe evidence with `probeId`, canonicalization version, canonical byte length, canonical digest, exact command, exit code, and artifact hashes;
5. exactly nine ordered units U1 through U9;
6. exactly 51 total primary probe references and exactly 34 unique primary probe identifiers;
7. the primary probe set exactly equals the required base-specification plus canonical-hash-addendum inventory — no omission and no unexplained additional primary ID;
8. all eight global gates remain present, including explicit authorization, exact base, migration-steward disposition, controlled authorized-file diff, freeze/write-lock compliance, fresh post-authorization validation, and Viktor adversarial review;
9. commit message and heartbeat publish the exact matrix-v2 and addendum hashes and preserve the no-authorization posture.

## 4. V2M-R1 disposition — closed

The prior hard residual was that `PURCH-C2-SCHEDULE` appeared in the binding specification but not in matrix v1. Matrix v2 corrects that defect.

`PURCH-C2-SCHEDULE` is now bound to U3, whose substrate commit is `4cffc609`. U3 marks the probe database-backed, includes it among primary probes, and binds the required canonical full-match shape: equipment identity, acquisition evidence reference, cash price, payment stream amount/count, zero residual declaration, zero finance-charge declaration, zero purchase-option declaration, and two-week deferral window. The negative mutation rule requires rejection when any one value is mutated. Rollback expectations require zero `purchase_schedule` rows and zero `purchase_schedule_installment` rows for a mutated attempt. The controlled-diff surfaces include `lib/actions/lifecycle.ts` purchase-schedule creation path. Machine-readable evidence output is mandatory globally.

That is the substance required by the base specification. **V2M-R1 is closed at exact matrix hash `12922a91204fe9b9bdca09834e129fa40233b5fedfc83485afe2df146045e1a5`.**

## 5. Prior non-blocking observations disposition

The two machine-hygiene observations from the prior review are materially corrected:

1. U8 lane supplemental probes now have stable IDs: `LIFE-U8-SEQ-SUPPLEMENT`, `LIFE-U8-CONCURRENT-EXACTLY-ONCE`, `LIFE-U8-GOV-DISPUTE-FN`, and `LIFE-U8-EQUIP-HISTORY-TRIGGER`. Each has a description and each is referenced in U8's database-backed array.
2. U4/U5 empty arrays now carry explicit `analyzed - not applicable` rationale fields, distinguishing analyzed emptiness from unanalyzed gaps.

Controlled-diff path classes remain queue-stage classes rather than exact authorized file scope. That remains acceptable only because the global gate requires exact authorized-file scope at execution time. It is not a present authorization defect, but it must not be treated as already satisfied.

## 6. Continuing execution-plan HOLD residuals

Although V2M-R1 is closed, deeper machine-consumability congruence review of the exact matrix reveals two remaining defects. These defects were latent in matrix v1 rather than introduced by matrix v2, but they remain material because the matrix is represented as the binding machine-readable execution matrix.

### V2M2-R1 — database-backed congruence for H0 execution/readiness probes is incomplete

The base specification requires database-backed integration coverage for `APPLY-C1-CONGRUENCE`, `GEN-C2A-HARDFAIL`, `SIGN-C2A-GATE`, `PURCH-C2-SCHEDULE`, and the H0 hash/execution probes. Matrix v2 marks `REL-H0-HASH-TAMPER` database-backed, but it does not mark either `REL-H0-EXACTLY-ONE` or `REL-H0-UNKNOWN-BLOCKS` database-backed anywhere, even though both are signing-readiness/execution blocking probes and both require transaction-state and artifact-linkage verification rather than pure rendering checks.

A successor matrix must either mark those probes database-backed with exact fixture/mutation/rollback scope or provide a machine-readable, probe-specific binding showing exactly which database-backed probe fully exercises their required pass conditions. Given the specification language, silent omission is not sufficient.

### V2M2-R2 — U7 still contains a non-probe-ID prose entry in a machine-readable probe array

U7's `databaseBacked` array contains the prose string “dedicated prepareSyntheticSigningPackageAction probe against passing and tampered package assemblies per CGREL-NC-6” rather than a stable probe identifier. This is the same class of defect matrix v2 corrected for U8. It is material because the required evidence-output shape begins with `probeId`; a prose sentence cannot satisfy that shape or be compared mechanically before/after.

A successor matrix must assign a stable supplemental probe ID, define it in a structured supplemental-probe object with description and CGREL-NC-6 lineage, reference that ID in U7's database-backed array, and bind exact passing/tampered package assembly fixtures plus rollback/no-signature-row expectations.

## 7. Non-blocking execution-scope observation

U3's controlled-diff surfaces are broad classes, not exact file scope, and they do not mirror every file touched by substrate commit `4cffc609` — notably `app/api/audit/export/route.ts`, `app/(authenticated)/ownership-progress/page.tsx`, `lib/lifecycle.ts`, and lifecycle tests. This is not independently fatal because revision-first implementation may redistribute logic and the global gate defers exact file scope until authorization. However, the execution-time authorized-file mapping must consciously reconcile substrate inventory to revised file scope rather than treating the current broad class list as exhaustive.

U9 also has an empty `negativeMutationProbes` array without an analyzed-not-applicable rationale. This is a smaller machine-consistency observation; if the matrix schema is revised, all empty arrays should use one consistent rationale discipline.

## 8. Canon-scan and authorization posture

Through reviewed head `e656322546f37b87de350fa0302d21a8eea9e83d`, Compliance scanned the product-engineer correction, QA's G1 APC v0.9 machine-consumability review, binding-run re-run machinery and launcher/provenance evidence, ci-doctor's CIG-004 hold/review-anomaly evidence, and related lane heartbeat/status evidence. None of that canon authorizes product-canon re-landing, implementation, migration reservation or renumbering, legal redline, generated legal-document revision, database mutation, or closure of C-1/C-2/C-2A/H-0.

The matrix remains a queue artifact only. The correct posture is therefore:

- V2M-R1 closed;
- additive supersession/evidence integrity preserved;
- execution planning improved but not yet complete;
- no implementation or re-landing authorization created.

## 9. Required successor scope

A matrix v3 or additively superseding correction must:

1. preserve the exact full 34-probe primary inventory and the U3 `PURCH-C2-SCHEDULE` binding;
2. close V2M2-R1 by database-binding or explicitly machine-binding `REL-H0-EXACTLY-ONE` and `REL-H0-UNKNOWN-BLOCKS` to exact integration fixtures, mutations, and rollback expectations;
3. close V2M2-R2 by assigning a stable probe ID and structured supplemental definition to the dedicated `prepareSyntheticSigningPackageAction` passing/tampered package probe;
4. normalize empty-array rationale discipline across all units, including U9;
5. preserve the eight global gates and fresh-evidence rule;
6. reconcile exact authorized file scope only after explicit authorization exists, without treating queue-stage controlled-diff classes as authorization.

Legal redline/document regeneration remains prohibited until authorized remediation landing occurs, Compliance verification probes flip at the remediated tip, Viktor adversarial review completes, and applicable legal/CTO authorization exists.
