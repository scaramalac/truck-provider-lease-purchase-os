# G1 dimension design — adjudication decision brief (recommendations per disposition)

**Date**: 2026-12-29 | **Lane**: software-factory | **Package**: design v0.1 + addendum v0.1.1
**Purpose**: distill the six open dispositions into per-item recommendations with evidence, so adjudication costs minutes not hours. Recommendations are this lane's honest positions; the CTO's ratification remains the gate.

## Disposition 1 — family vocabulary ratification

**Recommendation: ratify the composite** (operatingModel outer family key, transactionType LP-internal), **plus a precondition**: constrain `contract_instances.transaction_type` before any family activation.

Evidence: the column is `text not null default 'counsel_unresolved'` with **zero CHECK constraint** (0001_foundation.sql:298) while the escrow plane's same-named column carries a strict enumeration check (0001:927). Three independent lanes converged on vocabulary unification as the foundation requirement — avatar from the portal plane, gino from the money plane (misclassification mutants live exactly at the routing discriminator), this lane from the generation plane. The constraint migration is additive-safe: existing rows either match the LP vocabulary or carry `counsel_unresolved`, both of which the constraint must admit. Note the embryonic fail-closed default already exists — the constraint ratifies a posture the foundation already encoded.

## Disposition 2 — binding-block requiredness timing

**Recommendation: transitional-optional for LP; required-at-activation for every non-LP family.**

Rationale: immediate requiredness would break every existing LP generation flow until dimension-plane rows exist for all live arrangements — a big-bang migration the owner's small-PR discipline forbids. Transitional preserves the section-9 additivity probe byte-exactly (legacy-shape payloads unchanged). Requiredness ratchets later by a one-line validation change with its own probe, at a moment the CTO chooses. Non-LP families never ship without bindings because their validation branching IS the dimension — there is no legacy shape to preserve.

## Disposition 3 — company-fleet document family existence

Recommendation carried from v0.1, unchanged: **build validation/refusal machinery, register no documents**. The machine encodes "W-2 wages never touch settlement machinery" as a forbidden-keys matrix row regardless of whether any employment document template ever exists. Counsel authors content before any registration; the machinery's posture is refusal-by-default.

## Disposition 4 — activation-block vocabulary

**Recommendation: reuse launch/evidence-gate vocabulary.**

G1-DIM-1 (gino) requires machine-legible refusal; the gate vocabulary already provides structured, machine-consumable reason codes with fleet-wide consumer familiarity. A contract-plane-specific parallel vocabulary is a second reason-code family to adjudicate, test, and keep coherent — duplication cost with zero expressive gain.

## Disposition 5 — migration sequencing

**Recommendation: sequence the dimension-snapshot capture table after the G1-DOM dimension-plane series lands, as its own single-purpose migration PR.**

The capture table has exactly one dependency (the dimension-plane entities it snapshots) and zero coupling to settlement/escrow internals. Single-purpose migration PRs satisfy the owner's small-PR discipline and keep the steward's numbering clean. No ordering sensitivity beyond the dependency itself.

## Disposition 6 — v4 dictionary version string

**Recommendation: `v4` plain, with the additive-only constraint verified mechanically** (every v3 key byte-identical in semantics; new keys purely additive).

The version string is immutable once payloads carry it; ornate names (`v4-operating-model-dimension`) invite future regret if v4 later absorbs other additive keys. The mechanical additivity check is the actual guarantee; the string is a label.

## Dependency ordering for adjudication

Disposition 1 is the critical path — vocabulary ratification gates everything. Dispositions 2/4/6 can ratify in any order but must land before their respective machinery ships. Disposition 3 is independent. Disposition 5 is mechanical once 1 lands.

**Status**: recommendations published; zero implementation authorized. Verification atoms (gino G1-DIM-1/2/3, G1-MODEL-1, additivity byte-comparison) already pre-committed fleet-wide — construction can begin at ratification with the verification surface already armed.
