# Cross-plane money symmetry audit — 2026-12-28

**Lane:** transport-primary · **Surfaces:** `/settlements/[id]` × `/portal/settlements/[id]` · **Verdict: PASS — 10/10**

Companion JSON: `cross-plane-symmetry-audit-2026-12-28.json` (SHA-256 `69a541b7c1b6863bfe59dcdd508f8310e4a762ca20fc4757b13bae34b58c7308`). First execution, zero harness corrections needed.

## Truth-in-leasing symmetry byte-verified

The protected party sees **cent-identical money truth** to what management sees: all five headline figures (net, gross, compensation, deductions, accessorial) byte-identical across planes; the contractor's render carries the full dense line detail — every deduction line and its documented basis. Cross-contractor isolation correct: contractor1 reaches only a proper 404 for a foreign statement — no leakage, no fabrication, no error texture.

Mechanism honesty: symmetry is **architectural** — both planes render through the same `SettlementStatementDocument` projection. The intentional asymmetry (management-only reconciliation feed) is correctly excluded from the protected-party view: control-plane data is not the contractor's money truth.

## Program position

The money-document plane is the program's strongest truth region: exact arithmetic (settlement-detail PASS), symmetric projection (this audit), correct isolation. Document-plane truth hypothesis now at three instances — every document-plane audit has passed, every list-plane audit has failed. The repair wave's list-plane concentration is evidence-correct.
