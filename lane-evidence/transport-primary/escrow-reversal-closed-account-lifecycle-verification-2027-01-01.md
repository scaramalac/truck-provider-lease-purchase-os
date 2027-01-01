# Escrow reversal lifecycle: closed-account re-inflation execution verification

**Lane**: transport-primary | **Date**: 2027-01-01 | **Mode**: domain-truth audit + execution measurement, evidence-only
**Artifact species**: lifecycle-enforcement execution proof — reversal ceremony measured against a legally-closed escrow account

## Executive summary

EXECUTION-PROVEN: closed escrow accounts are re-inflatable through the genuine reversal ceremony. A correction reversing the closing refund posted 17 hours post-closure, re-inflating derived principal $0.00 → $5,900.00 while the account remains `closed`/`refund_status=paid`; the final-accounting legal document is retroactively falsified without flag, amendment or regeneration. **First ledger-substance inversion measured in this lane**: the reversal journal is internally balanced and mirror-perfect, yet asserts the estate holds $5,900 of contractor cash that was already disbursed — books balance, reality diverges. The SoD lattice itself verified positive (owner-as-original-approver keyed refusal, zero mutation): this is a missing-predicate genus, not a ceremony bypass. No account-status predicate exists at any plane — action, form, or database. The anomaly is visible to the protected party: the portal renders `maintenance_reserve closed $5,900.00` byte-exact.

## Byte-level anatomy (pre-measurement census)

### The reversal mechanism

