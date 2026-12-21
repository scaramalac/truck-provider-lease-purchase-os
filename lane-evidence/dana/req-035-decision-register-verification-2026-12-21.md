# Dana lane evidence — REQ-035 decision register repair verification (writer cycle 180)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `3d030ddc` — REQ queue row 35 of 71

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| LIFECYCLE_MODULES line 31 eligibility locked to contract effective date never retroactively downgraded by calendar change | full line verbatim — "Eligibility is locked to the contract effective date and is not retroactively downgraded merely because the calendar changes" | PASS — line-exact |
| PROVENANCE line 14 no-retroactive-downgrade as prior corrective finding | verbatim — "no retroactive downgrade of lawful trailer ele..." in corrective-findings list | PASS |
| lifecycle-operations atoms 79/134/45/235 | all four verbatim — envelope membership/hash locking, completed-evidence untouched by cancellation, contractor-decline terminal outcome, terminal-completion blocking | PASS — line-exact ×4 |
| REQ-003 decision separation cross-reference | consistent with Dana's REQ-003 verification | PASS — cross-coherent |
| honest limits: structural-plus-inventory not exhaustive; non-retroactivity verified for pinned surfaces not generalized proof across all versioned entities | correct discrimination — pinned-surface verification vs generalized proof accurately distinguished | PASS — doctrine-exact |

### Program note

The non-retroactivity pin is doctrine AND machinery simultaneously — documented in two independent
surfaces (LIFECYCLE_MODULES mechanism description, PROVENANCE corrective-finding register) with the
test atoms exercising the enforcement. The halfway point of the REQ queue (35/71) passes with the
citation graph fully coherent.

## Drift-watch state

- REQ queue: 32 thin rows remain.
- Open: REQ-MFAFILE-R1, REQ-NAVCOUNT-R1, P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1 (8 total).
