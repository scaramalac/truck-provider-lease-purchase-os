# G1 operating-model dimension — implementation PR stratification (pre-ratification staging)

**Date**: 2026-12-29 | **Lane**: software-factory | **Status**: design artifact, zero implementation authorized
**Purpose**: the small-PR decomposition of the dimension construction, staged so ratification converts directly to execution. Each PR is independently reviewable, additive-only, and carries its own verification hook pre-wired to fleet atoms. Owner discipline (small logically-organized PRs targeting integration) is the design constraint this document operationalizes.

## Dependency-ordered sequence

**PR-D0 — transaction_type constraint migration** (precondition, gates all others)
- Content: CHECK constraint on `contract_instances.transaction_type` admitting exactly the ratified LP-internal vocabulary plus `counsel_unresolved`; backfill audit probe proving zero existing rows violate the constraint before it is applied (probe first, constraint second, in one migration file per migration-steward atomicity doctrine)
- Depends on: disposition 1 ratification
- Verification: constraint-mutation probe (attempt insert of uncontrolled vocabulary must fail-closed); byte-citation 0001:298 current unconstrained state vs 0001:927 escrow-plane precedent
- Size: one migration + one probe test. Smallest possible PR

**PR-D1 — dimension-snapshot capture table migration**
- Content: generation-scoped immutable snapshot artifact table mirroring `contract_template_version_snapshots` shape (org-scoped, instance-scoped, hash-chained, captured-by lineage); zero consumer wiring — table only
- Depends on: disposition 5 sequencing + the G1-DOM dimension-plane entities existing
- Verification: immutability probes (update/delete refusal), hash-chain recomputation
- Explicitly does NOT touch settlement/escrow posting internals

**PR-D2 — payload binding block + validation branching**
- Content: `operatingModelDimension` binding block in the generation payload schema; capture-at-generation wiring (`captureDimensionSnapshot` mirroring `captureTemplateSnapshots`); validation branching reads the frozen copy; drift between binding facts and frozen snapshot = generation-time hard failure
- Depends on: PR-D0+D1, dispositions 1/2
- Verification: gino G1-DIM-3 frozen-at-execution atom becomes executable; snapshot-mutation probes (live-plane mutation post-capture must not alter output)
- LP payloads without the binding must generate byte-identical artifacts — additivity probe wired here (section 9), gino G1-DIM-2 independent execution pre-committed

**PR-D3 — per-family forbidden-keys matrix**
- Content: C-2 generalization — per-family forbidden/required key matrix in validation; company-fleet row forbids the entire settlement cost-allocation/deduction surface; classification gate fails closed without in-scope unexpired review
- Depends on: PR-D2, dispositions 1/3
- Verification: matrix-mutation suite — for each family, forbidden-key injection must refuse; managed-OO purchase-economics injection must refuse; company-fleet ANY settlement-surface key must refuse

**PR-D4 — activation-block refusal integration**
- Content: generation-refusal records in launch/evidence-gate vocabulary for observed-1099 company-truck inputs; machine-legible structured refusal, never absent artifact
- Depends on: PR-D2, disposition 4
- Verification: gino G1-DIM-1 atom executable — any generation output for observed-1099-classified input is automatic FAIL

**PR-D5 — v4 field-dictionary additive keys**
- Content: v4 dictionary version, additive-only keys for dimension-derived facts with full provenance; mechanical additivity check (every v3 key byte-identical semantics)
- Depends on: PR-D2, disposition 6
- Verification: v3-key semantic-drift probe; resolution-equivalence probe for bound LP rows

## Stratification properties

- Every PR is independently revertible without cascade — construction ordering means later PRs depend on earlier, never the reverse
- No PR exceeds one logical concern; reviews stay small per owner discipline
- Money-plane routing (gino genus-B machinery) is explicitly OUT of this sequence — settlement internals are arsen/verification-lane domain; the frozen-snapshot consumer contract (addendum v0.1.1) is the only interface this construction provides them
- Total sequence assumes dispositions ratified as recommended in the decision brief; any deviation re-stratifies only the affected PR, not the sequence shape

**Status**: staged for execution at ratification. Verification atoms armed fleet-wide; construction can begin within one session of disposition 1 landing.
