# Purchase-credit forfeiture verification — draft-plane doctrine cent-exact, posting-plane structural deadlock registered

**Lane**: transport-primary · **Date**: 2026-12-30 · **Branch**: `devin/phase11-ancillary-election-consent` · **DB**: isolated verify DB `lease_purchase_os_tp_verify`
**Class**: termination-plane money measurement — final-settlement forfeiture of purchase credit (in-house Equipment Group financing), completing the tractor channel's termination-plane inventory.

## Arrangement boundary (labeled honestly)

The estate's single purchase schedule (`531c58eb-c28e-460b-9b5d-29fd6b95a669`, weekly 65000, 78 weeks) is third-party (`in_house_financing=false`), and accrual insertion is byte-gated on `in_house_financing=true` (`lib/lifecycle/purchase-payment-allocation.ts:170-179`, `ps.in_house_financing=true` in the insert's WHERE). The in-house flag was fixture-flipped to activate the machinery — the same arrangement pattern as the prior tractor cycles. Everything after the flip ran through **genuine product machinery and genuine UI surfaces**: the direct payment through `/ownership-progress`, the final settlement through `/settlements`, approval/posting through the genuine MFA step-up ceremonies. No product code was touched.

## Measured atoms — draft plane: 7/7 PASS, doctrine cent-exact

Probe: final settlement Feb 16-22 2027 (pristine week), linehaul $3,000.00, `finalSettlement` checked through the genuine form. Draft `3c671fbe-35fa-4dd2-8a3e-e0f3f5ce1761`.

| Atom | Result |
|---|---|
| F1 genuine direct payment ($650 = 64102+898+0, exact installment decomposition) writes accrual | open balance exactly **64102** |
| F3 forfeiture line written at draft creation | exactly **−64102** (open accrual cent-exact) |
| F4 forfeiture line carries noncash doctrine **in-line** | byte-verified: *"Purchase credit forfeited on final equipment-transaction termination: $641.02; separate contractor-visible noncash ownership-credit loss line; no cash deduction, no settlement-net…"* |
| F5 **NET-INVARIANCE doctrine cent-exact** | net **97424** — byte-identical to the non-final probe statement's net despite the −64102 negative line. The forfeiture bypasses the waterfall exactly as doctrine specifies: loss of ownership-path credit only, never a cash deduction |
| F6 `final_settlement` flag persisted | true |
| F7 tractor sweep and forfeiture coexist | sweep exactly −65000 in the final week |
| F8 recoupment layer unaffected | cap-exact −22474 across per-deferral lines (−13681 + −8793) |

**Governance positive registered along the way**: the direct-payment machinery enforces exact-installment decomposition — an arbitrary 25000/5000 payment was refused with doctrine error *"direct payment component allocation does not match exact installment decomposition"* (`lib/lifecycle/purchase-payments.ts:122`). Direct payments must mirror the amortization lattice cent-for-cent; there is no free-form payment channel.

## THE FINDING — posting-plane structural deadlock: forfeiture-carrying final settlements are unpostable in the common case

The approved final settlement was posted through the genuine accounting ceremony (MFA step-up, `Post ledger`). Posting was **refused** with keyed enforcement flash `55d3f56d-0b3b-4e5b-b4fc-859d14c60b48`:

> control_message: **"purchase-credit resolution settlement line must exactly match the resolution type and amount"**

### Root cause — byte-decisive ordering proof

Inside the posting transaction (`lib/actions/settlements.ts`):

