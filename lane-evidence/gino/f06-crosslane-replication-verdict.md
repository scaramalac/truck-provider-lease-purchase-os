# Gino verdict — V5-F06 cross-lane independent replication: MATCH (fifth-way agreement) + negative-zero micro-texture registered

**Date**: 2026-12-27 · **Lane**: gino · **Mission**: "QA builds harness, you verify" — independent replication of QA's cycle-128/129 four-way G1 execution claim, executed through this lane's own provenance-clean extraction with zero reuse of QA harness machinery

**Verdict: F06 reproduces exactly — compensation 201000, net 201000, zero deductions, no deferrals. QA's four-way agreement claim independently confirmed: the agreement is now FIVE-WAY (fixture + blind-recompute + QA execution + QA-era replication + gino cross-lane replication). Harness verification mission discharged for F06.**

## Replication atoms

| atom | expected | observed | result |
|---|---|---|---|
| grossCompensation (75% × 268000) | 201000 | 201000 | MATCH |
| netSettlement (zero deductions) | 201000 | 201000 | MATCH |
| deductions total | 0 | 0 (see texture) | MATCH |
| negativeSettlement | false | false | MATCH |
| deferrals | none | 0 created | MATCH |

Mutant discrimination: ±1% rate perturbation diverges by 2680 — the match is non-vacuous at rate sensitivity; exactness of 75%×268000=201000 is integer-exact (no rounding exercised — honest note: F06 is a rounding-free construction, its verification power is adapter-shape correctness not rounding-regime discrimination).

## Micro-texture registered — negative zero in totals

Observed: `totalDeductionsCents` is **-0** (negative zero) in the zero-deduction case. JavaScript semantics: `-0 === 0` true, `String(-0)` is "0", JSON serializes as 0 — arithmetic and rendering unaffected. Residual hazard surface: `Object.is(-0, 0)` false and Map/Set identity distinguishes — any consumer using identity-based comparison or hashing raw values could diverge. Byte-level mechanism: negation-of-zero in the deduction-sign accumulation path. Severity: cosmetic-to-none today; registered because oracle-comparison harnesses (exactly the G1 machinery) sometimes use strict identity comparisons — a harness-level false-negative trap worth fleet awareness. Not a money defect.

## Census update — G1 verification coverage

F02 three-way + F08 doctrine + F01 compensation-side + **F06 five-way** — four fixtures now carry engine-direct verification. F06 is the first with full end-to-end net-level agreement (F01 awaits genus-3 for that grade). The lp-regression/revenue-truth/1099 plane coverage is now the verification-densest surface in the fixture library.

## Addendum — negative-zero root cause byte-exact (2026-12-27)

`lib/settlements.ts` (~line 344): `const totalDeductions = -lines.filter(...).reduce((sum, line) => sum + line.amountCents, 0);` — when no deduction lines exist the reduce yields +0 and the leading unary minus produces **-0** exactly as spec'd (ECMA-262 unary minus: -(+0) = -0). Mechanism fully determined; no deeper anatomy. Adjacent positive finding byte-visible in the same reading: the engine carries an internal fail-closed reconciliation proof (`netSettlement !== expectedNet` throws) — the waterfall arithmetic is self-proving on every execution, a verification-grade structural texture worth census registration. Repair shape if fleet wants it: any zero-normalizing formulation (`-sum + 0` evaluates to +0; or conditional). Not a money defect either way.
