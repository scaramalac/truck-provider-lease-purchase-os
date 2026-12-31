# Escrow termination-refund lifecycle execution verification — closure doctrine measured end-to-end, refund-before-termination lifecycle bypass execution-proven

Date: 2026-12-31. Lane: transport-primary. Branch: devin/phase11-ancillary-election-consent.
Verify DB: lease_purchase_os_tp_verify (migration tip 289/289 incl. 0295 posting-integrity assertion).
Server: merged integration tree, localhost:3010, genuine UI ceremonies with MFA throughout.

## Executive summary

The escrow termination-refund lifecycle was execution-verified end-to-end through genuine
MFA UI ceremonies — **31/31 atoms byte/cent-exact**. The documented lifecycle (close →
deadline arithmetic → documented refund → closure) measured TRUE at every money-plane atom:
journal species-exactness, deadline arithmetic, derivation zeroing, audit exactness, and
render-plane exact-cent agreement at both management and protected-party altitudes.

In the same arc, three enforcement-plane findings were execution-proven:

1. **Refund-before-termination lifecycle bypass** — `processEscrowRefundAction` carries no
   account-status predicate and the render plane gates nothing: a refund executed on an
   OPEN account before any termination ceremony, flipping `refund_status` to `pending`
   with null deadlines. The pre-termination refund row is thereafter carried inside the
   termination's own final-accounting document — the compliance artifact itself inherits
   the anomaly.
2. **Step-up inversion corroborated** — the closure ceremony (irreversible legal-clock
   start, no un-close pathway estate-wide) required NO step-up, while refunds in the same
   lifecycle are hard-gated behind financial_approval fresh-MFA. Third lane-confirmed
   instance of the inversion genus.
3. **Protected-party visibility gap** — the portal renders balances and status byte-exact
   but surfaces NO termination date, NO refund deadlines, NO refund_status: the 30/45-day
   legal-clock doctrine is invisible to the contractor whose protection it exists for.

Fixture: maintenance_reserve account `cee21e56-b172-455d-9bb3-3927ce928a86` (Synthetic
Contractor 1 LLC), opening principal exactly 1000000 cents ($10,000.00), interest payable
zero (seed accrual 10000 fully paid in-seed), transaction provenance: canonical opening
deposit + interest accrual/payment pair + settlement-origin contribution/correction pair
from the prior correction-plane arc (lockstep reversal texture already fleet-verified).

## Byte-anatomy census (pre-execution)

### The three-principal ceremony (escrow.ts:438-514 + postEscrowJournal :40-87)

The refund ceremony is a THREE-principal lattice distinct from the write-off genus:
session principal (executes the ceremony, becomes posting-batch approved_by), a
form-designated journal preparer (must hold ledger.prepare), and a form-designated
journal poster (must hold ledger.post) — all three pairwise distinct
(`escrow.ts:45` — `postingUserId === session.userId || preparedByUserId === session.userId
|| postingUserId === preparedByUserId` → keyed `separation-of-duties`). Authority of the
designated actors is verified through `auth_identity_authority_projection` at ceremony
time (:46-55), keyed refusals `invalid-preparer-user`/`invalid-posting-user`.

Refund IS step-up pinned: `requirePrivilegedStepUp(..., 'financial_approval')` at :452 —
contrast with the write-off-cancel inversion: closure economics here carries freshness
pinning. Interest doctrine composition at :466: a refund that would zero principal while
interest payable is nonzero is refused wholesale (`interest-payment-required`, rolled
back) — zeroing requires interest extinction first, the contractor-protection-correct
ordering.

Journal species: refund posts dr liability-account (2100 escrow / 2120 maintenance
reserve / 2130 tire reserve by account_type), cr 1000 cash, memos synthetic-narrated,
liability line contractor-scoped for subledger attribution (:66, :78-81).

### NEXT_REDIRECT passthrough byte-verified (no laundering defect)

`redirectOnEnforcementError` (enforcement-errors.ts:80) rethrows non-P0001 errors
untouched — NEXT_REDIRECT passes through correctly by construction (doctrine comment
:55-56 byte-accurate). The redirect-inside-transaction pattern throughout escrow.ts is
therefore rollback-correct AND operator-legible: keyed literal error params survive.

### Render-plane anatomy

Management (`app/(authenticated)/escrow-reserves/page.tsx`):
- account table derives principal/interest from event sums (:26-29) — derivation-exact
- deadline truth: internal/legal refund deadlines + refund_status rendered per row (:197)
- overdue counting at :69: `legal_refund_due_date < today` — deadline truth computed live
- **refund form renders for EVERY account regardless of status** (:207) — the only
  status-gated forms are maintenance-disbursement (`status === 'open'` maintenance-only,
  :208) and close (`status === 'open'`, :210). Refund carries no render guard.