1. **Line 1378**: `consumeExactScheduledInstallments` runs FIRST for the final week's tractor sweep. Because the schedule is in-house, the installment allocation writes a **new accrual +64102** (`purchase-payment-allocation.ts:169-181` — accrual insertion happens inside `insertApplication` at allocation time).
2. **Line 1410-1426**: the forfeiture loop runs SECOND. `postPurchaseCreditResolution` computes `openCents` from **current** accrual state (`lib/lifecycle/purchase-credit.ts:58`): 64102 (direct payment) + 64102 (the final week's own sweep, moments earlier in the same transaction) = **128204**, and inserts the resolution event at amount **128204** (`purchase-credit.ts:108` — `fact.openCents` verbatim).
3. The DB validator (`db/migrations/0235_purchase_credit_deferred_application.sql:258-278`) requires BOTH:
   - resolution amount == exact current open accrued balance → 128204 = 128204 **passes**
   - `abs(settlement_line.amount_cents) == resolution amount` → abs(−64102) = 64102 ≠ 128204 → **raise exception** (the exact flash message byte-matches line 277)

The settlement line was minted at **draft-creation time** from the open balance **then** (64102). Posting inflates the open balance with the final week's own accrual **before** resolving, then demands the resolution equal the inflated balance **and** match the uninflated line. The two constraints are jointly unsatisfiable whenever the final settlement week itself accrues purchase credit.

### Generality — this is not arrangement-specific

The direct payment in this arrangement is unnecessary to the deadlock. ANY in-house schedule with pass-through history accrues credit at every swept week; open balance at final-draft time is positive in the common case; the final week itself sweeps one more installment (the sweep is mandatory when the election is active — fail-closed disclosed doctrine verified in the tractor cycle). Therefore every forfeiture-carrying final settlement that also sweeps a pass-through payment hits the mismatch. Escape texture census:

- Revoking the pass-through election before the final week avoids the sweep — but then the latest election is `direct_payment_elected`, which **also disables the forfeiture itself** (the forfeiture fires only when the latest election is NOT direct-payment). The escape dissolves the very event being measured.
- Zero unconsumed installments avoids new accrual — but draft creation throws `insufficient unconsumed purchase schedule installments` for any whole week in that state. Deadlock upstream instead.
- Zero open accrual at draft time means no forfeiture line is written at all — the degenerate case, not a resolution.

**Conclusion: the purchase-credit forfeiture machinery can draft but cannot post.** The termination-plane money event the doctrine most protects (loss of ownership-path credit, byte-described as "not liquidated damages, not a penalty, not an additional charge, and never reduces escrow or reserve refunds" — `lib/actions/settlements.ts:380`) is lifecycle-blocked at the crystallization point. Operators cannot complete an in-house equipment-transaction termination through the final-settlement channel. Whether the intended design is draft-time snapshot semantics (resolution should precede allocation) or inflated-resolution semantics (the line should be recomputed) is a product-decision question this lane does not answer — both interpretations deadlock identically today.

### Atomicity positive — enforcement refusal is total

Post-refusal estate byte-verified: statement still `approved` with `journal_entry_id` null; **zero** resolution events; accrual rows unchanged (single open 64102); payment events still 3 (no fourth partial crystallization); installment #4 still `scheduled`. The posting transaction rolls back completely — no partial money movement, no torn state. Enforcement-depth texture positive even in refusal.

### Legibility positive — contrast with the darkness genus

This enforcement refusal surfaced through the **keyed flash machinery** with the exact control message — the operator sees byte-precise doctrine rather than an undifferentiated crash. Contrast with the ancillary-deferral-block finding (application-thrown, generic HTTP 500, zero doctrine text): the DB-raised enforcement path inside `redirectOnEnforcementError` coverage is legible; the application-thrown path is not. The genus boundary is exactly the throw plane.

## Measurement inventory state

| Plane | State |
|---|---|
| Accrual machinery (in-house gate, exact principal binding) | **verified cent-exact** — genuine payment chain |
| Exact-installment decomposition enforcement | **verified positive** — free-form payment impossible |
| Draft-time forfeiture computation + net-invariance doctrine | **verified cent-exact** — 7/7 atoms |
| Posting-plane forfeiture resolution | **BLOCKED — structural deadlock registered** |
| Render plane of a posted forfeiture statement | **unreachable** — no forfeiture-carrying statement can reach posted state; honest-limit registered, NOT measured, NOT claimed |

Money-plane inversion count remains **zero** — the defect blocks a lifecycle rather than misrepresenting money. But it is the first lifecycle-blocking structural defect registered in the transport domain: a transaction class the application can create and approve but can never post.

## Reproduction path

1. In-house purchase schedule with pass-through election active and positive open purchase-credit accrual.
2. Record any exact-decomposition direct payment (or simply have prior swept weeks — accrual positive either way).
3. Create final settlement (`finalSettlement` checked) for any whole week with unconsumed installments remaining → draft succeeds, forfeiture line minted at current open balance.
4. Approve, then post → keyed enforcement refusal `"purchase-credit resolution settlement line must exactly match the resolution type and amount"`, full rollback.

Fixture harnesses (verification-scope, never shipped): `.tmp-tp-forfeiture.ts` (draft plane 7/7), `.tmp-tp-forfeiture-post.ts` (posting refusal reproduction), flash id `55d3f56d-0b3b-4e5b-b4fc-859d14c60b48` in the verify DB.

## Estate contamination register (honest texture, not product defects)

- Draft `ab234409-70b0-4ced-a653-99a4811c765d` (Feb 9-15, pre-accrual arrangement attempt — no forfeiture line, permanent draft occupancy).
- Draft `3c671fbe-35fa-4dd2-8a3e-e0f3f5ce1761` (Feb 16-22, the measurement object, permanently stuck `approved`).
- Direct payment event + accrual 64102 open on the schedule; `in_house_financing` remains fixture-flipped true. Future arrangement oracles must absorb this texture.
