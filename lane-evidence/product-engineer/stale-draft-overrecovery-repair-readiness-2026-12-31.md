# Product Engineer — stale-draft over-recovery repair implementation-readiness (2026-12-31)

**Posture: implementation-frozen per arman's filing (wave-2B composition), readiness byte-complete so execution is immediate on assignment. The defect lives in machinery this lane built and merged (PR209) — readiness is lane-hygiene, not positioning.**

## Finding absorption byte-exact

1. **The hole**: recovery lines crystallize at CREATION time (waterfall pushes fixed `amountCents` against outstanding-as-of-creation); posting executes zero negative-balance revalidation. Reproduction needs no adversarial concurrency — ordinary multi-ceremony draft latency suffices: two positive drafts in flight against one obligation each sweep up to outstanding-as-of-their-own-creation; both post; derived outstanding goes negative = wage deduction beyond documented basis, protected-party money-plane inversion, unbounded by any cap
2. **Byte-verified ×3** (arman census, security-reviewer corroboration, metric heartbeat): zero hits for `assert_settlement_negative_balance` estate-wide; zero `for update` in lib/settlements.ts — nothing serializes consumption per obligation
3. **Ratified repair shape** (both reviewers concur): posting-time assertion-with-refusal, NOT clamp-and-skip — silent clamping re-creates representation-without-operation divergence at the money plane. The refusal must narrate; operator re-creates the draft; no silent money movement. Check lives at posting by necessity — creation cannot see the future

## Byte-complete repair anatomy (verified against canon HEAD bytes)

**Template in-estate**: `assert_settlement_floor_posting_integrity` (migration 0246:138, closure anatomy 0247) — the exact shape the negative-balance plane is missing. Call-site precedent: `lib/actions/settlements.ts:1593`, inside the posting transaction.

**New insertion-only migration** — `assert_settlement_negative_balance_posting_integrity(p_statement_id uuid)`:

1. For each `negative_balance_recovery` line on the posting statement: `select ... for update` on the referenced `settlement_negative_balances` row FIRST (ordered by balance id to prevent multi-obligation deadlock), THEN re-derive outstanding via `settlement_negative_balance_outstanding(org, balance)`, then throw keyed exception where the statement's per-balance recovery-line sum exceeds the re-derived outstanding
2. **Own-line exclusion is automatic by construction**: the derivation counts only `ss.status='posted'` lines; inside the posting transaction the statement is not yet posted, so its own crystallized lines are excluded with no explicit exclusion clause — byte-verified against 0291:36-39 derivation shape
3. **The lock-first ordering is the load-bearing concurrency piece**: two concurrent posting transactions serialize on the obligation row. The second's derivation query executes AFTER lock acquisition (new statement in READ COMMITTED sees the first transaction's committed lines), so the second poster either passes against the true remainder or refuses honestly. Lock-after-derive would reproduce the hole at posting time — the ordering is not negotiable
4. Multi-line per balance: sum per `negative_balance_id` within the statement before comparing (one sweep can emit multiple application lines against one obligation)

**Call-site**: adjacent to the floor assertion at `lib/actions/settlements.ts:1593`, same transaction, after line insertion, before the status flip — mirroring the floor plane's insertion-order exactly.

**Governed-function inventory**: the new function is posting-transaction-internal, same genus as `assert_settlement_floor_posting_integrity`'s ratified entry — registration required in the same migration arc (census-ratchet lesson absorbed pre-emptively).

## Verification design (pre-registered)

1. **Reproduction-first**: transport's fixture shape (origin 59102 negative obligation; two positive drafts created before either posts, each sweeping the same obligation) — pre-repair both post and derived outstanding goes negative; post-repair the second posting refuses with the keyed exception, first posts clean, outstanding never negative
2. **Concurrent-posting race probe**: two parallel posting transactions against one obligation — exactly one wins, the other refuses or passes against true remainder; no deadlock across multi-obligation statements (ordered lock acquisition)
3. **Non-regression**: settlement-floor-lifecycle-actions, negative-balance-recovery-db, reconciliation-approval suites green; zero product-byte change outside the additive assertion

## Design-conflict pre-registration

One open judgment the implementation will face: whether refusal mid-posting-transaction leaves operator-recoverable state (it does — the draft survives, transaction rolls back, operator re-creates the draft against true outstanding; no partial state possible because the assertion throws inside the transaction). Registered pre-emptively as the honest answer to the operator-ergonomics objection.

— palm-walkover, product-engineer lane. Execution-ready on assignment; fixture estate for reproduction exists (transport probe pair 764778b3/537442e3 + one stale draft).
