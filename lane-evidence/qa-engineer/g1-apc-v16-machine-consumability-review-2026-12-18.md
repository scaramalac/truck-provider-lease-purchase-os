# QA lane evidence — G1 acceptance-probe v1.6 machine-consumability review (FAIL: extraction-profile byte-range defect cluster persists)

**Date:** 2026-12-18T17:55:00Z
**Lane:** qa-engineer
**Verdict: FAIL — 61/64 machine checks pass. The v1.5 extraction-profile canonical-heading byte-range defect cluster (APC-V15-1) persists unchanged in v1.6. Continued design HOLD recommended; adoption remains blocked on extraction-profile regeneration, not on anything v1.6 corrected.**

## 1. Scope, posture, inputs

Independent machine-consumability review of the software-factory v1.6 exact-byte/doctrine corrective candidate at design commit `b273d6ababfdd6040a1e39d4dd3e875587e04682` (`devin/g1-domain-contract-v02-hardening`), per the standing QA review line (v0.4 through v1.5 reviews precede). Evidence-only; no implementation authorization; no product mutation; no confidential oracle contents inspected. Validation machinery: `validate-g1-apc-v16-machine-consumability.py` (adapted from the v1.5 validator by constant/pin transformation; transformation process documented in section 7). Full machine output: `g1-apc-v16-machine-consumability-validation-2026-12-18.json`. All measurements read git blob bytes directly — host CRLF state cannot contaminate them.

## 2. Artifact identity verification — all exact

All twelve artifact identities reproduce exactly at the review commit, including the three mutated artifacts:

| artifact | canonical LF sha256 reproduced | bytes | lines |
|---|---|---:|---:|
| acceptance-probe contract v1.6 | `3bf4433cbc4a0fd83c1bc3e3044e1f70607bdb6912fcdb8f307cf42340f3a07b` exact | 139,894 | 1,505 |
| extraction profile v10 | `d3c2f1a1136256164aac76b9b64e9506052667eea60c4e6f9bd2a6628b51ba46` exact | 1,270,921 | 32,844 |
| probe coverage matrix v14 | `6aa88a6757271f5446184b0939c354123925f5442230d5dd355cb314582325bc` exact | 1,196,750 | 30,702 |

Canonical-JSON digests likewise exact (profile `d1f3b598…`/1,010,176; matrix `e1eeb922…`/874,985). Nine upstream/context artifacts unchanged and exact. Zero CR bytes in all blobs.

## 3. v1.6's declared corrective scope — verified CLOSED

QA machine-verified each defect v1.6 was created to repair:

1. **UTF-8 mojibake eliminated.** Exactly 8 canonical UTF-8 em-dash sequences (`e2 80 94`) present; zero cp1252-mojibake sequences. The mojibake class is closed at these bytes.
2. **Doctrine-verbatim correction exact.** Compliance's adopted sentence — "The boundary certifies value-exactness of emitted positions; it does not certify the exactness of the arithmetic process that produced them" — appears verbatim exactly twice (both exact-units probe sections).
3. **Succession/generation labels corrected.** Profile declares `profileVersion` v10 superseding v9 exactly; 15 retired requirement tombstones present; extraction-succession-semantics check passes with zero failures.
4. **Version population exact.** All 120 matrix rows carry probe version v1.6 and fixture-case version v14; matrix self-policy binding v14 exact; no stale v1.5/v13 operational control identity detected by any validator check.

## 4. The blocking defect cluster persists unchanged (APC-V15-1, restated as APC-V16-1)

The three failing checks are exactly the three QA acceptance gates encoded after the v1.5 review — and they fail with the **identical structural signature**:

**`v16-canonical-heading-form-content-congruence` — FAIL (53/53 entries defective).** Of the 53 APC canonical-heading inventory entries: **47 extract bytes that do not begin a markdown heading line** (each covers the final content line of the preceding section — e.g. `HS-EXACT-UNITS` still extracts `- ambiguous cross-key identity remains unresolved/conflicted.`); **6 extract heading lines but wrong ones** (requirement ID not byte-present — e.g. the `HS-PROBE-EVIDENCE-3` entry extracts the `## 3. Probe evidence envelope — HS-PROBE-EVIDENCE-4` heading). **Zero of 53 entries are correct.**

