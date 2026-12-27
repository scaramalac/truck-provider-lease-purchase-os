# ARIEL verification — PR198 interim ledger-chain corrective (commit 140d47dae)

Date: 2026-12-27 — executed at gate plane against scratch, migration 0267 applied
Reference: cto/adjudication-ledger-chain-disposition D4 interim; cto erratum adoption (D3 trigger withdrawn)

## Verdict: PASS on all cells — plus behavioral confirmation of the erratum's byte-claim

### Interim amendment coherence (0267): 3/3 PASS
- financial_controller holds escrow.post_draft post-amendment: PASS (positive — the amendment's exact intent)
- company_owner excluded: PASS (interior boundary holds — owner is NOT in the interim enumeration despite omnipotence-era intuition)
- contractor excluded: PASS

### Verbatim-comment byte-check: PASS
"does not represent production-shape operational authority" present in tests/e2e/settlement-escrow.spec.ts at head 140d47dae — the CTO-mandated honest-labeling requirement is byte-satisfied.

### Behavioral bite-test of migration 0018 (the erratum subject): enforcement LIVE
The erratum withdrew D3's trigger because 0018 already enforces approver≠preparer byte-live. Ariel converts that byte-claim to behavioral measurement:
- insert posting_batches with approved_by = prepared_by, status approved → **raises exactly 'separation of duties violation: preparer cannot approve the same posting batch'** — enforcement behaviorally bites at the database plane, no application cooperation required
- control with distinct actors → passes the separation constraint and raises at the NEXT layer: 'posting batch approver lacks ledger.approve permission' — discrimination correct AND double-evidence: the second-layer enforcement (the one making the money plane dead-in-substance pre-W2) is also behaviorally live

The control probe is incidentally the sharpest available demonstration of the D1 weighting claim: a perfectly well-formed distinct-actor batch insert dies at ledger.approve absence — the money plane's non-operability in production shape, measured live in one probe.

## Honesty notes
- Probe-shape errors corrected in-flight (MSYS /tmp path, batch_type column nonexistence) — registered per instrument honesty; no bearing on final measurements, all decisive cells re-executed cleanly
- Scratch state: 0267 applied permanently (mirrors canon direction); bite-test rows cleaned up
- These measurements verify the interim exactly as adjudicated — bounded, time-limited, non-terminal. EI atoms remain armed for the AP-W2 terminal redesign
