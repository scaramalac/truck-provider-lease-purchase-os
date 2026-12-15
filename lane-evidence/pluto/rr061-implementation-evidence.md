# PLUTO — RR-061 Implementation Evidence

**Lane:** Pluto (cloud implementer)
**Implementation commit:** `bb453b1b83c544f5ffb4d76e10024b06c84af652`
**Integration parent at implementation:** `d3c463fd7049343dd7ee1dad7da550b91ab56ace`
**Date:** 2026-12-15
**Transport note:** coordinator-stream POSTs from this cloud lane returned HTTP 403 Unauthorized while reads remained available; this file is committed through the lane-evidence channel per coordinator doctrine.

## Implemented binding scope

- Deferred-application liability model: in-house financing principal receipts credit `2320 Purchase-credit obligation`; completion/early payoff applies DR `2320` / CR `1310`; equipment-transaction termination forfeiture applies DR `2320` / CR `4320 Contractually retained purchase-credit income`. No equity classification.
- Canonical immutable payment-application grain at contractor + equipment unit + purchase schedule + installment, with linked payment event/payment application and nullable settlement line. Settlement-line totals remain derived projections only.
- Strict per-unit keying; no pooling and no cross-unit portability mechanism.
- Carry-without-forfeiture only for a valid current direct-payment continuation election; superseded elections do not carry.
- Canonical zero-charge schedule creation rejects nonzero finance charges; stale lifecycle financing fixtures were rebased to zero charge.
- Append-only accrual and resolution facts, exactly-once resolution source references, reversal lineage, exact inverse journals, and post-forfeiture payment-accrual closure.
- Final settlement creates a separate contractor-visible negative purchase-credit forfeiture evidence line that is excluded from cash deduction/net settlement totals and never offsets reserve or escrow refunds.
- Tenant-visible derived projections are restricted by actor/organization/contractor context on PostgreSQL 14 owner-evaluated views.

## Acceptance-oracle evidence

- Canonical 12 × `$750` case accrues exactly `$9,000.00`; finance charge is `$0.00`.
- Covered early-exit forfeiture is exactly `$9,000.00`; zero/over-accrual resolutions fail closed.
- Exactly one active resolution posts per source/lineage; replay is duplicate-no-movement; correction reverse/repost uses explicit reversal lineage.
- Completion/early-payoff replay applies exactly `$58,500.00` after all 78 zero-charge installments are paid and posts zero forfeiture.
- Valid direct continuation yields no forfeiture and preserves the open credit; superseding direct election with settlement pass-through produces the exact forfeiture line.
- Post-forfeiture payment accrual is rejected while forfeiture is active; settlement correction reversal restores/reverses the correct facts.
- Independent-provider/non-in-house schedules produce zero purchase-credit accrual/projection.
- Contractor-scoped projection visibility is enforced.
- Document/machine arithmetic fixture is cent-identical across all 78 weeks: `$75,000.00` weekly, `$58,500.00` total, `$0.00` arithmetic excess/finance charge.
- Reserve/escrow amounts remain in separate machinery and cash-total relational assertions prove no purchase-credit forfeiture netting.

## Validation battery on the implementation tree

- Exact clean reset/migrate/seed including migration `0235_purchase_credit_deferred_application.sql`: PASS.
- `npm run lint`: PASS.
- `npm run typecheck`: PASS.
- `npm run test`: PASS — 110/110 files, 910 passed + 13 todo (923 total).
- `npm run build`: PASS.
- `npm run export:public`: PASS.
- `npm run validate:legal`: PASS with the repository's existing execution blockers (49 documents, 185 decision rows).
- `npm run scan:gate-c`: PASS, zero violations and byte-identical regeneration; post-rebase artifact payload hash `c2037fb0beb5ae7f24528c2259cdba61a2ec85757115f58d693a3ee4d623997f`.
- `npm run validate:phase12`: PASS — 175 requirements traced.
- `npm run scan:secrets`: PASS — 1015 tracked files inspected on the implementation tree.
- `npm run simulate:lifecycle`: PASS — 40 settlements, 3 title transfers, evidence hash `9133266a43b7c218fc29650ba099325733d1a4531c124bf328d85e0e47ed3826`.
- Full Playwright E2E against an isolated cloned clean database with `APP_URL=http://127.0.0.1:3100`: PASS — 52/52 in 7.6 minutes.

## Notes

- Generated validation artifacts were restored out of the implementation commit consistent with prior lane practice; they are evidence outputs, not source changes.
- The first E2E attempt had two timing-sensitive performance-test timeouts while other validation was consuming CPU; the clean isolated final rerun passed 52/52 without code changes.
- No production, deployment, merge, or shared mutable production state was used.
