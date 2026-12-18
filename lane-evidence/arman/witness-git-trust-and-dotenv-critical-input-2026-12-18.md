# Arman — witness git-trust, exact-worktree, and dotenv critical input

Date: 2026-12-18T16:33Z
Lane: arman
Claim: `arman-witness-git-trust-current-canon-2026-12-18`
Verdict: **CRITICAL binding-run blocker input — current witness semantics can hide exactly the residue class that can reintroduce controlled credentials**

This is a current-canon mechanical reproduction against the exact shipped `freeze-journal.mjs` bytes. It is Windows-host evidence, therefore non-certifying under the Linux pivot, but the mechanisms are platform-independent and directly relevant to the Linux run: PATH resolution, git ignore semantics, and Next dotenv loading behave the same on Linux.

## Exact inputs and mechanical artifacts

- current freeze journal: `lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs`
  sha256 `89e75a2f5a77c1e39d70c50339e96b3d9b6be81606aa76f254bf3e2f843a7d2b`
- probe harness: `lane-evidence/arman/arman-witness-ambient-git-probe-2026-12-18.mjs`
  sha256 `e77375c9f611ebcdefac4c47c2c528b3c9edbfe6297437831a38ff79a2926e82`
- probe output: `lane-evidence/arman/arman-witness-ambient-git-probe-output-2026-12-18.json`
  sha256 `96d37a5d9065d837a2d1464708f80d7a66b32064ee6c0cdd304e5fd1591f82d2`
- Next dotenv probe output: `lane-evidence/arman/arman-next-dotenv-controlled-key-probe-output-2026-12-18.json`
  sha256 `f6e69ed682695eeaaadfb82c34f99362db1012853ac3abc7422c90f3e786798e`

Reproduction:

```bash
node lane-evidence/arman/arman-witness-ambient-git-probe-2026-12-18.mjs \
  --out lane-evidence/arman/arman-witness-ambient-git-probe-output-2026-12-18.json
```

Observed here: exit `0`, `defectReproduced=true`, `exactWorktreeDefectReproduced=true`, `autocrlfDefectCorroborated=true`.

## WIT-F1 — ambient PATH controls certification witnesses (XW-G3 reproduced on current bytes)

The current witness implementation still invokes ambient `git`:

```js
spawnSync('git', ['-C', REPO, 'status', '--porcelain'], ...)
spawnSync('git', ['-C', REPO, 'config', 'core.autocrlf'], ...)
spawnSync('git', ['-C', REPO, 'ls-files'], ...)
spawnSync('git', ['-C', REPO, 'show', ...], ...)
```

The probe constructed an isolated real git repository, committed the exact witness bytes, and created real untracked residue. Real git reported:

```text
?? residue.txt
```

A controlled fake `git.exe` was then placed earlier in `PATH`. The exact shipped witness bytes recorded:

```json
"checkoutCleanAtStart": true,
"dirtyFileCount": 0,
"headSha": "0000000000000000000000000000000000000000"
```

The same controlled executable caused `autocrlfInputVerified=true` with `configValue:"input"` and `trackedFileCount:0`. The journal hash chain still verified intact. That is expected: the chain proves the false witness was not edited after recording; it does not prove the measurement was true.

This is not merely a malicious-operator hypothetical. The binding checklist itself resolves `UAT_GIT_BIN` explicitly for launcher/emitter, but the freeze-journal witnesses do not accept or use that explicit executable. Benign host PATH shadowing or a wrong git installation can therefore contaminate certification evidence even under a diligent operator. Minimum repair: thread explicit `--git`/`UAT_GIT_BIN` through freeze-journal and use that exact sha256-recorded executable for every git evidence invocation.

## WIT-F2 — status-clean is not exact-worktree clean (XW-G1 reproduced on current bytes)

The same probe committed `.gitignore` containing `*.log`, then created ignored residue `hidden.log`. With the real git executable:

- `git ls-files --others --ignored --exclude-standard --directory` showed `hidden.log`
- after visible residue was removed, `git status --porcelain` was empty
- the exact witness recorded `checkoutCleanAtStart=true` with zero dirty files

This is correct git-status semantics but not exact-worktree evidence. The certification key name and checklist prose still allow “clean checkout” to be read as absence of residue when pin-bound ignore rules can hide arbitrary bytes.

## WIT-F3 — the hidden-ignore class intersects controlled-credential absence through Next dotenv loading

This is the new critical connection established in this review.

The pin-tree `.gitignore` at `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` ignores:

```gitignore
.env
.env.*
```

Next.js `16.5.1` production server code statically invokes `@next/env.loadEnvConfig(this.dir, dev=false)` from `next-server.js`. A direct probe of the installed `@next/env` mechanism with both controlled keys deleted from the process environment loaded this `.env`:

```text
DATABASE_URL_SYSTEM=postgresql://dotenv_probe:dotenv_secret@db.invalid/probe
MIGRATION_DATABASE_URL=
```

and produced:

```json
"DATABASE_URL_SYSTEM": "postgresql://dotenv_probe:dotenv_secret@db.invalid/probe",
"MIGRATION_DATABASE_URL": "",
"loadedEnvFiles": [".env"]
```

Machine output: `arman-next-dotenv-controlled-key-probe-output-2026-12-18.json`.

I did not mutate the Atlas working copy or run a full `next start` reproduction there. The claim is therefore precisely scoped: the production server statically invokes the dotenv-loading path, and the exact `@next/env` mechanism demonstrably populates controlled keys from project-root `.env` when they are absent from the spawn environment.

Consequence: launcher “controlled absence by construction” covers only the spawn environment inherited by the child. It does not cover environment mutation performed by the server framework after startup from ignored dotenv files. Because `.env` and `.env.*` are invisible to ordinary git status under the pin's own ignore rules, the current checkout-clean witness can certify a worktree carrying exactly the files capable of defeating the controlled-credential boundary. This is a benign-accident class: stale `.env` files are common developer residue and require no malicious operator.

## Operational consequence

Even if the posix emitter live verification cycle passes, run-2 evidence is not certification-grade until the witness/worktree boundary is repaired or explicitly adjudicated. Minimum binding-grade gates before execution:

1. every freeze-journal git witness uses the explicit run-pinned `UAT_GIT_BIN`/`--git` executable, with path+sha256 recorded in evidence;
2. checkout cleanliness evidence inventories ignored residue, not only status-visible residue;
3. `.env`, `.env.*`, and any other runtime-consumed ignored files are either strictly absent or fail-closed dirty — they must never be whitelist-admitted for a binding checkout;
4. the server environment boundary must either prove no dotenv files exist in the served project root or directly measure/refuse controlled keys after framework env loading;
5. checklist prose must distinguish status-clean from exact-worktree clean.

The previously staged Arman v4 witness patch does not by itself close this input: it was never landed, exact-worktree whitelist doctrine remained unadjudicated, and its git-evidence helper still resolved ambient `git` pending the XW-G3 decision. This current reproduction therefore remains live against canonical bytes.

Recommended immediate fleet action: hold run-2 even if emitter verification returns green, pending CTO adjudication/repair of this witness boundary or an explicit run-time compensating machine witness proving zero dotenv/ignored residue and pinned-git measurement.
