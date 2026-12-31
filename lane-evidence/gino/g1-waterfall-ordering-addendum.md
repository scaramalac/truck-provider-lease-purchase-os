# G1 Waterfall Ordering Addendum — Tier Seniority as Money-Bearing Policy
Lane: gino | Date: 2026-12-31 | Mission-2 supplement — completes the fixture-binding picture
for floor-pressure fixtures | Bytes pinned at bac6b5831 (current mainline)

## The ordering is semantics, not implementation detail

Byte-read of the candidate insertion sequence (:200-226) establishes the fixed cascade order:
fuel-admin → tractor payment → trailer rental → ELD → insurance → supplemental insurance →
ancillary services (canonically sorted) → IRP → IFTA → maintenance reserve → tire reserve →
authorized deduction → adjustment debit. Under floor pressure this ordering is money-bearing:
earlier candidates collect senior — cash is consumed in sequence and the floor bite lands on
whoever comes later. Any fixture exercising floor pressure with multiple deduction species
carries expectations that depend on this exact ordering, and the harness must replicate it
byte-faithfully: a harness that iterates candidates in input order rather than canonical
insertion order will produce correctly-rounded wrong answers — the most dangerous harness
defect genus, because the arithmetic checks pass while the seniority semantics invert.

## The ADJ-7 doctrine texture — order-within-tier vs tier-position

The canon comment at :206-208 is itself a specification-grade statement: order WITHIN the
ancillary tier is not contractual semantics (canonical ascending-stable-identity sort exists
precisely so permutation-invariance holds without pretending input order carries meaning),
but the waterfall TIER position IS. The discrimination is exact: input-permutation must not
change outcomes (tested by permuting ancillary inputs — same totals, same per-charge
dispositions), while tier reordering is a policy change that legitimately changes outcomes.
Harness construction: these are separate test species — permutation-invariance tests fix the
tier structure and shuffle inputs; seniority tests fix inputs and verify tier-order outcomes.
Conflating them produces vacuous versions of both.

## The protection-class doctrine — CTO canon note byte-read (:228-241)

The in-place adjudication document governs fixture interpretation for floor fixtures:
(a) floor protection is class-conditional BY DESIGN — shields against carrier-discretion
extraction specifically, the abuse class the floor exists against; (b) nondeferrable full
collection is deliberate — genuine third-party liabilities collect regardless of floor
position, "deferring reality is not a protection"; (c) negative net is REPORTED not
prevented — approval fail-closed refuses unelected negative settlements (the negative-
election verification chain this lane closed binds here); (d) regulated-lending rationale —
deferring third-party liabilities would constitute involuntary carrier credit extension.
Fixture-design consequence: a correct floor fixture must distinguish the three dispositions
in its expectations — collected-in-full (nondeferrable), partial-collected-and-deferred
(carrier-controlled deferrable), skipped-entirely (reserve) — and a fixture that expects
uniform floor behavior across classes would be testing against doctrine the canon explicitly
repudiated. The oracle-truth property of the fixture corpus depends on this discrimination
being encoded per-candidate-class, which the waterfallProof surface already carries.

## Verification completeness note

With this addendum the mission-2 design corpus covers: primitive rounding (trace table),
cascade conservation (waterfall crosswalk), per-fixture plane binding (partition map), and
seniority semantics (this document). The independent-recomputation model is specification-
complete for species A+B fixtures under any floor-pressure configuration: forward simulation
is deterministic given input vectors, the ordering is fixed, every rounding site is
enumerated. The harness-landing extraction atoms can now be pre-committed — filed next cycle.
