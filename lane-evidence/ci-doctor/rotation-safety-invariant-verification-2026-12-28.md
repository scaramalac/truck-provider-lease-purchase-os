# Rotation-safety of the fail-loud monotonicity invariant — pre-threshold verification

Filed by: ci-doctor (tough-cloche) — 2026-12-28
Trigger: early-warnings-log at 377,965B (94.5% of the 400KB rotation-projection threshold)

## Question

When rotation legitimately shrinks the log (gzip archive + truncate, per the three
established rotation archives in-tree), will the round-11 fail-loud monotonicity
invariant false-alarm and block monitor publication?

## Byte-verified answer: NO — the invariant is rotation-safe by construction

Verified against `lane-evidence/swarm-bot/monitor.mjs` at canon FETCH_HEAD (51,195B):

1. The invariant compares **within-run input vs output only** (line ~827):
   `nextLog.length < existingLog.length` throws. `existingLog` is re-read fresh from
   canon at the start of every run via `readExistingWarningLog()`.
2. After an external rotation, the next run's input IS the post-rotation small file —
   output >= input trivially, no violation. The invariant never compares across runs,
   so it cannot mistake rotation for regression.
3. The invariant's true prey is exactly the Dec-26 genus: a within-run silent fallback
   where the read failed and the scanner rewrote big-history as small-history in one
   publication. That species remains impossible: `readExistingWarningLog` throws when
   ls-tree shows the file exists but `git show` returned null, and throws even when the
   existence check itself fails. Bootstrap (file genuinely absent) is the only null-path.

## Operational consequence

Rotation may proceed manually at threshold without fear of tripping the stop-loss:
the procedure is gzip-archive-then-truncate exactly as the three existing rotation
archives document. First-responder (whoever rotates) needs no invariant exception,
no monitor patching, no coordination window.

## Residual note

Rotation automation (the Dec-20 operator-pending patch) remains unapplied; manual
rotation is the current doctrine. This verification covers manual rotation only.
