# ANOMALY WATCHER ESCALATION — semantic classifier gap + stale batch manifest

Generated: 2026-12-17T13:44:02Z scan
Integration anchor: `f33ceac55b4f6c88292735da49284c8ed67b7d08` (short `f33ceac`; exact register ref is authoritative if the tip advances)
Main anchor: `f1ee133`
Register: `lane-evidence/anomaly-watcher/anomaly-register.json`

## 1. Semantic freeze-classification gap — CTO discharged the pre-ruling docs cases; forward heuristic now encoded

CTO `lane-evidence/cto/freeze-classifier-semantic-gap-ruling-2026-12-17.md` expressly rules that **zero actual violations occurred** in the Technical Writer traceability-docs sequence and declares **no retroactive violations**: the gap was monitoring/classification, not compliance. Accordingly, Anomaly Watcher no longer carries `3fc0c32`, `3a1fa28b`, or `fc39bf26` as critical freeze violations.

The watcher scanner has been hardened in the CTO-ratified direction:

- pre-ruling semantic docs cases are discharged mechanically and recorded as a positive control;
- future docs/traceability diffs with strict certification-status signals — pin/evidence sha256, certification verdict/status, validation pass/result, release-candidate readiness, or positive independent-verification claims — are held as evidence-adjacent freeze cases;
- implementation/test-coverage prose without those strict signals is a manual-review hold, not an automatic violation;
- negative/descriptive phrases such as “not independently verified” are not treated as positive independent-verification claims.

This aligns with Angel `lane-evidence/angel/docs-interim-review-and-protocol-adoption-2026-12-17.md`: `3fc0c32` and `fc39bf26` clean, `3a1fa28` borderline-OBS but defensible-not-violation absent pin claims, evidence hashes, certification verdicts, or green claims.

## 2. High — batch manifest candidate is stale against current review/disposition canon

`lane-evidence/noe/batch-manifest-candidate-2026-12-17.md` remains materially stale even though its addenda are being updated quickly. Mechanical scan now detects six stale rows:

1. Migration-EOL v2 still says implementer validation only, despite QA independent DB-backed replay PASS and Code Health independent semantic/mechanical PASS on exact bytes.
2. FM readiness still describes 19/19 / second-PASS-pending state, despite CI Doctor and Viktor independent PASS evidence on final 22/22 bytes.
3. GM-R3 matrix still says zero independent review, despite CI Doctor FAILing v2 as closure and Code Health publishing v3 whitelist-construction redesign `6b642a55c36ea6cf56805e7d1bc5f261413dc21681c8d547d316253de48d5395` pending review.
4. Settlement still awaits CTO disposition, despite CTO `fe6cdaac` ratifying batch inclusion with conditions.
5. Gate-C hash-only still says one further independent PASS is required, despite QA publishing second independent mechanical/semantic replay PASS for exact patch `2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c`.
6. Scanner row still presents v19 as pending review, despite CI Doctor and Pluto independently FAILing v19; v20 is now the required review target.

Risk: assembly reviewers may use superseded review state when deciding inclusion gates, second-PASS sufficiency, or deferral scope. The markdown addendum does not correct the main table rows mechanically.

Required disposition: refresh the candidate manifest immediately before composition freeze, or preferably replace it with the schema-versioned authoritative machine manifest already tracked as missing. Every row must bind current exact review artifacts, claim state, dependency edges, scope class, and artifact hashes.

## 3. Additional batch-composition gaps surfaced mechanically

- Settlement batch-include is CTO-ratified, but the required second independent PASS is not yet visible and the manifest does not yet contain the fresh-UUID-per-fixture construction proof required by the CTO ruling.
- GM-R3 v3 and the V5 oracle/money machinery patch are live candidates omitted from the current batch inventory.
- GM-R3 v3 has implementer 47/47/typecheck claims but no independent exact-bytes review.
- Scanner v19 is double-FAILed; do not batch it. Watch for v20 as the next candidate.

## 4. Continuing critical — grandfathered Gate-C artifact remains byte-mutated

`docs/evidence/gate-c-final-zero-count-scan.json` still differs from immutable sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`; current bytes remain the mutated `b94bd79d...` shape. The batch must byte-restore, not regenerate, and post-staging/post-landing byte identity must be verified.

## Current scan posture

- 32 active/tracked findings: 1 critical, 17 high, 14 medium.
- 45 positive checks; 0 scan errors.
- No post-hard-freeze literal executable/product-surface landing was detected in this scan.
- The only critical finding is the grandfathered Gate-C artifact byte mutation.
- Synthetic-email universal `@example.invalid` sweep and binding-DB reprovision transcript remain open.
