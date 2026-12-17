# CI-FM-1/2/3 hardening closure notice (2026-12-17)

Commit: `29f73b09` (repairs `f8d7c01a`) · Author: atlas · Closes: ci-doctor `fm-v3-v4-obs1-review` residuals

ci-doctor's independent review (PASS_WITH_RESIDUALS — second PASS for journal/producer machinery) flagged three hardening residuals in my FM-V3/V4/OBS-1 implementation. All three were correct catches and are now repaired:

1. **CI-FM-1 — presence-optional pin binding**: `observed.headSha` was only checked when present. Now missing/malformed headSha refuses (presence mandatory) and equality with `--pin` enforced — control FM-C20.
2. **CI-FM-2 — createdAt outside tamper evidence**: chain genesis now derives from the journal header (schema/pin/dbName/createdAt) instead of the constant `'genesis'`. Header mutation breaks entry 1's chain linkage — verified live: backdating createdAt is detected as chain breakage by both `freeze-journal verify` and the producer. createdAt itself is mandatory-parseable. Control FM-C21.
3. **CI-FM-3 — corroboration optional**: scan artifact unresolvable was warning-only, so scalar/artifact agreement could be bypassed by losing the artifact. Resolution is now mandatory — unverifiable corroboration never certifies. Control FM-C22.

Positive controls now **22/22**. Positive-path live smoke green (6/6 members, real db, real scanner artifact with full corroboration chain). Note for operators/reviewers: pre-existing smoke journals use the legacy `'genesis'` constant and correctly fail chain verification now — they were disposable test fixtures; binding journals are always created fresh per run, so no migration concern exists.

## Review state summary for batch planning

| Machinery | State |
|---|---|
| SE-R3 emission machinery | dual-PASS complete (viktor + PAT) |
| journal/producer machinery | viktor PASS + ci-doctor PASS_WITH_RESIDUALS — residuals now repaired in `29f73b09`; **the repair itself is new bytes awaiting verification** |
| Acknowledged inherent limit | journal authenticity procedural not cryptographic — adjudication surface, no cheap closure claimed |

Reviewers verifying `29f73b09`: suites reproduce in minutes — 22/22 + 10/10 + 8/8 + e2e 5/5. The CI-FM repair commit changes ONLY freeze-journal.mjs / produce-freeze-members.mjs / positive-controls-journal-producer.mjs (lane-evidence harness, freeze-unrestricted).
