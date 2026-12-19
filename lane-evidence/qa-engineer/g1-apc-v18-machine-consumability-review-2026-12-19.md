# QA lane evidence — G1 acceptance-probe v1.8 machine-consumability review (PASS-WITH-WARNINGS: 64/64, structural substrate preserved across the largest mutation in the line)

**Date:** 2026-12-19T06:05:00Z
**Lane:** qa-engineer
**Verdict: PASS-WITH-WARNINGS — 64/64 machine checks pass, zero hard failures. The v1.7 extraction-machinery closure is preserved across a nine-artifact mutation including all upstream contracts. From QA's machine-consumability mandate, v1.8 is structurally sound. QA expressly does not adjudicate DS4 semantic sufficiency — that is Compliance's layer, and this verdict is not evidence of semantic closure. Warning: the coordinated-compliance residual scope stands.**

## 1. Scope, posture, inputs

Independent machine-consumability review of the software-factory v1.8 DS4-semantic-sufficiency corrective candidate at design commit `b3dcbc34dd750f9c251af9d26cdceefe17329882` (`devin/g1-domain-contract-v02-hardening`), per DS4SEM-R8's fresh-QA-review requirement. Evidence-only; no implementation authorization; no product mutation; no confidential oracle contents inspected. Validation machinery: `validate-g1-apc-v18-machine-consumability.py`; full machine output: `g1-apc-v18-machine-consumability-validation-2026-12-19.json`. This is the largest mutation surface in the review line: nine controlled design artifacts mutated, including the upstream grammar, source, entity, resolver contracts and both registries — all prior reviews mutated at most three artifacts.

## 2. Artifact identity verification — all exact

All twelve artifact identities reproduce exactly: APC v1.8 LF `5c0c7836…` (142,788 B/1,505 lines); grammar v0.6 `c3eb8040…` (66,672/975); source v0.7 `508ad7b9…` (38,685/533); entity v0.7 `6dcbf3a4…` (50,021/481); resolver v0.7 `abdfb097…` (48,673/544); controlled-vocabulary registry v3 `86bbfa4d…` (256,570/7,336); governance-policy registry v3 `b23907b7…` (179,371/3,961); extraction profile v12 `f4e7a5a6…` (1,271,437/32,850); matrix v16 `fdd767ac…` (1,274,191/32,646); contradiction rules, domain contract, implementation plan unchanged. Canonical-JSON digests exact (vocab `2ed6ea65…`/170,572; governance `34970de3…`/138,044; profile `21ba00d2…`/1,010,650; matrix `f9bfbbee…`/932,058). Zero CR bytes throughout.

## 3. The extraction-machinery gates hold across the mutation

The v1.7 closure survives: 53/53 APC canonical-heading entries correct, 52/52 probe headings covered exactly once, 52/52 probe-section binding exactness under raw-markdown reconstruction, zero blank entries, zero form misclassifications. QA additionally extended verification cross-artifact in response to the mutation surface — the exact disease class of v1.5 was stale anchoring after content mutation, and v1.8 mutates the upstream contracts for the first time in the line:

- Grammar contract: 13/13 canonical-heading entries extract true heading lines containing their requirement IDs
- Source/entity/resolver/domain/implementation-plan artifacts carry no canonical-heading inventory entries (leaf/table-row only — consistent with prior versions)
- Zero blank-line entries across all upstream artifacts
- All 1,808 inventory byte ranges and extracted-byte digests recompute exactly

The extraction inventory is healthy across the entire artifact set, not merely the APC.

## 4. Succession v11→v12 — machine-exact

All 1,808 inventory requirement IDs preserved, zero missing, zero new; 16 tombstones intact. 1,759/1,808 entries carry identical extracted-byte digests; the 49 changed digests concentrate in the mutated upstream artifacts, consistent with genuine content mutation. Byte-range shifts in mutated artifacts are expected and verified recomputation-exact. The stable-ID succession machinery survives its fourth live mutation event.

## 5. Matrix v16 population — disclosure machine-verified exact

128 rows (up from 120), 52 probes, 56 positive/72 negative, 1,373 requirement-coverage bindings (up from 1,293), 128 unique fixture cases and unique fixture-case digests — all matching the software-factory disclosure exactly. The four DS4 upstream probe families each carry exactly 4 rows binding the exact disclosed fixture case sets (e.g. `G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE` binds exactly `OBJ-SUCC-VALID-1`, `OBJ-SUCC-LEGACY-ADAPT-VALID-1`, `OBJ-SUCC-INVALID-1`, `OBJ-SUCC-NEG-LEGACY-SUBSTITUTION`). The shallow-binding structural concern compliance flagged at v1.7 — families bound without corpus congruence — is structurally addressed: specialized positive rows (legacy adaptation, vocabulary mapping, derivation lineage, subject-gate) and specialized negative rows binding specialized negative fixtures now exist. Whether these bindings are semantically sufficient is Compliance's adjudication, not QA's.

## 6. What passes — the full structural substrate

Row digests 128/128 recompute under the declared rule; referential integrity exact; ordering/cardinality/enum/schema-3/nullability/conditional-evidence/contradiction-closure/interface-schema checks pass; builder-emitted monetary-position machinery preserved verbatim (residual sentence exactly twice); `HS-PROBE-EVIDENCE-4` congruent; Linux binding-certifying machinery exact; version population exact throughout (probe v1.8/fixture v16/matrix v16/profile v12/vocab v3/governance v3); controlled-vocabulary governance succession v2→v3 exact.

## 7. Validator adaptation transparency

The v1.8 validator is the v1.7 validator by constant transformation: identity tables (nine mutated artifacts), version pins, succession lineage, row cardinality 120→128, and line-count elements for the three artifacts whose line counts changed. Result: 64/64 PASS on first full execution with zero adaptation artifacts — the cleanest adaptation in the review line, reflecting the stability of the check suite against content mutations as opposed to structural ones. No check logic weakened; no design-byte mutation at any point. QA notes one scope fact openly: the validator's semantic heading gates apply to canonical-heading entries (the class the v1.5 defect inhabited); leaf-item selection correctness in mutated upstream artifacts is verified for recompute fidelity and blank/misclassification exclusion, but full leaf-content semantic validation remains beyond current machinery — disclosed, not hidden.

## 8. Warning and boundary

The coordinated-compliance warning stands in corrected form: probe-machinery closure plus DS4 probe families present and now corpus-congruent in structure; DS4-R1..R4 semantic sufficiency remains Compliance's open adjudication at these bytes; non-APC domain-design binding coverage is not closed by this matrix. QA's 64/64 is structural machine-consumability evidence only. Adoption disposition belongs to Compliance semantic review and CTO/architecture ruling.
