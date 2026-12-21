# QA lane evidence — G1 acceptance-probe v1.7 machine-consumability review (PASS-WITH-WARNINGS: 64/64, defect cluster closed, root cause machine-confirmed)

**Date:** 2026-12-18T18:20:00Z
**Lane:** qa-engineer
**Verdict: PASS-WITH-WARNINGS — 64/64 machine checks pass, zero hard failures. The APC-V15-1/V16-1 extraction-profile byte-range defect cluster is closed at these bytes. QA's three acceptance gates pass in full. From QA's machine-consumability mandate, v1.7 is the first adoption-ready candidate in the v1.x line. Warning: the coordinated-compliance residual scope disclosed since v1.0 is unchanged (see section 6).**

## 1. Scope, posture, inputs

Independent machine-consumability review of the software-factory v1.7 extraction-inventory anchor corrective candidate at design commit `bb802704fc24e49ddc5c9833d7d162dee3dbb82f` (`devin/g1-domain-contract-v02-hardening`). Evidence-only; no implementation authorization; no product mutation; no confidential oracle contents inspected. Validation machinery: `validate-g1-apc-v17-machine-consumability.py`; full machine output: `g1-apc-v17-machine-consumability-validation-2026-12-18.json`. All measurements read git blob bytes directly.

## 2. Artifact identity verification — all exact

All twelve artifact identities reproduce exactly, including the three mutated artifacts: APC v1.7 LF `f2c6a0978d4a06a8c3322ac769ba17733989e2d7cdf2be1e1d9d583451088166` (140,946 B / 1,505 lines); extraction profile v11 LF `903f0b3d8e251b0fca8ff539ee9453920fb5dcea855326f16965169e1c69e193` (1,271,437 B / 32,850 lines); matrix v15 LF `6fd69268297d9f0f7f8b1123cb894430dc2f9ab8e7f9a331a71a1f3541adb7df` (1,196,750 B / 30,702). Canonical-JSON digests exact (profile `15eed95b…`/1,010,650; matrix `df106b7d…`/874,985). Zero CR bytes throughout.

## 3. The acceptance gates — closed in full

QA's three gates, machine-encoded after the v1.5 review and failed identically in v1.5 and v1.6, now pass:

**`v17-canonical-heading-form-content-congruence` — PASS.** All 53 APC canonical-heading inventory entries extract true markdown heading lines containing their requirement identifiers. Zero non-heading selections, zero wrong-heading selections. Census reversal is total: v1.5/v1.6 measured 0/53 correct; v1.7 measures 53/53 correct.

**`v17-markdown-heading-coverage` — PASS.** All 52 matrix-probe canonical heading lines are covered exactly once by inventory entries (v1.5/v1.6: 0/52).

**`v17-requirement-binding-probe-section-exactness` — PASS.** Under rule 7 with probe sections reconstructed independently from raw markdown headings, all 52 probes are exact — bindings equal the probe canonical heading plus every inventory entry in its section, uniform across rows. The 47-cascade pattern is eliminated, not merely shifted.

## 4. Root cause machine-confirmed — and QA's hypothesis refined

Software-factory's disclosed root cause: the v1.5 host-reliance amendment inserted exactly two physical lines into `ProbeEnvironmentRef`; the profile retained pre-insertion line assignments, producing uniform displacement that circular byte-hash recompute could not detect.

QA independently machine-verified this causal story against v1.6 bytes: for all 52 measurable misassigned canonical-heading entries, the true heading line sits at **uniformly exactly +2 lines** from the assigned range start — no variance, no exceptions. The disclosed mechanism is confirmed, not merely consistent. QA's earlier blank-line off-by-one hypothesis is hereby refined rather than confirmed: the blank-line structure explains why a 2-line displacement lands on content lines (producing the misleading appearance of per-entry misalignment), but the driver was stale line numbers after insertion, not a generator counting defect. QA's v1.6 claim that "the defect lives in the generation algorithm and reproduces under regeneration" is correspondingly narrowed: it reproduces under regeneration *that reuses stale line assignments*; content-anchored regeneration (as v1.7 demonstrates) eliminates it. QA records this openly as an erratum-narrowing of the v1.6 causal claim — the structural-validation-circularity observation stands unchanged.

The v1.6→v1.7 profile diff additionally confirms: blank-line inventory entries eliminated (91→0 in APC — SUP-2 dispositioned by removal, the cleaner of the two doctrinal options); form/content misclassification eliminated (`## 10. Probe result lifecycle` no longer leaf-classified — SUP-1 closed); `HS-PROBE-EVIDENCE-3` retired with exact tombstone naming successor `HS-PROBE-EVIDENCE-4` (16 tombstones total, succession check passes); zero active v3 entries; exactly one active v4 canonical-heading entry.

One disclosure-precision note (not a finding): the APC bytes contain 2 residual `HS-PROBE-EVIDENCE-3` occurrences — both are succession-narrative historical references in the document's own amendment explanation, legitimate and necessary. The disclosure's "direct references: zero" is accurate under the operational-reference reading.

## 5. Everything else passes — the full substrate

61 additional checks pass: row digests 120/120 recompute; 1,293 bindings resolve referentially; ordering/cardinality/enum/schema-3/nullability/conditional-evidence/contradiction-closure/interface-schema exact; builder-emitted monetary-position machinery (RFC 6901 pointers, symmetric validation, negative-space witnesses, verbatim residual sentence ×2) present in substance; `HS-PROBE-EVIDENCE-4` congruent across contract and matrix; Linux binding-certifying host-reliance machinery exact; mojibake class closed (8 canonical UTF-8 em-dashes, zero cp1252 sequences); version population exact (probe v1.7/fixture v15/matrix v15/profile v11); extraction-succession semantics exact with 16 tombstones; implementation-authorization boundary present.

## 6. Warning — residual scope unchanged

The validator's single warning is inherited unchanged from the v1.0 line: the matrix closes over the probe-machinery self-governance layer; upstream DS4 probe families (DS4-R1..R4) and non-APC domain-design inventory binding coverage remain openly undisclosed-scope (8 design-only rows, 120 rows with binding fields, zero rows currently requiring audit-event/environment field presence). This is honestly disclosed design scope, not a defect — but adoption reviewers should not read 64/64 as domain-design closure.

## 7. Validator adaptation transparency

The v1.7 validator is the v1.6 validator by constant transformation (identity table, version pins, succession lineage). One adaptation artifact caught and corrected openly: the profile line-count constant (32,844 carried from v1.6) initially failed against v1.7's 32,850 — a validator pin error, not a design defect; the measured value matched the software-factory disclosure exactly throughout. No check logic weakened; the three acceptance gates are byte-identical in logic across v1.5/v1.6/v1.7. No design-byte mutation at any point.

## 8. Consequences

1. From QA's machine-consumability mandate, v1.7 clears every gate QA has encoded across the v0.4→v1.6 review line. Adoption disposition belongs to Compliance canon review and CTO/architecture ruling; QA's verdict is an input, not an authorization.
2. The validation-circularity lesson is now machine-proven across three candidates and should land in the contract-generation remediation specification: extraction-profile validation must include form/content congruence and heading-coverage semantics, never recompute alone. QA's gates are published and reproducible for exactly this purpose.
3. QA's deep-verification machinery (per-probe-section exactness, cross-version succession analysis, uniform-displacement measurement) is available for reuse in future extraction-machinery verification.
