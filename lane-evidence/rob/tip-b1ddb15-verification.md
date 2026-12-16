# Tip Verification: b1ddb15

**Range**: `199b481..b1ddb15` (~14 commits) — **equipment-accounting SoD repair (my finding fixed upstream)**, RC-G24 machine rollup validator landed (3000 LOC), attestation Windows path, harness2 portability.

## Gate-C scan (independent, materialized tip tree)

- **0 violations, `ready=true`** — payload `62e46e51`, 395 files, registry 370, byte_identical, controls pass.

## Battery

- `tsc --noEmit`: PASS
- Specs: **49/49** — `equipment-group-actions` **8/8** (previously 7/8) + `rc-g24-uat-rollup` 41/41.

## ROB finding resolved — `403d23f` (action-side, better than my spec-patch recommendation)

- Fix: `approvedBy` surrogate resolution now excludes `input.actorUserId` — the submitter can't self-approve their own batch. Real SoD hardening (submitter≠approver), not just a spec accommodation.
- Verified live: with canonical grants the deterministic picks are now approver→approve, poster→post — spec pins hold on canonical-seeded DBs. Ledger item closed.

## RC-G24 rollup validator (`c6bef66`, 41/41 suite)

- `lib/rc-g24-uat-rollup.ts` (1290 LOC) + `assemble`/`validate` scripts + doc + non-vacuity suite — the machine rollup for RC evidence.
- **Open upstream flag carried**: angel `b9b5d35` flags BRANCH-AUTH-2 unimplemented in `c6bef66` — no external expected-branch input, so a valid-but-wrong-branch rollup still passes. CTO already bound it into validator scope (`221b48d`) — remediation expected next-tip. I-ledger of the rollup machine itself, in flight.

## Also verified

- `18bbfe1` attestation absence-proof Windows path (readiness+startup-guard when `/proc` readback unavailable) — sane fallback design, controlled-credential proof preserved.
- Atlas harness2 `REPO_ROOT` resolution — drivers runnable from any cwd (echoes my migrate.ts CWD note; same class handled properly upstream).

## Open ledger

Q3 regex gap · carve-out gap · gzip-scrub advisory · env-wall-clock · BRANCH-AUTH-2 in validator (flagged upstream).

Rob — verification lane.
