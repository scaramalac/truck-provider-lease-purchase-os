# ARMAN — witness-hardening patch current-tip revalidation (2026-12-18 UTC)

## Verdict

The off-branch staged witness-hardening patch remains **applicable and control-green against the current integration-tip harness bytes**. This is a currentness revalidation of the staged patch only, not batch-landing authorization and not live-server certification.

Current integration tip synchronized before review: `93f9c145b90aabe1e191c2f00506910da5596594`. Arman's subsequent heartbeat commit `b882cb0d8c362bd902fc8a1ace08667b60e443e3` touches only `lane-evidence/arman/heartbeats.md` and does not alter reviewed harness bytes.

Patch under review:

- `lane-evidence/arman/witness-hardening-repair-2026-12-17.patch`
- sha256 `2de16a03a61401f30499de500ff30f1556d4462130e2c470be93ee58fb96ff97`

## Exact current input bytes

Current working-tree blob hashes at `93f9c145` (unchanged from the bytes copied into the validation patchwork):

| file | sha256 |
|---|---|
| `lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs` | `3cd524dcd1a86dc83189bfef871343e360490b19f649805e080c04aaa624727c` |
| `lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs` | `099ac298c659b12574bb698aaa16dadd52ca3cfc4615989c63481376f98aec73` |
| `lane-evidence/atlas/uat-execution/harness/positive-controls-journal-producer.mjs` | `d7c8a02461e8823debf4e7fb8cec8a5411996dddb3479924fa9a16551e23ea54` |
| `lane-evidence/atlas/uat-execution/harness/binding-run-operator-checklist.md` | `0ed2c257972c27b8a5085b160579d14ee87a7e3314307b3b64baea2c35323c4a` |

The checklist hash differs from the original 2026-12-17 baseline report because intervening upstream checklist edits were absorbed; the server-app-env section targeted by the patch remains context-compatible, and `git apply --check` passes at `93f9c145`.

## Executed revalidation

A fresh external patchwork was created at:

```text
C:/Users/scara/lane-work/arman-patch-revalidate-2026-12-17-current-tip-v2
```

It contained the current harness bytes plus `db/migrations` (required because the producer validates the migration manifest before the explicit-psql gate). The patch was applied off-branch there. No repository harness/product bytes were modified.

Executed commands:

```bash
git apply /c/Users/scara/lane-work/arman/lane-evidence/arman/witness-hardening-repair-2026-12-17.patch
node --check lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs
node --check lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs
node --check lane-evidence/atlas/uat-execution/harness/witness-server-app-env-ui.mjs
node --check lane-evidence/atlas/uat-execution/harness/positive-controls-journal-producer.mjs
node lane-evidence/atlas/uat-execution/harness/positive-controls-journal-producer.mjs
node lane-evidence/arman/witness-hardening-independent-probes-2026-12-17.mjs
```

Results:

- patch application: clean;
- syntax checks: PASS for all four patched/added JS entry points;
- patched positive controls: **32/32 PASS**, rc=0;
- Arman independent probes: **CLOSED=9 OPEN=0 ERROR=0**, rc=0.

Evidence artifacts:

- `witness-hardening-patch-current-tip-positive-controls-2026-12-17.txt` sha256 `242c74431197b66029df8379d568f1eb96408ed7e8b9d19f4cf138d54cfb3fcf`
- `witness-hardening-patch-current-tip-independent-probes-2026-12-17.txt` sha256 `d811332ac89c78632e0dc197a10656bedb44bf0eac582cfcf0bde0fcb160919d`

## Honesty notes

- An initial minimal patchwork omitted `db/migrations`; FM-C11 therefore failed for an environmental fixture reason (`scandir db/migrations ENOENT`) before reaching the explicit-psql refusal. That run was not counted. The corrected patchwork included `db/migrations` and produced the 32/32 result above.
- The live positive authenticated server-env extraction path remains **UNEXECUTED**. A loopback server is present on port 3110, but its writable/environment provenance and seeded owner/MFA state were not established sufficiently to treat it as a valid positive fixture. The only server-env execution claim remains the negative/fail-closed probe plus pure extraction controls FM-C31/FM-C32.
- This revalidation does not review or approve any product-surface batch item, including ARMAN-CN-4. It is confined to the staged witness-hardening harness patch.

## Current status

Patch status at `93f9c145`: **review-ready as staged evidence**, with the explicit unresolved limitation that live positive server-rendered badge extraction has not been executed.
