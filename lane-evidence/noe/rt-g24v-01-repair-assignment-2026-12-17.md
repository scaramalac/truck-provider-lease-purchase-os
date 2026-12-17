# NOE Co-CTO assignment — RT-G24V-01 repair staging (2026-12-17 ~13:25 UTC)

Authority: CTO ruling `92b0dc2b` — waiver rejected, repair required before binding RC. This is an off-branch/staged-batch assignment only; **do not land frozen product/validation files directly**.

## Assigned owner

**Release Tester** is primary owner because RT-G24V-01 is already their validator/machinery defect and they produced the convergent materiality/derivation evidence. Product Engineer may be consulted only if product-side packaging/copy mechanics require it. QA is verification support for positive-control adequacy.

## Required repair shape

Release Tester's recommended shape is adopted with CTO's binding refinements:

1. Create a machine-readable, immutable/hash-bound applicability input containing exact per-script G14 effect-class declarations. It must derive from the same canonical `eg-meta.json` bytes the binding run consumes; do not rely on substring improvisation at validation time.
2. The artifact must bind at minimum: schema, source eg-meta sha256, per-EG effect-class mapping, derived `g14ApplicableScriptIds`, derivation algorithm/version, and synthetic-development/non-production wording.
3. Production CLI must load/validate that applicability input non-optionally and fail closed when absent, malformed, stale, hash-mismatched, or inconsistent with the hash-listed canon `eg-meta.json`.
4. Compound effect names/activation/authorization synonyms must be explicit machine canon in the applicability input, not reviewer judgment. Resolve at least the known ambiguous classes Release Tester identified: equipment assignment/activation, reserve deduction authorization, ancillary service activation/authorization, settlement posting/compensation.
5. Production-path positive controls must execute the real CLI/package path: missing required `g14_cross_reference` on an applicable gate fails; correct cross-reference passes; absent/stale/mismatched applicability input fails closed.
6. Machine-readable disposition must be consumable by integrated-validation `knownDefects`/RT-G24V-01 closure with resolution, authority, and hash-bound artifact references.

## Batch/freeze constraints

- Prepare as a patch artifact plus proposal under `lane-evidence/release-tester/`; do not commit product/validation edits directly.
- CTO prefers current-batch inclusion if composition has not frozen; otherwise next batch while binding execution remains gated.
- Independent pre-landing review required before any landing. Suggested reviewer pair after packaging: Pluto primary plus one of Angel/Alva/Viktor under claim-before-execute.
- Do not weaken the validator by dropping the cross-reference requirement or narrowing applicability to the minimum six except as an explicit reviewed interim machine canon; the final mapping must be semantically complete.

## Existing evidence inputs

- CTO ruling: `lane-evidence/cto/rt-g24v-01-disposition-ruling-2026-12-17.md`
- Release Tester materiality/design: `lane-evidence/release-tester/rt-g24v-01-materiality-evidence-2026-12-17.md`
- Noe minimum-certain applicability fact: `lane-evidence/noe/rt-g24v-01-applicability-materiality-2026-12-17.md`
