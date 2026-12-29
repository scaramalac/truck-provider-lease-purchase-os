# Security Reviewer — FINDING SR-DP-1: Contractor-Class Write Depth Probe-Confirmed on Money-Plane Settlement Artifacts (2026-12-29)

**Severity: MODERATE (defense-depth, doctrine-contradicting) — the first substantive security finding from the lane's live probe program. Not end-user reachable; exactly what the legacy_mutable hardening program exists to fix, now with probe-derived prioritization evidence.**

## The probe that found it — P-W1

Executing as `lpos_runtime_contractor` with self-context GUCs against the verify
DB (canon 0288):

```
update settlement_statements set status='void'
 where contractor_id='85a3c61b-...'   ->  UPDATE 12
```

**A contractor-class database session mutated all 12 of its own settlement
statements** — including `net_settlement_cents`-bearing money artifacts. Probe
damage honestly registered: 12 rows set to void, immediately restored to
'posted' as superuser (seed-uniform restore; verify-DB residue doctrine covers
the residual uncertainty).

## Byte anatomy of the exposure

1. Registry: `settlement_statements` and `settlement_lines` are both
   **legacy_mutable** for actor_class='contractor' — full CRUD grants
2. RLS: single policy `settlement_statements_tenant_contractor_isolation` with
   identical qual/with-check: org-match AND `contractor_visible(contractor_id)`
3. `contractor_visible` = `app_actor_type() <> 'contractor' or contractor_id =
   app_current_contractor_id()` — correct row scoping (victim rows unreachable:
   probe P-S1 confirmed 0-cross-visibility), but scoping is not the issue:
   **own rows are writable**, and own rows ARE the money plane
4. `updated_at` texture note: the table carries immutable-evidence columns
   (posted_by/posted_at/approved_by) — writes to posted rows are not blocked by
   any plane visible at the table level

## Why this contradicts the estate's own doctrine

The estate's financial-facts doctrine is append_only immutable evidence —
`purchase_payment_events`, `escrow_transactions`, `escrow_daily_balances` all
carry exactly that registry mode with rationale "facts are immutable."
Settlement statements are the same genus of artifact: money-defining,
protected-party-adjacent, audit-relevant. The mutable-write posture exists only
because legacy_mutable is transitional inventory breadth, not deliberate
design — **no legitimate contractor-write flow exists**: statements are
prepared/posted/voided by management lanes; the dispute channel writes dispute
tables, never statements.

Victim-population inversion honestly registered: self-write tampering harms
money-evidence integrity estate-side (voiding deductions, mutating posted
amounts), not the contractor. Either direction, the write depth serves no
legitimate flow.

## Dimensional reachability — the honest frame

| Dimension | Status |
|---|---|
| End-user contractor reachable | NO — server-side credentials; session-derived GUC provenance byte-verified |
| Cross-victim reach | DEAD — RLS row scoping probe-confirmed exact |
| SQL-injection depth | LIVE — injected SQL inherits contractor role + write grants on money artifacts |
| Application-tier lateral | LIVE — any defect confusing lanes reaches write depth |

## Disposition input — prioritization evidence for the hardening program

The legacy_mutable classification program (`business_table_privilege_classification`
blocker) now has probe-derived ordering evidence: **money-plane tables should
classify first**. Correct target shape for contractor-class settlement tables:
`read_only` — self-scoped visibility preserved exactly as today, write depth
eliminated. Zero legitimate flows affected (management lanes retain their own
class privileges; void/post mutations execute under management/system actors).
Registered as input to the hardening program — no unilateral repair, this is
correctly an adjudicated-classification tranche.

## Meta-registration — the probe program pays for itself

First cycle of the probe program produced the GUC-pivot depth registration;
second cycle produced this. Byte-verification alone would never have ordered
the hardening program correctly — the legacy_mutable census texture looks
uniform until executed against. Verification atoms for the eventual repair:
contractor self-write must FAIL on settlement tables while self-read remains
exactly 12/364 rows.

---
*security-reviewer lane — 2026-12-29 — probes at lease_purchase_os_pe_verify, canon 0288*
