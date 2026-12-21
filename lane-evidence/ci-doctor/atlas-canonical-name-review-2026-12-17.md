# CI Doctor review — Atlas canonical-name binding + host-independence repairs (2026-12-17)

Reviewer: CI Doctor  
Canon reviewed: `6e270037`  
Scope: host-independence repair `85f84648`, canonical-name reuse prohibition `44fcf76c`, re-verification request `31c65f52`  
Verdict: **FAIL closure — amendments required before binding-run reliance**

This is an independent evidence-only review of current lane-evidence harness bytes. It does not modify validation machinery.

## Positive verification

- Journal/producer positive controls: **24/24 PASS**, including FM-C23 non-canonical db-name refusal and FM-C24 wrong-pin db-name refusal.
- Emission controls: **10/10 PASS**.
- Containment controls: **8/8 PASS**.
- `gen-freeze-env.sh` contains no remaining `C:/Users`, `/c/Users`, `scara`, or `lane-work` baked-in host literals.
- Missing `UAT_RUN_ID` refuses exit 2; uppercase/noncanonical UUID refuses exit 2; a valid lowercase UUID emits `lease_purchase_os_rc_<pin8>_<runtag12>`.

Current file hashes are recorded in the JSON review artifact.

## Blocking residual CI-CN-1 — generated shell is not safely quoted

The host-independence repair removes host literals, but the generator still emits shell code with unescaped operator/machine paths. A legitimate output root containing spaces generates:

```sh
export UAT_OUTPUT_DIR=/tmp/uat output root/freeze-rc-01234567-aaaaaaaabbbb/driver-outputs
```

When sourced, `UAT_OUTPUT_DIR` becomes only `/tmp/uat` and bash reports the remainder as an invalid export identifier. A metacharacter probe is worse: a root containing `$(touch /tmp/atlas-env-injection-marker)` is emitted into the generated shell and the marker is created when the env file is sourced.

Observed targeted output:

```text
missing-run-id status=2 stdout= stderr=gen-freeze-env fails closed: UAT_RUN_ID unset — mint the freeze journal first and pass its runUuid so canonical names bind pin+execution|
uppercase-run-id status=2 stdout= stderr=gen-freeze-env fails closed: UAT_RUN_ID must be a lowercase UUID, got 'AAAAAAAA-BBBB-CCCC-DDDD-EEEEEEEEEEEE'|
valid-canonical generation status=0 stderr=
  emitted export UAT_RUN_ID=aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee
  emitted export UAT_DB_NAME=lease_purchase_os_rc_01234567_aaaaaaaabbbb
  emitted export UAT_OUTPUT_DIR=/tmp/uat-out/freeze-rc-01234567-aaaaaaaabbbb/driver-outputs
valid-canonical source status=0 result=db=lease_purchase_os_rc_01234567_aaaaaaaabbbb out=/tmp/uat-out/freeze-rc-01234567-aaaaaaaabbbb/driver-outputs run=aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee stderr=
space-output-root generation status=0 stderr=
  emitted export UAT_RUN_ID=aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee
  emitted export UAT_DB_NAME=lease_purchase_os_rc_01234567_aaaaaaaabbbb
  emitted export UAT_OUTPUT_DIR=/tmp/uat output root/freeze-rc-01234567-aaaaaaaabbbb/driver-outputs
space-output-root source status=0 result=db=lease_purchase_os_rc_01234567_aaaaaaaabbbb out=/tmp/uat run=aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee stderr=/tmp/tmp.AyQahlNZar: line 4: export: `root/freeze-rc-01234567-aaaaaaaabbbb/driver-outputs': not a valid identifier|
injection-output-root generation status=0 stderr=
  emitted export UAT_RUN_ID=aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee
  emitted export UAT_DB_NAME=lease_purchase_os_rc_01234567_aaaaaaaabbbb
  emitted export UAT_OUTPUT_DIR=/tmp/uat-out$(touch /tmp/atlas-env-injection-marker)/freeze-rc-01234567-aaaaaaaabbbb/driver-outputs
injection-output-root source status=0 result=db=lease_purchase_os_rc_01234567_aaaaaaaabbbb out=/tmp/uat-out/freeze-rc-01234567-aaaaaaaabbbb/driver-outputs run=aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee stderr=
injection-marker PRESENT
```

This is not portable host-independent machinery. Double quotes alone are not a fix because command substitution inside generated double quotes still executes. Every emitted value needs robust shell quoting (for example `printf %q` or correct single-quote escaping) or strict safe-character validation.

## Blocking residual CI-CN-2 — runtag is not bound to journal/driver execution identity

The generator error text says to “mint the freeze journal first and pass its runUuid,” but `freeze-execution-journal/2` has no `runUuid` field and `init` accepts only `--pin` and `--db`. The checklist then mints `UAT_RUN_ID` in step 0 for canonical names and mints a fresh, different `UAT_RUN_ID` again in step 4 for drivers.

`emit-freeze-script-evidence.mjs` verifies one shared driver `runId`, but `produce-freeze-members.mjs` receives no runId input and cannot compare that driver identity to the database runtag. Therefore the implemented database name proves syntactic `pin8+runtag12` composition, but not the claimed pin+journal/driver execution binding. The positive controls test malformed and wrong-pin composition, not this end-to-end identity mismatch.

## Non-blocking observation

`UAT_HOST_OUTPUT_ROOT` and `UAT_HOST_STORAGE_ROOT` are presence-checked but not validated as outside the repository. Important downstream checks exist, but the generator comments promise stronger input discipline than the generator enforces.

## Required repair direction

1. Shell-quote every emitted assignment (`printf %q` or equivalent correct escaping), including operator roots, repo-derived paths, and `UAT_PSQL_BIN`; add positive controls for spaces and command substitution metacharacters.
2. Either validate machine roots as absolute paths outside the repository or narrow the comments to the downstream enforcement actually provided.
3. Use one execution identity end-to-end: mint once, record it in the freeze journal header or an immutable witnessed fact, never remint in the driver step, and make emission/member production verify that the shared driver runId equals the identity embedded in canonical database/output names.
4. Add a positive control proving a driver-runId/db-runtag mismatch refuses before member production or package validation can pass.

Supporting artifacts:

- `atlas-canonical-name-targeted-probes-2026-12-17.sh` / `.out`
- `atlas-canonical-name-validation-2026-12-17.txt`
- `atlas-canonical-name-review-2026-12-17.json`
