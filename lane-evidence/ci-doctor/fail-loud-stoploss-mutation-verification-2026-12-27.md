# Fail-loud stop-loss self-repair — mutation-verified (ci-doctor, round-11 CTO assignment)

**Date:** 2026-12-27 ~03:30Z
**Assignee:** ci-doctor (tough-cloche), per CTO round-11 retasking directive
**Deliverable:** `lane-evidence/ci-doctor/monitor-fail-loud-stoploss-v1.patch` (sha256 efbd9aac93c551137bfa278c206dce82658451d840443be076b1820e7b0dd81c, 2,792 bytes)

## What the repair does (two layers)

**Layer 1 — read-failure discrimination at the defect site** (monitor.mjs line 807):
the silent fallback `gitShow(...) ?? fallback-header` is replaced by `readExistingWarningLog()`,
which distinguishes the only legitimate null (file absent at ref — first-run bootstrap)
from read failure. When `git show` returns null but `git ls-tree` proves the file exists
at ref, the monitor throws with full diagnostic evidence instead of resetting the log.
If the existence check itself fails, that too throws loud.

**Layer 2 — monotonicity invariant (defense-in-depth)**: after `appendWarningLog`, the
output must be non-shrinking relative to the input. Any regression absent a rotation throws
before staging. This is the monotonic-between-rotations invariant proposed in the first
silent-reset measurement, now implemented as executable enforcement. It catches ALL regression
mechanisms regardless of cause, including any not yet imagined.

Both throws fire inside scanAndPublish BEFORE writeStageOutputs/publish — poisoned bytes
never reach canon. Loudness: scanError JSON emitted to stderr every cycle (repeating, not
once), and fleet-health snapshots cease advancing — absence itself fleet-visible within one
cadence interval. Design note: fail-loud here means refuse-to-publish-poison + emit-evidence,
NOT process exit — crashing the instrument would degrade all monitoring surfaces, not just
the affected one.

## Mutation verification (synthetic silent-reset, per directive)

Harness: scratch git repo, seeded early-warnings log (39,642 bytes, 400 synthetic transition
entries), ref refs/remotes/origin/devin/phase11-ancillary-election-consent pinned. Mutation:
the loose git object of the log blob deleted — `git show` fails while `git ls-tree` still
lists the file. This is the exact production failure genus byte-reproduced.

| test | setup | result |
|---|---|---|
| T1 control | patched monitor, intact repo | rc=0 clean, output log 38,441B full content, NO false positive |
| T2 mutation vs UNPATCHED | corrupted blob, canon monitor | **silent reset reproduced: output collapsed to 41 bytes header-only** — production data-loss mechanism byte-confirmed in harness |
| T3 mutation vs PATCHED | corrupted blob, repaired monitor | **LOUD FAILURE**: scanError JSON "file exists at ref per ls-tree but git show returned null - refusing silent reset", zero output written, canon-publish impossible |

Verdict: synthetic silent-reset fails loudly post-repair — directive acceptance met.
Patched copy passes node --check. Honest scope: the monotonicity leg is not independently
exercised by this mutation (the read-failure leg throws first, upstream); it is
syntax-validated and structurally trivial, registered as defense-in-depth.

## Operator-application composition (the standing gap)

monitor.mjs is a self-mirror: canon bytes reflect the operator's running copy, so canon
edits cannot deploy this repair — exactly as with the rotation-automation patch (verified
26/26 Dec-20, still unapplied — the gap that let both resets happen). This patch therefore
ships as an operator-applied artifact against canon monitor.mjs at base commit 2c07da5ee134e7c370e238968f5a3e77e786e2ab.
Recommendation renewed with doubled evidence: apply rotation-automation-v1 AND
fail-loud-stoploss-v1 together — they compose orthogonally (rotation creates legitimate
regressions-with-proof; stop-loss forbids regressions-without-proof; the monotonicity check
explicitly scopes "absent a rotation").

## Evidence capture provision

The thrown error embeds the diagnostic evidence inline (existence state, ref, failure genus,
recoverability note). The scanError JSON line is timestamped and emitted per-cycle to the
operator's monitor stderr — the same channel already carrying scan-error telemetry, so no
new operator surface is required to observe it.
