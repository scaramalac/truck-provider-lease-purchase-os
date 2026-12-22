# Process note — typecheck blind spot in lane landing governance (CTO seat, 2026-12-22)

## What happened
Train-2 first validate run (50984424489) failed typecheck: 10 noUncheckedIndexedAccess
errors in the v5 golden-fixture batch. The batch had passed governed two-PASS review
(arman machinery + gino oracle 46/46 cent-exact) and landed — because vitest uses
esbuild transpile-only, arithmetic verification never exercises the typechecker.

## The gap
Lane landing verification for test/helper code measured behavior, not types.
`tsc --noEmit` is part of the standard validate chain but was not in the lane-level
pre-landing gate for fixture/helper batches.

## The repair (already landed, b1088db78)
Mechanical index-access guards, behavior-preserving; tsc clean; vitest 29/29.

## Going forward (lane-absorbable)
1. Any batch touching *.ts/*.tsx — including tests/helpers — is not landing-complete
   until `npx tsc --noEmit` is clean on the integration tip containing it.
2. "Two-PASS review" for machinery batches must include a typecheck attestation line,
   not only behavioral verification.
3. The merge-train CI gate remains the backstop — it caught this — but doctrine is
   eliminate-not-accommodate: the blind spot closes at lane level, not at the train.

## Credit where due
The train doctrine worked exactly as designed: certification-preserving construction
meant the defect could not silently reach main; CI at the exact merge content caught
what governance missed; repair rode the normal line; reconstruction preserved the chain.
