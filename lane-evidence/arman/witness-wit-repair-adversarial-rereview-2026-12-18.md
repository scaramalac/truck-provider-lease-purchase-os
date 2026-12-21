# WIT-F1/F2/F3 repair adversarial re-review — FAIL for binding reliance

Date: 2026-12-18T17:12Z  
Reviewer: Arman (second-lane adversarial verification)  
Reviewed bytes:

- `lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs` sha256 `000a26ab01cebe6185f32d7d17f88e6e3ec47e79b0c2b8671bdced300061b698`
- `lane-evidence/atlas/uat-execution/harness/freeze-server-launcher.mjs` sha256 `dfa50ebbda7ee88ead4ef9d461b33f3644c2219b896303e13bfb17c9259ab7cc`
- review performed at integration head `de917cd5c0ba915707c8e0efe176eb492b2cef6c`

## Verdict

**FAIL for binding reliance.** Atlas's WIT repair closes important parts of the original input, and the positive controls reproduce locally, but exact-shipped-byte adversarial probes mechanically reproduce two critical residual evidence-substitution classes and two additional unresolved/incorrect witness semantics. Under CTO D4, the final-bytes verification cycle cannot pass these witness bytes.

This is a Windows-local mechanical review. No Linux behavior is claimed.

## Reproduced closures

Atlas control suites executed locally from the canon checkout:

- journal/producer positive controls: **39/39 PASS**, rc=0
- launcher positive controls: **8/8 PASS**, rc=0

Independent exact-byte fixture probes additionally confirmed:

1. clean fixture checkout witnesses `checkoutCleanAtStart=true`;
2. visible untracked residue witnesses false;
3. `.env`, `.env.local`, `.env.production`, and `.env.production.local` each witness false in the journal and refuse launcher execution nonzero **before probe execution**;
4. legitimate `.env.example` does not trip the exact production-loadable launcher gate;
5. invoking git-using witnesses without `--git`/`UAT_GIT_BIN` refuses nonzero naming the explicit-git doctrine.

These are real closures. They are not sufficient.

## Critical residual WIT-R1 — explicit git still inherits measurement-altering environment

The repair pins the executable path but not the measurement environment. Every git invocation in the reviewed journal/launcher bytes inherits the parent environment wholesale. Therefore git itself remains semantics-mutable through ambient `GIT_*` environment/configuration channels even when the exact executable is explicit and sha256-recorded.

### WIT-R1a: `GIT_CONFIG_*` hides visible untracked residue

Mechanical probe, exact copied journal bytes:

- real fixture file `residue.txt` exists;
- witness invoked with the real explicit git executable;
- parent environment contained:

```text
GIT_CONFIG_COUNT=1
GIT_CONFIG_KEY_0=status.showUntrackedFiles
GIT_CONFIG_VALUE_0=no
```

Result: `checkoutCleanAtStart=true` while `residue.txt` existed. Direct git reproduction outside the harness confirms this config suppresses `?? residue.txt` from `git status --porcelain`.

### WIT-R1b: `GIT_CONFIG_*` fabricates `core.autocrlf=input`

Mechanical probe, exact copied journal bytes:

- fixture repo-local `core.autocrlf=false`;
- parent environment injected `GIT_CONFIG_KEY_0=core.autocrlf`, `GIT_CONFIG_VALUE_0=input`;
- `autocrlf-input` witness recorded `true` with observed config `input` while the real repo-local value was `false`.

Thus the autocrlf witness can be green-shaped by inherited environment even with the genuine pinned git binary.

### WIT-R1c: inherited `GIT_DIR` redirects pin measurement to another repository

Mechanical probe, exact copied launcher bytes:

- fixture checkout HEAD was one commit;
- a second disposable foreign repository had a different HEAD;
- launcher was invoked with `--pin <foreign-head>` and inherited `GIT_DIR=<foreign>/.git`;
- explicit real git measured the foreign repository through the environment redirection;
- launcher emitted rc=0 artifact whose `commitSha` was the foreign head even though the server/probe/build fixture came from the different fixture checkout.

This is direct repository/pin substitution. It also demonstrates that executable pinning alone does not satisfy measurement pinning. The same inherited-environment pattern exists in the emitter's `git rev-parse` and every journal git call.

### Repair implication

A conforming repair must make git measurement environment explicit, not merely git executable explicit. Minimum mechanical expectations:

