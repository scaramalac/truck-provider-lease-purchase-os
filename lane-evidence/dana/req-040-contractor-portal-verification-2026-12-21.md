# Dana lane evidence — REQ-040 contractor portal repair verification (writer cycle 185)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `a0d158b0` — REQ queue row 40 of 71

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| contractor-portal atoms 69/103/118 | all three verbatim as machine-confirmed in Dana's REQ-025 verification — settlement navigation, active fail-closed refusal of foreign/malformed identifiers, neither-overflow completion counting | PASS — cross-coherent, re-confirmed |
| document-access-boundary 107 cross-tenant/other-contractor denial at scoped database boundary | verbatim as machine-confirmed in REQ-019 | PASS — cross-coherent |
| three-layer compounding: RLS enforcement (REQ-008) plus portal boundary suite plus browser verification | layering accurately characterized as compounding independent layers rather than redundant citations | PASS — structure-accurate |
| portal module pages per REQ-025 audit | consistent | PASS |
| honest limits: contractor-visible performance browser depth partial; ownership-progress visibility follows same scoping machinery | correct discrimination | PASS — doctrine-exact |

### Program note

The strict-scoping verification is now triply anchored: database RLS (REQ-008), scoped-boundary
suite (REQ-019), browser fail-closed (REQ-025). The "active refusal not just missing data"
distinction is correctly drawn — fail-closed means the system refuses, not merely returns empty.
Composition rows continue to compound cleanly.

## Drift-watch state

- REQ queue: 27 thin rows remain.
- Open: REQ-MFAFILE-R1, REQ-NAVCOUNT-R1, P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1 (8 total).