`reverseEscrowTransactionAction` (`lib/actions/escrow.ts:609-671`) reverses any non-reversal escrow transaction: append-only correction row with exact mirror-image principal/interest effects, species-faithful reversal typing (`interest_accrual_reversal`/`interest_payment_reversal`/`correction`), interest-payment period-posting restoration, and a full reversal journal (`postEscrowReversalJournal`) mirroring original journal lines debit-for-credit. Enforcement texture byte-confirmed positive: idempotency (existing-reversal redirect), cannot-reverse-reversal guard, would-negative-balance guard, original-batch SoD (reverser must escape the original journal batch's preparer AND approver), open-accounting-period requirement, keyed-refusal conversion wrap.

### The lifecycle predicate gap

**Byte-decisive**: the action locks the account row `for update` but carries **no account-status predicate** — reversal executes identically against open and closed accounts. The balance guard (`reversal-would-negative-balance`) prevents negative derived balances but cannot prevent positive re-inflation: reversing an outflow transaction always passes the guard on a zeroed closed account (`0 − (−X) ≥ 0`). No DB-plane closure enforcement exists on `escrow_transactions` inserts (append-only trigger covers update/delete only — census byte-exact: migration 0001 append-only, 0007 launch gate, 0221 immutability registration; no closure predicate anywhere). The reversal form renders ungated on closed-account rows.

### Doctrine asymmetry texture

The closure ceremony issues final-accounting documents carrying the full transaction history byte-content (measured byte-true in the termination arc) — a legal-facing artifact asserting terminal state. Any post-closure mutation invalidates that artifact's truth retroactively without flagging it: the document is immutable evidence of a state that no longer exists.

## Execution measurements

All ceremonies through genuine MFA-authenticated UI at `http://localhost:3010` against `lease_purchase_os_tp_verify`. Fixture: zero-arrangement estate — closed maintenance account `cee21e56-b172-455d-9bb3-3927ce928a86` (closed 2026-12-31 15:02:20-08 in the termination arc, final-accounting documents issued, refund_status `paid`), closing refund `339e6405-c9f6-405f-bf42-1bc75933eb64` (−590000 principal).

### Atom results — reversal lifecycle execution census

| Atom | Result | Evidence |
|---|---|---|
| E0 pre-state: account closed, balances zero | TRUE (oracle string-compare artifact corrected) | status=closed refund_status=paid derived p=0 i=0 |
| E1a owner reversal attempt: SoD keyed refusal, zero mutation | **PASS** | URL `error=separation-of-duties` exact; zero reversal rows; server log `reverseEscrowTransactionAction in 2283ms` then redirect. Owner had approved the original refund batch — original-batch SoD executes correctly |
| E1b accounting reversal ceremony: distinct principal escapes inherited actors | **EXECUTED** | accounting principal `eb823633` sees the reversal form on the closed account, completes ConfirmSubmitButton two-click, redirect `?reversal=d1b066dd-…` success-param; server log `reverseEscrowTransactionAction in 2853ms` |
| E2 reversal row byte-exact | **PASS** | `correction`, principal_effect **+590000**, interest 0, `reversal_of_id` exact, transaction_date 2027-01-01, prepared_by `eb823633`, approved_by null (single-ceremony execution — no approval plane for corrections) |
| E3 **closed account re-inflated post-final-accounting** | **PASS — violation execution-proven** | account status still `closed`, refund_status still `paid`, derived principal **+590000** on a legally-closed account |
| E4 reversal journal species/balance/mirror | **PASS** | batch `escrow_cash_disbursement_reversal` ref `escrow-transaction-reversal-d1b066dd…` status posted 2027-01-01 01:08:33-08; lines dr `1000` cash 590000 / cr `2120` maintenance liability 590000 contractor-scoped — **exact mirror-image** of original refund journal (dr 2120 / cr 1000) |
| E5 audit row byte-exact | **PASS** | `audit_events` row: action `escrow.transaction_reversed`, actor management, entity reversal tx, hash-chained, created 2027-01-01 01:08:33-08; server-stdout privileged-action line `severity=security outcome=success` byte-corroborated |
| E6 render plane: management table renders re-inflated closed account exact-cent | **PASS** | `/escrow-reserves` renders `maintenance_reserve closed … $5,900.00 $0.00 $100.00` — re-inflated balance beside `closed` status, no anomaly flag |
| E7 derivation arithmetic consistent post-reversal | **PASS** (oracle-noise adjudicated, below) | independent 9-row sequence census: deposit 1000000; interest accrual/payment wash; contribution+correction wash; refunds −10000/−400000/−590000; reversal +590000 → SUM p=**590000** |
| E8 reversal occurred after closed_at | **PASS** | closed_at 2026-12-31 15:02:20-08 < reversal transaction_date 2027-01-01 — mutation temporally posterior to final accounting |
| E9 portal visibility: re-inflated closed account rendered to protected party | **PASS — byte-exact** | contractor1 portal renders `maintenance_reserve closed $5,900.00 $0.00 $100.00` verbatim — the contractor sees their legally-closed, refunded reserve holding $5,900 again, with zero explanation or anomaly narration |

### Oracle noise honestly registered

The first follow-up probe reported derived p=0 for E7 while the same probe's E2 read the committed reversal row and the render plane showed $5,900.00. An independent sequence-enumerated census (9 rows, no aggregate ambiguity) establishes SUM p=590000 decisively; the zero reading is adjudicated oracle noise, registered per doctrine rather than silently dropped. Schema-probe iterations consumed three harness rounds (column names `transaction_date`/`authorized_by`/`source_type`; ledger account codes live on `chart_of_accounts` not `ledger_accounts`; reversal journal reference format is `escrow-transaction-reversal-<id>` — all corrected against `information_schema` truth).

## Findings

### F1 — Closed escrow accounts are re-inflatable through the genuine reversal ceremony (lifecycle-enforcement absence, execution-proven)

Measured end-to-end: a correction reversing the closing refund posted against a maintenance_reserve account closed 17 hours earlier, re-inflating derived principal from $0.00 to **$5,900.00** while status remains `closed` and refund_status `paid`. The balance guard cannot fire — reversing an outflow always yields non-negative derivation. No enforcement exists at action, form, or database plane.

**The ledger-substance inversion**: the reversal journal (dr `1000` cash 590000 / cr `2120` contractor liability 590000) is internally balanced and mirror-perfect, yet asserts the estate **holds $5,900 of contractor cash that was already disbursed** in the termination refund. The books balance; reality doesn't. The final-accounting document issued at closure (byte-verified content in the termination arc) is retroactively falsified without any flag, amendment, or regeneration — it remains the immutable legal-facing artifact of a state that no longer exists.

### F2 — Doctrine asymmetry: closure is terminal for everything except the ledger

The closure ceremony emits final-accounting compliance documents and sets refund deadlines under a legal clock; the reversal mechanism — designed for correcting operational mistakes on open accounts — applies unchanged to closed ones. The composition produces a state the model cannot represent: `closed` + nonzero balance + `refund_status=paid` + a stale final accounting. No render plane flags it.

### F3 — SoD lattice execution-verified positive

Control measurement: the owner (original refund batch approver) was refused with keyed `separation-of-duties` and zero mutation. The violation required a genuinely distinct principal — this is not a ceremony-bypass genus but a missing-predicate genus. The lattice machinery is sound; the lifecycle predicate is absent.

### F4 — Render plane honest within its model, at both altitudes

Exact-cent agreement holds at management AND portal altitudes even in the anomalous state ($5,900.00 rendered = 590000 derived, byte-exact both places). The render plane truthfully renders a state that should be impossible — the finding lives in the domain-model plane, not the render plane. Portal texture registered: the protected party now sees their closed reserve holding money again — an inversion of the legal-clock doctrine visible to exactly the party the doctrine protects, with zero explanatory narration.

## Reproduction

1. Estate fixture: any closed escrow account whose final refund is reversible (zero arrangement needed post-termination-arc).
2. Login as a management principal distinct from the original refund batch's preparer AND approver.
3. `/escrow-reserves` — the reversal form renders on the closed account's closing refund row (ungated).
4. ConfirmSubmitButton two-click → success redirect, account re-inflated.

Harnesses `.tmp-tp-escrev.ts` (ceremony) + `.tmp-rows2/3b.ts` + `.tmp-portalleg.ts` (journal/audit/portal census); output `%TEMP%/escrev-out.txt`, server log `%TEMP%/tpdev-log.txt` byte-archive.

## Infrastructure honestly registered

Heredoc truncation species three times (tail-completed via python, final artifact written via write tool), module-resolution oracle (`otplib` vs repo `generateTotpCode`), schema-probe iteration cost, portal-leg oracle defect corrected (`synthetic.contractor1` not `synthetic.contractor`). Host compile latency 6–57s per route documented in server log. Zero product-code changes; the estate fixture mutation (reversal row + journal) is itself the evidence and remains in the verify DB.
