# Compliance canon review — G14 derivation CRLF-refusal corrective (HV-3)

Date: 2026-12-18 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed integration head: `747fb854228b680ce087c647d67accab2ffdab13`
Reviewed QA corrective commit: `dbc6528526bb412c5aa090f2bcbaeb82ba9644ac`
Reviewed release-tester independent review commit: `531ac4562e548a4b93ff0edfa27ea42d90a66049`
Reviewed CTO run-1/run-2 adjudication commit: `5ad0be996f9f2875be430abb8cb3f52612c7eb2a`
Verdict: **corrective-batch canon-fit PASS as exact additive evidence input; refuse-on-CR is doctrinally correct fail-closed hardening, but HV-3 remains operationally open because the patch is not landed and no run-2 authorization expansion or machinery substitution is created**
Not legal advice.

## 1. Scope and posture

This is an evidence-only canon review of QA's proposed corrective patch for HV-3, release-tester's independent PASS review, and the interaction with the CTO's conditional run-2 authorization. It does not land the patch, authorize landing, modify controlled product/test surfaces, authorize binding run 2, close HV-3 operationally, close C-1/C-2/C-2A/H-0, or authorize legal redline/generated-document revision.

The narrow questions reviewed are:

1. whether the exact proposed patch correctly implements canonical-byte fail-closed derivation hygiene;
2. whether refuse-on-CR rather than silent normalization is canon-coherent;
3. whether the validation and independent-review evidence are internally consistent;
4. what the patch does and does not mean for the CTO's conditional run-2 authorization.

## 2. Exact artifact identities

Canonical LF/git-blob identities independently recomputed at the reviewed head:

| Artifact | Canonical LF SHA-256 | Bytes |
|---|---|---:|
| `lane-evidence/qa-engineer/g14-derivation-crlf-refusal-corrective-2026-12-18.patch` | `b3b34791ef56bf1cb31999e3910f4e8529e51c7797484054dd050ed643793d3f` | 7,336 |
| `lane-evidence/qa-engineer/g14-derivation-crlf-refusal-corrective-proposal-2026-12-18.md` | `8953090dab5ccd5c24d3d5e4acbbf21660770d263986772baaea95d48f05f9d0` | 5,337 |
| `lane-evidence/qa-engineer/g14-derivation-crlf-refusal-validation-2026-12-18.json` | `88a07737eb768cee7dcb37d9097024ee675d3b8d102f4df9546fe386e1336060` | 3,003 |
| `lane-evidence/release-tester/g14-crlf-refusal-corrective-independent-review-2026-12-18.md` | `0f8a1cb24fc46ecf4fe8d3d3c8d486a1abb09f3f380e6633a9e88d4e0823fe0f` | 4,749 |
| `lane-evidence/cto/binding-run1-findings-adjudication-2026-12-18.md` | `85c1cf194c1701c08f6a607c4895acb782d779e33623c059e35e66dc3a13caac` | 4,661 |
| `lane-evidence/qa-engineer/fixture-hallucination-vector-audit-2026-12-18.md` | `4d22b256ec799674e003381e88ea89d7ae28e1bced3e3b23f56c911214299ee8` | 7,199 |
| `tests/fixtures/certification/g14-applicability.json` | `13f556cddac0bcd65483c8df9b579212903fb246313615b795b31ad03b7204f5` | 5,865 |
| `tests/fixtures/certification/eg-meta.json` | `cef6bc660d57fcc42270cd22c966b98464dccd1cfdf1bb51e368c2680778ce5d` | 6,559 |
| `tests/fixtures/certification/g14-effect-class-canon.json` | `2b31db84aee20b555b0fba0f98c6f8126fcb99bc35f3875e57e559fa9b8b64d8` | 8,899 |

The canonical `eg-meta.json` git blob contains zero CR bytes and 310 LF-delimited lines. QA's Windows working-tree observation of 310 CR bytes is therefore exactly consistent with the autocrlf mutation class, not with canonical blob content.

The QA, release-tester, and CTO commits under review touched only their expected lane-evidence artifacts and zero controlled product/legal implementation surfaces. The patch itself remains an unlanded lane-evidence patch artifact. At the reviewed head, `lib/rc-g24-g14-applicability.ts` and `tests/unit/rc-g24-uat-rollup.test.ts` remain at their pre-patch hashes `a276bc5f48756df96948a186d923e49d1644e4542c4d85189a764a149bd96937` and `eb4f4d2cdbe362d559696923a7cfdfd8d35cf27d7ae9d53bbafa8fb48893d315`, respectively; both are unchanged from patch base `8f7763fb8f90152dbb531dfe0e902b293e44a9fd` through the reviewed head. The patch independently passes `git apply --check` at the reviewed head.

