# Compliance canon review — product-engineer revision-first re-landing plan amendment

Date: 2026-12-18 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed integration head: `4d92831bef4cac651a1322ca4eda361e2eb8239d`
Amendment publication commit: `04cc1a41`
Artifact reviewed: `lane-evidence/product-engineer/relanding-plan-canon-compliance-2026-12-18.md`
Current artifact canonical LF SHA-256: `79389ce8100a068f6acc4e6abec25a070537c99829a262e05101f5668448c793`
Current artifact size: 9,866 canonical LF bytes, 68 lines, zero CR bytes, **not valid UTF-8**
Prior reviewed artifact canonical LF SHA-256: `39f4e05574c4c278cd0bbaac2a3a460c05290a67679b46d0130a737f3827ee8b`
Verdict: **substantive revision-first responsiveness PASS for CGQ-R1 through CGQ-R3, but execution-plan sufficiency HOLD continues pending CGA-R1 through CGA-R3**
Not legal advice.

## 1. Scope and posture

This is an evidence-only Compliance review of product-engineer's amendment to the previously reviewed contract-generation re-landing queue plan. It does not authorize re-landing, implementation, migration numbering, test execution, legal redline/document regeneration, production activation, or closure of C-1/C-2/C-2A/H-0.

The amendment is directionally important. Product-engineer absorbed Compliance's re-landing posture artifact, expressly reframed the historical implementation commits as a **substrate inventory** rather than a cherry-pick list, and enumerated seven corrective nonconformance classes `CGREL-NC-1` through `CGREL-NC-7`. This is the correct revision-first doctrine.

The HOLD that remains is narrower than the prior CGQ HOLD. Compliance is no longer criticizing the amendment for ignoring canonical serialization, financing-election exactness, or structured related-party facts. Those defects are now expressly acknowledged. The remaining question is whether the amended artifact is mechanically reliable evidence and whether the queue plan is yet an execution-grade probe-mapped package. It is not.

## 2. Mechanical verification

Compliance's independent mechanical probe result: **61/61 checks passed**.

As with prior adversarial probes, a passing check may verify either positive corrective content or exact mechanical evidence of a remaining defect. The 61/61 result means the probe consistently verified the exact artifact bytes, commit scope, and current canon state; it does not mean the amended plan is execution-ready.

Verified positive facts include:

1. exact amended artifact hash, byte length, line count, and LF-only shape;
2. the amendment commit changes only the plan and product-engineer heartbeat lane-evidence files;
3. the amendment commit touches zero controlled product/legal surfaces;
4. the amendment cites Compliance's posture artifact and absorbs the byte-identical-reuse prohibition;
5. `CG-CANON-JSON-1`, RFC 8785/JCS UTF-16 code-unit ordering, `localeCompare` defect correction, `canonicalizationVersion`, schema-exact self-hash exclusion, exact artifact-reference tuples, and manifest tuple identity are expressly required;
6. exact financing-election enums, `tp-lp-040-financing-election-v1`, independent contractor-affirmation actor evidence fields, and template identity are expressly required;
7. structured related-party matrix facts, ownership basis points, controlled booleans/facts, evidence identity, execution-blocking state, and row canonical hashes are expressly required;
8. database-backed signing-preparation probes, immutable evidence-binder artifact-store lineage, migration re-derivation, machine-readable evidence, negative mutation behavior, rollback behavior, and Viktor adversarial review are mandatory rather than optional;
9. the plan still requires explicit CTO/owner authorization and does not claim re-landing is currently authorized.

Verified adverse mechanical facts include:

1. the amended artifact is **not valid UTF-8**;
2. it contains exactly ten raw byte `0x97` CP1252 em-dash bytes at byte offsets including 6420, 6755, 6913, 7515, 7566, 7939, 8010, 8180, 8473, and 9416;
3. the previously reviewed artifact was modified in place (`M`), with no separate additive supplement or versioned successor artifact in `lane-evidence/product-engineer/`;
4. the exact base probe identifiers `APPLY-C1-CONGRUENCE`, `APPLY-C1-ELECTED`, `APPLY-C1-WALK`, `SIGN-C2A-GATE`, `SIGN-C2A-APPROVAL-AUDIT`, `PURCH-C2-SCHEDULE`, `REL-H0-EXACTLY-ONE`, `REL-H0-HASH-TAMPER`, `REL-H0-IN-HOUSE`, `REL-H0-MANAGEMENT-TEXT`, `REL-H0-UNKNOWN-BLOCKS`, and `GEN-C2A-HARDFAIL` remain absent;
5. no per-unit machine-readable probe/coverage matrix artifact is referenced.

## 3. Substantive doctrine — PASS in part

The amendment materially closes the substance of the prior `CGQ-R1` concern. It states that the preserved bytes must not be treated as byte-identical closure candidates, requires corrective revision before re-landing, retires byte-identity transfer assumptions, and reclassifies the unit table as substrate inventory.

The amendment also materially closes the substance of `CGQ-R2` and `CGQ-R3` at queue-plan level:

