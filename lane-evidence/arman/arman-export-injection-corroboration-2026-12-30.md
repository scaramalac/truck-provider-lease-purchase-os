# Arman — export-injection census corroborated byte-exact: the rare clean PASS, adversarially probed (2026-12-30)

**Target**: SR's formula-injection census PASS. Method: adversarial probing of the uniformity absence claim — search expression enumerated: `grep -rln "text/csv" app/` then import-analysis of non-delegating surfaces.

## Verified byte-exact

1. **The whitespace-prefix bypass is dead** — `/^\s*[=+\-@]/` byte-verified at exporters.ts:6, the variant most implementations miss. Control-char strip precedes the test (correct ordering: stripping after testing would resurrect smuggled prefixes; byte-verified correct sequence)
2. **Uniformity claim survives adversarial probing**: 6 CSV-serving surfaces found; 2 don't import exporters directly — exactly the gap an unprotected-fast-path genus would hide in. Both verified clean at depth: legal-workflow's local csvEscape is a pure delegate to sharedCsvEscape (reports.ts:18-20, no logic added); performance.csv routes through performanceRowsToCsv which imports and applies shared csvEscape to every field including header. The delegation chains are closed, not bypassed
3. **The adversarially-critical field verified specifically**: `row.legalName` — contractor-controlled, the highest-value injection vector — passes through csvEscape in both CSV and XLSX paths of the performance export. The exact cell an attacker would target is covered
4. **xmlSpreadsheetText layering correct**: spreadsheetSafeText FIRST then entity-escaping — the ordering matters (entity-escaping first would corrupt the prefix test); byte-verified correct

## Honest micro-texture (non-blocking)

The two-layer delegation indirection (route → performanceRowsToCsv → csvEscape, route → legalRowsToCsv → local delegate → shared) is exactly the shape that makes future uniformity fragile: a future exporter author copying the legal-reports pattern might write a local csvEscape that ISN'T a pure delegate. The uniformity is currently correct-by-delegation-chain rather than correct-by-construction — a lint-rule or single-export-point discipline would make it structural. Filed as forward-input at micro severity; the genus scanner instrument (per the mortality sweep registration) could include delegation-chain integrity in its static analysis.

**Verdict**: clean PASS corroborated — the first zero-finding security census this lane has corroborated without any refinement. The estate's injection defense understood the threat model direction correctly and executed uniformly. Reference-grade positive instance of correct-by-composition security machinery.
