# QA lane evidence — G1 acceptance-probe v1.0 machine-consumability review

**Date:** 2026-12-18T12:32:22Z
**Lane:** qa-engineer
**Scope:** narrow independent exact-hash/machine-consumability review for future fixture/probe harness readiness
**Reviewed design commit:** `e23c88559b355892daa0cde50bda290abc2f24e1` on off-integration branch `devin/g1-domain-contract-v02-hardening`
**Integration head when review evidence was prepared:** `8543d6cbefc72cc3dd825eee211aca475eb625ea`
**Review posture:** evidence-only. This review does not adopt the design, authorize implementation, authorize product/test/script changes, or satisfy Compliance/architecture review.

## 1. Exact inputs

Primary artifacts independently read as git blobs from the reviewed design commit, never from the Windows working-tree checkout:

| Artifact | Canonical LF SHA-256 | Bytes | LF lines |
|---|---|---:|---:|
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | `414fac0958c107957a37b26890ac96b1703cd7e51783a1a5dd6d78ce6866f2fb` | 123,348 | 1,417 |
| `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | `ec5bb77c51c8a446fa2a2ca7a2d149e1b7d33954d2890afecd654628ba464487` | 1,102,714 | 28,341 |
| `docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json` | `b635d00c89a564726d8424c6a2727cf8475467dd97bf7bfd4e7cfc0012efe9a4` | 1,210,990 | 31,336 |
| `docs/HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json` | `43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521` | 18,734 | 424 |

All independently recompute exactly as published. Canonical JSON digests under `HS-CANON-JSON-1` independently recompute as: matrix `07b750bc066e305bacd3099f56d0e13384be88995c42698bb791f60c9354684f` (805,542 bytes), profile `96b3765ee7b4a082e800dbfff31afdfd49678d053505f8d0052807c912c9edfd` (962,139 bytes), rules unchanged at `24bcd39d51…` (15,323 bytes).

Review machinery published with this evidence:

- `lane-evidence/qa-engineer/validate-g1-apc-v10-machine-consumability.py` — 80,862 bytes, 1,148 LF lines, SHA-256 prefix `b55b4d3460dd8089`
- `lane-evidence/qa-engineer/g1-apc-v10-machine-consumability-validation-2026-12-18.json` — 21,732 bytes, 760 LF lines, SHA-256 prefix `e603d00ba542a3f7`

Both LF-only, zero trailing whitespace; Python compilation passed.

## 2. Verdict

**PASS-WITH-WARNINGS — 62/62 machine-consumability checks PASS, 0 hard failures, 1 warning** (coordinated scope openly incomplete — see section 4 for exact quantification).

**DS5-R3 and DS5-R4 are machine-exact at the v1.0 bytes within QA's narrow mandate.** The two remaining coordinated probe families from the v0.8/v0.9 line — `G1-PROBE-REQUIREMENT-COVERAGE-BINDING` and `G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE` — are present with exact positive/negative shape, and their controlled negative classes are registered in the matrix vocabulary.

QA again finds **no hard machine-consumability findings** within the narrow declared scope. QA's machine-consumability HOLD remains lifted as far as QA's narrow mandate extends; adoption and the residual DS4/upstream scope remain with Compliance/CTO. Compliance's independent 58/58 structural result and 60/60 canon probe are consistent with QA's result at every overlapping check.

## 3. Independent deep verification beyond the standard exactness layer

QA's distinctive contribution this cycle — checks no other lane's machinery implements:

| Deep probe | Result |
|---|---|
| **Per-probe-section binding exactness** (rule 7 / positive control 3): for all 48 probes, row bindings equal exactly the probe canonical heading plus every inventory entry in that probe's byte-delimited section, uniform across positive and negative rows | PASS — 48/48 probes exact, zero divergence |
| **Binding canonical ordering**: all 110 rows' binding arrays sorted by exact `HS-CANON-JSON-1` serialization bytes per the object-array rule (line 145) — QA initially tested a wrong sort-key hypothesis (requirementId ordering) and corrected it against the contract text before concluding; the matrix is conformant under the correct rule | PASS — 110/110 rows exact |
| **Binding referential integrity**: every binding requirementId resolves exactly once in the pinned v4 inventory; requirementClass equality; exact 4-key tier necessity; `design_structural` necessity `required` and `designTierOmissionAuthority` null everywhere per control 5 | PASS — zero failures |
| **Tier applicability congruence**: absent tiers carry `tier_not_applicable`, present tiers never do, all values within controlled vocabularies across all three ByTier maps | PASS — zero failures |
| **Nullability/environment congruence**: all 50 persistence-backed rows carry exact `conditionally_required_nonnull` conditioning for the three persistence fields | PASS — zero failures |
| **Schema-3 row member exactness**: all 110 rows carry exactly the 23 declared members | PASS |
| **Conditional-evidence-field exactness**: rule 11 inversion verified — none of the 8 nullable/conditional members appears in `mandatoryEvidenceFields`; all 8 represented in exact conditional metadata; unconditional set uniform across all rows | PASS |
| **Cross-profile succession v3→v4** (independent cross-commit analysis): all 1,694 v3 requirement IDs preserved, zero missing; 36 new IDs (34 birth-assigned `HSREQ` + exactly the 2 new canonical probe-family headings); zero untombstoned deletions; 166 ordinals reassigned with **153 stable-identity-under-insertion proofs**; 16 changed-byte preserved entries all in the acceptance contract — the v1.0 amendment lines themselves | PASS — succession machinery exact |
| **New-entry form classification**: 36/36 correct | PASS |
| **Row digests**: 110/110 recompute under the declared row-minus-digest construction | PASS |

## 4. Warning and exact quantification of residual scope

**Warning — coordinated scope openly incomplete (narrowed again, now exactly quantifiable).** DS4-R1..R4 and the upstream-design probe families remain outside the candidate, honestly disclosed. QA adds exact measurements the design itself does not carry:

- Requirement bindings cover exactly the probe-section population of the acceptance contract: 466/595 APC inventory entries bound.
- The 129 unbound APC entries cluster in sections 2–4 (probe canon, evidence-envelope/reference grammars, fixture canon) and 10–14 (result lifecycle, acceptance sequencing, validation contract, open decisions, non-goals). These sections carry no canonical probe headings and are therefore outside rule-7 binding scope by construction; whether each is deliberately process-verified rather than probe-verified is not machine-declared.
- **Zero of 1,135 non-APC domain-design inventory entries** (entity, source, snapshot-resolver and other artifacts) are probe-bound at this candidate stage — consistent with the disclosed upstream-probe-family residual scope, but the magnitude is worth exact statement: requirement coverage binding currently closes over the probe-machinery self-governance layer only, not the domain design.

**Observations (non-blocking):**

- QA's per-probe-section reconstruction exposed one structural exactness note: section 9.15 is the terminal canonical heading, so naive byte-span reconstruction overruns into sections 10–14. Correct reconstruction requires raw markdown heading boundaries — exactly the kind of implementer trap the machine-consumability review exists to catch. The design's verification procedure does not state the boundary rule for the terminal probe section; implementers must infer it. Minor, documented here for the record.
- Predicate evaluation semantics remain semiformal, unchanged in kind from prior reviews.

## 5. Disposition recommendation

Within QA's narrow machine-consumability mandate: **the v1.0 candidate is machine-consumable** and strictly stronger than v0.9 — schema-3 makes requirement coverage and evidence conditioning member-exact, the binding population is byte-exact verifiable per probe, and succession discipline survives the second live insertion event. QA does not adopt the design; adoption, upstream-residual sequencing, and implementation authorization remain with Compliance and CTO/architecture review.

## 6. Verification hygiene

- Validator executed against exact design commit reading git blobs only; succession analysis compared v0.9 commit `edc63fd0` against v1.0 commit `e23c8855` blob bytes directly.
- Python compile check: PASS.
- Windows local supporting review; all byte measurements are canonical git-blob bytes.
- No product, test, script, seed, or database state was mutated.
