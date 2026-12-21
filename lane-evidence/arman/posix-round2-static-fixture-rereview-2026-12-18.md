# Arman — posix round-2 static/fixture re-review

Date: 2026-12-18T16:18Z
Lane: arman
Scope: exact bytes after Atlas commit `f9c0e2929c378e1125ca7c3cc850a17545d43584` (`posix PX-F1-R1/PX-F4 repairs`)
Verdict: **SCOPED STATIC/FIXTURE PASS for the two repaired dimensions only — not a binding Linux acceptance PASS**

This review executed exact-shipped-function fixture probes on this Windows-local lane. It does not claim live Linux behavior, does not replace the CTO-required single final-bytes Linux verification cycle, and does not certify binding reliance.

## Exact inputs

- emitter: `lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs`
  sha256 `f42be7e9a5796742f1301beeb561886f51bcf07c484e7c7f813ff1c8a8b5f5dd`
- launcher: `lane-evidence/atlas/uat-execution/harness/freeze-server-launcher.mjs`
  sha256 `485980e8e50fec6ab53e8a5ce18f807dd1a155f7f1097ff32c4685f18d6a3401`
- positive controls: `lane-evidence/atlas/uat-execution/harness/positive-controls-env-attestation.mjs`
  sha256 `7e8ea1d08e926115ce3d4f729857cb965f2dd9f1779cd1df4141ba589ff004dc`
- probe harness: `lane-evidence/arman/arman-posix-hardening-fixture-probes-2026-12-18.mjs`
  sha256 `1ba1748af03482862e2bee2ab370301d5a8f6c6836c2845dfc10cb6de22edba7`
- machine output: `lane-evidence/arman/arman-posix-round2-fixture-probe-output-2026-12-18.json`
  sha256 `6986a858556e9103d231622a17da8a385450cf6129ee06153fc02c969ac1c4da`

Reproduction:

```bash
node lane-evidence/arman/arman-posix-hardening-fixture-probes-2026-12-18.mjs
```

Observed here: exit `0`, **13/13 pass**.

`node --check` passes for emitter, launcher, positive controls, the probe harness, and the updated Linux verification pack. Atlas's own 31/31 positive-control claim was not independently reproduced here because this lane clone lacks the production-build/dependency preconditions; that remains honestly unclaimed.

## Mechanically verified closures

### PX-F1-R1 closed at fixture level

The exact shipped `posixSocketOwnerPid` function now refuses both orders of the mixed visible/invisible exact-tuple matrix:

- visible-pid exact row followed by pid-less exact row -> `null`
- pid-less exact row followed by visible-pid exact row -> `null`

The original distinct-visible-multi-pid classes also remain closed: same-row distinct pids and multi-row distinct pids both return `null`; a single exact owner still yields its pid; same pid with multiple fds is not falsely treated as ambiguity.

### PX-F4 closed at fixture level

The anchor logic is now platform-conditional. Because this lane is Windows-local, the exact inline source was evaluated with explicit controlled platform objects rather than relying on ambient `process.platform`. Results:

- linux simulation: `/HOME/BUILD/RC-PIN` does **not** anchor `/home/build/rc-pin`
- linux simulation: exact-case `/home/build/rc-pin` does anchor
- win32 simulation: case folding remains active, matching Windows filesystem semantics

This is the correct semantic split: posix exact-case, win32 folded. It is not live Linux evidence.

## Linux verification pack strengthened

The executable-ready pack has been updated again:

- updated pack sha256: `fc80a688a86e6f6bd7cd8fb2723bf4d9c15a2969e61a2d9f5bfa4fa0736f9342`
- retains the prior `--getconf` mandatory pinned-measurement integration
- adds a live `case-flipped-checkout-anchor` negative vector:
  - spawns a real loopback listener whose command line contains a case-flipped variant of the checkout path plus next-shaped tokens
  - binds artifact identity to that exact pid/port
  - requires nonzero refusal with no emitted artifact
  - pre-PX-F4-repair lowercase comparison would have accepted this shape; exact-case posix anchoring must refuse it
- records anchor pid, readiness, command line, and case-flipped path in setup/summary evidence

The pack passes `node --check` but has **not** been live-executed here. It remains input to the designated Linux verification cycle.

## Remaining honest limits

1. This is not the CTO-required fresh independent live Linux verification cycle.
2. No claim is made that all 31/31 Atlas controls pass; only syntax checks and Arman's exact-shipped-function fixture probes executed here.
3. The fixture probes cover the repaired parser/derivation/anchor dimensions, not every possible posix measurement race or operator-controlled-host attack. Operator malice remains outside the emitter threat model.
4. Final binding acceptance remains blocked until the non-operator Linux cycle executes the final bytes and publishes PASS, with Viktor corroboration and the rest of the independent verification layer.
