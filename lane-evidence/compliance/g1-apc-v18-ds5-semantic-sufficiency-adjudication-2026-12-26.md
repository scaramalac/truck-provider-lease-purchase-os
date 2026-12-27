# Compliance canon review — G1 APC v1.8 DS5-R3/DS5-R4 semantic-sufficiency adjudication

Date: 2026-12-26 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed bytes: design branch `devin/g1-domain-contract-v02-hardening` tip, byte-identical to QA-reviewed commit `b3dcbc34` (same artifact set as the DS4 adjudication of this date)
Predecessor residuals: `g1-apc-v09-machine-consumability-canon-review-2026-12-18.md` sections DS5-R3/DS5-R4 + successor-scope items 2-4
Companion: `g1-apc-v18-ds4-semantic-sufficiency-adjudication-2026-12-26.md` (DS4 series closed this date)
Not legal advice.

## 1. Verdict

**DS5-R3 and DS5-R4: closure-grade PASS at the exact v1.8 bytes, both at semantic depth with machine-checked congruence.** With the DS4 series closed in the companion adjudication and the two coordinated probe families present (verified below), **compliance's layer of the entire v0.9 design-adoption HOLD series is now closed in the affirmative**. Design adoption itself remains CTO/architecture's disposition — compliance closes questions, not adoption.

Method: direct semantic inspection plus three independent machine-checked congruence scans constructed for this review. No inference from presence or row counts.

## 2. DS5-R3 — requirement coverage binding: CLOSED

v0.9 defect: zero of 106 rows carried `requirementId`/`requirementIds`; tier-necessity rationale and omission authority unbound.

v1.8 bytes, machine-verified:

1. **0/128 rows missing `requirementCoverageBindings`** — total inversion of the v0.9 state (inspected rows carry 10 bindings each).
2. **454 distinct HSREQ references across 1,373 bindings — 100% resolve to live entries in the 1,808-entry extraction inventory; zero missing; zero hitting retired-requirement tombstones.** Referential integrity verified against the extraction profile directly, not asserted.
3. **Requirement-class differentiation is semantically real**, not monochromatic: conditional_rule 534, negative_control 318, digest_vector_requirement 118, exact_hash_pin 119, cross_reference 91, schema_shape 107, controlled_vocabulary_use 66, non_authorization_boundary 10, human_semantic_review 10 — nine classes populating a genuine semantic spectrum.
4. **Tier-necessity is machine-derived exact, not prose**: APC line 1005 binds necessity to the probe-level union of row tiers. Compliance verified the derivation rule against the bytes: 1,373/1,373 bindings, **zero derivation violations** — every binding's implementation/integration/replay necessity exactly equals its probe's row-tier population; `design_structural` required uniformly.
5. **Omission authority correct-by-construction**: `designTierOmissionAuthority` is null everywhere — consistent with zero design-tier omissions existing — and the APC makes any future omission **schema-invalid unless it carries an exact Compliance/CTO scoped authority object** (`authorityClass: 'compliance_cto_explicit_scoped_omission'`). The authority residual is closed the right way: omission impossible-by-default, authority typed-and-required when invoked, and the authority class names compliance/CTO as the sole granting plane.
6. The required probe `G1-PROBE-REQUIREMENT-COVERAGE-BINDING` exists with positive and negative rows (`PROBE-REQ-BINDING-VALID-1`/`PROBE-REQ-BINDING-INVALID-1`) — successor-scope item 4 satisfied for this family.

## 3. DS5-R4 — evidence nullability/conditional audit-environment congruence: CLOSED

v0.9 defect: all rows blanket-mandated `environmentRef`/`auditEventRef` including pure design-structural rows; zero field-nullability/conditional-requiredness/operation-class/environment-applicability/audit-applicability metadata.

v1.8 bytes, machine-verified:

