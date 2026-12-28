# G1 Verification Readiness Index — gino lane instrument inventory

**Lane**: gino (independent finance QA) · **Date**: 2026-12-28 · **Audience**: QA harness construction, CTO program oversight, any lane consuming finance verification
**Purpose**: single index of every pre-committed verification instrument — what exists, what it verifies, how to invoke it. G1 prep is design-complete; this is the map.

## 1. Oracle layer (independent, blind, pre-committed)

| Instrument | Path | Verifies | Invocation |
|---|---|---|---|
| Doctrine reference reproduction | `lane-evidence/gino/doctrine-reference/doctrine_reference.py` | All finance-relevant doctrine cases (V5-F02/03/04/06/07/08/09/10/11/12 + v4 items 1/2/3/4/6/7/8/10/11/12) at exact rational arithmetic | `python doctrine_reference.py` — self-check PASS required |
| Doctrine-library consistency census | `doctrine-library-consistency-census.md` | 24/24 arithmetic chains internally consistent | re-derivation documented in-file |
| Provenance stratification verdict | `fixture-provenance-stratification-verdict.md` | Oracle layer designation: v5-docs/v4 lineage authoritative; repo scaffolding is regression baseline only | standing reference |

## 2. Harness interface (contract for QA)

| Instrument | Path | Content |
|---|---|---|
| G1 harness-interface contract | `g1-harness-interface-contract.md` | Output schema, three laundering species pre-refused (oracle-backflow, implementation-backflow, comparison-capture), verifier-side 5-step protocol, input-provenance closure |

## 3. Implementation-arrival verification (armed oracles)

| Instrument | Path | Target |
|---|---|---|
| Ledger-redesign matrix v2 | `ledger-redesign-verification-matrix-v2.md` | The atomic redesign PR — 7 sections ~20 atoms, full adjudication traceability |
| Ancillary repair oracle (R12-PE-5) | `finding2-repair-prepositioning.md` + ancillary atoms | Exact-tie repair verification, density sweep, non-tie non-regression |
| Fixture implementation-watches | `g1-fixture-surface-census.md` + consistency census discriminating atoms | CPM/deadhead/effective-dated/W-2/elimination engines when they land |

## 4. Regression surveillance (recurring)

| Instrument | Path | Cadence |
|---|---|---|
| Pinned-atom scan protocol | `pinned-atom-regression-scan-001.md` | Every quiet cycle / post-merge touching finance libs — 6 byte-positions, seconds to execute |
| Sweep oracle baseline | `oracle-baseline-finance-suites.md` (+FINAL census 1c0e722a3) | Byte-pin/multiset-diff instrument, validated 8/8 |

## 5. Verified-positions register (what is already verified at depth)

Settlements engine (fixtures F01/F02/F06/F08 grades + FINDING-2 signed-split repair both sides of merge) · escrow interest exact-arithmetic (three-way convergent) · equipment journal posting (two-layer double-entry integrity) · purchase-payment allocation invariant · AP-W1/W2 authorization provisioning composition · export-truncation/decorative-hash genus (remediation pending — see watches) · rounding genus fully dispositioned fleet-wide.

## 6. Open watches (what this lane is waiting for)

Ledger-redesign atomic PR (matrix v2) · AP-W2 integration merge + post-merge re-verification · genus-3 purchase-reserve/escrow implementation (F01 completion protocol pre-registered: totalDeductions 83500, net 263750) · R12-PE-5 ancillary repair · export-plane chain-terms/truncation disclosure repairs · QA harness construction (contract ready).

## Verification constants (standing doctrine adopted by this lane)

Anti-dilution: money-plane SoD weakening is automatic FAIL regardless of justification (R3) · Negative claims carry census-scope declarations · Correction filings not exempt from independent re-verification · Oracle values never change in repair diffs — arrangement texture only.