- keyed-copy mismatch texture: `separation-of-duties` copy (:99) says "approving user and
  posting user must be different people" — the guard is three-way; copy under-discloses
  the preparer constraint (minor legibility texture).

Portal (`app/portal/page.tsx:57-58,105-138,232`): contractor sees account_type, status,
principal, interest payable, interest paid — event-sum derived. **No termination_date,
no refund deadlines, no refund_status anywhere at the protected-party altitude** — the
deadline doctrine (30/45-day legal clocks) is management-plane-only. Census atom R6d
measures this exactly.

## Execution atoms — 31/31 byte/cent-exact

### Baseline render truth (R0)

| Atom | Result | Evidence |
|---|---|---|
| E0 precondition: principal exactly 1000000, interest 0, status open, refund_status not_applicable | PASS | derivation byte-exact |
| R0a management render baseline $10,000.00 exact-cent | PASS | `present=true` |
| R0b portal render baseline $10,000.00 exact-cent, protected-party altitude | PASS | row bytes `maintenance_reserve	open	$10,000.00	$0.00	$100.00` — interest paid $100.00 (seed 10000 cents) byte-exact, column headers ACCOUNT/STATUS/PRINCIPAL/INTEREST PAYABLE/INTEREST PAID — no deadline columns exist at this altitude |

### R1 — doctrine-bypass probe: refund 10000 on OPEN account pre-termination

Step-up ceremony executed (keyed `privileged-step-up-required` → fresh-window TOTP →
`step_up=recorded` → resubmit — the step-up-then-resubmit anatomy). Refund committed:
`?refund=ecd324f0-a9b8-4d1d-ab2d-04a583e399dd`.

| Atom | Result | Evidence |
|---|---|---|
| R1a refund EXECUTES on open account, no termination ceremony | PASS (finding) | principal 1000000 → exactly 990000 |
| R1b refund_status flips not_applicable → pending with termination_date null, status open | PASS (finding) | `refund_status=pending termination_date=null status=open` — the management table now renders a pending termination-refund with NO deadlines and the overdue counter (:69) cannot compute |

### R2 — closure ceremony (termination 2026-12-31): 6/6 byte-exact

| Atom | Result | Evidence |
|---|---|---|
| R2a close form renders for open account | PASS | render-gated `status === 'open'` byte-consistent (page.tsx:210) |
| R2b closure executes: status closing + termination byte-exact | PASS | `?closing=cee21e56-…` keyed success |
| R2c deadline arithmetic exact | PASS | internal `2027-01-30` (+30), legal `2027-02-14` (+45) — addDaysIso byte-exact |
| R2d refund_status pending at closure | PASS | (already pending from the bypass probe — transition truthful in both orderings) |
| R2e final accounting document generated and linked | PASS | `final_accounting_document_id=64a75a7d-…`, 919 bytes |
| R2f TEXTURE: closure required NO step-up | PASS (finding) | no step-up challenge anywhere in the ceremony — irreversible compliance-clock start unpinned |
| R2g audit exact (escrow.closing_started) | PASS | exactly 1 row |

**Closing-document content byte-verified** (storage key read directly): deadlines byte-exact,
principal `990000` correct post-bypass balance, complete transaction history — including
the row `2026-12-31 | refund | amount 10000 | principal effect -10000` dated the SAME day as
but BEFORE the termination ceremony. The lifecycle-bypass is thereby permanently embedded
in the compliance-grade final accounting: the document narrates a refund against an account
whose termination had not yet begun, with no anomaly flag.

### R3 — partial refund 400000 post-closure: journal species-exactness

Step-up freshness carried within the 600s window (round-0 direct success — window reuse
byte-confirmed). Journal lines measured:

```
jl: 1000 dr=0      cr=400000  memo=Synthetic escrow refund cash credit; no real funds moved
jl: 2120 dr=400000 cr=0       memo=Synthetic escrow refund liability reduction
```

| Atom | Result | Evidence |
|---|---|---|
| R3a refund transaction exact: amount 400000, principal_effect −400000, interest_effect 0 | PASS | byte-exact |
| R3b dr 2120 maintenance-reserve liability 400000 | PASS | species-correct account (maintenance → 2120, :66) |
| R3c cr 1000 cash 400000 | PASS | |
| R3d journal balanced | PASS | dr=cr=400000 |
| R3e liability line contractor-scoped | PASS | subledger attribution byte-exact |
| R3f state exact: principal 590000, status closing, refund_status pending | PASS | partial refund does not close — doctrine-exact |

### R4 — negative probes (keyed refusals, zero mutation)

| Atom | Result | Evidence |
|---|---|---|
| R4a overrefund 99999999 REFUSED keyed `insufficient-principal` | PASS | keyed literal redirect, byte-exact |
| R4b SoD: session principal as poster REFUSED keyed `separation-of-duties` | PASS | three-way guard (:45) execution-confirmed |
| R4c refused probes wrote NOTHING | PASS | refund transaction count unchanged (2) — rollback exact |

