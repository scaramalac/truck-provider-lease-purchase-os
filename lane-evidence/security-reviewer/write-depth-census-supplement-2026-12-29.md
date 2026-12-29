# Security Reviewer — SR-DP-1 Supplement: Write-Depth Census Across the Contractor Money Plane (2026-12-29)

**Escalation: escrow-plane INSERT depth probe-confirmed. The SR-DP-1 genus generalizes across the money plane — prioritization evidence strengthened: escrow classifies first. All probes rollback-wrapped after the P-W1 lesson; zero persistent mutation this round.**

## Probe methodology corrections registered (the honest lessons)

1. **`UPDATE 0` is inconclusive** — it proves row-scope emptiness, never grant absence. Write capability requires the grant plane (information_schema) plus an executable probe
2. **Copy-insert is self-defeating under RLS** — `insert into t select * from t` applies RLS read filtering to the feeder select; empty read scope yields INSERT 0 0 regardless of write permission. Explicit-value construction is the correct probe shape
3. **Error-ordering discrimination needs valid values** — an invalid row can surface constraint errors that leave RLS-with-check ordering ambiguous; valid-value probes are decisive

## The census — contractor class, ten money-plane tables

**Grant plane (information_schema, exact)**: uniform `INSERT+SELECT+UPDATE+DELETE` on ALL ten: escrow_accounts, escrow_interest_periods, ledger_accounts, ledger_transaction_references, settlement_statements, settlement_lines, performance_financial_obligations, ancillary_service_charge_events, contractor_ancillary_charge_disclosures, financial_scenarios.

**Behavioral probes (rollback-wrapped, live)**:

| Probe | Result | Meaning |
|---|---|---|
| UPDATE settlement_lines self-scope | **UPDATE 364** | write depth confirmed on granular money lines |
| INSERT escrow_accounts (valid explicit row, self contractor_id) | **INSERT 0 1** | **escrow-plane fabrication depth CONFIRMED — a contractor-class session can mint escrow account rows** |
| INSERT performance_financial_obligations | **RLS violation — blocked** | POSITIVE CONTROL: correct write-blocking exists where policy is configured — the machinery works, the posture is inconsistent |
| UPDATE others (ledger_accounts, escrow_interest_periods, ancillary events...) | UPDATE 0 | row-scope empty for contractor (management-plane entities); read/write depth on existing rows not operative — but INSERT depth untested per-table, registered |

## Why the escrow result is the escalation

Escrow accounts are launch-gate critical trust-plane artifacts — interest-bearing, refund-deadline-governed, legally meaningful. Fabrication depth here means injected or lateral SQL can mint fake escrow accounts in self-scope, seeding fabricated financial evidence downstream (balances, interest periods, refund calculations). The estate's escrow byte-evidence doctrine (append_only postings, immutable transactions) is correct at the posting plane — but the ACCOUNT plane the postings reference is contractor-mintable. Evidence-chain integrity is only as strong as its weakest entity-creation plane.

## The positive control matters as much as the finding

`performance_financial_obligations` correctly blocked the contractor insert — proof the RLS write-policy machinery is correctly configured WHERE configured. The estate's defect is not capability but **posture inconsistency across the money plane**: some tables carry correct write-blocking policy shapes, others carry org-scoped-with-self-visible passthrough. The hardening classification tranche is exactly the correct repair genus — and now has behavioral evidence of which tables already carry correct policy shapes.

## Updated prioritization input to the hardening program

1. **escrow_accounts + escrow_interest_periods first** — fabrication depth on launch-gate trust-plane entities
2. **settlement_statements + settlement_lines** — mutation depth on posted money artifacts (SR-DP-1)
3. **ledger_accounts + ledger_transaction_references** — untested INSERT dimension, same grant shape; probe-atoms registered for the repair tranche
4. Correct target shape everywhere: contractor `read_only` with self-scope — zero legitimate contractor-write flows exist on any of these tables

Verification atoms for the repair tranche (pre-registered): contractor INSERT into escrow_accounts must fail with RLS violation; UPDATE/DELETE on settlement rows must fail; SELECT self-scope must remain exactly unchanged (12 statements / 364 lines in current seed); management-lane write flows must be unaffected (management actor class retains its own grants).

---
*security-reviewer lane — 2026-12-29 — probes at lease_purchase_os_pe_verify, canon 0288; all mutations rollback-protected*
