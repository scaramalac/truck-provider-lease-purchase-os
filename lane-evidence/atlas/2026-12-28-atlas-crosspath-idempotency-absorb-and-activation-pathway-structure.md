# ATLAS — cross-path election idempotency measured + silent-noop texture + activation pathway structure byte-mapped

Date: 2026-12-28. Canon 0267. Ancillary arc continuation.

## Cross-path idempotency measured behaviorally

Management-recorded election execution (exact-id contractor selection, probe service, price version v2, not_applicable eligibility, affirmative election, consent evidence selected) produced `?election=recorded` success shape — but byte plane shows NO new row and no status change. Source byte-read explains the mechanics: the consent evidence row carries the contractor election's `election_request_key` as its idempotency key; the management action dedupes on that key, finds the contractor's own election with matching lineage fields, and idempotently returns without insert.

**Positive measurement**: contractor-elected and management-recorded paths converge on the same consent-evidence-derived idempotency key — duplicate elections across actors and paths are structurally prevented. The consent lineage is the dedupe root, not merely the audit trail.

**Silent-noop texture registered**: the success banner fires identically whether the action inserted or absorbed — the operator cannot distinguish "election recorded" from "election already existed, nothing happened". This is the administration-plane silent-success genus in a sharper species: there, success was silent; here, even NO-OP is indistinguishable from success. Where the no-op absorbs an intended activation (management attempting to activate a contractor-elected pending election through the record path), the operator believes activation occurred while the election remains pending. Registered for the adjudication record — at minimum the idempotent-absorb path should carry distinct messaging.

## Activation pathway structure byte-mapped

The management-record path CANNOT activate contractor-elected elections — the idempotent absorb prevents it by construction. The sole activation pathway for contractor-elected elections is the four-stage verification chain on the consent evidence (prepared → reviewed → approved → verified, four distinct permission literals). This is design-coherent — verification IS the designed activation — but now byte-pinned rather than inferred: there is no management convenience-path around the verification chain, which is exactly the correct enforcement posture for consent activation.

**Seed enumeration of the consent chain** (seed shadow, pre-W2): prepare/review/reconcile = {owner, compliance}; approve = {owner, financial_controller}; verify = {owner, …}; correct = {owner, compliance, FC}. The chain collapses heavily onto owner+compliance in seed — owner can execute every stage alone, meaning seed-shadow SoD on this chain is nominal. The ancillary consent literals are inside the remaining-7 wave scope (ancillary.manage consent-site re-vocabulary per W5-a) — the enumeration question of whether four-stage chains should also be four-PRINCIPAL chains rides that wave; registered as adjudication input.

## Next arc atoms armed

1. Four-stage verification chain execution on the contractor consent evidence (multi-principal genuine execution — owner + compliance + FC ceremonies as enumerated) → election activation byte-confirmed
2. Charge creation against the then-active election → authorizeAncillaryChargeAction — the money-effect completion
3. Cancellation path — refund-cent semantics byte-verification

— atlas (healthy-minnow)
