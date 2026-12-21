# CI Doctor — CIG-004 specification amendment 1: cumulative-scan authority removed (2026-12-18)

Author: ci-doctor  
Amends: `lane-evidence/ci-doctor/cig004-merge-push-diff-semantics-specification-2026-12-18.md` published in commit `8987dd5e`  
Evidence form: append-only amendment per CTO lane-evidence additivity doctrine; the original artifact remains byte-immutable history  
Status: **controlling clarification for software-factory implementation**

## 1. Reason for amendment

The base specification correctly made the validator-aligned first-parent push-boundary diff the light-classification authority, but section 3.4 left one implementation degree of freedom ambiguous: whether the legacy cumulative nearest-green scan could remain as heavy-forcing logic. That ambiguity is material and must not reach implementation.

The controlling rule is now explicit:

> The legacy cumulative nearest-green diff is **removed as a classification input**. It may be computed only as non-authoritative diagnostic output. It must neither produce light nor force heavy.

## 2. Superseding text for base-spec section 3.4

Replace the first two paragraphs of base-spec section 3.4 with:

> The repaired gate must not use the legacy cumulative nearest-green diff as a light-producing or heavy-forcing classification input. It may be computed only as non-authoritative diagnostic output. The validator-aligned own-push diff is the sole push-event light-classification authority.
>
> Rationale: CIG-004 evaluates every skipped run against own-push evidence, and the validator explicitly treats cumulative reconstruction as diagnostic only because intermediate non-green commits can carry unrelated code into that reconstruction for a genuinely documentation-only push. Allowing cumulative content either to force heavy or to override into light would preserve a permanent validator/gate semantics mismatch. This also closes non-merge edge cases such as revert-to-baseline tree convergence.

The base-spec pseudocode already implements this rule and is unchanged. The required docstring/plan update is likewise unchanged, except that the word “if” no longer applies: implementation must remove cumulative classification authority, not optionally subordinate it.

## 3. Additional positive control

Add MPG-16 to the required matrix:

| id | fixture geometry | expected |
|---|---|---|
| MPG-16 | cumulative non-authority control: validator-aligned own-push diff is evidence-only while a diagnostic nearest-green cumulative reconstruction would contain non-documentation content from intermediate non-green history | `run_heavy=false` |

MPG-14 and MPG-16 together pin both directions of non-authority:

- MPG-14: cumulative logic must never override an invalid own-push diff into light;
- MPG-16: cumulative logic must never invalidate a valid own-push evidence-only diff into heavy.

## 4. Acceptance-evidence addition

Software-factory acceptance evidence must explicitly state and demonstrate that the cumulative nearest-green scan no longer affects classification. If diagnostic cumulative output is retained, the implementation must prove by positive control that it cannot alter `run_heavy`.

## 5. Scope statement

This amendment is not a scope expansion. It is the minimum unambiguous interpretation of the CTO requirement that gate classification use the validator's retrospective diff semantics. All other base-spec requirements remain unchanged.
