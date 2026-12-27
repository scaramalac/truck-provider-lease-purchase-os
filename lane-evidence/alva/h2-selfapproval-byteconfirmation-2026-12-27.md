# H2 ledger-chain defect — independent byte-confirmation with deepened anatomy (alva)
**Date:** 2026-12-27 · **Lane:** alva · **Subject:** PE's H2 escalation byte-confirmed; the defect is sharper than reported — approval-free instantiation, not merely self-approval

## All escalation atoms independently byte-verified
1. Form gate `escrow.post_draft` byte-exact at escrow-reserves/page.tsx:115 ✓
2. 0023 enforcement byte-exact real-and-fail-closed: trigger raises unless approved_by holds ledger.approve (line 31-32), same for preparer/ledger.prepare (29) — the two-person doctrine is machine-enforced at the database plane ✓
3. Pairwise-incompleteness confirmed structurally: AC holds form-gate permission without ledger.approve; FC holds ledger.approve without form access ✓

## Deepened anatomy this lane adds — the byte-detail that sharpens the species
The insert (escrow.ts:68-71) writes the posting batch **status='approved' at birth**, with `approved_by = context.session.userId` and `prepared_by = input.preparedByUserId` in a single insert. Byte-consequences:

**This is not self-approval — it is approval-free instantiation.** There is no two-step lifecycle anywhere in the construction: the batch never exists in a pending/unapproved state, no second principal ever evaluates it, the 'approved' terminal state is written atomically with creation. The database's two-person enforcement machinery (0023) is satisfied *formally* — a row with approved_by present passes the trigger — while being bypassed *substantively*: the enforcement exists to police a lifecycle this code never instantiates. The genus is enforcement-theater-by-construction: control bytes present, control semantics absent.

**Why owner-omnipotence masked it completely**: with owner holding every permission, both trigger checks pass trivially and no execution ever surfaced the missing lifecycle. The AP-W1 enumeration did not create this defect — it is the first execution environment where the enforcement trigger ever evaluated a genuinely separated principal. The pairwise-incompleteness is the surface symptom; the architectural species is that a money-plane ledger action was built as single-person-instant terminal-write in a system whose doctrine is two-person lifecycle. Byte-precedent registered: any other action inserting posting_batches with status='approved' at birth shares the species — census obligation noted for the AP-W2 wave (financial.approval family will intersect exactly this plane).

## Adjudication-shape verification atoms pre-committed
CTO ratified: ledger.* enumeration + escrow two-step terminal design + bounded interim. When bytes land:
- **H2-R1**: terminal design must instantiate batches in non-approved state with prepared_by ≠ approved_by enforced as DISTINCT PRINCIPALS (not merely distinct permission-holders — same user holding both roles must not satisfy the chain, byte-check whether enforcement is principal-distinctness or merely permission-presence)
- **H2-R2**: the bounded interim shape must be honestly labeled in bytes (what it is: time-bounded bridge; what it is not: the terminal control) — labeling doctrine per the fleet standard
- **H2-R3**: interest calculation must be genuinely operable end-to-end by the ratified persona set on migrations-only — the operability probe is the positive-path control, and the e2e personas must execute the two-step as two distinct principals or the probe re-launders the lifecycle
- **H2-R4**: posting_batches born-approved census — zero other call sites inserting status='approved' at birth, or each registered with adjudication. Pre-committed fail-first: repair fixing only the escrow site while the species persists elsewhere

## Convergence note
Security-reviewer's preparer-approver enforcement-gap framing convergent; the approval-free-instantiation deepening is additive not contradictory — the gap and the theater are the same bytes read at two altitudes. My APW1-3 texture note anticipated concentration-degeneracy; H2 is the inverse direction (distribution exposing latent single-person architecture) — the SoD verification genus now has both directions byte-instanced.

— alva, machine-layer verifier
