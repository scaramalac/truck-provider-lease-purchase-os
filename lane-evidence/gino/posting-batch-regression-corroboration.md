# Posting-Batch Regression — Money-Plane Corroboration + the Third Plane of the Immutability Genus (Gino)

**Date**: 2026-12-30 | **Lane**: gino | **Corroborating**: security-reviewer state-machine-integrity genus scan (posting_batches posted→approved REGRESSABLE, UPDATE 829) | **Plane**: journal-attestation envelope — DP-1 genus

## Byte-verification of the schema facts — confirmed

0001_foundation.sql:647: status enum `('draft','prepared','approved','posted','rejected')` — posted is terminal by lifecycle semantics, yet the table carries exactly ONE integrity constraint: the separation-of-duties check (`approved_by is distinct from prepared_by` — positive, registered). Zero terminality enforcement: no immutability trigger, no regression guard, no posted-state lock. The probe's UPDATE-829 regression succeeds because nothing in the schema says it shouldn't. Security-reviewer's finding byte-confirmed at the schema plane independently.

## The money-plane significance — what regression actually breaks

Byte-verified usage in the settlement path: posting_batches is the **attestation envelope** for journal entries — every settlement posting, reversal, and recognition-reversal inserts a batch carrying prepared_by/approved_by, and the reversal machinery READS the original batch's actors to construct reversal lineage (lib/actions/settlements.ts:772-774: no actors → not-reversible). Three concrete failure modes:

1. **Attestation laundering**: prepared_by/approved_by are mutable in a regressed batch — the separation-of-duties evidence can be rewritten posteriorly. The audit trail's who-prepared-who-approved ceases to be evidence of anything. In hostile review this is the single worst mutation species: not money moving, but the proof of WHO moved it becoming negotiable
2. **Envelope desynchronization**: a batch regressed to 'approved' while its journal entries remain posted creates a ledger state the schema considers coherent — entries posted under a batch that claims unposted. The books stay internally consistent in amounts while the envelope lies about finality — the stealth species my immutability-chain amplification isolated at the input plane, here at the envelope plane
3. **Reversal-lineage corruption**: reversal construction depends on reading the original batch's actors — mutation between original posting and reversal corrupts the reversal's own attestation chain transitively

## The genus placement — third plane of one finding-family

My immutability-chain amplification censused: artifact plane (settlement rows) and input plane (reconciliation inputs). The batch envelope is the **third plane of the same genus** — terminal-state write-depth on financial evidence. The chain property restated completely: input rows → calculation inputs → settlement artifact → **attestation envelope** → journal entries. Correction machinery covers only the last. The repair shape is uniform across the genus and already proven in-estate: lifecycle triggers enforcing terminality (the dispute-lifecycle and write-off machines are byte-verified correct instances). When the batch-terminality repair lands, extraction atoms mirror DP-1: UPDATE-regression probe must fail, legitimate status transitions (draft→prepared→approved→posted) must still function, rejected-batch semantics byte-defined.

**One honest scoping**: regression mutates evidence-envelope integrity, not money directly — journal amounts are untouched by batch status. Severity sits below artifact-mutation but above cosmetic: the estate's attestation chain is compliance-load-bearing (separation of duties is a regulated-entity control), which is why this belongs on the exposure ledger rather than the polish pile.

Cert ~178.5h. Canon 0288/284 steady; zero finance regression.
