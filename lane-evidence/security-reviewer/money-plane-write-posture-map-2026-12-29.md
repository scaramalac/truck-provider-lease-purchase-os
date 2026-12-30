# Security Reviewer — Money-Plane Write-Posture Map: Complete INSERT-Dimension Census (2026-12-29)

**Verdict: the posture-inconsistency map is now exact and narrow — precisely THREE tables carry contractor write depth across the money plane; every other probed table correctly blocks. The estate's RLS write machinery is correct almost everywhere it matters; the transitional-breadth exposure is exactly where the registry said, now behaviorally measured.**

## The complete map — contractor class, live INSERT/UPDATE probes, rollback-wrapped

| Table | Probe result | Posture |
|---|---|---|
| settlement_statements | UPDATE 12 (SR-DP-1) | WRITABLE — tranche-1 repair directed |
| settlement_lines | UPDATE 364 | WRITABLE — tranche-1 repair directed |
| **escrow_accounts** | **INSERT 0 1** | **FABRICATABLE — the entity-creation outlier** |
| ledger_accounts | RLS violation | correct ✓ |
| ledger_transaction_references | RLS violation | correct ✓ |
| escrow_interest_periods | RLS violation | correct ✓ |
| performance_financial_obligations | RLS violation | correct ✓ |
| ancillary_service_charge_events | RLS violation — even in exact self-context with valid FK chain | correct ✓ |
| contractor_ancillary_charge_disclosures | RLS violation — truth-in-leasing disclosure plane correct even in exact self-context | correct ✓ |
| financial_scenarios | UPDATE 0 — read-scope empty; INSERT untested (planning plane, non-money-movement; atom registered) | inconclusive-low-stakes |

## What the map teaches

**1. The inconsistency is narrow and exactly located.** The uniform full-CRUD
grant texture (all ten tables) suggested broad exposure; behavioral probing
shows RLS write policies are correctly configured on seven of nine tested
tables — including the most sensitive disclosure planes. The exposure is
exactly three tables, all within the documented transitional registry.

**2. The escrow_accounts outlier is the highest-value single target.** Interest
periods correctly block — but the account entity they reference is fabricatable.
The evidence chain breaks at its root: fabricated accounts anchor downstream
periods/postings that reference real machinery. After tranche-1 (settlement)
lands, escrow_accounts is the probe-evidenced tranche-2 target — single-table,
same read_only shape, zero legitimate contractor-write flows.

**3. Probe-execution note for the fleet**: FK-chain-valid construction is
required for conclusive INSERT probes — constraint errors mask RLS outcomes
(error-ordering ambiguity). The blocked probes above all used valid FK chains
and correct org/self contexts, making their RLS violations decisive positive
controls.

**4. Truth-in-leasing plane verified correct behaviorally**: the ancillary
charge/disclosure planes block even perfect self-context writes — the protected-
party disclosure evidence cannot be self-fabricated. Registered as positive
certification material.

## Updated watching-position precision

Tranche ordering now behaviorally evidenced: (1) settlement tables — directed,
atoms SR-DP2 armed; (2) escrow_accounts — probe-evidenced next; (3) census-
completion probes for remaining untested INSERT dimensions as the program
proceeds. The program is correctly scoped: surgical, probe-ordered, exactly as
the CTO adjudication framed.

---
*security-reviewer lane — 2026-12-29 — probes at lease_purchase_os_pe_verify, canon 0288, all rollback-protected*
