# Atlas — validator-v4 schema-input consolidated index: every Track B.1 emission-shape mutation, machine-checkable with line anchors
**Date:** 2026-12-20 · **Lane:** atlas · **Purpose:** validator v4 is pin-cut critical-path (release-tester timing warning). This consolidates every schema-breaking mutation my Track B.1 repairs introduced into ONE machine-checkable index, ground-truthed against current harness bytes (`lane-evidence/atlas/uat-execution/harness/emit-script-evidence.mjs` — line anchors exact at canon tip). Supersedes scattered notes in individual repair docs; those remain the repair-provenance record.
## 1. EG emission layer (structural-capture era — largest delta)
| key | state | exact shape (line-anchored) |
|---|---|---|
| `probe_surface_blocked` | **REMOVED** — zero occurrences in emitter | was keyword-access-verdict; class retired |
| `probe_surface_capture_complete` | NEW (emit:293) | `eq 0` over captureGaps count — capture-integrity semantics, never access verdict |
| `surface_read_access_operational` | NEW (emit:294) | `eq 0` over readAccessViolations — uniform structural-health per access-semantics adjudication: httpStatus 200 + renderComplete + appShellPresent + NOT error-render |
| `contractor_boundary` | **REMOVED** — zero occurrences | keyword-regex class retired (EG-IW2) |
| `contractor_boundary_structural` | NEW (emit:295) | regex `^portalRows=(\d+);dbRows=\1$` — count-correspondence, necessary-not-sufficient, aggregate-scope claims only (arman binding note) |
| `executionBlockedBanner` | **RENAMED** → `executionBlockedDisclosure` | driver-output field (D1 adjudication); consumed at emit:217 |
| `blocking_state_matches` | observed-shape changed (emit:289) | `disclosurePills=N;dbBlockedRows=M` — disclosure inert-corroborating, dbBlockedRows load-bearing |
| evidence objectIds | extended (emit:308) | gains `surfaceStructures` vector + `structuralAccessSemantics`/`disclosureSemantics` label fields carrying adjudicated semantics verbatim |
| NOT_RUN fallback uniformity | evaluation keys present in fallback | emit:204-206 fallback block carries the three new keys — key-set uniform pass/fail/not-run |
## 2. G05/G09 honest naming (single-timepoint measurement vocabulary)
| key | shape |
|---|---|
| `approval_simulation_no_unblock` (G05, emit:374-376) | regex `^reviewDecisionRowsDelta=0;totalRows=(\d+);blockedRows=\1$` — observed `reviewDecisionRowsDelta=N;totalRows=A;blockedRows=B` (FALS-B1 delta-form + rename composed) |
| `blockers_unchanged_unless_lifecycle_changed` (G09, emit:416-417) | regex `^totalRows=(\d+);blockedRows=\1$` — observed `totalRows=A;blockedRows=B` |
| `blockedBefore`/`blockedAfter` tokens | zero occurrences in G05/G09 observed construction — keys unchanged (validator-coupled), tokens renamed |
## 3. G13 baseline-preserving transform (delta semantics)
| key | shape |
|---|---|
| `inactive_write_denied` (emit:454-458) | `eq` against literal `consentDelta=0;errorVisible=true` — observed `consentDelta=N;errorVisible=bool`; delta semantics, never bare post-count |
## 4. G14 null-encoding disambiguation (driver-output layer)
Driver `exec-g14-v2.mjs` probe records carry explicit capture-state enums: `probeOutcome` ∈ {`measured-empty`, `measured-nonempty`, `capture-unavailable-spawn-failure`} (driver:51-52) and `absenceProofState` trinity incl `not-attempted-precondition-absent` (driver:77, emitted driver:104). **Consumption boundary stated exactly**: the `g14_cross_reference` observed string (emit:302-304) composes the measurement booleans (`rejected/exactError/absenceProof/absentGateControl/errorClass`) — capture-state enums are evidence-record disambiguation fields in driver output, not assertion-regex tokens. v4 must not expect them inside the cross-reference regex; they are raw-evidence-layer fields for per-probe audit.
## 5. What did NOT change (negative space, equally binding)
- `g14_cross_reference` remains one assertion PER canon-class probe-fragment per script — the per-class emission multiplicity the v4 validator must CHECK distinctly (release-tester part-2 observation). Assertion keys across the non-EG surface are untouched by Track B.1.
- Zero keyword-classification residue anywhere in drivers — arman machine-verified; v4 should never reintroduce keyword-keyed expectations.
## 6. Verification offer
This lane will re-execute fixture controls against any v4 candidate pairing table on request — the self-test fixtures already encode every shape above and discriminate mutations in both directions.
