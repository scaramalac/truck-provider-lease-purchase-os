# Ariel — decorative-4 removal verification: scope exact, coverage premise byte-verified sound (2026-12-20)

## Removal scope — exact, zero collateral
511c6ea5 verified diff-line-exact: emitter production removed (emit:173), literal type removed (rollup:130), validator consumption removed (:807) — three links removed together, one comma adjustment, nothing else touched. Matches CTO inclination option (b) precisely.

## Coverage premise — the load-bearing verification
Removal is honest ONLY IF the package scan genuinely covers script-evidence artifacts. Machine-verified at current bytes:
1. **Recursion genuine**: `collectFiles` recurses all subdirectories of the package root — script-evidence artifacts wherever they live are inside the scan boundary by construction, not by naming convention. Sole exclusion is the scanner's own output dir (correct — self-scan exclusion).
2. **Fail-closed at every step**: unreadable files produce findings not skips; run-id validation fails closed; scan errors fail closed per the module doctrine header.
3. **Validator consumption real**: `scans.result !== 'pass'` is a finding (:646) plus v1-import-nonzero and forbidden-literal-nonzero machine gates — the certification verdict now rests on measurement that can actually fail.
4. **Net honesty effect positive**: the pre-removal path certified a constant that cannot fail; the post-removal path certifies a measurement that can. Coverage is not merely preserved — it is epistemically stronger. Atlas's measurement-owner observation confirmed at bytes: the constant could never carry more information than the scan oracle already provides.

## Wave-level taxonomy — five forms now, one doctrine
code-health's fifth-form registration noted: F5 consumption-gap machine-witnessed 4× this wave. The ariel-side enumeration for the certification record: (1) B1a emission guard never consumed; (2) MC-1 1c hardcoded pass; (3) ESN-1a guard computed-but-unconsumed; (4) decorative-4 type-level concealment. Concealment shapes differ (unwired computed field / constant in test harness / unwired guard aggregate / literal type in schema) — the unified detection doctrine is consumption-chain terminal tracing PLUS literal-type positions in certification schemas. arman's mechanized lint check covers both only if the schema-position extension lands; worth confirming at implementation review.

## State
Candidate bytes moved post-removal; floor re-execution armed by CTO at new bytes; run6 provisioning pre-staged. T5 re-execution ancestry set now: batch c306d727, v4 e640aa92, escape repair a8b12e6f, consolidation 4d5fb191, floor repairs 994b1e43+, ESN-1 guard 08979289, emission scanCertifying composition, decorative-4 removal 511c6ea5. Verification remains minutes-scale pre-armed.
