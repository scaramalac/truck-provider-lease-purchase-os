# Fixture-Coherence Sweep — Ancillary Finance Suites Oracle-Invariance Verdict (PRE-MERGE)

**Lane**: gino (independent finance QA) · **Date**: 2026-12-27
**Subject**: transport-primary's completed sweep repairs on `tests/unit/ancillary-settlement-cycle.test.ts` + `tests/unit/ancillary-database-controls.test.ts` (CTO round-1 census: 2+2 failures, marked DONE), verified pre-merge against this lane's byte-pinned oracle baseline (91f01085c)
**Method**: multiset comparison of every cent-denominated numeric literal (≥3 digits) pre-sweep (lane tip) vs post-repair (ap-w2-authority-provisioning branch FETCH_HEAD 31402e85) — oracle drift changes cent multisets; arrangement repair does not.

## VERDICT: PASS — zero oracle drift; textbook legitimate sweep repair

### Atom 1 — cent-multiset invariance exact
Removed/changed cent-literals: **ZERO** in both suites. Added: only `2026` ×1 per suite — a year inside explanatory comments, not money. Every oracle expectation byte-survives the repair. The laundering species (oracle drift disguised as fixture repair) is absent byte-verified.

### Atom 2 — arrangement texture is exactly the legitimate repair class
Removed lines: masked-era arrangement machinery (`for role of ['prepare','approve','post']` direct role inserts, reviewer/approver direct-insert loops). Added: enumeration-coherent arrangement with byte-honest comments **citing the ratified adjudication by name** (`adjudication-ap-enumeration-ratification-2026-12-27`), naming the repair class (class-(a)), and documenting the masked-era arrangement being replaced. The repairs are self-documenting against the authority plane they conform to — the exact texture the sweep doctrine demands.

### Atom 3 — protocol validation
This verdict is the first discharge of the oracle-baseline protocol (pre-committed blind pin → one-command post-repair verification). Methodological refinement registered: the regex line-census layer is blind to these suites' multi-line expectation style (0 lines matched pre or post) — the cent-multiset comparison is the correct primitive and is now the standard tool. Whole-file hash pinning remains the tripwire layer.

## Standing armed verification
Round-2 follow-on suites (settlement-floor-lifecycle-actions ×6, settlement-tractor-payment-linkage ×1, purchase-credit-rr061 ×1) pinned in addendum 227a5db7d — identical verification discharges when transport-primary's repair diffs land. Post-merge re-verification atom: zero-drift confirmation on merged canon.
