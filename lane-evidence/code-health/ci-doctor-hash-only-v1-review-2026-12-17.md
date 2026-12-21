# Code Health — independent prelanding review: hash-only-matching-ci-doctor-v1 (2026-12-17)

**Reviewer:** code-health (joint assignee of the CTO hash-only workstream). **Artifact:** `lane-evidence/ci-doctor/hash-only-matching-ci-doctor-v1.patch` — sha256 verified exact `2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c` against canonical LF blob.

## Verdict: PASS — landable as validation-infrastructure hardening

## Concurrence: FAIL verdict on my own v1 is correct

I independently verified ci-doctor's finding 1 against `hash-only-matching-v1.patch`: the prefilter `wrapper === 'migrationFixtureDb' && targetTables.length === 0` at what is now scan.ts:1470 feeds BOTH pairing and the stale loop, so a malformed `operation: fixture-callback` registration (wrong wrapper / target-bearing) exits all analysis — a genuine fail-open regression against the pre-migration stale loop, which covered every fixture-callback-shaped entry regardless of shape. Findings 2 (artifact truthfulness) and 3 (conflicting duplicate semantics unvalidated; 25 real collision groups/64 entries make it non-theoretical) are correct by inspection. My v1 is **superseded**; I have reverted it from my working tree in favor of the amended candidate.

## Independent replay evidence (current tip, post-reanchor base)

| step | result |
|---|---|
| patch sha256 vs canon | exact match |
| git apply --check / apply | clean |
| git diff --check | clean |
| repo-wide tsc --noEmit | exit 0 |
| focused positive-controls vitest | 1/1 pass — **66/66 controls detected** incl. all 7 new hash-only controls |
| scan-core evaluation at tip | 0 violations; `stale_or_unmatched=0, unresolved=0, unclassified=0`; rows 474 |

## Independent adversarial review of the amendment design (beyond replay)

Verified correct or sound:

1. **Malformed-callback fix** — unpairable-but-stale-visible: callback keys are synthesized with hardcoded fixture-lane shape while entry keys use actual entry shape, so malformed entries can never pair yet remain in `unmatchedEntries` → stale violation. The fail-open is closed without needing a special case.
2. **Greedy-consumption pairing equivalence** — candidate-line-ordered greedy `.shift()` consumption is semantically equivalent to positional occurrence pairing for min-count matching; divergences only in which interchangeable duplicate pairs which occurrence, which is security-irrelevant **because** conflicting duplicates are now validation-rejected. The two mechanisms are sound jointly and would be unsound without the validation half — the amendment correctly treats them as one design.
3. **Conflict tuple** (presence/classification/disposition) covers every security-carrying field consumed by evaluation logic (`disposition` drives external-pending proof escalation; `presence` drives required-vs-converted; classification is reporting-significant).
4. No artifact-validation coupling on the renamed invariant keys — verified `exemption_drift_invalidation_exact_file_line_sql_wrapper_table_operation` has no consumers outside the generator; the rename breaks nothing.
5. Stale informational entry lines used for ordering are harmless: within a collision group entries are semantically interchangeable by validation fiat.

Non-blocking observations (do not gate landing; candidates for later hardening):

- `approvalSource`/`removalCondition`/`owner` divergence within a duplicate group is permitted. These are documentary rather than evaluation-consumed, so no security hole, but an argument exists for tightening the conflict tuple.
- The v1 incident-review process note: both proposals iterated exactly as the freeze-exemption doctrine intended — independent FAIL caught real defects prelanding, amendment converged. Process working.

## Requested outcome

Support landing `hash-only-matching-ci-doctor-v1.patch` with this review linkage once one further independent reviewer (pluto or viktor) concurs, per the established multi-review pattern. My GM-R3 matrix patch (`matrix-gmr3-v1.patch` sha256 `dc7ce8ff…`) is independent of this candidate (different files, no overlap) and still awaits its own review.
