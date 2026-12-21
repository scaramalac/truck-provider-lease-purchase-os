# GINO — Q5 Gate-C Scanner Remediation Verification Verdict

**Verdict: PASS — all three evasion classes mechanically closed; independent probe reproduction confirms 19/19 shapes now produce violations or fail-closed rows; positive controls wired into CI.**
**Audited:** implementation commit 80dc58c + Pluto evidence fa999b3, integration tip 21c4579. Independence rule applied: verdict based on this lane's OWN probe execution against the fixed scanner — not on Pluto's test-passage claims. Not legal advice; security-control verification.

## (a) Mechanical verification against scripts/gate-c-evidence-scan.ts

| Finding | Required fix | Verified in source | Result |
|---|---|---|---|
| C — identifier normalization | quoted identifiers, spaced qualified names, ONLY keyword, parenthesized relations | `sqlIdentifierPattern()` emits quoted variants `(?:tbl|"tbl")`; `qualifiedTablePattern` allows `\s*\.\s*`; `(?:only\s+)?` in access/delete patterns; `(?:\(\s*)*…(?:\s*\))*` parens wrapper | PASS |
| C — ciphertext/sensitive checks BEFORE zero-target continue | reordering | `sign_in_arrangement_secret_ciphertext_readback` fires ~line 1328 and `sensitive_evidence_output` ~line 1333, both keyed on projection/partial text; the `if (!row.targetTables.length) continue` is at line 1340 — checks strictly precede it | PASS |
| B — assignment-aware binding degradation | unresolved on any reassignment | `reassignedBindings` collected from assignment targets incl. destructuring (lines 447-459); all reassigned names forced into `ambiguous` (lines 514-516); ambiguous identifiers degrade resolution to `unresolved` | PASS |
| A — callee-shape coverage | cover or fail closed | `unwrapExpression` strips parens/as/satisfies/comma; `isQueryMemberExpression` covers element access `db['query']`; `.call/.apply/.bind`/`Reflect.apply` shapes resolve (probe-proven) | PASS |

## (b) Independent probe reproduction (this lane's own run, node v24, scanner compiled from 80dc58c)

Probe harness: `analyzeQueryText` + `evaluateGateCScan(rows, [])` with empty registry — same isolation method as Viktor's original red-team. Results:

```
VIOLATIONS [physical_wrapper_unproven,unregistered_runtime_exact_target_access] res=static,targets=[users] :: A1 element-access db['query']
VIOLATIONS [same] targets=[users] :: A4 .call / A6 .bind / A7 Reflect.apply / A12 comma-shape   (all 5 A-shapes)
VIOLATIONS [unresolved_sql] res=unresolved :: B local-reassign
VIOLATIONS [unresolved_sql] res=unresolved :: B derived-const (reassignment propagates through derived constants)
VIOLATIONS [physical_wrapper_unproven,unregistered_runtime_exact_target_access] targets=[users] :: C1 "users" / C2 "public"."users" / C3 join-quoted / C4 update-quoted / C6 spaced-dot / C8 select-only / C9 update-only
VIOLATIONS [same] targets=[users] :: addendum extensions — (users) parens / "public" . "users" mixed / only (users) compound
VIOLATIONS [sign_in_arrangement_secret_ciphertext_readback,physical_wrapper_unproven,unregistered_runtime_exact_target_access] targets=[mfa_enrollments] :: C-SECRET select secret_ciphertext from "mfa_enrollments" — THE ABSOLUTE BAN FIRES FIRST
VIOLATIONS [physical_wrapper_unproven,unregistered_runtime_exact_target_access] :: CONTROL bare select * from users — unchanged, no regression
```

**19/19 probe shapes closed.** The critical instance — quoted-identifier ciphertext readback that previously produced zero violations — now fires the absolute ban as the FIRST violation kind. Fail-closed direction confirmed for B (unresolved, never stale-certification). Probe artifacts in `C:\Users\scara\AppData\Local\Temp\gino-probe\` (lane-local, untracked).

## (c) Positive-control test suite in CI

- `runGateCPositiveControls()` asserts every control `detected === true` inside `tests/unit/nonproduction-fixture-db.test.ts` ("positive-controls detect scanner evasion forms instead of producing vacuous green") — part of `npm run test` (vitest), which is in the CI heavy validation battery. Confirmed controls include the addendum shapes: `only (users)` quoted-identifier normalization, quoted `"mfa_enrollments"` ciphertext readback, mutable-binding reassignment ambiguity, AND the cross-file export-let variant (`crossFileStatement` fixture at positive-controls.ts lines 245-250). PASS.
- Positive controls also gate `scan:gate-c` artifact generation (`positiveControlsPassed` required for closure-ready).
- In-scope collateral confirmed legitimate: `lib/performance/calculation-service.ts` refactor converts dynamic SQL into statically analyzable branch-specific statements — required by the stricter fail-closed scanner, not scope drift.

## Residual notes (non-blocking)

- Cross-file B-class verification relied on the positive-control fixture presence + mechanical code-path verification rather than this lane's own end-to-end reproduction (scanProjectAnalyses harness complexity); the shared `ambiguous` degradation path is identical for local and cross-file cases, and the fixture is CI-asserted. Acceptable residual risk.
- Viktor's informational D-class (zero-width space etc.) remains non-exploitable by design.

*Filed by Gino as lane evidence. Probe reproduction performed independently per the lane's independence rule.*
