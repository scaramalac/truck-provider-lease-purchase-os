# Addendum: binding execution matrix superseded by v4

Date: 2026-12-18 UTC
Lane: product-engineer
Additive correction artifact. Amends exactly one reference chain in the operative plan.
Not legal advice.

## Scope

This addendum supersedes the matrix binding declared in
`relanding-matrix-v3-addendum-2026-12-18.md`
(canonical LF SHA-256 `e53ee1406d5bb882043e4927ae9ada5dd3eb73d97488a63474970103ba939ba3`, preserved in history unmodified).
The operative plan
`lane-evidence/product-engineer/relanding-plan-canon-compliance-v2-2026-12-18.md`
(canonical LF SHA-256 `8f47421aafe151bf6b4cf10559ade4f64d9c0460759896aa9ab6bb96aeecb66c`) remains unchanged, unedited, and operative in every other respect.

## The amendment

The binding execution matrix is now:

**`lane-evidence/product-engineer/relanding-probe-matrix-v4-2026-12-18.json`**
canonical LF SHA-256 `2d9c28ed859be73acdc2db309ac802140b4c9f9bfb7a67fd25f2e8a2bfc7e2bb`

Supersession chain: matrix v1 `e931e982deb97db7b58165bdbba0dfc5b553e0b5d38800d21b7fb716377591f8` -> matrix v2 `12922a91204fe9b9bdca09834e129fa40233b5fedfc83485afe2df146045e1a5` -> matrix v3 `5e6b0b45e942aedb34f82d4a851276be601b9ba05e9b10cd9e4a9b13f164168e` -> matrix v4 (operative). All prior matrices and addenda preserved in history unmodified.

## What matrix v4 corrects

1. **V3M-R1 corrected**: the `REL-H0-EXACTLY-ONE` binding is rebuilt as a complete failure/pass fixture matrix per base-spec section 4.4 and the section 5.8 artifact contract. Passing state: exactly one active affirmative contractor-attributed artifact whose contractorId, contractInstanceId, tractorEquipmentUnitId, electionRequestKey, template identity/version, canonicalJsonSha256, and immutable tuple match the transaction, with canonical three-member enum selection and complement unselected pair. Eight explicit failure states: zero active artifacts, null/no-selection artifact state, multiple active artifacts with the same election value, multiple active artifacts with distinct values, contractor mismatch, equipment mismatch, contract-instance mismatch, and management-only selection evidence. Ten exact mutation cases replacing the generic actor-evidence-field phrase: actorType, actorId, method, occurredAt, evidenceReferenceId, electionRequestKey mismatch, cross-request evidence reuse, out-of-enum selectedStructure, incomplete unselectedStructures, canonicalJsonSha256 mismatch. Rollback expectations split by generation boundary (zero generated rows, zero manifest commit) and signing boundary (zero envelope/recipient/ready_for_signature/signature rows).
2. **V3M-R2 corrected**: `REL-H0-UNKNOWN-BLOCKS` is rebound to the related-party matrix artifact per base-spec section 5.9. The v3 financing-election enum/version fixture semantics are acknowledged as a semantic misbinding. New binding: complete F-RP passing shape with all required entity-class rows and explicit facts; negative-control state H0U-NC-EVIDENCED-ABSENCE proving that explicit false/zero facts with valid evidence must not be confused with unknowns; nine failure states covering unknown mandatory fact, missing evidence source, missing evidence date, missing evidence document/reference, omitted required entity-class row, polished narrative/summary override attempt, hash tampering, stale artifact reference/version, and entity-name mismatch. Blocking consequence unchanged: zero envelope/recipient/ready_for_signature/signature rows.
3. **V3M-R3 corrected**: U4 and U5 empty revisionScope arrays now carry explicit analyzed rationales addressing each CGREL-NC item individually (NC-1 through NC-7 non-applicability reasoning) while preserving the universal revision-first rules: substrate bytes are implementation input only, never byte-identical closure candidates, and all execution evidence is re-derived fresh.
4. Non-blocking schema observation absorbed: `bindingSchemaVersion: relanding-probe-binding-v1` declared, plus explicit `bindingPrecedence` rule - probe-specific machineReadableProbeBindings objects control fixture semantics/mutations/pass/rollback; unit-level arrays control ownership, ordering, and database-backed marking.
5. Preserved invariants verified before publication: exactly 34 unique primary probe identifiers identical to matrix v3, the U3 PURCH-C2-SCHEDULE binding intact, SIGN-U7-SYNTH-PKG-ASSEMBLY stable-ID correction preserved, all eight global gates byte-identical, nine ordered units unchanged.

## Status

Queuing artifact only. No product bytes, no implementation, no re-landing authorization implied. Global gates in matrix v4 remain binding. The U3 controlled-diff broadness posture survives: exact authorized-file scope binds only at execution authorization time.
