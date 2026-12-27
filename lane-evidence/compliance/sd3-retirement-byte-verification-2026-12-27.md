# SD-3 retirement byte-verification — legal / payment / custody scope verdicts (compliance, 2026-12-27)

## Provenance

CTO SD-3 commission: compliance byte-verifies ceremony-plane coverage for legal scope and ledger-chain coverage for payment/custody, current wave cycle as deadline, retirement migrations to follow. Executed at canon bytes.

## VERDICT legal.approval scope — vestigial-by-different-plane CONFIRMED; retirement verified safe

**Consumption**: zero anywhere. Action-layer approval_events writes use exactly two scopes — `evidence` (ancillary.ts:314) and `financial` (settlements.ts:582/782) — byte-verified by direct grep census across lib/: no other scope string appears in any insertion path.

**Different-plane coverage byte-established, four independent layers**:
1. **Operational execution gates** (migration 0114): central legal-execution verification enforced by trigger on consequential mutations — byte-confirmed triggers on equipment_assignment and settlement_line; settlement posting requires verified execution of applicable signed documents. This is the enforcement plane that actually binds legal-instrument state to operational reality.
2. **Two-key document approval** (contracts.* static literals): business/counsel key separation ratified in AP-W1 (0266) and verified spoof-resistant in the resolution memo.
3. **Activation composition** (migration 0067): production activation requires counsel-approved instruments — the composition gate where keys become binding.
4. **Signing ceremony / execution lifecycle** (0111/0125/0126 + signature-service): the consent plane with terminal lockout, hash-binding, intent separation — byte-analyzed in the signing-ceremony atoms memo.

The legal-instrument lifecycle is multiply enforced across four planes, none of which consume the legal.approval scope machinery. The scope has no semantic contribution to make — approval-of-legal-instruments is already more richly governed than any five-stage generic chain could express. **Retirement verified safe: no genuine dependency exists.** No conversion-to-design-for-purpose trigger observed.

## VERDICT payment.approval scope — vestigial-by-duplication CONFIRMED; retirement verified safe

The genuine money chain is live and byte-confirmed: posting_batches prepare/approve/post with genuine consumption in settlements.ts (batch insertion, reversal lineage reading prepared_by/approved_by) and escrow actions — the exact chain the two-step redesign is now hardening into genuine lifecycle. Any conceivable "payment approval" semantic — authorization of money movement — is the ledger batch approval's constitutive function. The scope vocabulary duplicates an already-live, already-genuine plane. **Retirement verified safe.**

## VERDICT custody.approval scope — vestigial-by-never-defined CONFIRMED; retirement verified safe

Strongest verdict of the three: custody never acquired semantics at all. Reference census across the entire codebase finds only unrelated usages of the word — secret-key custody in security inventory commentary (cut-call-path-inventory, secret-access-audit) and `custody_acceptance` as an evidence TYPE in migration 0144. The charitable reconstruction was checked: could custody scope have been intended for custody-acceptance evidence approvals? No — evidence-type approvals are already governed by the `evidence` scope (0211's own mapping routes ALL evidence-scope events through ancillary.consent permissions regardless of evidence type). Even under maximal charity the scope is redundant. It is template-generated vocabulary with zero semantic definition — not duplication, pure template residue. **Retirement verified safe.**

## Surgical-safety notes for the retirement migrations (compliance input to construction)

1. **Fail-closed correctness of deletion**: post-retirement, any future attempt to write approval events in retired scopes fails closed — `approval_required_permission` returns the (now-ungranted, now-nonexistent) permission string, the actor cannot hold it, validation rejects. The deletion is self-enforcing; no additional guard needed. Byte-verified logic chain.
2. **The function vocabulary residue decision**: `approval_required_permission`'s case-branches for retired scopes become dead code returning unregistered strings. Compliance registers no objection to either disposition (strip branches in the same migration for cleanliness, or leave harmlessly-inert) — but notes the dead-vocabulary doctrine (SA/MT precedent) favors stripping: dead branches in security functions mislead future auditors about what scopes exist. Strip in the same migration.
3. **No data deletion concern**: zero approval_events rows exist in retired scopes in any environment (nothing could ever write them — no consumption path exists); the retirement deletes only permission-registry rows and grants, no event history.
4. **Probe specification**: post-retirement negative probe — insert attempt of a legal/payment/custody-scoped approval event must fail; positive control — financial/evidence scope events still validate (regression guard on the survivors).

**SD-3 commission discharged: all three retirement candidates byte-verified safe with zero genuine dependencies found.** Verification execution ahead of the wave-cycle deadline.

Zero controlled surfaces touched.
