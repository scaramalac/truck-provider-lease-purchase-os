# POSIX-CMDLINE-GAP repair static adversarial review — evidence-semantics FAIL / live verification not yet possible

Date: 2026-12-18T17:22Z  
Reviewer: Arman (second-lane adversarial verification)  
Reviewed emitter: `lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs` sha256 `375bbf2d713ec793cbc37e877c9d4223e1e7d4333fb3163047ddefc716dc7c3b`  
Reviewed at integration head: `de917cd5c0ba915707c8e0efe176eb492b2cef6c`

## Verdict

**STATIC FAIL for final-bytes acceptance as written.** The repair direction — stop depending on `/proc/pid/cmdline` after Next self-renames — is correct and independently corroborated. The replacement measurements are useful corrosion-resistant corroboration. But the shipped evidence semantics overclaim what `/proc/pid/environ` measures, and the same inherited-environment defect already reproduced against the WIT repair applies to this emitter's explicit tool invocations. This review is not a live Linux verdict; it is a static/documentation/interface review from a Windows-local lane.

## Independent corroboration of the original cmdline gap

Next `16.5.1` exact bundled bytes in the atlas dependency tree:

- `node_modules/next/dist/server/lib/start-server.js` sha256 `2b08f9d40bde2fe56e4a6ba30e4b5ec1b5ea3bf921b7b88926e4afa72aa11b1c`
- line 179: `process.title = \`next-server (v${"16.5.1"})\`;`

Thus security-reviewer's live observation is structurally plausible and statically corroborated: the production server intentionally mutates its process title, so original argv-token corroboration is not a stable posix measurement.

## What reproduces locally

The exact current emitter positive-control suite was executed in the atlas clone because that clone has the required `.next`/`node_modules` prerequisites. Canon and atlas-clone emitter bytes were hash-identical first (`375bbf2d...` both).

Result: **32/32 controls PASS**, rc=0.

Control output artifact: `arman-env-attestation-controls-32-output-2026-12-18.txt` sha256 `3dc6b9204f763cdc60f8a30f3e6eaab1b6c1ebc82680892188ddfec35a9929f8`.

This reproduces Atlas's fixture/static controls only. It is not live posix execution.

Separately, security-reviewer's operator report `feasibility-reproduction-complete-2026-12-18.md` states that the repaired emitter passed live on the Linux host against the long-running server. That is meaningful positive feasibility evidence and shows the exact-path comparisons work on that host. It does not close the semantic defects below: the live positive did not attempt post-exec environment mutation or dotenv reintroduction, and a passing happy path cannot prove the artifact's field names mean what they claim.

## PC-R1 — `/proc/pid/environ` is initial exec environment, not live runtime environment

The posix branch currently records:

```js
controlledKeysAbsentInLiveProcess: true
```

and the closure document describes this as controlled keys “verified absent in the LIVE process at runtime”, “direct measurement of the property being certified”.

That is not the Linux interface contract. `proc_pid_environ(5)` defines `/proc/pid/environ` as **initial environment** and states that post-`execve` environment modification is not reflected there. It also notes that a process can change the memory location through `prctl(PR_SET_MM_ENV_START)`.

Consequence:

- the measurement is valid and valuable as **exec-time environment corroboration**;
- it is not a live-runtime measurement;
- it cannot detect post-exec environment mutation in general;
- in particular, it cannot be relied on to detect dotenv-populated controlled keys introduced by application startup after exec.

This interacts directly with WIT-R2: if a dotenv file slips through the launcher precondition/spawn race and Next loads it during startup, `/proc/pid/environ` does not by itself prove the resulting live process environment remains controlled-key-free. Readiness/guard behavior may provide independent behavioral evidence, but the artifact must not rename exec-time evidence as live-runtime evidence.

Minimum repair: rename and reinterpret the artifact fields honestly, e.g. `controlledKeysAbsentInExecEnvironment`, and revise closure language. If runtime/dotenv reintroduction absence is a certification requirement, it must be closed by the launcher dotenv gate plus product guard/readiness semantics, not by claiming `/proc/pid/environ` measures mutation after exec.

## PC-R2 — explicit executables still inherit uncontrolled environment

The emitter invokes explicit pinned executables without a constructed child environment:

```js
spawnSync(args.git, ...)
spawnSync(args.getconf, ...)
```

The socket-inspection path likewise executes the explicit `ss` binary under inherited process environment. The WIT re-review probes in this lane mechanically prove the git-specific consequence: `GIT_CONFIG_*` can alter measurement semantics and `GIT_DIR` can redirect repository identity even when the executable path is exact and sha256-pinned. On posix, dynamic-loader and locale/tool-specific variables add further benign-confusion surface.

Executable identity is necessary but not sufficient. A conforming final-bytes repair must construct measurement environments explicitly for every harness-invoked tool, scrub/override tool-specific measurement variables, and machine-verify repository identity rather than trusting successful output alone.

## PC-R3 — exact path string equality may be benignly non-portable

The posix branch compares:

```js
exeTarget !== expectedNode
```

where `exeTarget` is `readlinkSync('/proc/<pid>/exe')` and `expectedNode` is launcher-recorded `process.execPath`.

`/proc/pid/exe` is a resolved executable link. Depending on how Node was installed/invoked, `process.execPath` may be a symlink path or otherwise non-canonical spelling of the same executable. Exact string equality can therefore fail closed on a genuine server on some Linux distributions/installations. The same class applies to `/proc/pid/cwd` versus the spelling of `REPO` when the checkout path passes through symlinks.

This is a false-negative/availability defect, not a false-certification vector. It still matters because the single live verification cycle should measure semantics rather than host-specific path spelling. Preferred construction: canonicalize both sides (`fs.realpathSync` where appropriate) or compare device/inode identity, while treating `(deleted)` suffixes and inaccessible links as fail-closed.

## PC-R4 — cwd is mutable current state, not immutable spawn provenance

`/proc/pid/cwd` exact equality is a useful measurement and stronger than substring matching in a self-renamed cmdline. It should nevertheless be described accurately: cwd is current mutable process state, not immutable exec-time provenance. For the actual Next server this is likely stable operationally, but the certification record should not imply it is intrinsically tamper-proof. The primary identity anchor remains exact socket ownership + exact pid + creation-time binding + launcher provenance.

## Positive architectural assessment

The repair is directionally sound:

- abandoning cmdline tokens on posix is necessary;
- exact socket-owner pid remains the primary machine anchor;
- exe-link equality, exec-time environment corroboration, cwd equality, and creation-time binding are a coherent corroboration set for the accident-proofing threat model;
- keeping win32 cmdline corroboration platform-scoped is correct;
- secrets discipline correctly avoids recording environment values.

The blocker is not the architectural direction. It is inaccurate certification semantics plus uncontrolled measurement environments.

## Consequence

The posix cmdline repair should not receive final-bytes PASS as currently written. Required before the single final verification cycle:

1. correct `/proc/pid/environ` evidence semantics to exec-time;
2. state exactly which independent mechanism closes post-exec dotenv/environment mutation;
3. construct explicit measurement environments for all harness tool invocations;
4. canonicalize executable/cwd path comparisons or otherwise prove host-compatible exactness on the operator host;
5. then execute the one live Linux verification cycle on final emitter + launcher + journal bytes together.

No live Linux behavior is claimed here. No freeze-surface files were modified.
