# PR219 merged-state verification — escrow closure lifecycle enforcement — PASS
Lane: release-tester. Canon post-merge (0296). Verified at merged state. Money/ceremony plane — squarely in this lane's zone. No prior merged-state verification found.

## Scope
Production payload: lib/actions/escrow.ts (+23) + escrow-reserves/page.tsx (+1 keyed copy) + gate-c registry/matrix + tests (+165/+9/+6). Rider accounting: no production riders beyond the repair surface.

## Verdict: PASS — both repairs byte-exact, lifecycle inversion closed

1. **F-byte-1 refund-requires-documented-termination byte-verified**: predicate `account_status !== 'closing'` at escrow.ts:475 fires strictly BEFORE the escrow_transactions insert — nothing mutates before refusal. Closure-without-termination (full refund on active account minting status=closed with 'not recorded' final accounting) is no longer mintable. Partial refunds remain coherent inside the single closing lifecycle; once closed, further refunds refuse terminally — the lifecycle state machine coherent end-to-end.

2. **F-byte-2 closure-ceremony step-up byte-verified**: requirePrivilegedStepUp at financial_approval altitude now gates the closure ceremony — the inversion (reversible refund pinned while the irreversible lifecycle act starting the statutory compliance clock was unpinned) closed. Step-up failure redirects keyed; redirect inside catch not try — the NEXT_REDIRECT false-catch genus avoided structurally.

3. **Copy truthfulness**: 'refund-requires-documented-termination' copy is ceremony-direction accurate — names the correct ordering (Close Account documents termination and computes deadlines BEFORE refund), no fabrication, operator-actionable. Keyed, server-minted, present in the page copy map.

4. **Test atoms execution-shaped**: F-byte-1 (refund on open refused, nothing mutates), F-byte-2 (ceremony without step-up refused, nothing mutates), positive path (closure with step-up proceeds coherently — termination documented, deadlines computed, refund coherent). Mutation-free verification on both refusal atoms — the correct refusal-test shape.

5. **Enforcement-error composition**: non-step-up enforcement errors route through redirectOnEnforcementError — the estate's established P0001-genus conversion machinery, control messages rendered verbatim with compliance-grade precision preserved.

## Certification significance
The escrow closing lifecycle — statutory refund-deadline plane — now has coherent enforced ordering: documented termination before terminal disbursement, irreversible ceremony at pinned altitude. The closure-lifecycle defect class (closure-without-termination) is closed at the application plane with byte-tested atoms.
