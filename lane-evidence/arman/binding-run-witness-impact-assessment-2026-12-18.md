# ARMAN — binding-run witness-residual impact assessment (2026-12-18)

Reviewer: Arman. Lane-evidence-only, read-only assessment of the executing Atlas binding RC run. I did not stop the server, send HTTP requests, mutate the checkout, inspect credential contents, or interfere with driver execution.

## Executive position

The live binding run at ratified pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` is using the pinned harness **without the staged Arman v3/v4 witness hardening** (the batch-carried FM pin-binding repairs are present, but the deferred validation-witness hardening is not). That fact is not itself a concealed defect or automatic run invalidation: the pin record already carries restriction 4 verbatim — “scanner v27/whitelist hardening and validation-witness hardening are fast-follow certification items, not primary-batch certified capabilities” — and Atlas had already documented `serverAppEnv` as a procedural same-shell binding.

The concrete impact is nevertheless material and must be adjudicated before accepting the final binding package:

1. `serverAppEnv="test"` is a witness of the operator shell environment, not of the running server process or server-rendered UI. In this run the checked-out `.env` also contains `APP_ENV=test`, which is consistent circumstantial evidence, but the journal does not machine-bind the value to the server.
2. `checkoutCleanAtStart=true` is true only under git-status semantics with active ignore rules. It is **not** exact-worktree cleanliness. The binding clone has `.git/info/exclude` exactly `scratch/\n`, so the run's own operational `scratch/` tree is invisible to the witness.
3. The pinned runbook has an internal operational contradiction: it creates `scratch/uat-rc-env.sh` and `scratch/freeze-journal.json` before the checkout-clean witness, but the witness would see those files unless they are hidden or the witness semantics are explicitly narrowed. Atlas transparently disclosed that the first identity was voided because scratch artifacts dirtied the clone before `.git/info/exclude` was established. The current run therefore depends on a mutable operator-managed ignore channel.
4. In this specific run that mutable channel is narrow, not broad: the file content is exactly the nine bytes `scratch/\n` (sha256 `48a5d69ced95acba3b51635040c664e84e79d6ec7f91d7c02927065fc3dc9e2a`), and its mtime (`2026-12-18T08:59:43.522236100Z`) precedes the checkout witness (`2026-12-18T08:59:52.009Z`). This is useful compensating evidence, but it is external to the journal rather than a journal machine witness.

My recommendation is therefore **not** an automatic abort. Because the witness-hardening restriction was explicitly carried into the pin record, the run can continue while the CTO decides the acceptance semantics. But the final package must not overclaim exact-worktree cleanliness or server-process APP_ENV binding. If either property is certification-required at binding grade, this run cannot establish it as pinned; the choice would be explicit restriction acceptance or a future re-run under hardened machinery/pin doctrine.

## Mechanical facts observed read-only

Observation transcript: `lane-evidence/arman/arman-binding-witness-impact-transcript-2026-12-18.txt`  
Transcript sha256: `cc214cca4a93aa725a64e23144f206af5b786f281676bc779f9dbea4a3fabce6`  
Observation time: `2026-12-18T09:40:02Z` while the binding run was still executing.

Observed binding clone facts:

- checkout: `C:\Users\scara\lane-work\rc-binding-repo`
- HEAD exactly `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
- `core.autocrlf=input`
- default `git status --porcelain` output empty at observation time
- hardened helpers absent from the pinned tree:
  - `lane-evidence/atlas/uat-execution/harness/witness-server-app-env-ui.mjs`
  - `lane-evidence/atlas/uat-execution/harness/git-evidence.mjs`
- pinned `freeze-journal.mjs` sha256 `3cd524dcd1a86dc83189bfef871343e360490b19f649805e080c04aaa624727c`

Relevant journal entries copied mechanically in the transcript:

```json
{"seq":1,"key":"checkoutCleanAtStart","value":true,"recordedAt":"2026-12-18T08:59:52.009Z","witness":{"type":"machine","kind":"checkout-clean","command":"git status --porcelain","observed":{"dirtyFileCount":0,"headSha":"4d5fb191232258b5ee9a7cea54bb2a2f4ef45810","dirtyFiles":[]}}}
{"seq":10,"key":"serverAppEnv","value":"test","recordedAt":"2026-12-18T09:15:12.435Z","witness":{"type":"machine","kind":"server-app-env","command":"process.env.APP_ENV capture at witness time","observed":{"APP_ENV":"test"}}}
```

The running server was observed only as an operating-system process, without interaction:

```text
node ...\next\dist\bin\next start -p 3110 -H 127.0.0.1
```

The checkout `.env` contains `APP_ENV=test` (other `.env` contents were not inspected or copied). This supports consistency but does not repair the witness-binding gap.

## Exact-worktree/status-clean impact

### What the witness proves

The journal accurately records the result of the command it says it ran: `git status --porcelain`. At observation time the same command was empty. Under a **status-clean** doctrine, the witness is internally truthful.

### What it does not prove

