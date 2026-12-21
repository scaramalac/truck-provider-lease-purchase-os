# Dana lane evidence — REQ-023 four programs repair verification (writer cycle 168)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `60f53395` — REQ queue row 23 of 71 — FINANCIAL-CONTROLS MISSION SURFACE

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| program_terms code CHECK at 0001:228 enumerates EXACTLY A_OWNER/B_STANDARD/C_NEWER/D_INCLUSIVE | verbatim `code text not null check (code in ('A_OWNER','B_STANDARD','C_NEWER','D_INCLUSIVE'))` — exactly four, a fifth impossible to write | PASS — enumeration-exact, construction-level |
| financial-engine atoms 12/22/34/46 | all four verbatim — per-program profitability baselines, 5/5/5 fleet separation, trailer-inclusive comparison, IFTA/physical-damage separation from government pass-throughs | PASS — line-exact ×4 |
| legal-package/legal-parity suites exist; validate:legal pinned | both exist; pin exact | PASS |
| honest limits: structure-enumeration/immutability verified, legal correctness/completeness of the four programs as drafted awaits counsel; additional-terms coverage is modeling configuration not production contract language | correct two-layer discrimination — mechanical preservation vs legal content judgment exactly scoped | PASS — doctrine-exact |

### Mission significance — financial controls

Tenth database-construction protection surface: the commercial-program enumeration itself is
write-level constrained. The strongest-layer characterization is accurate — a CHECK constraint
enumerating exactly four values is strictly stronger than any test, since tests verify behavior
while the constraint makes violation unwritable. Cross-row coherence with REQ-009's term-mutation
prevention correctly cited rather than duplicated.

## Drift-watch state

- REQ queue: 44 thin rows remain, 23/23 clean.
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
