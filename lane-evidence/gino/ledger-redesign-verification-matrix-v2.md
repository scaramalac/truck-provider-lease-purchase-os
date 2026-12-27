# Ledger Redesign — Consolidated Verification Matrix v2 (oracle consolidation, pre-construction)

**Lane**: gino · **Date**: 2026-12-28 · **Supersedes/consolidates**: ledger-redesign-precommitted-oracle (5261cf3aa) + reversal-chain R5a-d amendment (9e398a11d) + T1-T5 attribution dispositions + W-series enumeration outcomes
**Status**: BLIND consolidated oracle — construction bytes do not yet exist. When the atomic redesign PR lands, verification executes against this matrix; every atom traceable to a binding adjudication.

## A. Composition-arithmetic non-regression (unchanged from v1 R1)
Origination/payment journal shapes byte-invariant; balance invariants; purchase-payments.ts:47 caller enforcement; enforce_journal_balance trigger semantics. Any drift = REGRESSION regardless of approval-path correctness.

## B. Birth honesty (v1 R2 + T-series refinement)
B1. Zero INSERT births approved/posted in finance paths; DB INSERT-time rejection with TG_OP precision.
B2. **posted_by schema amendment REQUIRED** (T2): batch-level posting-transition actor must be representable; journal_entries.posted_by honest-population byte-check (existing-but-dishonestly-populated worse than absent — viktor refinement).
B3. Attribution semantics honest (T1): batch actor columns either record genuine batch-level acts OR are semantically presented as ORIGINATION LINEAGE — naming/presentation reading as "this human prepared/approved THIS BATCH" under compose = fabrication.

## C. Queue-mediated approval (v1 R3 + T1 compose conditions)
C1. Equipment/escrow originated batches through queue as ONLY approval path; no direct-post shortcut survives.
C2. Compose-with-disclosure three conditions machine-explicit (E3): decision-point disclosure at settlement approval; machine-readable derivation lineage (queryable reference, not prose); asymmetry documented in surface inventory.
C3. TS-8(a) disclosure adequacy is the truth-condition of attribution (T1 inversion): compose attribution is TRUE only if the approval-act disclosure meets compliance's four conditions.

## D. Reversal truthfulness + operability (R3/R5a-d + T3)
D1. Same prepare→approve→post distinctness; NO weakening (R3 anti-dilution — automatic FAIL standing constant).
D2. **Operability**: reversal executable through correct composition (FC corrects/initiates, AC posts). Dead-at-no-principal = FAIL regardless of enforcement correctness.
D3. Graceful requirement-surface: refusal renders "a second financial-control principal must post" texture — never crash, never misdirecting permission error.
D4. Session-poster design repudiated: journal poster derives from permission-plane actor selection.
D5. Reversal batches record REVERSING crew as originating actors with derivation lineage to reversed batch; copying original actors forward repudiated (T3).

## E. Error-conversion integrity (R1 + conversion-escape species)
E1. Enforcement refusals in posting/batch/reversal paths never escape conversion as raw APPLICATION ERROR.
E2. P0001 identity preserved through re-wrap chains — error-object identity traced full call chain; conversion verification at chain altitude not conversion-site altitude.

## F. Interim termination + permission hygiene
F1. 0267 escrow.post_draft FC inclusion corrected in same PR or immediate follow-up (E6.5).
F2. Zero inheritance-driven permission inflation: no grants motivated by posting-path failures rather than genuine duty design.
F3. Trigger composition verification: 0023 actor-permission trigger composes correctly with birth-prepared null-approver insertion (null-conditional) and D2-consistent compose actors — the post-reversal T4 reframed question.

## G. Regression continuity
All pinned atoms (scan-001 list) re-verified post-merge; fixture engines F-series grades re-verified zero drift; escrow interest exact-arithmetic untouched.

**Traceability**: A=v1R1 · B=v1R2+T1/T2 · C=v1R3+E3+T1 · D=R5a-d+T3+R3 · E=R1+9e398a11d-atom2 · F=E6.5+inflation-atom+T4-reframed · G=scan-001