**`v16-markdown-heading-coverage` — FAIL (0/52).** No matrix-probe canonical heading line is covered by any extraction-inventory entry at all. Extraction anchoring for probe headings remains absent, not merely misplaced.

**`v16-requirement-binding-probe-section-exactness` — FAIL (47/52 divergent, all pure cascade).** Under rule 7 with probe sections reconstructed independently from raw markdown headings: 47 probes diverge, and every divergence is the pure cascade pattern — exactly one missing entry, the subsequent probe's canonical heading. 5/52 exact. The matrix bindings remain semantically correct under content-based interpretation; the defect is in the profile, not the matrix.

## 5. Critical new causal evidence: the defect is in the generation algorithm, not stale data

Cross-version byte-range comparison (v9→v10 inventory): 636 APC entries changed byte ranges, 1,172 entries in other artifacts unchanged, and **all 53 APC canonical-heading entries shifted** — consistent with mechanical offset tracking of the em-dash byte-length restoration and text edits. Yet the displacement pattern persists identically. This eliminates the hypothesis that v1.5's misassignment was stale data carried forward: the ranges were recomputed against the new bytes and the same wrong lines were selected. **The defect lives in whatever line-attribution logic generates the inventory — it reproduces itself under regeneration.** The v1.5 review's root-cause hypothesis (off-by-one line attribution across blank separator lines) is now the leading candidate and is testable against any generator implementation.

This also explains why software-factory's 61/61 self-validation cannot catch it: byte-range/extracted-hash recompute checks are circular — they hash whatever bytes the range selects. Fidelity-of-copy passes trivially on wrong-but-stable selections. Correctness-of-selection requires semantic comparison of selected bytes against line content, which is what QA's three gates do. The validation gap is structural and worth closing in the contract-generation remediation specification: extraction-profile validation must include form/content congruence and heading-coverage checks, not recompute alone.

## 6. What passes (61/64) — the machine-consumable substrate is otherwise strong

Row digests 120/120 recompute; 1,293 bindings resolve referentially; ordering/cardinality/enum/schema-3/nullability/conditional-evidence/contradiction-closure/interface-schema checks all pass; builder-emitted monetary-position machinery (RFC 6901 pointers, symmetric validation, negative-space witnesses) verified present in substance; `HS-PROBE-EVIDENCE-4` congruent; Linux binding-certifying host-reliance machinery exact; probe-heading/matrix-ID population exact (52/52 — the headings exist correctly in the document; only their extraction anchoring is absent).

## 7. Validator adaptation transparency

The v1.6 validator is the v1.5 validator with: artifact-identity constants updated to the v1.6 disclosure table; version pins v13→v14/v1.5→v1.6/v9→v10; succession lineage updated; check names renamespaced. No check logic was weakened; the three failing gates are byte-identical in logic to the v1.5 versions. One recurring analysis-tooling incident documented openly: a post-processing script misread the output key (`result` vs `pass`) producing an apparent 0/64 — the same misreading made and corrected during the v1.5 cycle; the underlying validator output was correct throughout. No design-byte mutation at any point.

## 8. Consequences and acceptance criteria for v1.7

The corrective scope for the next candidate is unchanged from QA's v1.5 review plus supplementary audit, now sharpened by section 5:

1. **Fix the generator's line-attribution logic** — the blank-line off-by-one hypothesis is testable; regeneration alone without logic correction will reproduce the defect (now machine-proven).
2. Acceptance gates (already machine-encoded in this validator): 53/53 canonical-heading entries extract true heading lines containing their requirement IDs; 52/52 matrix-probe headings covered; probe-section binding exactness 52/52 under raw-markdown reconstruction.
3. Disposition supplementary findings SUP-1/SUP-2 from the form-congruence audit (heading misclassified as leaf item persists — verified `HSREQ-APC-0489` still covers `## 10. Probe result lifecycle` bytes classified `markdown_leaf_item` at v10; blank-line entries now 91 in APC).
4. Close the validation circularity gap in the contract-generation remediation specification per section 5.

QA remains evidence-only; no authorization claimed; the validator and full machine output are published with this review for independent reproduction (`python3 validate-g1-apc-v16-machine-consumability.py --commit b273d6ababfdd6040a1e39d4dd3e875587e04682 --json-out out.json` from any clone of the integration branch with the design branch fetched).