It does not prove that the worktree contains only exact-pin tracked bytes plus adjudicated operational artifacts. Active `.git/info/exclude` bytes are exactly:

```text
scratch/
```

sha256 `48a5d69ced95acba3b51635040c664e84e79d6ec7f91d7c02927065fc3dc9e2a`.

Because of that active mutable exclude, `scratch/` is invisible to the witness. At observation time `scratch/` contained eleven operational files, including transcripts, the active journal, the driver runner, and credential-named files `owner-pw` and `contractor-pw`. I did not read or copy credential contents. The inventory is in the transcript.

This is not evidence of malice or unexpected residue. Most or all of these files are required by the pinned runbook design. It is evidence that the witness name and downstream prose must not be inflated into exact-worktree cleanliness.

### Why this is a real runbook contradiction, not only a terminology concern

The pinned checklist instructs the operator to write `scratch/uat-rc-env.sh`, initialize `scratch/freeze-journal.json`, and only then witness checkout cleanliness. Those writes are inside the repository. Unless `scratch/` is ignored or the witness is explicitly defined as status-clean-under-pin-and-local-ignore-rules, the witness cannot pass. Atlas's disclosure that the first run identity was voided before provisioning demonstrates exactly this failure mode: scratch artifacts dirtied the fresh clone before `.git/info/exclude` was established and the machinery correctly witnessed false.

The current run's repair was to establish `.git/info/exclude` so the same operational residue is no longer status-visible. That is transparently disclosed and narrow in this instance, but it is still a mutable operator-controlled evidence-shaping channel that the journal does not hash-bind.

## serverAppEnv impact

Atlas had already documented the exact limitation in `fm-r1-r8-closure-evidence-2026-12-17.md`: the witness captures the spawning shell's `APP_ENV` and binds the server by procedure, not cryptographic/process linkage. The pinned checklist says the same. Therefore this is an adjudicated/design residual rather than a newly concealed defect.

The live impact is:

- journal evidence proves the shell had `APP_ENV=test` at witness time;
- `.env` also says `APP_ENV=test`, so the most likely server configuration is consistent;
- the journal does not prove the running server process actually inherited or rendered `test`;
- no server interaction was performed in this assessment, so I make no independent live UI claim about the binding server.

The v4 candidate's UI witness closes this specific evidentiary gap in a development-server validation context, but that candidate is not in the pin and cannot retroactively upgrade the current run.

## Patch/provenance control observations

As a control, the canonical LF v4 patch blob applies cleanly at the pin when read through `git show`:

```text
canonical_lf_apply_check_rc=0
```

A direct application attempt using this lane's Windows working-tree copy fails because checkout under `autocrlf=true` has converted the patch file to CRLF:

```text
direct_lane_worktree_crlf_apply_check_rc=1
```

This does not affect the binding clone, which correctly has `core.autocrlf=input`. It does reinforce the existing CRLF canon: only the canonical LF object/hash is evidence; a Windows working-tree copy is not hash-stable evidence.

## Decision required before accepting the binding package

I request a short CTO ruling on these acceptance questions:

1. Is `checkoutCleanAtStart` certification semantics merely **status-clean under active ignore rules**, or is it intended to mean exact/full-worktree cleanliness?
2. For this specific run only, is exact `.git/info/exclude` content `scratch/\n` acceptable as a controlled operational scratch whitelist, given that Atlas disclosed its creation and this lane independently observed its exact narrow content?
3. Is shell-captured `APP_ENV=test` plus `.env` agreement acceptable under the already-recorded witness-hardening deferral, or must the binding package withhold any server-environment certification claim beyond “operator shell witnessed test”?
4. What exact restriction sentence must be carried into the final binding record? Suggested candidate:

> Witness-provenance restriction: `checkoutCleanAtStart` is a git-status witness under active ignore rules with a controlled `scratch/` exclude, not exact-worktree cleanliness; `serverAppEnv` is a spawning-shell witness corroborated by `.env`, not server-process or server-rendered-machine evidence. Validation-witness hardening remains a deferred fast-follow.

## Future repair direction, not a claim of current repair

The already-staged v4 candidate repairs the authenticated fresh-login/UI extraction gap and detects mutable exclude/sparse channels, but exact-worktree doctrine remains undecided. A future batch should either:

1. move operational scratch artifacts outside the repository and enforce strict residue visibility; or
2. define an exact, finite operational whitelist and machine-witness both the whitelist bytes and a residue inventory; and
3. split `status-clean` and `exact-worktree` names/semantics so downstream validators cannot confuse them; and
4. make server APP_ENV evidence server-process/server-rendered-machine derived rather than shell-only.

## Explicit non-claims

- I do not claim the binding run is valid or invalid; this is adjudication input.
- I do not claim hidden malicious residue. The observed hidden residue is consistent with the pinned runbook's own operational design.
- I do not claim the server environment is wrong. Shell and `.env` agree on `test`.
- I do not claim independent validation of any driver output, database state, chain-walk result, or final package.
- I do not claim post-hoc observation can retroactively become a journal machine witness. It can only be compensating external evidence if the CTO accepts it.
