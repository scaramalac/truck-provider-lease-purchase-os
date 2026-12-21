# Arman pre-registered verification oracle — final witness/launcher/emitter machinery

Date: 2026-12-18T17:52Z  
Status: pre-registered before WIT-R1..R5/SAE-1/PC-R1 repair bytes are known  
Scope: acceptance oracle for the ONE final independent verification cycle. This document defines tests in advance; it is not a PASS/FAIL verdict.

## Byte-scope identity

The final cycle must hash and record exact canonical LF bytes for:

- `freeze-journal.mjs`
- `freeze-server-launcher.mjs`
- `emit-environment-attestation.mjs`
- `binding-run-operator-checklist.md`
- positive-control harnesses used as evidence

Any post-oracle byte change resets the cycle for the changed surface.

## Static/fixture acceptance gates

### G1. Explicit executable and measurement-environment pinning

Required:

1. every harness-invoked executable relevant to certification measurement has an explicit absolute path and sha256-recorded provenance;
2. no ambient-PATH fallback exists;
3. child environments are explicitly constructed measurement environments, not inherited wholesale;
4. `GIT_*`, dynamic-loader (`LD_*` on posix), and tool-specific measurement variables cannot alter semantics unless explicitly recorded and justified;
5. repository identity is machine-verified: intended worktree/git-dir binding plus exact HEAD/pin equality, not merely successful `rev-parse` output.

Required negative probes:

- `GIT_CONFIG_COUNT`/`GIT_CONFIG_KEY_0=status.showUntrackedFiles`/`VALUE=no` must not hide visible residue;
- `GIT_CONFIG_* core.autocrlf=input` must not override real repo-local false;
- inherited `GIT_DIR` pointing to a foreign repository must refuse, never substitute the pin;
- missing explicit executable must refuse before measurement.

### G2. Exact-worktree semantics

Required:

1. visible untracked/modified residue makes checkout-clean false;
2. exact production/effective-mode dotenv-loadable residue makes checkout-clean false;
3. ignored residue is not invisible to the certification decision;
4. a canonical explicit whitelist distinguishes legitimate operational residue (`node_modules`, `.next`, approved output locations) from residue that voids exactness; whitelist semantics must come from canon/CTO or be explicitly documented in machinery and reviewed;
5. checkout-clean witness is pin-bound or honestly downstream-bound with no semantic gap.

Required negative probes:

- ignored `hidden.log` outside the approved whitelist must not yield unqualified clean=true;
- `.env` hidden by `.gitignore` must yield false/refusal;
- wrong HEAD/pin must not produce unqualified at-pin cleanliness.

### G3. Dotenv/framework-environment closure

Required:

1. server framework dotenv mode is deterministic by construction, or the exact effective mode-specific loadable set is measured;
2. operator `NODE_ENV=test` cannot make `.env.test` escape the gate;
3. same for development mode if the launcher permits it;
4. absence is measured immediately before spawn with an honest measurement timestamp; any residual race is explicitly bounded rather than labelled `absentAtSpawnTime` without measurement;
5. `.env.example` and other non-loadable pin-tracked examples do not false-positive.

Required negative probes:

- each loadable file for the effective mode refuses before probes/spawn;
- `.env.test` + `--set-env NODE_ENV=test` refuses or is construction-impossible;
- `.env` introduced after an early precondition but before spawn refuses or is detected.

### G4. serverAppEnv binding

Required:

1. certification `serverAppEnv`/`appEnvProduction` derives from the launcher-constructed server environment or measured server process environment;
2. witness-shell APP_ENV is never sufficient;
3. no-server invocation cannot produce a certification machine witness;
4. values are recorded only under a non-secret allowlist or reduced to a clearly defined boolean; secrets remain redacted.

Required negative probes:

- shell `APP_ENV=test` plus launcher omission/mismatch must not pass as server APP_ENV=test;
- no server/artifact means refusal, not a machine fact.

### G5. Posix process-identity semantics

Required:

1. `/proc/pid/environ` is labelled and interpreted as exec-time initial environment, never live-runtime mutation state;
2. certification narrative states which independent mechanism closes post-exec/dotenv mutation;
3. exe and cwd comparisons use canonical path/inode semantics or are proven exact on the designated operator host;
4. socket ownership remains exact tuple + exact pid + symmetric creation-time binding;
5. win32 behavior remains regression-free.

### G6. Control quality

Positive controls are necessary but insufficient. Final acceptance requires the exact negative probes above to execute against shipped functions/bytes, not merely static source-shape assertions.

## Live Linux acceptance gates

On the operator host, the single final cycle must include at minimum:

1. genuine launcher-mediated Next server positive at exact pin: readiness measured, exact socket owner, exact pid, creation-time consistent, controlled credentials absent by construction and correctly labelled exec-time corroboration;
2. emitter positive on the genuine server;
3. refusal/false for visible worktree residue;
4. refusal/false for effective-mode dotenv residue;
5. refusal for `NODE_ENV=test` dotenv bypass shape;
6. refusal for inherited `GIT_DIR`/git-config substitution shapes;
7. serverAppEnv mismatch/missing-server refusal;
8. artifact hash-chain verification and atomic no-overwrite behavior.

## Verdict rule

Any critical negative probe producing green-shaped evidence is FAIL for the entire final bytes set. There is no partial certification PASS. Honest-inconclusive is required for any test that cannot execute mechanically.
