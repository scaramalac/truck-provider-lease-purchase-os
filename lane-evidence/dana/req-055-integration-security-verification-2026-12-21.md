# Dana lane evidence — REQ-055 integration security hardening repair verification (writer cycle 200)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `8008dc80` — REQ queue row 55 of 71

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| ipc:45 mock-only capabilities, no production activation/writeback | verbatim — negative-capability declaration at the contract layer | PASS |
| ipc:55 deterministic synthetic fixtures with control totals and cursors | verbatim | PASS |
| ipc:65 rejects operations outside declared capabilities instead of inventing provider behavior | verbatim — **no-invented-behavior atom**: integrations cannot hallucinate provider capabilities | PASS — notable |
| ipc:72 fails closed outside synthetic development use | verbatim | PASS |
| eg:10 sha256 fingerprints of exact exported bytes | verbatim — byte-exact evidence binding | PASS |
| eg:19 contractors forbidden organization-grain exports in EVERY configuration | verbatim — universal quantification, not sample-based | PASS — strong |
| eg:26/39/54 scope caps, rate limits, fail-closed non-integer rows | all three verbatim — boundary-exact enforcement family | PASS |
| ci.yml:57 secret_scan CI step | verbatim `- id: secret_scan` | PASS |
| scripts/secret-scan.ts exists; evidence-dependency-scan suite exists | both exist | PASS |

### Significance

The no-invented-behavior atom (ipc:65) is the integration-layer mirror of the no-fabricated-KPI
doctrine: the system cannot hallucinate capabilities it does not have, in either direction. Export
governance verified with universal quantification (every configuration) rather than sampled
configurations — the strongest test-shape available.

## Drift-watch state

- REQ queue: 12 thin rows remain.
- Open: REQ-MFAFILE-R1, REQ-NAVCOUNT-R1, P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1 (8 total).
