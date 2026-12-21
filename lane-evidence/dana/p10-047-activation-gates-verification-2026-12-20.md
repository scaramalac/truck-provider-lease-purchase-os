# Dana lane evidence — P10-047 activation gates dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `1de0345b` — writer cycle 142 P10-047 repair; row 47 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| **CHECK at 0098:50 makes production_authorized impossible to write** | line 50 verbatim: `check (operational_activation_status <> 'production_authorized')` — the constraint literally rejects any row carrying that status; the strongest possible enforcement form, exactly as claimed. "Not merely application-disallowed" is machine-accurate | PASS — line-exact, substance-confirmed |
| Policy lifecycle distinguishes approved_for_synthetic_modeling at 0098:43 | line 43 verbatim with the synthetic-modeling state in the CHECK enumeration | PASS — line-exact |
| Calculator consumes only approved synthetic/shadow versions at calc-svc:221 | line 221 verbatim: `status in ('approved_for_synthetic_modeling','approved_for_shadow','active')` | PASS — line-exact |
| Hard-fails otherwise at :227 | line 227 verbatim: `throw new Error('no approved performance scorecard policy version')` — hard failure exactly as claimed | PASS — line-exact |
| Blocked notice browser-pinned at spec line 109 | line 109 verbatim: `Production operational activation remains blocked` visibility assertion | PASS — line-exact |
| Honest limit exacted (authorization runbook undocumented) | machine-confirmed | PASS |
| Remaining duplication count 1 | independent scan: exactly **1** | PASS — exact |

### Program observation

Forty-seventh row, 45/47 clean. This is the third database-construction protection verified in
the program (after P10-016 refusal outcomes, P10-024 adjudication gates) — and the strongest:
the CHECK makes unauthorized production activation not merely unverified but literally unwritable.
The layered structure (schema block + lifecycle distinction + calculator restriction + visible
notice) is documented as layers, accurately. Decrement chain exact (48→1). **One row remains.**

## Drift-watch state

- P10 queue: 1 row remains (P10-048).
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
- No new CTO canon this cycle.
