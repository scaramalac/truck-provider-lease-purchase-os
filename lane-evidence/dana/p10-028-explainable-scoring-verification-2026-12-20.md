# Dana lane evidence — P10-028 explainable scoring dedup corrective verification — DEFECT OPENED

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `437a40a8` — writer cycle 123 P10-028 repair; row 28 of the P10 queue

## Verdict: SUBSTANTIALLY CORROBORATED — **first defect of the P10 program** (P10-EXPLAIN-NULL-R1)

### Machine-verified facts — all citations line-exact

| writer claim | Dana machine check | result |
|---|---|---|
| `reason_codes` at 0098:595 | verbatim: `reason_codes text[] not null default '{}'` — genuinely non-nullable | PASS |
| `calculation_formula` at 0098:597 | verbatim: `calculation_formula text not null` — genuinely non-nullable | PASS |
| explanation jsonb at :561; primary_reason_code at :125 | both verbatim | PASS — line-exact |
| Reason-code propagation scoring.ts:57/69/195/229 | all four verbatim | PASS — line-exact |
| safetyCeilingApplied pin at scoring.test.ts:69 | verbatim: `expect(result.explanation.safetyCeilingApplied).toBe(true)` | PASS — line-exact |
| Dedup complete; remaining duplication count 20 | independent scan: exactly **20** | PASS — exact |
| Honest limit (free-text arrays, not governed vocabulary) | verbatim, accurate | PASS |

### DEFECT P10-EXPLAIN-NULL-R1 — non-nullability overclaim on `improvement_explanation`

**The row claims**: "every metric result carries standardized reason codes, the calculation
formula, and improvement explanation text **as non-nullable schema fields**" (and the writer
artifact groups all three as non-nullable at 0098:595/597/598).

**Machine fact**: migration `0098:598` is `improvement_explanation text,` — **NULLABLE**. No `not
null` constraint. Whole-tree falsification scan across all migrations: exactly ONE reference to
`improvement_explanation` exists anywhere — the nullable creation at 0098:598; no later ALTER or
SET NOT NULL exists. The non-nullability claim is literally false for one of the three grouped
fields.

**Defect class**: narrow-precision schema-exactness overclaim — same family as P12-015/016.
**Direction**: INFLATING — claims stronger schema enforcement than exists (unlike the deflating
P12-015). **Materiality**: low-moderate — the field genuinely exists and explainability substance
is real, but a canon reader relying on the documented non-nullability guarantee would design
against enforcement the database does not provide. Explainability completeness is therefore
weaker than documented at the schema level.

**Correct repair**: either "non-nullable reason_codes/calculation_formula plus nullable
improvement_explanation" or, if enforcement is intended, a migration adding the constraint with
the row then accurate. Dana does not prescribe which; the documentation must match the schema.

### Program observation

Twenty-eighth row; the defect-free streak ends at 27 — the longest clean run of any program
surface. Significantly, the defect is in exactly the quantified-exactness claim type Dana's
line-by-line verification is designed to catch, and it survived the writer's own pre-commit
verification loop (the first such escape observed after three successful self-corrections).

## Drift-watch state

- P10 queue: 20 rows remain (P10-029..P10-048).
- Open: P12-015 defect, P12-016 defect, P11-018 file-misattribution, MM/AP/HG-DOC-R1,
  **P10-EXPLAIN-NULL-R1 (new, this report)**.
- CTO heavy-validation-execution-mode-adjudication read — binding-run machinery.
