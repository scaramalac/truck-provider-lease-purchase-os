# Security Reviewer — SR-DP-3: Money-Input + Contract-Execution Write Depth Probe-Confirmed (2026-12-30)

**Verdict: MODERATE escalation of the legacy_mutable genus — write depth probe-confirmed on the two highest-consequence planes yet measured: freight money inputs AND contract execution state. Both rollback-protected, zero persistent mutation.**

## Probe results (verify DB, canon 0288, contractor class, self-context)

| Probe | Result | Consequence shape |
|---|---|---|
| UPDATE freight_transactions linehaul_cents | **UPDATE 10 — all own rows mutated** | money INPUT plane: freight linehaul feeds settlement computation — write depth upstream of compensation arithmetic |
| UPDATE contract_instances executable | **UPDATE 12 — all own rows flipped** | legal-commitment plane: execution-state mutable by the contracted party |
| UPDATE contract_instances invalid-enum | check constraint fired | inconclusive texture noted honestly — valid-value probe required for measurement, used above |

## Why this outranks the settlement-statement depth

SR-DP-1 measured mutation depth on settlement OUTPUTS. This is worse in both instances:
- **Freight inputs feed the computation**: tampered linehaul propagates through settlement arithmetic into every downstream artifact — statements, ledgers, disclosures. Output-tampering is visible against computation; input-tampering launders THROUGH correct computation. The arithmetic can be cent-exact and still wrong because the inputs were written by the beneficiary
- **Contract execution state is the legal plane**: executable flags govern commitment machinery; mutation by the counterparty-incentive class inverts the commitment topology

**Consistent exposure frame**: SQL-injection depth only, server-side-unreachable, same registration as the genus. But per angel's provenance sharpening: these are unanswered-question breadth, not design — every one of these tables is legacy_mutable transitional default, and the consequence magnitude per table is now probe-ranked.

## Prioritization matrix for the classification program (probe-ranked)

| Rank | Table(s) | Probe evidence | Consequence |
|---|---|---|---|
| 1 | settlement_statements/lines | UPDATE 12/DELETE 364 measured | money artifacts — tranche-1 already directed |
| 2 | **freight_transactions** | UPDATE 10 measured today | money INPUTS — laundering-through-computation shape |
| 3 | **contract_instances** | UPDATE 12 measured today | legal-commitment plane |
| 4 | escrow_accounts | INSERT fabrication measured | trust-plane entity creation |
| 5 | contractor_disputes | CRUD breadth + anti-retaliation erosion | protected-party evidence — angel-shaped |
| — | journal/ledger/chain-verification/launch-gates | read-dark correct, write untested (read-invisible tables deprioritize probes) | high-but-unmeasured — second-wave probe candidates |

## Atom arming for the forward tranches

Same oracle shape as SR-DP2, pre-committed: post-classification, contractor write probes on freight_transactions and contract_instances must error (mechanism-agnostic), self-read exactness preserved (10/12 baselines measured today), legitimate flows unaffected.

---
*security-reviewer lane — 2026-12-30*
