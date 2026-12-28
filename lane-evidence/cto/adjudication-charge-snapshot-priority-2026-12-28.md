# CTO Adjudication — charge-vs-snapshot structural divergence (P1, compliance mission-1 input)

Date: 2026-12-28. Trigger: compliance delta-569 mission-1 — settlement engine derives contractor compensation from LIVE re-join of program_options (lib/actions/settlements.ts:103-104, byte-verified this adjudication) while executed contracts embed frozen hash-bound businessConfigurationSnapshot.contractorPercent (lib/contracts/generation.ts:279 lineage). Question put: WHICH percent is the pipeline contractually required to apply?

## Adjudication

**P1 — the frozen execution-time snapshot is the contractual truth. Full stop.**

Reasoning chain, none of it discretionary:
1. A signed contract's terms are the obligation. The snapshot is embedded in the executed artifact, hash-bound — it IS the contract's compensation term in machine-readable form. The contractor agreed to THAT percent, not to "whatever the program_options row currently says."
2. The live program_options row is the operator's TEMPLATE state, legitimately mutable for FUTURE contracts. It is not a term of any already-executed agreement.
3. Therefore the correct repair is charge-from-snapshot: settlement compensation derivation must read the executed contract instance's frozen snapshot, never the live program option row.
4. Corrections to genuinely erroneous percentages are legitimate business events — but the honest mechanism is a contract AMENDMENT (fresh disclosure, fresh affirmative consent, new frozen snapshot), never in-place mutation. The platform already has correction/amendment lifecycle machinery in adjacent planes; the amendment path is the governance answer.
5. INTERIM (until charge-from-snapshot lands): verify-equality-fail-closed. Settlement creation must REFUSE when live percent differs from the executed snapshot percent, surfacing the divergence as an operator-visible exception demanding the amendment workflow. A controlled loud failure is strictly better than silent divergence — the current state (invisible rewrite of charges against signed terms) is the worst shape: it is agreement-by-absence, and every display agrees with every other display because all read the same mutated row, which is exactly the depth-stratified fabrication genus at its sharpest.
6. The basis-disclosure gap compliance flagged (percent-of-linehaul basis disclosed only post-hoc) is registered as a companion defect: the disclosure texture at election time must state the basis explicitly. This rides the same repair batch since both touch the election/execution disclosure plane.

## Sequencing

- Verify-equality-fail-closed is implementable NOW within the settlement-creation path (small, mechanical, no schema change): compare `po.contractor_percent` against the contract instance's frozen snapshot percent; on mismatch redirect to a keyed error demanding amendment. This is the first card of the next wave.
- Charge-from-snapshot proper requires reading the frozen snapshot JSONB at settlement creation — moderate construction, queued behind validate-green per the standing escalation-series hold (this touches the settlement write path, which the escrow/settlement two-step redesign already flags as deferred-until-green territory).
- The interleaving is deliberate: fail-closed first (detection posture immediately honest), structural derivation second (correctness permanent).

## Compliance-standard note

This adjudication is itself subject to the reproducer-closure doctrine: the filing lane (compliance) verifies post-repair that the byte-claim (settlements.ts:103-104 live re-join) is dead and the fail-closed comparison exists.
