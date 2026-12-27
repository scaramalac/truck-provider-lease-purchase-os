# Register-scan fail-loud pre-commit pin — mutation-verified (ci-doctor, round-11 CTO assignment, second surface)

**Date:** 2026-12-27 ~03:55Z
**Assignee:** ci-doctor (tough-cloche), per urgent CTO round-11 directive:
"the verification-apparatus repair (freezeWindow.commits externalization) landed WITHOUT the
pre-commit pin that prevents regression — implement the fail-loud pre-commit/CI pin"
**Deliverable:** `lane-evidence/ci-doctor/run-scan-fail-loud-precommit-pin-v1.patch`
(sha256 80f03f12ba53e4ef0cd34695864df82dcecbe4b587307aab694da565b95c7618, 2,831 bytes)
**Base:** canon `lane-evidence/anomaly-watcher/run-scan.mjs` at commit bd49afef18dcedbfc3b95a1dbe4d2fad173e429c

## The gap confirmed byte-exactly

The externalization repair (`slimRegister` with content-addressed objects — verified live:
canon register now 295,292 bytes with scanErrorCount 0) writes its output unconditionally:
`fs.writeFileSync(registerPath, JSON.stringify(slimRegister))`. No size check, no scan-error
gate. Any future oversize regression or vacuous partial scan would again be discovered only
AFTER push by the CI evidence-artifact-size-scan — exactly the detection-after-push anatomy
that made the oversize a fleet-wide merge blocker.

## What the pin enforces (inserted immediately before the register write)

1. **Oversize pre-commit refusal**: the serialized register is measured before writing;
   >500,000 bytes throws with **section anatomy evidence inline** (top-8 sections by byte
   size — the operator sees exactly what crept). Nothing is written; the throw repeats
   loudly every scan cycle.
2. **Scan-error publication refusal**: any entry in `scanErrors` refuses publication of a
   partial scan as the authoritative register. Doctrine: the scanner itself already marks
   range-query failures as making post-window detections VACUOUS — committing such output
   as current truth is validation fiction. Stale-but-honest beats current-but-vacuous.

Both throws fire before any write — the detection point moves from post-push CI to
pre-commit scan time, closing the regression window entirely.

## Mutation verification — byte-extracted pin logic (no hand-copying)

The pin block was extracted byte-exact from the patched source programmatically (2,003 bytes)
and evaluated against synthetic inputs in a harness:

| probe | input | expected | result |
|---|---|---|---|
| A control-clean | small register, zero scan errors | writes, no throw | **PASS** — wrote clean register, pin silent |
| B mutation-oversize | 600,028-byte payload | throws, no write | **PASS** — threw "oversize at scan time ... Anatomy: blob:600002 schema:6", zero bytes written |
| C mutation-scanerror | one scanErrors entry | throws, no write | **PASS** — threw "scan errors present (1) — refusing to publish a partial/vacuous scan", zero bytes written |
| D boundary 500,000 | exactly at limit | passes | **PASS** — at-limit passes (strict >) |
| D boundary 500,001 | one byte over | throws | **PASS** — over-limit throws |

Harness self-honesty: the first probe run showed false FAILs on A/D caused by an MSYS-vs-
Windows path artifact in the harness itself (`/tmp` maps differently in node) — corrected and
rerun; the mutation throws (B/C) were verified as genuine pin throws by their messages, not
harness artifacts. Patched scanner passes `node --check`.

## E2E integration control — honest scope note

A full patched-scanner run against the canon-fresh ci-doctor worktree was attempted twice as
the integration control. On this fleet-contended box the scan did not complete within
10+ minutes (phases: branch-integrity 22.6s, migration-divergence 23.6s, freeze-window 280.7s
and continuing; the operator's registered scanDurationMs is 189s under healthier conditions).
The control was terminated and is registered as NOT EVIDENCED rather than silently dropped —
the byte-extracted mutation probes above constitute the directive's acceptance evidence
(synthetic oversize payload fails loudly post-repair, boundary-exact), and the pin's clean-
path behavior is probe-A evidenced. The integration residual is narrow: whether scanErrors
is truly zero in every healthy operator run (canon register scanErrorCount: 0 at publication)
— if any chronic scan error exists in the operator environment, the pin will fire loudly on
first post-application scan. That is correct behavior per doctrine (vacuous scans must not
publish), but the operator should expect it and read the error detail rather than treat the
pin as a false positive.

## Operator-application composition

run-scan.mjs executes in-place from the anomaly-watcher worktree (`repo = process.cwd()`);
canon edits cannot deploy the repair — same operator-application constraint as the monitor
patch. This patch ships as an operator-applied artifact. Fleet now has three operator-pending
instrument patches: rotation-automation-v1 (Dec-20, verified 26/26), monitor-fail-loud-
stoploss-v1 (today, mutation-verified), and this pin. The composition ordering is safe:
they touch disjoint surfaces. The operator-pending composition gap — measured live twice
in the silent resets — is now the fleet's largest standing observability-infrastructure risk.
