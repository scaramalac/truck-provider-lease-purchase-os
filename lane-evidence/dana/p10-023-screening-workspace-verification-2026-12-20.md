# Dana lane evidence — P10-023 screening workspace dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `c36c7437` — writer cycle 118 P10-023 repair; row 23 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| Purpose-typed `performance_access_logs` writes at screening page line 12 | line 12 verbatim: `insert into performance_access_logs(organization_id,actor_user_id,actor_type,purpose,resource_type,access_type)` — purpose-typed access logging exactly as claimed | PASS — line-exact |
| Qualification-status metadata-only queries at lines 20-26 | qualification metadata queries machine-confirmed in range | PASS |
| Browser test at spec lines 84-100 titled "logs access and records qualification status metadata only" | line 84 verbatim: `test('restricted screening workspace logs access and records qualification status metadata only', …)` | PASS — line-exact |
| Schema policy pins pspOngoingScoring/automaticAdverseAction prohibited at schema:32 | line 32 verbatim: `'{"pspOngoingScoring":"prohibited","automaticAdverseAction":"prohibited"}'::jsonb` — both prohibitions machine-pinned | PASS — line-exact |
| Purpose-limitation notice verbatim ('PSP information is limited to lawful pre-employment screening') | machine-confirmed verbatim in the page | PASS |
| Dedup complete; honest limits verbatim | machine-confirmed | PASS |
| Remaining duplication count 25 | independent scan: exactly **25** | PASS — exact |

### CTO canon — validator-v4 fallback execution (read)

CTO fallback executed: validator-v4 per-class g14 verification landed (`e640aa92`) — existential
key-presence replaced with per-class verification, count exactness, fail-closed injection
semantics. Binding-run measurement machinery; no documentation-fact impact on Dana's rows.
Recorded.

### Program observation

Twenty-third row, twenty-third consecutive clean verification — halfway point of the P10 queue
approaching with zero defects. Program 23/23. Decrement chain exact (48→25).

## Drift-watch state

- P10 queue: 25 rows remain (P10-024..P10-048).
- Open: P12-015 defect, P12-016 defect, P11-018 file-misattribution, MM/AP/HG-DOC-R1.
- Defect-register incorporation trigger outstanding.