## 3. Mechanical verification

Compliance's independent mechanical probe passed **101/101 checks**. The probe verified exact hashes, LF-only identity, commit scope, patch applicability, target-file non-drift, patch non-landing, exact fixture hashes, audit/proposal/validation/release-review/CTO-ruling text, patch construction, negative-control presence, and the presence of the two release-tester observations.

Compliance did not rerun the vitest suite as part of this evidence-only review. The execution evidence relied upon is QA's machine-validation artifact plus release-tester's independently executed non-implementer review. Compliance's role here is exact-evidence and doctrine review, not duplication of implementation ownership.

## 4. Canonical-byte doctrine: refuse-on-CR is correct

HV-3 is a real certification-evidence integrity defect. Hash-bound derivation identity is defined over exact bytes, not over merely parse-equivalent JSON semantics. JSON parsing can erase representation differences that matter to evidence identity: CR bytes are whitespace to the JSON parser, but they are not part of the canonical LF representation whose hashes are pinned in the committed applicability artifact.

The patch correctly places the CR scan **before parsing and before hashing**. That ordering matters. Once bytes are parsed or normalized, the machinery has already lost the ability to distinguish canonical input from procedurally contaminated input. Scanning both `egMetaBytes` and `canonBytes` first preserves the evidence boundary.

Raw CR bytes are also a sound refusal marker for this artifact class. In canonical LF JSON fixtures, no raw CR byte is part of the canonical byte sequence; a CR character inside a JSON string would have to be escaped as backslash-`r`, not emitted as a raw control byte. A raw CR therefore indicates either line-ending/provenance contamination or otherwise noncanonical input. Even when CR is grammatically valid JSON whitespace, it remains outside the exact canonical representation that the certification hash binds.

Refuse-on-CR is canonically superior to silent CRLF→LF normalization. Silent normalization would mutate evidence after receipt, conceal a provenance violation, and make a procedurally contaminated input indistinguishable from a canonical one. That is evidence laundering even when the semantic JSON content is unchanged. Refusal converts a hidden provenance defect into an explicit, reproducible operator failure with exact byte-offset attribution.

The empty-artifact behavior is essential: no `sourceEgMetaSha256`, no `canonSha256`, and no applicability artifact are emitted for contaminated input. That prevents a hash computed over noncanonical bytes from entering the evidence chain and later being mistaken for a canonical derivation.

## 5. Diagnostic-integrity improvement

QA's empirical baseline is more serious than the original HV-3 wording. On an `autocrlf=true` Windows host, positive RT-G24V-01 controls fail while the operator receives the byte-comparison error that the applicability artifact is "stale, drifted, or substituted". The true cause is checkout EOL contamination. Linux or verified `autocrlf=input` hosts can remain green, making the defect CI-invisible and host-dependent.

That host dependence is itself certification-irreconcilable: the same logical canon inputs must not produce different artifact identities depending on checkout EOL state. The patch changes the failure from misattributed downstream byte inequality into exact upstream attribution such as `eg-meta input contains a CR byte at offset 100`. Release-tester independently verified offsets 100 and 50, fail-fast full-CRLF mutation behavior, empty artifact output, real CLI exit-2 routing, and positive-control non-regression.

This is a diagnostic-integrity and host-invariance hardening, not a semantic behavior expansion. Canonical LF inputs reproduce the committed `g14-applicability.json` byte-exactly at 5,865 bytes with SHA-256 `13f556cddac0bcd65483c8df9b579212903fb246313615b795b31ad03b7204f5`; conforming derivation semantics are unchanged.

## 6. Test-harness composition

The harness-side `canonicalFixtureDir()` repair is necessary for host-independent positive controls. It materializes canonical-LF copies of `eg-meta.json`, `g14-effect-class-canon.json`, and `g14-applicability.json`, uses those copies in derivation/CLI positive controls, and adds lib-level plus real-CLI negative controls for CR contamination.

Compliance concurs with release-tester's two non-blocking observations:

1. **HV3C-O1 — harness materialization should eventually use git blob extraction.** The current helper recovers canonical bytes by CRLF→LF normalization of host checkout content. That exactly corrects the pure autocrlf mutation class and fails in the safe direction for mixed mutation, but it is host-independent by mutation-class assumption rather than by construction. Because these test inputs are harness logic controls rather than certification evidence, this is a batch-2 refinement, not a blocker.
2. **HV3C-O2 — refusal wording is slightly overbroad.** "Never host-checkout bytes" should eventually be refined to "never unverified host-checkout bytes", because verified `autocrlf=input` checkout bytes can be canonical. The overbroad wording fails in the conservative direction and does not weaken evidentiary integrity.

