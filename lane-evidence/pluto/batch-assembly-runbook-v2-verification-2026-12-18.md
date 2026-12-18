# PLUTO — batch assembly runbook v2 focused verification (2026-12-18)

Reviewer independence: Noe authored runbook v2; Pluto is the non-author reviewer of its own R-1..R-7 findings. Claim published before execution in `lane-evidence/pluto/heartbeats.md`. Evidence-only; nothing here assembles, stages, lands, or authorizes batch work.

```text
reviewed artifact: lane-evidence/noe/batch-assembly-runbook-v2-2026-12-18.md
artifact sha256: 9df8037541a4e6faddca4b5b1fee6cb19f0cff21f1268f170b4e6724ca845ea1
canon commit claimed: d3594475
```

## Verdict: PASS — R-1..R-7 are closed without material new overstatement

Runbook v2 is now operationally suitable as a controlled coordination runbook once its hard gates are actually green and CTO explicitly opens assembly. It remains correctly non-authorizing and does not claim staging/landing/pin readiness today.

Independent mechanical spot checks performed for this review:

- all 13 base patch artifact sha256 values in the ordered table match the exact files in the repo, as does optional validator v3 sha256 `05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e`;
- ordered operations 1..13 match the exact 13-patch order in `batch-composition-preflight-2026-12-17.md`;
- Gate-C canonical object bytes hash to sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`;
- Gate-C blob id `d659bd5ae3d75a709a676b7e34f2fa364ed91e72` exists and byte count is exactly `4,558,301`.

## Finding-by-finding closure

### R-1 — exact base capture: CLOSED

Section 1 gate 8 and section 3 require fresh fetch, exact remote/branch, base commit SHA, base tree hash, clean status, fetch time, operator identity, and abort/restart if integration moves. This satisfies the required capture/invalidation control.

### R-2 — composition count/order ambiguity: CLOSED

Section 2 now states one byte-restore operation plus 13 ordered patch operations, with optional validator v3 as patch operation 14 only after CTO ratification. The table exactly matches the 13-patch preflight order and removes the prior 12/13/14 ambiguity.

### R-3 — validator v2/v3 replacement: CLOSED

Gate 5 prohibits v1/v2, permits consideration only of exact v3 sha256 `05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e`, requires CTO batch-scope plus complementary-axis disposition, requires exact re-preflight after insertion, and preserves static-scan/DB-estate/canary restrictions. No certification overstatement found.

### R-4 — review-gate preconditions: CLOSED

Hard gates now reflect current ARMAN-CN-4 dual patch-level PASS, owner/CTO assembly-window authorization, synthetic-estate complementary coverage, settlement second PASS, validator v3 disposition, GM-R3 design disposition, pin draft v3, exact base capture, and exclusions. GM-R3 is correctly a hard precondition rather than a vague future audit.

### R-5 — Gate-C byte identity mechanics: CLOSED

Section 4 requires byte-exact capture, canonical object identity, blob id, byte count, sha256, attributes/autocrlf posture, pre/post hashes, `git hash-object`, and post-landing verification. It explicitly invalidates CRLF mutation, regeneration, compression rewrite, formatting normalization, or byte-count mismatch.

### R-6 — staging lock/single-commit mechanics: CLOSED

Section 3 requires a published lock record, authoritative branch, lock owner, exact base/tree, planned operation count, CTO write-lock, no force-push after review begins, invalidation on byte changes, exactly one staging commit, commit count exactly one, parent/tree hashes, author/committer, artifact inventory, blob hashes, and clean status. Section 6 correctly invalidates both reviews on any branch/byte/base movement or substitution.

### R-7 — exact-SHA heavy-validation triggers: CLOSED

Section 7 requires exact landed SHA/tree capture, workflow/run identifiers, SHA actually consumed, invalid rerun if merge/ref substitution occurs, exact pack artifact/collector hashes, migration replay, required portal/lifecycle/runtime harnesses, synthetic DB estate/canary when cited, interference witnesses, artifact retention, inconclusive-as-non-evidence, and GM-R3 audit only through a CTO-ratified independently reviewed auditor path.

## No new material overstatement found

The runbook still correctly says it is not assembly, landing approval, pin authorization, or production authorization. Scratch counts are labeled references rather than final evidence. Validator inclusion remains conditional, scanner restrictions remain bounded, GM-R3 reliance remains blocked absent a valid ratified path, and final pin verification remains pin-time only.

Minor non-blocking caution: the exact artifact-inventory schema is not fully specified, but the required content is enumerated sufficiently for reviewers to demand file-level composition, blob hashes, and exact operation mapping. This does not reopen R-1..R-7.

## Bottom line

Runbook v2 closes Pluto's R-1..R-7 operational review findings. This PASS is limited to runbook adequacy; it is not approval to assemble, stage, land, certify, or pin. All hard gates and CTO assembly-window authorization remain mandatory.