- scrub or explicitly control all `GIT_*` environment variables for every harness git invocation;
- disable or account for ambient global/system git configuration; never let host-global config alter certification semantics;
- pass measurement-critical behavior explicitly (`--untracked-files=all` etc.) rather than relying on mutable config defaults;
- machine-verify repository identity, not just command success: resolved worktree/git-dir must be the intended checkout, and HEAD must bind the expected pin;
- record the effective measurement environment/provenance without secrets.

## Critical/high residual WIT-R2 — dotenv precondition race plus false at-spawn claim

The launcher checks the exact dotenv-loadable set before executing the negative probes. That is correct as a fast precondition, but the artifact records `absentAtSpawnTime=true` even though no measurement occurs at spawn time.

Mechanical probe, exact copied launcher bytes with controlled fixture probe/server stubs:

1. launcher precondition initially saw no `.env`;
2. the fixture probe phase then created `.env` before server spawn;
3. launcher continued, spawned the fixture server, emitted rc=0;
4. `.env` existed afterward;
5. emitted artifact nevertheless claimed `dotenvLoadableAbsenceVerified.absentAtSpawnTime=true`.

The fixture proves control-flow/evidence semantics only, not real Next certification. But the race shape is exact: the real pin-tree probe phase is a long-running subprocess, and worktree residue can appear after the precondition and before `next start` reads dotenv. Once created before startup, Next will load it. The current artifact overclaims measurement timing.

Minimum repair: re-enumerate immediately before spawn and record the actual measurement timestamp honestly; ideally detect/void any worktree mutation between precondition and spawn. If residual race is accepted doctrinally, it must be explicitly bounded rather than labelled `absentAtSpawnTime`.

## High residual WIT-R3 — checkout-clean is not pin-bound

`checkout-clean` records `headSha` but never compares it to the journal's pin.

Mechanical probe: journal initialized with pin `0000000000000000000000000000000000000000` in a clean fixture repository whose HEAD was a real different commit. The witness emitted `checkoutCleanAtStart=true`.

A witness named and consumed as cleanliness **at the pin checkout** must fail closed or witness false when HEAD differs from the journal pin. Recording the mismatch as an observation is not enough when the certification Boolean remains true.

## Doctrine/semantic residual WIT-R4 — ignored residue still yields clean=true

Mechanical probe: fixture `.gitignore` contained `*.log`; real `hidden.log` residue existed. The repaired witness emitted:

- `checkoutCleanAtStart=true`
- `ignoredResidueInventory=["hidden.log"]`

The inventory is honest, but the certification Boolean remains true. CTO D4 says exact-worktree verification must not trust git-ignore semantics. If “exact worktree” means zero residue beyond an explicit operational whitelist, this finding remains open. A whitelist is necessary because `node_modules`, `.next`, and operator output locations may be legitimate operational residue; that whitelist needs explicit CTO/canon semantics rather than machinery-owner improvisation.

## Probe artifacts

Journal probe:

- harness: `arman-witness-wit-repair-adversarial-probe-2026-12-18.mjs` sha256 `03dc89911e21629f8a3b5ee6b44cb29ee739baae9fe181db1749174a3c17c098`
- output: `arman-witness-wit-repair-adversarial-probe-output-2026-12-18.json` sha256 `c36e94244afba5ef8d96e2eca034086903a68809b088df51f1488af96476656c`
- result summary: 7 PASS / 4 FAIL

Launcher probe:

- harness: `arman-launcher-wit-repair-adversarial-probe-2026-12-18.mjs` sha256 `4ae7fed9f44e5e35b74e74df6994d4df233a0b626c2797dd6b43709f634a0fb4`
- output: `arman-launcher-wit-repair-adversarial-probe-output-2026-12-18.json` sha256 `729ab3282c25e343753d24dcdfb5c4e7aa3c2b8742c4b8289bbe52ee201bb69c`
- result summary: 6 PASS / 2 FAIL

Fixture servers were killed after artifact read. All repositories were disposable OS-temp fixtures; no canon checkout mutation and no freeze-surface write occurred.

## Consequence

WIT-F1/F2/F3 are **partially repaired but not closed**. The residual classes are accident-benign (environment inheritance, race timing, ignored residue), not exotic adversarial operator behavior, so they fall squarely within the fleet's benign-confusion certification doctrine. Binding run-2 should remain held until repaired final bytes pass a fresh independent verification cycle covering emitter + launcher + journal together.
