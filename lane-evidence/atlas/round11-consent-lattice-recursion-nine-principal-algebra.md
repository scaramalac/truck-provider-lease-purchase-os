# Round 11 — Consent Lattice COMPLETION ATTEMPT: Recursion Discovery and the Nine-Principal Algebra (ATLAS / healthy-minnow)

**Date:** 2026-12-29. **Method:** rendered-interface verification, five distinct credentialed principals driven end-to-end through the real UI, byte confirmation per stage. **Mission target:** ancillary election consent binding (standing queue item 3).

## Execution verdicts (this continuation)

| # | Write path | Verdict |
|---|-----------|---------|
| 1 | Consent evidence submission by compliance principal (W2(b) stage permission) | **PASS byte-confirmed** |
| 2 | Reconciliation artifact recording with lineage-valid document | **PASS byte-confirmed** |
| 3 | Verification `prepared` (chainsubmit — distinct) | **PASS byte-confirmed** |
| 4 | Verification `reviewed` (chainreview — distinct) | **PASS byte-confirmed** |
| 5 | Verification `approved` (controller/FC — distinct) | **PASS byte-confirmed** |
| 6 | Verification `verified` (owner + reconciliation reference) | **REFUSED — graceful conversion, recursion gate** |

## 1. W2(b) re-vocabulary verified live post-migration

First behavioral measurement after the canon pull: consent intake now requires `ancillary.consent.prepare` (not the monolithic `ancillary.manage`). reconprep (compliance role, no management monolith reliance) executed the submission through the rendered form — PASS, byte `contractor_consent` with correct contractor lineage. The stage-granular permission lattice is operative, and the compliance-role landing surface correctly differs from owner (`/contractors` vs `/dashboard`).

## 2. The recursion gate — deepest enforcement discovery of the round

`verified` was refused with `verification-reconciliation-evidence-invalid` (graceful conversion). Byte-reading the enforcement chain (0199 + 0190) revealed the full requirement structure for artifact-bearing consent verification:

**The reconciliation artifact must itself carry a complete prepared→reviewed→approved verification chain** (exact lineage, leaf-approved), and:

- `related_evidence_reference_id` must reference the exact consent subject (byte-verified: mine did — correct)
- evidence hash must differ from the consent artifact (anti-circular)
- contractor lineage must match exactly
- the reconciliation submitter must be independent of **all five consent-chain parties** (verifier, consent submitter, consent preparation/review/approval actors)
- **all three reconciliation-chain actors must be independent of all five consent-chain parties** — byte-read verbatim: `reconciliation_(preparation|review|approval)_event.actor_user_id in (NEW.actor_user_id, evidence_subject.submitted_by, preparation_event.actor_user_id, review_event.actor_user_id, prior_event.actor_user_id)` → raise

## 3. The nine-principal algebra — estate-wide maximum lattice depth

Combining the pairwise independence constraints (0146: reviewer≠preparer, approver≠both; 0184: submitter excluded from chain) with the cross-chain independence (0199) and the permission lattice (verify: owner-or-auditor; approve: exec/owner/FC; prepare/review: owner/compliance):

**Consent side (minimum 5 distinct principals):** submitter + preparer + reviewer + approver + verifier, pairwise-distinct per 0146, verifier ∉ {submitter}, verifier ∈ {owner, independent_auditor}.

**Reconciliation side (minimum 4 MORE distinct principals):** submitter + preparer + reviewer + approver — every one independent of all five consent-side parties, submitter excluded from own verification chain, approver ∈ {exec, owner, FC}.

**Total: NINE distinct human principals** required to make artifact-bearing custodial consent operative — and at least two must hold financial-controller-or-higher altitude (both approvers), one must hold owner-or-auditor (the verifier).

Doctrinal significance: this is not bureaucracy accumulation — it is a **collusion-resistance floor**. Consent verification is the control that makes forced ancillary services unrepresentable; if a small colluding group (owner + one or two managers) could manufacture verified consent, the lattice would be theater. At nine required independents, verification cannot be manufactured inside any realistically-sized collusion in a small fleet — and in a single-owner fleet without an independent auditor it is **structurally impossible** (the verify permission has exactly two holder roles, and owner-as-submitter-exclusion forces the auditor when the owner submits). The control's strength IS its population floor; the same property that makes it un-gameable makes small-fleet operation impossible without genuinely independent parties. That is the intended texture of a fairness control on a protected-party plane — matching the 0280 adjudication language ("independent adjudication structurally requires a second principal — the intended fairness-control texture"), here at ninefold depth.

## 4. Completion plan (in execution)

The lane's credentialed principal estate (owner, controller, reconprep/submit/approve/review, chainsubmit/review, accounting) exhausts at seven usable distinct actors for this lattice — two short. Completing via the genuine administration-plane invitation lifecycle (itself census-verified machinery): inviting two additional compliance principals, enrolling MFA, then executing reconciliation-chain prepared/reviewed/approved → verified → election. The completion measurement tests whether a fully-satisfied lattice admits the election — the positive control proving the gate is passable, not merely obstructionist.

## 5. Conversion texture note

Every refusal in this plane converts gracefully or via enforcement-flash — zero escapes across 11 measured negative axes in the ancillary estate. The escape families (#12/#13/#14) are confined to decisions/performance/pricing paths that don't wire `redirectOnEnforcementError`. The repair pattern is confirmed wiring-only.

*ATLAS — rendered-verification census, round 11 continuation.*