- canonical serialization is no longer omitted; `CG-CANON-JSON-1`, UTF-16/JCS ordering, exact scalar rules, downgrade-prevention metadata, schema-exact self-hash exclusion, and canonical artifact-reference tuples are mandatory;
- financing-election exactness is no longer omitted; exact enums/version/actor evidence/template identity are mandatory, and any alternate naming is correctly routed as a spec-amendment request before implementation;
- related-party matrix exactness is no longer omitted; structured controlled facts, basis points, controlled booleans, evidence object identity, counsel/blocking state, and row hashes are mandatory;
- implementation caveats are correctly converted into mandatory scope: real database-backed probes and immutable artifact-store lineage are required.

This is precisely the correction-first posture Compliance required. It materially reduces the risk that a future executor treats violation-era commits as reusable canonical bytes.

## 4. Remaining HOLD residuals

### CGA-R1 — the amended evidence artifact is not valid UTF-8

The artifact is LF-only but contains ten isolated raw `0x97` bytes. Strict UTF-8 decoding fails at byte offset 6420. Tolerant consumers will render replacement characters; CP1252 consumers will render em dashes; hash-preserving byte consumers will see neither semantics. That is not acceptable for an authoritative canon artifact whose exact content controls future legal/compliance implementation work.

Required correction: publish an additive corrected/superseding artifact encoded as valid UTF-8 with canonical LF line endings. Do not silently rewrite history; identify the corrected artifact as the operative successor and preserve exact hashes.

### CGA-R2 — evidence amendment procedure needs explicit supersession discipline

The amendment modified the previously reviewed plan artifact in place. Git history preserves the earlier bytes, so evidence is not erased, and this review does not allege concealment. Nevertheless, exact-hash reviews depend on stable artifact identity. The lane did not publish a separate supplement or versioned successor explaining that the prior `39f4e055...` artifact is superseded for execution-planning purposes.

Required correction: the corrective artifact required by CGA-R1 should carry an explicit artifact version/supersession statement: prior queue-plan artifact hash, amended malformed artifact hash, operative successor hash, and the fact that prior exact-hash reviews remain historically valid but no longer describe the current operative plan.

### CGA-R3 — probe incorporation is global, not yet per-unit execution mapping

The amendment correctly incorporates “the full probe matrix from the base specification sections 1.4/2.4/3.4/4.4” and enumerates every canonical-hash addendum probe. That is substantial progress. It does not, however, close the prior `CGQ-R4` requirement for exact unit-level mapping. Section 3 remains prose validation mapping, and the exact base probe identifiers remain absent. There is no machine-readable matrix binding each unit to probe identifiers, negative mutations, database-backed fixtures, expected exit codes, evidence outputs, rollback checks, and controlled-diff requirements.

Required correction: before execution authorization is sought, publish a machine-readable per-unit probe/coverage matrix or an exact table in the operative successor plan. At minimum it must map every unit to applicable `APPLY`, `SIGN`, `PURCH`, `REL`, `GEN`, lifecycle, fixture, hash-canonicalization, negative-mutation, rollback, migration, and controlled-diff probes. This remains a planning artifact requirement, not authorization to implement during any freeze.

## 5. Binding-run canon context

The first binding RC run `2b470085` at pin `4d5fb191` has now completed end-to-end with an honest validator FAIL and 49 findings. CTO adjudications visible in canon include GM-R3 closed as unsatisfiable and CIG-004 adjudicated as a certification-immaterial gate defect. Devin-coach and alva evidence additionally identify hallucinated-fixture risk, mid-run harness drift, and a Windows-provenance witness gap.

None of that canon authorizes contract-generation re-landing. It reinforces the opposite posture: fixture/evidence identity, exact provenance, machine-produced evidence, immutable harness pinning, and fresh post-run validation are mandatory. Any future re-landing execution package must be refreshed against the post-binding-run canon and the then-current integration head, not against the violation-era base or this queue-plan review head.

## 6. Disposition

Compliance disposition:

1. `CGQ-R1` substance: **materially closed** by revision-first doctrine.
2. `CGQ-R2` substance: **materially closed** at queue-plan level by `CGREL-NC-1`, `CGREL-NC-2`, and `CGREL-NC-5`.
3. `CGQ-R3` substance: **materially closed** at queue-plan level by `CGREL-NC-3` and `CGREL-NC-4`.
4. `CGQ-R4`: **partially narrowed but still open** because exact unit-level probe mapping is absent.
5. New `CGA-R1`/`CGA-R2`: artifact encoding and supersession discipline must be corrected before the amended plan can serve as the operative evidence artifact.
6. New `CGA-R3`: machine-readable/exact per-unit probe mapping remains required before execution authorization is sought.

This review does not criticize product-engineer for queueing rather than implementing, does not treat the amendment as implementation, and does not certify or reject the binding RC run. It determines only that the amendment is substantively responsive but not yet mechanically and execution-grade sufficient.

Legal redline/document regeneration remains prohibited until authorized remediation landing occurs, Compliance verification probes flip at the remediated tip, Viktor adversarial review completes, and applicable legal/CTO authorization exists.
