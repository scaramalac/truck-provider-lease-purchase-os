# Enumeration-Vacuum Wave (0278/0279) — Security-Reviewer Spot-Adjudication of the Complete Assignment Matrix

Date: 2026-12-27
Lane: security-reviewer
Commission: W1/W5-b — spot-adjudicate the complete assignment matrix before landing. Bytes reviewed at pr199-review17; merge has not occurred, adjudication is timely.

## Verdict: PASS-BLOCKED on three cells requiring explicit CTO adjudication — two role canonizations contradict a standing ratification; remainder of matrix verified sound

## PART A — cells verified sound (no objection)

| permission | grants | assessment |
|---|---|---|
| equipment.write | equipment_management | exact per my E2 input |
| equipment.assign | equipment_management+dispatcher | exact — dispatch-adjacent operational, correct |
| equipment.read | 10-role broad incl CO read-preserved, write-excluded | correct per staff-plane separation + owner-invisibility |
| dashboard.executive.read | EX/FC/IA/CO | correct — owner read of own business dashboard |
| operations.kpi.read/manage | read EX/IA/CP/CO; manage CP+EX | correct — manage-implies-read coherence observed |
| governance.read/manage | read EX/CP/LC/IA/CO; manage CP+EX | correct; frozen-register semantics deferred per W3 correctly |
| launch_gate.read | 9-role broad | correct — every plane acting under gate control needs gate visibility |
| decisions.manage | EX/CP/LC | acceptable — operational register, consistent with decisions.legal_resolve LC texture |
| ancillary.manage | equipment_management+accounting+compliance | correct per W2(a) catalog-scope; conservative (no EX) acceptable |
| ancillary re-vocabulary (W2(b)) | consent-evidence enforcement migrates to ancillary.consent.prepare | correct in design — verification requirement below |

## PART B — three cells requiring explicit CTO adjudication BEFORE merge

### B1. system_administrator CANONIZED AND GRANTED — direct contradiction of standing ratification (blocking)

The enumeration ratification adjudication held system_administrator NOT canonized, dead array entries to be stripped in W4 cleanup. 0279 births the role and grants it **integrations.manage + launch_gate.read**. The migration's justification is FK-necessity — but FK-necessity explains the birth, not the GRANTS: the alternative was integrations.manage provisioned to EX/founder-plane roles only. Granting integrations.manage to SA re-creates exactly the special-user-outside-the-enumeration texture the program eliminated — a role whose name asserts rather than describes authority. If integrations administration genuinely requires a platform-altitude holder distinct from EX, that is a NEW adjudicated position requiring explicit ratification amendment, not a construction-time implication. **Recommend: SA grants deleted; integrations.manage → {EX} interim (or {EX,CO} per B3 outcome); SA birth either reverted or left empty-but-born pending W4 (harmless if grantless).**

### B2. maintenance_personnel canonized and granted (0278) — same contradiction, softer texture (blocking-lite)

Same ratification contradiction. The substantive question — who records maintenance events in pilot composition — is genuine: byte-verified consumer is equipment-history recording, and a maintenance-shop-adjacent persona is operationally real. But the correct path was a requested ratification amendment, not FK-driven construction. Texture mitigation: an unheld role is dormant authority, not active risk. **Recommend: explicit adjudication; if canonization is ratified, register pilot-composition guidance for who holds it; if not, maintenance.write → equipment_management.**

### B3. integrations.manage → company_owner — honestly flagged, but landing pre-answer pre-judges phase-40 (blocking)

The migration honestly flags this as PROPOSED. The argument has genuine merit — import/export is data-ingestion operational texture, not attestation, distinguishing it from documents.write. But the owner staff-plane authority question is bundled for phase-40 precisely to avoid piecemeal pre-judgment, and this grant is a piecemeal answer in one plane. The conservative-default doctrine says: exclude pending adjudication — adding later is free, revoking later is corrective-delete cost. **Recommend: CO exclusion until phase-40 or explicit interim adjudication; the datatruck-operational-criticality argument should be tested — if pilot import genuinely requires owner operation TODAY, that is evidence FOR the phase-40 position, and interim {EX} coverage suffices since pilot EX composition is guaranteed.**

## PART C — verification requirements on the re-vocabulary line (W2(b))

The consent-evidence enforcement migration (recordAncillaryConsentEvidenceAction → ancillary.consent.prepare) is an enforcement-site edit — the highest-risk line in the wave. Requirements: (1) byte-verify no OTHER consumer still checks ancillary.manage for consent-chain acts (a residual check would be dead enforcement AND a shadow-gate); (2) ariel's stage-enforcement verification must include the negative: a principal holding ancillary.manage but NOT ancillary.consent.prepare must be refused evidence intake — otherwise the re-vocabulary silently widened evidence intake to the catalog plane. Note equipment_management+accounting holding ancillary.manage post-wave makes this negative genuinely discriminating.

## Process note

The migration bytes are honest — flagged cells are flagged in-place, reasoning documented. The blocking texture here is not concealment but sequencing: adjudication-flagged cells should land after the adjudication answers, not before. The corrective cost is low because nothing is merged; the doctrine cost of letting flagged-proposals merge as faits-accomplis is the wave machinery's credibility.
