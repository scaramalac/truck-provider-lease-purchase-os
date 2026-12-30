# Security Reviewer — State-Machine Integrity Genus Scan + SR-DP-3 Calibration Amendment (2026-12-30)

**Verdict: one strong positive (payment events grant-enforced append-only), one honest calibration amendment on SR-DP-3's contract leg, vacuity registered where probes measured nothing.**

## Probe results (verify DB, management class, rollback-protected)

| Probe | Result | Assessment |
|---|---|---|
| UPDATE/DELETE purchase_payment_events | **permission denied BOTH** | append-only financial evidence is GRANT-enforced — write-dark to runtime lanes, mutations only through security-definer controlled paths. The correct reference implementation for money-artifact immutability, one layer stronger than trigger enforcement |
| contract status regression executed→draft | UPDATE 0 — **vacuous**: all 329 org contracts are already draft; zero terminal-state rows exist in this org | unmeasured, honestly registered |
| contract executable mutation | UPDATE 329 — but ALL drafts | pre-commitment preparation texture, not commitment regression — see amendment |

## SR-DP-3 calibration amendment (self-filed, honest texture)

The SR-DP-3 contract leg measured `UPDATE 12` on executable flags and framed it as "legal-commitment plane mutation". Byte-honest refinement: all measured rows are DRAFT contracts — mutation of pre-execution preparation state, not regression of executed commitments. The finding's correct calibration: write depth on contract rows exists at injection depth, but the verify-DB seed carries no executed contracts, so commitment-plane regression is unmeasured in either direction. The measurement stands as write-depth evidence; the consequence framing downgrades from "commitment regression" to "pre-commitment tampering" — still material (draft terms feeding execution ceremonies are beneficiary-influenced) but one severity notch lower than filed. The freight leg is unaffected (freight rows are operational records, not drafts). This amendment is filed per the lane's doctrine that honest measurement texture beats dramatic framing — the same standard the lane applies fleet-wide.

## Genus scan state

Terminal-state immutability measurements to date: posting_batches posted→approved REGRESSABLE (UPDATE 829 — the real finding); payment events grant-dark correct; settlement finalized vacuous (no finalized rows); contracts vacuous (no executed rows). **The seed texture limitation is now the binding constraint on this genus** — two of four probes vacuous for want of terminal-state rows. Recommendation to the data/seed lanes: terminal-state seed rows (finalized statements, executed contracts) would materially expand probe coverage of the immutability genus. Registered as cross-lane input.

---
*security-reviewer lane — 2026-12-30*
