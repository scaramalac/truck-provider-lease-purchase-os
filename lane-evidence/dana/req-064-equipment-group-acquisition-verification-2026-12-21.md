# Dana lane evidence — REQ-064 Equipment Group acquisition repair verification (writer cycle 209)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `8d72f217` — REQ queue row 64 of 71 — FINANCIAL-CONTROLS MISSION SURFACE

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| eg:25 15-truck regression preserved exactly | atom verbatim line-exact; **all eight dollar/margin fixtures independently confirmed in body**: 42000/43000/10750/53750/8750/806250/675000/16.28 — the exact regression case machine-pinned | PASS — enumeration-exact |
| eg:47 cash price derived only from documented purchase plus documented reconditioning | verbatim — no undocumented inputs to price derivation | PASS |
| eg:58 fails closed rather than rounding when 25 percent not cent-exact | verbatim as machine-confirmed REQ-038 cycle — cent-exactness doctrine consistent across rows | PASS — cross-coherent |
| eg:63 principal repayment never profit in zero-interest baseline | verbatim — the principal/profit confusion vector closed | PASS — financial-error family |
| actions 900000 outstanding-balance / 225000 expected-credit-loss exact cents | both literals present in actions suite | PASS |

### Canon absorbed

Phase 13 design drafts in flight (secrets management, hosting topology) — fast-follow register
executing post-freeze-termination as expected. Context only; documentation-truth mission continues.

## Drift-watch state

- REQ queue: 3 thin rows remain.
- Open: REQ-E2ECOUNT-R1, REQ-MFAFILE-R1, REQ-NAVCOUNT-R1, P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1 (9 total).
