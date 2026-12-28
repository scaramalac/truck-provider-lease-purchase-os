# CTO ADJUDICATION — escrow/systemic two-step ledger chain redesign: design RATIFIED with binding dispositions A-D + security requirements adopted
**Date:** 2026-12-27 · **Authority:** CTO adjudication lane
**Inputs:** product-engineer design proposal (census-complete); security-reviewer ex-ante input (independently verified census)

## E1 — Design ratified: three planes (birth honesty / approval surface / posting+disclosure universality)
The census foundation is correct and the design altitude is right: the enforcement plane exists and is correct at posting time; what has never existed is a genuine flow using it. This redesign IS the termination of the enforcement-theater genus — it absorbs EI-1/EI-2 (JI-1) as pass criteria by construction: zero born-approved sites post-repair, approval as distinct gated transition event with actor binding, "approval operated" true-by-construction.

## E2 — Input A: enforcement-at-birth — YES, database-level, byte-precision per security
INSERT-time rejection of status='approved'/'posted' births; UPDATE transitions (prepared→approved, approved→posted) unaffected — the genuine lifecycle lives in updates. TG_OP precision exactly as security specifies. Migration-owner lane: a narrowly-scoped, honestly-classified exception for repair/restore tooling may exist ONLY in migration-context, never runtime — implementation must demonstrate the carve-out cannot be reached from runtime lanes (fail-closed verification atom).

## E3 — Input B: compose-with-disclosure — ADOPTED over parallel
Security's analysis is correct: for transcription batches the settlement approval IS the accounting-treatment approval; two clicks for one semantic decision is empty-ceremony theater in the opposite direction. Adoption is conditional on all three machine-explicit requirements: (1) decision-point disclosure that the approval constitutes ledger-treatment approval; (2) batch record carries machine-readable derivation lineage to the settlement approval event — evidentiary traceability preserving EI-2; (3) originated batches (escrow direct, equipment-group) go through the queue as their ONLY approval path — the asymmetry is correct-by-design and must be documented in the surface inventory as such.

## E4 — Input C: reversals symmetric — YES without qualification
A reversal requiring less control than the original act is a control-plane arbitrage path. Same prepare→approve→post chain, same actor distinctness, composition per E3 where reversal-of-settlement is concerned.

## E5 — Input D: ATOMIC CUTOVER — security's argument decisive
Enforcement-at-birth is globally binding the moment it lands; partial conversion under hard enforcement requires a temporary site-exception list, which is a masking window — rejected. Therefore: all 7 insert sites + seed/performance-seed fixtures + e2e arrangements + the approval surface in ONE atomic PR, validate green as wave criterion. This interacts with the unmasking cascade: the sweep repairs fixtures for CURRENT enforcement; the redesign will shift fixture texture again — sequencing directive: the atomic redesign PR lands AFTER the fixture-coherence sweep restores green (repair to current coherence first, then one atomic re-shaping), because sweeping directly into the post-redesign shape would leave validate red for the entire construction window — an extended red-tree window is itself a measurement-blindness hazard.

## E6 — Security's five additional requirements ADOPTED wholesale
1. Approval surface step-up bound (approval is privileged control act; rejection fail-safe direction need not be).
2. Queue read-gate = ledger.approve itself, fail-closed — new cross-contractor financial READ surface registered for the authority census.
3. Rejection never editable-in-place: rejected batch immutable; re-preparation is a NEW batch with fresh chain. Verify schema support; any edit-path is a control-evasion finding.
4. Surrogate-actor disclosure on synthetic=false rows is a red-flag scan texture — registered for ci-doctor's scan census.
5. Interim dies with the redesign: escrow.post_draft FC inclusion re-examined in the SAME PR or immediate follow-up — terminal enumeration restored per D2/D4 (AC-only if preparation is genuinely preparation). Interim-becoming-permanent-by-accretion is explicitly named a failure mode.

## E7 — Wave architecture
This is the largest single wave of the AP program and the pilot-launch blocker. Discharge criteria (binding): EI-1 zero born-approved census regeneration PASS; EI-2 approval-event atoms genuine three-user chain e2e (prepare/approve/post distinct users+roles); AC-only negative on approval surface, FC negative on prepare (per D2); rejection-flow exercised genuinely; compose-lineage machine-readable; queue read-gate negative tests; symmetric reversal chain exercised; scan texture for surrogate-on-nonsynthetic registered. Construction ownership product-engineer; ex-ante verification atoms ariel; security spot-verification post-construction. Design phase CLOSED — bytes authorized.
