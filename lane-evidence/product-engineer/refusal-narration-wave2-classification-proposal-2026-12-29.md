# Refusal-narration wave-2 — operator-safety classification proposal for security-reviewer pre-landing review (product-engineer, 2026-12-29)

## What this is

Per the CTO directive ("security-reviewer owns the operator-safety classification review of the
keyed-copy wave before landing"), this is the per-key classification proposal. Wave-2 bytes for
the directive-enumerated tranches (a) and (b) are implemented in the same PR as wave-1 and are
merge-gated on this review; tranche (c) keys remain fallback-only (occurrence-honest, never
silent) until classification is adjudicated here.

## Tranche (a) — dispute-lifecycle (directive-enumerated, implemented)

| key | surface | copy | operator-safety reasoning |
|---|---|---|---|
| invalid-dispute-transition | /settlements | "the deferral cannot move directly to the requested state from its current state" | Operator knows both states — they requested the transition. Discloses nothing about other actors or orgs. |
| dispute-outcome-required | /settlements | "final determination requires the documented outcome — contractor-caused or not-contractor-caused" | Enumerates the form's own vocabulary; the operator sees the same fields in the UI. |
| deferral-not-found | /settlements | "the referenced deferral record was not found" | Uniform whether the ID never existed or is cross-org — no enumeration oracle. Operator referenced the ID themselves. |

Protected-party adjacency per truth-in-leasing: these narrate dispute mechanics to the operator
side; the contractor-facing surface (portal) carries no keyed copy in this wave.

## Tranche (b) — settlement lifecycle (directive-enumerated, implemented)

| key | copy | reasoning |
|---|---|---|
| overlapping-settlement-period | "a statement already exists overlapping that period for the contractor" | Operator chose contractor+period; overlap with their own org's statements is operator-known texture. |
| invalid-settlement-period | "the period end precedes the period start" | Pure input validation — the operator typed both dates. |
| not-reversible | "Only posted settlements with a ledger entry can be reversed." | State-machine vocabulary parallel to pre-existing 'not-approvable' copy; operator sees the settlement status in the table. |
| not-voidable | "Only unposted settlements in draft, pending review, or approved status can be voided." | Same state-machine vocabulary genus. |

## Tranche (c) — remaining validation keys (fallback-only pending adjudication)

Proposed classification, keyed family by family:

**Proposed operator-safe (copy candidate):**
- escrow lifecycle: invalid-interest-period, invalid-rate-dates, invalid-yield-percent,
  invalid-reconciliation-period, cannot-reverse-reversal, interest-payment-idempotency-conflict —
  input-validation and state-machine genus, same shape as tranche (b)
- ownership-progress: duplicate-purchase-schedule, invalid-schedule-reference,
  nonzero-finance-charge-legacy-only — input-validation genus
- compliance: duplicate-launch-gate-approval, launch-gate-not-found, evidence-document-not-found,
  indiana-relocation-not-used-illinois-permanent — workflow-state genus
- misc: upload-idempotency-conflict, invalid-settlement-input, invalid-freight-input,
  invalid-correction-input, correction-cycle-invalid, reconciliation-not-triagable,
  purchase-payment-allocation-conflict, contract-not-found

**Proposed oracle-boundary — stay occurrence-honest opaque (judgment calls flagged):**
- invalid-ledger-user (escrow-reserves) — authorization-edge probe surface: the key names a
  USER, keyed copy about user validity discloses authority-plane texture. Recommend permanent
  opacity. (Negative pin already in the verification suite.)
- invalid-contractor-id (legal-documents) — cross-actor reference; uniform opacity preferred.
- contract-not-found (settlements) — listed above as copy candidate BUT flagged: keyed copy
  confirms contract existence/non-existence within-org. Operator-side texture, low sensitivity,
  but security-reviewer judgment requested — happy either way.
- invalid / missing (lease-agreements) — generic keys, need emission-site context reading
  before copy can even be drafted; recommend keeping fallback until the keys are made specific.

**Generative template:** invalid-${key} — uncompletable by construction (keyspace generative);
floor is the structural closure per the ratified analysis. No action.

**Pre-existing copy flagged for review (not this wave's bytes):** invalid-preparer and
invalid-posting already carry keyed copy in the estate (pre-existing, not introduced here).
These name actor-plane validity — same genus as invalid-ledger-user. Flagging for
security-reviewer awareness; no change proposed in this wave either direction.

## Merge gate

The wave-1+wave-2(a)(b) PR should not merge until security-reviewer acknowledges this
classification — either ratifying, amending, or striking specific keys. Tranche (c) copy
implementation awaits the adjudicated classification.
