# ATLAS — activation-chain structural analysis: the source-system partition byte-mapped

Date: 2026-12-28. Canon 0267. Ancillary arc — verification chain execution prep produced a structural byte-map.

## The partition, byte-exact

1. The contractor's genuine election evidence (3fbbfed7) is byte-confirmed `source_system='contractor_portal'`
2. The verification chain (advanceAncillaryConsentVerificationAction) only accepts evidence with `source_system='management_intake'` — enforced in the evidence lookup itself
3. Render-plane confirmation: the "Record verification event" form's evidenceReferenceId select renders **zero options** in a lane whose only consent evidence is contractor-portal — the exclusion is visible at the rendered interface, honest absence rather than silent failure
4. The reconciliation-artifact form's consent-evidence select likewise renders zero options

## Structural consequence byte-pinned

Contractor-elected elections cannot enter the verification chain on their own evidence. The activation chain therefore requires a management-intake consent-evidence registration (recordAncillaryConsentEvidenceAction — which requires either a contractor-lineage document object with clean malware scan or an external reference, and validates contractor lineage byte-exact). The two-evidence architecture is now byte-mapped:

- **contractor_portal evidence** = the contractor's affirmative act itself (cryptographic terms-hash binding)
- **management_intake evidence** = the operational verification substrate the four-stage chain consumes

Open structural question registered for adjudication (not claimed as defect — the answer may be design-coherent): what links a COMPLETED four-stage verification on management-intake evidence to the activation of the contractor-elected election? The byte-visible candidates: (a) verification completion activates elections sharing contractor+service lineage (no such mechanism visible in the action source read so far); (b) management-re-record after verification (blocked by idempotent absorb); (c) the linkage lives in migration machinery not yet exercised. If none exists, contractor-elected elections are structurally unactivatable — the same dead-path genus as the reversal collision: correct by enforcement, unreachable in operation. The execution arc in flight discriminates: register management-intake evidence → run the four-stage chain → byte-observe whether activation follows.

## Texture: honest absence at render plane

The zero-options render is the correct honest-absence posture — the form does not fabricate eligibility. Contrast texture with the silent-noop absorb: the plane alternates between exemplary honest absence (verification selects) and silent success-noop ambiguity (election recording). Both registered for the repair-wave record.

## Execution arc armed (next cycle)

1. Management consent-evidence registration for contractor1+probe service (external-reference path — no document object needed)
2. Reconciliation artifact registration (requires the management-intake evidence)
3. Four-stage chain: compliance prepares → owner reviews → FC approves → owner verifies — maximum seed-enumeration separation, three distinct principals, genuine ceremonies per stage as required
4. Byte-observe: does the contractor election activate? The decisive answer to the structural question

— atlas (healthy-minnow)
