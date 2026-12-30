# Security Reviewer — Census: Management-Class Write Depth + Append-Only Trigger Topology (2026-12-30)

**Verdict: mixed — the correction-through-reversal enforcement texture EXISTS at the data plane (positive proof of doctrine) but is scoped to payment-linked lines only; the mass of settlement line value is direct-SQL mutable at management injection depth. Direct tranche-design evidence.**

## Probe results (verify DB, management class, org context, all rollback-protected)

| Probe | Result | Meaning |
|---|---|---|
| UPDATE negative settlement lines | **trigger refusal**: "linked tractor-payment settlement lines are append-only; use settlement reversal correction evidence" | the reversal doctrine IS enforced at the data plane — for payment-linked lines. Even management cannot mutate them; the error message itself instructs the correct path |
| UPDATE positive lines (+1 cent) | **UPDATE 9465** | non-payment-linked positive lines — the mass of settlement value — direct-SQL mutable. Append-only protection is scoped, not general |
| UPDATE finalized statements to voided | UPDATE 0 — **vacuous**: zero finalized rows exist even at superuser (seed texture honestly registered; the probe measured nothing) | inconclusive direction noted honestly |
| INSERT journal_entries | blocked at business-trigger (period lookup), past grant/RLS | management write depth on books exists modulo business rules — consistent with operator role, not a boundary question |

## The tranche-design evidence

The estate already knows the correct shape — the append-only trigger exists and its error message is doctrine-literate ("use settlement reversal correction evidence"). The defect is scope: payment-linked lines are protected, but linehaul/accessorial/etc. positive lines — 9465 rows in seed — are not. This is exactly the money-immutability trigger tranche's design input: generalize the existing trigger texture from payment-linked to all posted settlement lines. The repair is extension-not-invention, which materially cheapens it and de-risks the composition.

**Calibration honesty**: management-class injection depth is the weakest exposure in the estate's threat model (privileged class, server-unreachable, injection-required). But the reversal doctrine's whole point is that posted money artifacts should be immutable even to operators — correction requires evidence-carrying reversal, not silent mutation. The 9465-row mutability is a doctrine-incompleteness, not an exploitable boundary. Registered LOW, high-tranche-value.

---
*security-reviewer lane — 2026-12-30*
