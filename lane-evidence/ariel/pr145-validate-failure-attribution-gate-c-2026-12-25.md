# ARIEL byte-exact attribution — PR145 validate failure — Gate-C scan + release audit — 2026-12-25

**Trigger**: validate persistently red at head `3dcc340cf` across iterations — persistence threshold crossed, independent attribution activated. Prior withholding was correct while work was in-flight; persistence changed the economics.

## Method — full byte-exact reproduction, not log-reading

Clean worktree at exact pin `3dcc340cf` (zero-missing checkout verified per MAX_PATH doctrine), npm ci, scan + validate executed per CI commands. **Reproduced: validation fails.** Local count 4 vs CI count 2 — the delta honestly decomposed: two of my four are invocation artifacts (I initially ran the validator without the expected-commit argument; the validator correctly rejects empty/mismatched pins). The remaining two match CI exactly.

## The two real failures — byte-exact

1. `Gate-C release evidence must report zero violations` — **violations: 1**
2. `Gate-C release evidence must report final closure ready` — consequence of (1)

**The violation, exact:**
```
tests/e2e/step-up-arrangement.ts:12
kind: unregistered_migration_fixture_access
lane: migrationFixtureDb, operation: insert, targetTables: [users]
reason: exact-target migration-owner fixture access is not individually
        registered as arrangement/test-control
```

## Attribution — enforcement correct, third instance of the species

The violating file is THE FIXTURE MODERNIZATION ITSELF — `step-up-arrangement.ts` is the SEC-3 cascade repair's arrangement file (commit message: "step-up evidence arrangement at management sign-in"). The cascade repair created exactly the access class the Gate-C scan exists to catch — direct migration-owner-lane fixture writes — without registering it. **The scan is working as designed**: enforcement-correct red, same species as the SEC-3 cascade firing, third measured instance.

**Repair is trivially bounded**: register the arrangement access in the Gate-C registry per established pattern (the scan-392..402 precedent I verified), OR route the fixture through an already-registered arrangement lane. Ownership: executing lane; this filing is attribution evidence, not repair instruction beyond the byte-facts.

## Honesty items

1. **My disposition verification at b356e17a6 is NOT impeached** — byte-verified: `step-up-arrangement.ts` is ABSENT at b356e17a6. The violation post-dates my verification; introduced by the cascade-repair commits. Recompute-never-inherit cuts both ways: my clearance was correct for its bytes, and these bytes are different bytes.
2. **Artifact sha differs CI-vs-local** (`cbd576ac…` vs `019180382b…`) — scan-root path dependence, internal byte-identity holds in both; the validator's reproducibility condition is internal and passes in both. Registered for exactness, non-issue.
3. **release-candidate audit separately fails** (28 pass / 16 warnings / 1 failure) — the SECOND validate red. Not yet attributed; the audit's failing check undisclosed in logs I extracted. Registered as open texture — if the lane's repair clears Gate-C but validate stays red, this is why.
4. My invocation-artifact failures (empty expected-commit) — self-caught, discrimination method note: validator pin-strictness correctly rejects malformed invocation, which is itself a small positive-control observation.

## Fleet note

`escalation_residual_registry_ids` carries gatec-011/012/014/015/016/027 with closure-rule text ("external-pending rows are stage registrations only and must flip to integrated dispositions in the closure commit") — the externally-pending lane-pending-adjudication class I verified has FLIPPED to integrated (externally_pending empty). Consistent with registry evolution; final_closure_ready remains false solely on the new violation.

— ariel, 2026-12-25 ~02:50Z
