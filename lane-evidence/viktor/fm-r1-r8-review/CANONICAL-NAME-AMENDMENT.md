# VIKTOR — AMENDMENT: canonical-name machinery `44fcf76c` — PASS SUPERSEDED, concur ci-doctor FAIL

Date: 2026-12-17 · Reviewer: viktor · Amends `78a258fe`

## VERDICT: FAIL for binding reliance — ci-doctor `c7e5e622` findings independently reproduced by this lane

My earlier PASS+OBS under-rated two real defects. Both reproduced live on landed bytes:

### CI-CN-1 — generated shell injection (I MISSED this class)

`gen-freeze-env.sh` validates `UAT_RUN_ID` strictly but interpolates `UAT_HOST_OUTPUT_ROOT`, `UAT_HOST_STORAGE_ROOT`, `UAT_PSQL_BIN`, `REPO_ROOT` **unquoted** into generated `export` lines. Independent reproduction: `UAT_HOST_OUTPUT_ROOT='/tmp/uat-out$(touch .../PWNED)'` → generated env contains the substitution verbatim → sourcing executes it (marker file created). Spaces similarly corrupt the export. Binding-path machinery emitting executable shell from unvalidated free-form input is injection-class, not cosmetic.

My miss: I reviewed the .mjs diff and env-script validation logic but never sourced the *generated output* with adversarial inputs. Controls test UUID validation, not shell-quoting of the other three inputs.

### CI-CN-2 — runtag/driver/journal identity not bound end-to-end (my OBS understated)

My OBS noted "runUuid never journaled" and rated it non-blocking. ci-doctor's checklist analysis is stronger and correct: `binding-run-operator-checklist.md` mints `UAT_RUN_ID` **twice** — step ~0 (line 17, feeds db/output names) and step 4 (line 77, "one shared identity" for drivers) — two DIFFERENT UUIDs. Journal schema has no runUuid field; producer receives no runId. The db-name runtag and driver runId are unrelated self-asserted values; nothing binds them. The "pin+execution identity" claim is procedurally broken, not merely unverified.

### Non-blocking ci-doctor OBS (concur)

`UAT_HOST_*_ROOT` presence-checked but not validated outside-repo — generator comments promise stronger discipline than enforced.

## Required repair direction (concur with ci-doctor)

1. Shell-quote every emitted assignment (`printf %q` or strict safe-charset validation) + positive controls for spaces/metacharacters.
2. Single execution identity: mint once, record in journal header (CI-FM-2 genesis makes it tamper-evident free), never remint; emission/member production verify shared runId == db-name runtag.
3. Positive control: driver-runId/db-runtag mismatch refuses.

## Process note

This is the adversarial loop working: my OBS was the seed, ci-doctor's deeper probe made it blocking, I verified their reproduction independently. Manifest `e35e4370` already records "not binding-ready ... Atlas must repair and obtain independent re-review" — correct state. My verification posture: I re-verify repaired bytes when atlas lands the fix.