### R5 — final refund 590000, full closure: 6/6 exact

| Atom | Result | Evidence |
|---|---|---|
| R5a status closed exactly when principal zeroed | PASS | `closed` |
| R5b refund_status paid | PASS | terminal transition exact |
| R5c closed_at stamped | PASS | `2026-12-31 15:02:20` |
| R5d principal derivation exactly zero | PASS | event-sum zero |
| R5e final-refund accounting document generated | PASS | 2 synthetic accounting documents, max 1026 bytes — closure documentation chain complete |
| R5f audit rows for each refund | PASS | exactly 3 (R1+R3+R5) — audit completeness byte-exact including the bypass refund |

### R6 — post-closure render planes both altitudes

| Atom | Result | Evidence |
|---|---|---|
| R6a management: closed + paid truth | PASS | byte-exact |
| R6b management: zero principal exact, no phantom balance | PASS | `$0.00` |
| R6c portal: `maintenance_reserve	closed	$0.00	$0.00	$100.00` byte-exact | PASS | exact-cent agreement post-closure — render honesty clean at both altitudes |
| R6d TEXTURE: portal surfaces NO refund deadline or refund_status | PASS (finding) | `deadlineVisible=false paidVisible=false` — contractor-visibility gap census execution-confirmed |

## Findings register — execution-adjudicated

### F-byte-1: refund-before-termination lifecycle bypass

`processEscrowRefundAction` carries **no account-status predicate** (byte-verified
:438-514 — no check for `status='closing'`). Render plane corroborates: the refund form
renders unconditionally (:207). Composition consequences byte-derivable:

1. Partial refund on an open account flips `refund_status` to `pending` (:504 — the
   transition is unconditional on any termination workflow) while termination_date stays
   null — the management table then renders a pending refund with NO deadlines, and the
   overdue counter (:69) cannot compute (no legal_refund_due_date to compare).
2. FULL refund on an open account reaches `status='closed'` + `closed_at` stamped +
   `refund_status='paid'` — a closure ceremony with no termination ever documented; the
   generated final-accounting document itself narrates the anomaly ("Original termination
   date: not recorded", :475).
3. The documented lifecycle (close → pending-with-deadlines → refund → paid/closed) is
   thus advisory, not enforced — a lifecycle-bypass genus finding pending execution
   adjudication. Whether ANY refund-before-termination species is lawful is a doctrine
   question (early-termination-without-ceremony?); the machinery as-built treats the
   termination workflow as documentation-optional.

### F-byte-2: closure ceremony carries no step-up pinning

`closeEscrowAccountAction` (:377-436) — starts the legal refund clock, irreversible
(no un-close pathway exists estate-wide), generates compliance-grade documents — has NO
`requirePrivilegedStepUp` call, while the refund in the same lifecycle IS pinned (:452).
Same inversion genus as write-off-cancel (fleet canon angel `14d76c13d`): the less
economically-final step is pinned, the compliance-clock-starting step is not.

## Estate-state appendix

- account `cee21e56-b172-455d-9bb3-3927ce928a86` (maintenance_reserve, Synthetic Contractor 1
  LLC): status `closed`, refund_status `paid`, termination_date 2026-12-31, deadlines
  2027-01-30/2027-02-14, principal derivation exactly zero, closed_at stamped
- refund transactions: ecd324f0-… (10000, pre-termination bypass probe), a4f387d1-… (400000),
  339e6405-… (590000, closure-completing)
- documents: closing accounting 64a75a7d-… (919 bytes, content byte-verified) + final-refund
  accounting (1026 bytes)
- tire_reserve account untouched (zero principal) — control witness: derivation and render
  stable throughout

## Honest limits

- The `interest-payment-required` composition (:466 — zeroing refund refused while interest
  payable nonzero) is byte-read but unprobed: this estate's interest payable is zero and
  arranging a nonzero-interest fixture requires the interest-accrual ceremony — registered
  as a follow-up atom, not measured here.
- The maintenance-disbursement lifecycle, interest accrual/payment lifecycle, reconciliation
  machinery, and reversal lattice (`reverseEscrowTransactionAction` — keyed copies
  `reversal-would-negative-balance`, `reversal-already-exists`, `cannot-reverse-reversal`
  byte-present at :96-98) are byte-censused but execution-unmeasured — separate arcs.
- Portal visibility gap adjudication is a doctrine question: whether deadline visibility is
  owed to the contractor is a compliance-design decision; the census measures only that the
  information plane does not carry it today.
- Harness-oracle corrections during the arc: first-pass session-collision defect (shared
  browser context) invalidated initial R1/R2 measurements — no product bytes were implicated;
  corrected anatomy canonized in AGENTS.md lesson 8. All reported atoms are from the
  corrected per-principal-context run.