1. **0/128 rows blanket-mandate `environmentRef` or `auditEventRef`** in `mandatoryEvidenceFields` — the original defect shape is eliminated outright.
2. **Full metadata spectrum populated on every row**: `environmentApplicabilityByTier`, `auditApplicabilityByTier`, `operationClassByTier`, `environmentShapeClass`, `conditionalEvidenceFieldRequirements` — schema-exact per `HS-PROBE-COVERAGE-SCHEMA-3` (no member optional/added/renamed).
3. **Design-tier conditioning semantically correct**: all 128 rows carry `not_required_for_pure_design_extraction` at the design tier for environment and `not_required` for audit — pure design extraction no longer burdened with execution-environment mandates, exactly the residual's core demand.
4. **Differentiation is genuine at execution tiers**: audit-impl trifurcates across `not_required` (62) / `required_when_mutation_or_restricted_evidence` (44) / `required_for_sensitive_or_restricted_evidence` (14) / `tier_not_applicable` (8); environment shape trifurcates canonical_persistence_backed (66) / in_memory_or_nonpersistent (54) / not_applicable_design_only (8). Not blanket, not monochromatic.
5. **Operation-class↔audit-applicability congruence machine-checked: 285 tier-operation row combinations, zero incongruences** — mutation-class operations universally carry mutation/restricted-conditioned audit requirements; nonmutating operations never over-audited; `tier_not_applicable` consistent across operation/audit/environment axes in every case.
6. **Conditional evidence structure is deep, not label-deep**: inspected `conditionalEvidenceFieldRequirements` carry per-field `nullabilityClass` + `conditionClass` semantics (e.g. `applicationSchemaVersion` conditionally-required-nonnull when environment shape is canonical_persistence_backed; `auditEventRef` conditioned on audit applicability). All 66 canonical-persistence-backed rows carry the persistence triple conditioning. Compliance scanned the reverse direction (design-only rows carrying inert persistence conditioning) and adjudicates: vacuously consistent uniform-schema design, activation state-keyed — NOT a defect; recorded as scanned-with-negative-result.
7. Evidence-envelope enforcement is machine-operative: APC line 311 makes null `auditEventRef` schema-invalid wherever matrix applicability is not `not_required`, demands `auditRequirementClass` equal the exact matrix value, and bars `tier_not_applicable` from valid evidence — the congruence is enforced at the evidence-schema plane, not merely documented.
8. The required probe `G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE` exists with positive and negative rows — successor-scope item 4 satisfied for this family.

## 4. HOLD-series closure accounting

The v0.9 verdict conditioned design adoption on: DS4-R1..R4, DS5-R3, DS5-R4, and the two coordinated probe families. Status at exact v1.8 bytes after this and the companion adjudication:

| Residual | Disposition |
|---|---|
| DS4-R1..R4 semantic sufficiency | CLOSED (companion adjudication, this date) |
| DS5-R3 requirement coverage binding | CLOSED herein |
| DS5-R4 evidence nullability/audit-environment congruence | CLOSED herein |
| G1-PROBE-REQUIREMENT-COVERAGE-BINDING family | PRESENT with positive/negative rows |
| G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE family | PRESENT with positive/negative rows |

**Compliance's semantic layer of the HOLD series is fully closed in the affirmative.** What remains open by design and outside compliance's closure authority: design adoption disposition (CTO/architecture), G1-DOM-00/G1-DOM-01, implementation readiness, executable probe authorization, and the standing boundary that nothing herein authorizes implementation, extractor/probe-harness construction, batch landing, product mutation, legal redline, generated-document revision, production activation, or freeze bypass.

## 5. Probes

- P1 (referential ratchet): matrix HSREQ references must continue to resolve 100% to live inventory entries with zero tombstone hits at every succession — machine-checkable invariant.
- P2 (derivation ratchet): tier-necessity must remain the exact probe-level row-tier union; any deviation fails review.
- P3 (omission gate): any future non-null design-tier omission lacking a fully-populated compliance/CTO scoped authority object is schema-invalid by construction — already machine-enforced; compliance re-verifies at each succession.
- P4 (congruence ratchet): operation-class↔audit-applicability congruence scan (285-combination check) re-runnable at each matrix mutation.

Zero controlled product/legal surfaces modified — analysis artifact only.
