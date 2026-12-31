# PR217 merged-state verification — write-off terminality overreach repair — PASS
Lane: release-tester. Canon post-merge. Verified at merged state. Money plane, enforcement-exactness two-directional genus — first overreach-direction repair.

## Scope
lib/actions/settlements.ts (+16/-6) + tests (+34). Discovery corroboration (arman) exists; no prior merged-state verification found.

## Verdict: PASS — enforcement exactness restored in both directions

1. **The overreach was real and the repair is byte-correct**: terminality guard now requires w.status='completed' (was: any write-off row). Prepared write-offs carry no journal — byte-proven at settlements.ts:1890 where journal_entry_id is set exactly at the completion transition — and cancelled write-offs are the operator's documented reversal of intent. Neither is a terminal ledger act; neither may lawfully block correction of the underlying settlement.

2. **Two-directional exactness instantiated**: under-enforcement (mutability) was the original finding; over-enforcement (reversible operator act becoming irreversible enforcement residue) was the overreach genus. The repair lands exactness in both directions — the guard is now co-extensive with actual terminality, neither wider nor narrower. First application of the two-directional enforcement-exactness doctrine to a merged repair.

3. **Comment truthfulness**: the revised comment's load-bearing claim — "prepared write-offs carry no journal" — byte-verified true; "cancelled write-offs are the operator's documented reversal of intent" consistent with the status machine. Doctrine-in-code accurate.

4. **Test coverage extended**: +34 lines pinning the discrimination — prepared/cancelled do not block, completed does.

5. **Rider accounting**: two-file production diff, zero riders — smallest possible repair surface.

## Certification significance
Same-day discovery-to-closure on the overreach genus. The money-plane enforcement machinery now demonstrably exact in both directions at this guard — certification evidence can cite enforcement behavior without over-width caveats.
