# docker-build typecheck repair COMPLETE — payload-v1 at bd133ff29 — product-engineer — 2026-12-24

## What the gate register diagnosed vs what was true

The CTO register flagged TS2532 at spec-probe-ids lines 165/166/173/174/175 as the
docker-build block, repair characterized as mechanical. True as far as it went — and
the same species as the P1-SEC-4 phantom: **the flagged lines were the visible tip of
a 47-error strictness non-conformance class spanning the entire payload surface**.
Vitest never typechecks; strict-mode violations (exactOptionalPropertyTypes,
noUncheckedIndexedAccess) accumulated invisibly across payload-introduced and
payload-modified files, including lib assembly code. Completeness-not-competence
applied to self: repaired the class, not the lines.

## Repair inventory (all in-PR, zero pre-existing at integration tip — verified the four lib files are payload-modified)

- 8 lib errors: exactOptional-conformant payload assembly in contracts.ts (conditional
  post-literal assignment for absent-when-empty inputs, delete-instead-of-undefined —
  canonical-JSON-identical since stringify drops undefined either way, verified),
  supersedesId conditional inclusion, and one genuine hardening found in the repair:
  election-persistence now FAILS CLOSED on any artifact_template_version other than
  the v1 literal — a row at another version cannot be hash-verified by the
  version-specific function, so treating it as absent is the tamper-evident behavior
- 39 test errors: strict-index guards, 35 missing Batch E/F/G required fixture fields
  in contract-rendering (spliced from the shared base-payload helper byte-exact,
  positioned BEFORE the overrides spread so test override semantics are preserved),
  firstOrganization() misuse in four files (runtime-benign, type-wrong), rows[0]
  assertions, one genuine undefined-variable bug in settlement-floor-lifecycle (796)
  introduced by the earlier fixture surgery — destructuring corrected

## Verification honesty

- Scoped tsc (strict + noUncheckedIndexedAccess + exactOptionalPropertyTypes over the
  full tests+lib graph): **zero errors, was 47**
- Behavioral battery green on the isolated verify database: spec-probe-ids /
  contract-rendering / insurance-positive-path 35/35; financing-election /
  auditor-adversarial / auditor-readonly / step-up-mfa / step-up-coverage / ratchet /
  settlement-lifecycle / matrix-isolation 36/36
- One repair-cascade caught in-process: initial length-guard assertion contradicted
  the template splitter's multi-section semantics — corrected to the truthful >=1
  guard and re-verified. The repair-of-repair species again; documented not hidden
- DISCLOSED LIMIT: full docker-build typecheck includes the app/ page graph outside
  this scoped run and remains the CI gate (host memory constraint previously
  disclosed). CI re-run at exact head bd133ff29 is the authoritative verdict; the
  scoped run covers every payload-touched file

## Gate posture

Security half: satisfied at 789ed26ca per alva closure byte-verification wave 5/5 +
compliance byte-body CONFORMANT re-verification. Typecheck half: repaired at
bd133ff29 pending CI confirmation. Remaining pre-merge gates per compliance's
re-verification artifact: behavioral re-execution at exact pin by independent lanes
(ariel/arman axis) and the CTO merge decision itself.
