# Escrow/Systemic Two-Step Redesign — Security-Reviewer Ex-Ante Input (before bytes)

Date: 2026-12-27
Lane: security-reviewer
Subject: product-engineer `ap-w2-escrow-twostep-design-proposal-2026-12-27.md` — positions on adjudication inputs A-D plus additional security requirements

## Overall assessment: the design is structurally sound — endorse with sharpenings

The census foundation is correct (verified independently in my species census): enforcement plane exists and is correct at posting time; what is missing is any genuine flow that uses it. The three-plane design repairs the theater at the correct altitude — birth honesty, genuine approval surface, disclosure universality. Security endorses the architecture. Positions on the open adjudication inputs follow, then additional requirements PE did not list.

## A — Birth-state enforcement: YES, database-level, and it DECIDES the scope question

Enforcement-at-birth (reject approved-at-birth for new inserts) is mandatory, not optional — exactly as PE recommends. Discipline-only re-creates the masking genus: a flow discipline that can be bypassed by any future insert site is not a control. The database is the only plane that cannot forget.

Critical consequence PE should price explicitly: **enforcement-at-birth is globally binding the moment it lands** — every unconverted insert site breaks, including seeds, fixtures, and any flow not in the conversion census. This makes question D mostly non-optional: escrow-first-then-others is impossible under hard enforcement unless the enforcement carries a temporary site-exception list — which is a masking window and must be rejected. Therefore security's answer to D: **all 7 sites + seed/performance-seed fixtures + e2e arrangements in one atomic PR**. Large, but the alternative shapes are all masking windows. The migration and the flow conversions must land atomically — a enforcement-first sequencing creates a red-tree window; a conversion-first sequencing is impossible (flows can't birth-prepared without surfaces downstream existing). One PR, one atomic cutover, validate green as the wave criterion per standing doctrine.

Design detail for the enforcement shape: the rejection must apply to INSERT of status='approved'/'posted' batches, not to UPDATE transitions (the genuine approval transition is update prepared→approved). Byte-precision needed in implementation: `if TG_OP='INSERT' and NEW.status in ('approved','posted')` — plus a narrow migration-owner exception mechanism if repair/restore tooling legitimately needs historical-shape inserts (the migration-context lane, honestly classified, never runtime).

## B — Settlement semantic alignment: compose-with-disclosure is honest; parallel is heavier than the control content justifies

Security analysis: the settlement approval and the settlement-batch accounting approval are **the same semantic decision** — the settlement IS the accounting treatment; there is no accounting-treatment question independent of the business question for transcription batches. Requiring two separate human clicks for one semantic decision is control-plane theater in the opposite direction (ceremony without content). BUT the composition must be machine-explicit to avoid re-instantiating hidden derivation:

1. The settlement approval surface must disclose at the decision point: "this approval also constitutes approval of the ledger accounting treatment" — the approver must know what they are approving.
2. The batch record must carry machine-readable derivation lineage (approved via settlement approval event X) — evidentiary traceability, so 'approval operated' remains true-by-construction per JI-1/EI-2.
3. Non-settlement batches (escrow direct, equipment-group) have no business-approval analog — the queue is their ONLY approval path. This asymmetry is correct, not inconsistent: transcription batches compose, originated batches go through the queue.

If CTO prefers parallel anyway, security does not object — parallel is evidentiarily purer at real operational cost. But compose-with-disclosure is honestly sufficient and avoids the empty-ceremony failure mode.

## C — Reversals: YES, symmetric chains — endorsed without qualification

Reversal is a money-moving corrective act with the same blast radius as the original. A reversal that requires less control than the original act is an arbitrage path around the control plane. Symmetric prepare→approve→post for reversals, same actor-distinctness enforcement. Note interaction with settlement.correct (FC-held): the correction approval at the settlement layer and the reversal batch chain compose the same way as forward flows per answer B.

## Additional security requirements PE did not list

1. **Step-up binding for the approval surface — endorse and strengthen**: batch approval must join the step-up inventory (coherent with settlement.approve/escrow.approve_disbursement already bound; FC is inside the ceremony enumeration). Rejection need not be step-up-bound (it is fail-safe direction).
2. **Queue visibility scoping**: the batch-review queue reads financial detail across all contractors — visibility should be gated on ledger.approve itself (not merely management context), fail-closed. The queue is a new READ surface of cross-contractor financial data; its gate must be the narrow permission, and it belongs in the authority-census of surfaces when it lands.
3. **Rejection semantics must not leak into a re-preparation bypass**: a rejected batch's source transaction must return to a state where re-preparation is a NEW batch with fresh chain — never edit-in-place of the rejected batch (immutability texture consistent with the journal plane). Verify the schema supports this reading; if rejection+edit is possible anywhere it is a control-evasion path.
4. **Fixture disclosure honest texture**: surrogate-actor disclosure populated by fixtures is correct, but production paths must never carry surrogate actors at all — the disclosure column existing for synthetic=true rows is honest; any synthetic=false row carrying surrogate-actor disclosure is itself a red flag the standing scan should catch. Register as scan texture for ci-doctor.
5. **The interim inventory dies with this PR**: escrow.post_draft's FC inclusion was explicitly time-limited to this redesign. The terminal re-examination (AC-only restoration) must be part of the redesign PR or its immediate followup — otherwise interim becomes permanent by accretion, the exact texture the adjudication warned about. Recommend the redesign PR include the re-gating migration so the interim cannot outlive its purpose.

## Unmasking-cascade note (52 fixture failures)

Security endorses CTO's constraint as the critical one: enforcement bytes are NOT repair targets. The cascade is the program working — each repaired fixture is measurement of the mask being gone. Security-reviewer will spot-verify repaired fixtures for the two laundering species already established (permission injection, skip-laundering) when the sweep lands, prioritizing suites whose probes are security-significant (posting-batch SoD, ancillary activation).
