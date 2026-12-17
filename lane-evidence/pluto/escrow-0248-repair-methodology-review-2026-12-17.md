# Pluto — migration 0248 repair methodology review (2026-12-17)

## Scope

Evidence-only static/methodology review of Arsen `9df44c7` / evidence `37aa859`, plus Noe's binding-UAT matrix amendment `c2aef12`. Pluto did not execute DB-backed validation; no exact cloud-validation assignment has been routed to this lane. No implementation performed.

## Verdict

The repair implementation is directionally correct and satisfies the CTO minimum repair shape. The deterministic live-firing probe is the decisive evidence class; the concurrent race is useful secondary behavior evidence but cannot by itself prove the catch fired. No blocking defect in migration `0248` itself is identified here.

## What is sound

1. **Migration shape matches the CTO directive.** It checks the canonical name, checks the empirically verified generated name, renames only in the generated-name branch, passes through idempotently when already correct, and raises when neither name exists.
2. **Repair is additive and minimally invasive.** No constraint drop/recreate, no data rewrite, no application-code literal rewrite.
3. **The deterministic probe really forces the database backstop.** Pre-arranging a committed `posting_batches` row with `escrow_cash_disbursement` / `interest-payment:<key>` while leaving no dedup-visible escrow transaction means the application dedup path cannot explain the conflict redirect. The observed redirect therefore proves the `23505` catch path, assuming the action otherwise reaches `postEscrowJournal` — which the fresh-key vacuity guard corroborates.
4. **The fresh-key guard is non-vacuous in the right direction.** It shows the same payment shape can succeed when the constraint collision is absent, so the conflict redirect is not merely a broken action.
5. **The race test is useful.** It checks that no raw `23505` escapes and exactly one payment commits. That is important concurrent-behavior evidence even though it is not standalone catch-binding proof.
6. **The wiring pin is correctly labeled supplementary only.** Source-text evidence is not being treated as the required evidence class.

## Residuals / required interpretation

### R1 — race evidence must not be overclaimed as catch proof

Noe's matrix amendment correctly requires concurrent-race binding-UAT evidence, but the wording must not imply that the race alone proves the catch fired. If one lane commits early enough, the other can redirect through ordinary application dedup without ever hitting `posting_batches_source_unique`. The current race assertion also accepts either conflict or duplicate redirect, which is correct behaviorally but not discriminatory for catch reachability.

Doctrine rule:

- deterministic collision = catch-binding proof;
- concurrent race = concurrent behavior/no-raw-23505/exactly-one-commit proof;
- race becomes catch-reachability proof only with an additional witness showing both lanes passed application dedup before either committed, or an equivalent database/error witness distinguishing constraint firing from dedup redirect.

This does not weaken the repair because the deterministic probe already supplies catch-binding proof.

### R2 — final live-catalog evidence must bind columns/definition, not only name

The unit catalog probe checks that `posting_batches_source_unique` exists and the generated name is absent. Noe's final matrix correctly requires canonical name/columns. Final validation should additionally verify the constraint definition or key columns exactly match `(organization_id, legal_entity_id, source_type, source_reference)`. Name-only catalog evidence is necessary but not sufficient for exact final certification.

This is not a migration implementation blocker: the generated name was empirically verified as directed. It is a final-validation completeness requirement.

### R3 — maintenance-disbursement catch remains unproven by live firing

The landed suite proves the interest-payment catch. The maintenance-disbursement catch uses the same constraint literal and is statically correct, so the repair restores both paths in principle. However, no deterministic or concurrent live-firing probe exercises the disbursement redirect. The current wiring pin uses `.toContain(...)` and therefore proves only that the literal exists somewhere, not that both catch sites are correct.

Recommended final regression control: either a live disbursement collision probe or a machine wiring pin that checks both catch sites distinctly. This is hardening beyond the CTO minimum, not a reason to reject migration `0248`.

### R4 — fresh-chain evidence must end in unambiguous machine-green artifacts at the final candidate

Arsen reports `SCHEMA_VERIFY_OK` through `0248` but also reports a nonzero scratch cleanup exit. That may be cosmetic, but final certification cannot rely on prose classification of a nonzero exit. This is already covered by the CTO requirement for fresh heavy validation at the repair tip; it is not a defect in the migration itself.

## Bottom line

Migration `0248` is a sound repair and the deterministic probe is the correct non-vacuous evidence class. Certification still requires Viktor's independent verification and fresh exact-candidate heavy validation. In final validation doctrine, keep the evidentiary roles distinct: deterministic collision proves catch binding; concurrent race proves concurrent behavior; catalog proof must bind exact constraint identity including columns/definition.

## Closure addendum — hardening at `19517ea`

Noe's `19517ea` closes the catalog-shape and two-site wiring portions of R2/R3 without changing migration/application behavior:

- the catalog probe now binds exact constraint definition `UNIQUE (organization_id, legal_entity_id, source_type, source_reference)`;
- the supplementary wiring pin now requires exactly two `posting_batches_source_unique` catch comparisons and checks both interest-payment and maintenance-disbursement conflict surfaces distinctly.

Noe reports the focused suite remains 4/4 green against fresh scratch chain `lpos_noe_0248_mxr06a2s`, with `tsc` and `eslint` green. On the stated matrix rule — live disbursement collision evidence **or** a distinct two-site machine wiring pin — R3 is closed at the wiring-pin level. Final certification still needs exact-candidate execution of these tests, Viktor's independent verification, and binding-UAT concurrent-race evidence with the narrowed scope recorded above.