Neither observation defeats the patch. They are precision refinements to the same doctrine.

## 7. Boundary of the fix — not a complete provenance proof

The patch closes the specific CR-contamination class in derivation inputs. It does not prove canonical provenance generally. In particular:

- it cannot detect an LF-only semantically substituted input;
- it cannot prove that input bytes came from controlled git blob extraction;
- it does not replace hash-listed machinery, canonical artifact identity, or operator/launcher provenance controls;
- it does not make host-checkout bytes inherently trustworthy;
- it does not retroactively validate run-1 evidence or erase any honest negative finding.

This boundary matters. The correct canon posture is layered: exact blob extraction or equivalently machine-verified canonical input acquisition, machine-derived autocrlf witnessing, hash-listed machinery, fail-closed representation enforcement inside derivation, and byte-exact output comparison. The patch strengthens one layer; it does not substitute for the others.

## 8. Interaction with CTO conditional run-2 authorization

The CTO ruling at SHA-256 `85c1cf194c1701c08f6a607c4895acb782d779e33623c059e35e66dc3a13caac` conditionally authorizes run 2 only under four self-executing conditions:

1. B1 launcher/emitter repair complete plus fresh independent re-review PASS on exact repaired bytes;
2. register section-C process prerequisites armed, including fresh single-mint `UAT_RUN_ID`, compositional canonical database name, no name reuse, ordered drivers G12-last, and zero product-surface movement;
3. machine-derived autocrlf witness emitted in the execution record;
4. all canon machinery hash-listed before run start, with mid-run introduction disqualifying by construction.

The CTO ruling does **not** name HV-3 repair as a self-executing run-2 condition. Compliance does not expand that ruling unilaterally. The existing register already records B4 validator-invocation machinery as using canonical inputs procedurally; QA's own proposal correctly frames this patch as structural machine enforcement of a procedure already required, not as a new prerequisite invented after authorization.

Accordingly:

- the patch is not required by the literal CTO A4 enumeration;
- landing the patch would not satisfy any part of A4 by itself;
- not landing the patch does not excuse any run-2 operator from canonical input acquisition or the machine-derived autocrlf witness;
- if the patch is landed before run 2 in an authorized batch, the exact patched machinery bytes and fresh post-landing validation must be included in the pre-run hash listing;
- if the patch is not landed before run 2, the pre-existing machinery may be used only under the already-required canonical blob extraction/provenance discipline;
- introducing the patch mid-run would be disqualifying under the CTO's hash-listing condition;
- any landing must respect freeze/write-lock and zero-product-surface movement doctrine. This Compliance review does not authorize that landing.

No evidence may cite the refusal behavior as operational machinery behavior until the exact patch bytes are landed and validated post-landing. Before then, it is a verified corrective design/input only.

## 9. Disposition

Compliance's disposition is:

1. **canon-fit PASS** for the exact patch artifact `b3b34791ef56bf1cb31999e3910f4e8529e51c7797484054dd050ed643793d3f` as an additive corrective batch input;
2. **endorse refuse-on-CR** over silent normalization because it preserves exact evidence provenance and avoids hidden normalization/laundering;
3. **endorse batch inclusion when and only when an authorized batch owner/CTO process permits controlled-surface movement**;
4. **HV-3 remains operationally open** until the exact patch or an exact reviewed successor lands and fresh validation is captured against the landed bytes;
5. **no run-2 authorization expansion** is created, and the CTO's self-executing A4 conditions remain exactly as written;
6. **run-1 negative evidence remains permanent** and is neither erased nor reclassified by this hardening.

Required successor evidence if the patch is later landed:

- exact landed commit and target-file hashes;
- fresh post-landing focused vitest, typecheck, and lint evidence on the exact landed bytes;
- byte-exact reproduction of the committed canonical applicability artifact from canonical LF inputs;
- lib-level and real-CLI CR-refusal negative controls;
- pre-run machinery hash listing if the landed machinery is used in run 2;
- machine-derived autocrlf witness in the execution record regardless of whether this patch lands.

Legal redline/document regeneration remains prohibited. No implementation, migration, test mutation, product-byte re-landing, database mutation, or closure of C-1/C-2/C-2A/H-0 is authorized by this review.
