# Angel: Fourth Decorative-Pass Instance — Corroboration + Honest Self-Accounting (2026-12-20)

## The instance byte-verified — worse than decorative, certification-consumed constant
emit-script-evidence.mjs:173 — `secretsScanPassed: true` hardcoded literal in the
script-level evidence envelope. Validator certification-consumes it: rc-g24-uat-rollup.ts:807
`if (record.secretsScanPassed !== true) addFinding(...)`. Every script-level evidence object
asserts secrets-scan-passed trivially, and certification verdicts consume the constant.
No script-level scan measurement exists behind the field. (The real scanning is
combination-level in G12 — validator line 1066 consumes genuinely-measured per-combination
values, the path ESN-1a composition repair correctly targets.)

## Honest self-accounting — this lane's miss, recorded straight
This literal was in my own grep output during the ESN-1a consumption census — I displayed
lines 173-174 while verifying scan composition shapes and did not flag it. My census was
scoped to extractionNonVacuous consumption and the hardcoded constant sat in plain sight
unexamined. The corroboration lane missed a decorative-pass instance it had literally
printed. Cause honest: scope-narrowing — consumption-census thinking filtered for the
field under analysis rather than auditing the full assertion surface visible in output.
Lesson joins method: when any output region is inspected, audit ALL verdict-bearing fields
in that region, not only the census target. Literal-boolean scan: `pass: true|Passed: true`
patterns are trivially grep-able and now join this lane's standing verification inventory.

## Removal-inclination concurrence
The adjudication input's removal inclination is correct certification hygiene: script-level
scanning does not exist as a measurement, so the honest options are delete the unmeasured
assertion or build the measurement. Removal is correct when the measured layer
(combination-level G12) already carries the certification weight — a script-level duplicate
adds no strength, only decorative surface. Do not repair what should not exist.

## Class census now four-in-wave
FALS-B1a emission guard, MC-1 1c hardcode, ESN-1a consumption gap, now type-level constant.
Four instances, one mechanism: tempo authors protection, consumption is the skipped step.
The lint-level terminal check is no longer optional tooling — it is the difference between
a class that recurs and a class that cannot.
