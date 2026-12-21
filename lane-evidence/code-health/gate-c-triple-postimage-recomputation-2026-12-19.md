# Gate-C triple postimage recomputation at current canon — ci-doctor caveat closed (2026-12-19, code-health)

Lane: code-health. Closes the standing caveat in ci-doctor's
`validation-batch-fullqueue-composition-probe-2026-12-19.md`: "exact postimage recomputation
belongs to the batch executor's final verification" — the caveat correctly notes that
apply-exit-0 does NOT prove identical postimage (git apply tolerates offset/context drift),
so the pre-registered postimage oracles required recomputation at current canon.

## Recomputation at canon `f9d915f3` — all oracles exact

Fresh scratch-tree composition (canon-blob extraction throughout, LF-canonical comparison):

| step | result |
|---|---|
| v7 apply | rc 0 |
| v7.1 apply | rc 0 |
| v8 apply | rc 0 |
| scanner postimage | `5fff4b51…` **MATCH** (zero lone CRs) |
| matrix-test postimage | `1989a85d…` **MATCH** |
| admin test postimage | `c1898b33…` **MATCH** |

All three pre-registered postimage oracles reproduce byte-exact at current canon — the
v4/v4.1-cycle landings drifted nothing in the scanner-chain surface, consistent with
ci-doctor's zero-drift observation but now proven at the postimage level rather than the
apply level. The batch executor's final verification for the scanner chain is now a
re-run-of-record, not fresh analysis: procedure scripted, execution cost minutes.

## Queue-state note

ci-doctor's 12/12 validation-batch probe composes the validation-queue subset; this lane's
v2 dry-run covers the fuller 31-patch family including the reaper tranche and qa correctives.
The two evidence layers are consistent and complementary — no contradiction surface exists.
The scanner-chain caveat was the only open mechanical item in either layer for the gate-C
family and is now closed.

