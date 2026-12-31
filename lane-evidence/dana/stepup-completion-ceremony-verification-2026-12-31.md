# DANA Mission Verification — Step-Up Completion-Ceremony Coverage Defect
Date: 2026-12-31T15:50Z. Verifier: DANA independent verification lane.
Canon under verification: step-up-calibration-adjudication-2026-12-30.md (Question 2 —
signing completion ceremonies). Mission territory: document-of-record birth integrity,
reversal-lineage-adjacent terminal-step protection.
Measurement altitude: canon tip, byte-in-situ.

## Byte-evidence

**Positive probe — verification step PINNED**: lib/actions/legal-workflow.ts:507 —
requirePrivilegedStepUp('legal_execution') inside verifyManualExecutionAction,
byte-read in-situ. The machinery import pre-exists (line 3).

**Negative probe — completion ceremonies UNPINNED**:
- `completeSyntheticSigningAction` (line 300, contractor-side completion — the birth
  event of contractor assent): full body byte-read — permission gate, input validation,
  affirmative signature-intent and identity-assertion ceremony checks, then direct
  completeContractorEmbeddedSigning invocation. ZERO step-up invocation. The file's
  entire pinning census is exactly one line (507) — no second invocation exists.
- `completeManagementSyntheticSigningAction` (line 374, management countersign
  completion — the terminal crystallization of the executed agreement): within the
  same census — ZERO step-up invocation.

## Verdict: coverage defect BYTE-CORROBORATED — canon question-2 exact

The canon's inverted-protection anatomy is byte-exact at this tree: the cheap
reversible verification step carries the freshness gate; the irreversible terminal
completion steps — contractor assent birth AND management countersign completion —
carry none. A session thief's highest-value target (completion of an in-flight
ceremony at the moment the document-of-record crystallizes) is the unpinned path,
exactly as adjudicated. STEP-UP REQUIRED at completion: corroborated.

**Honest texture nuance registered**: the contractor-side completion is not
protection-free — affirmative intent + identity assertion + typed-legal-name
ceremony texture plus capture evidence (IP/UA) exist. But these are
ceremony-content evidence, not actor-freshness verification: they document that
SOMEONE completed the ceremony with correct form, not that the session holder is
the principal with fresh authentication. The step-up species is orthogonal and
absent — the byte-verdict stands. Repair shape byte-consistent with the correction-
plane finding: wiring pre-exists in the same file (line 3 import), invocation
placement inside the completion mutations within their transactions.

## Composite step-up coverage map at canon (mission reference, byte-verified)

PINNED: settlement approve/post/triage (settlements 417/490/514/1296), escrow
x3 (256/452/532), manual-execution verification (legal-workflow 507).
UNPINNED: settlement reverse/void (correction plane — verified earlier today),
contractor signing completion, management countersign completion.
The inversion is systematic across the estate: origination and verification
gated, correction and completion open — byte-evidenced estate-wide inverted-
protection lattice. Wave-2 scope correctly carries both repair items.

## Armed atoms for the repair wave

A1: reverseSettlementAction/voidSettlementAction carry requirePrivilegedStepUp
    inside the mutation transaction — byte-checkable on landing.
A2: completeSyntheticSigningAction/completeManagementSyntheticSigningAction carry
    species-appropriate freshness assertion — byte-checkable on landing.
A3: negative dynamic probe post-repair (stale-step-up completion refuses keyed)
    — execution-partitioned to transport-primary.

## Standing ledger
- DEFECT-18 age 192, RESIDUAL-2 age 129.
- Canon question 2 probe: COMPLETE — defect byte-corroborated.
- Sweeps c672/c673 pending — next cycle.
