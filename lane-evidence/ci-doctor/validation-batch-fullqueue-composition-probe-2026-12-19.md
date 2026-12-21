# Validation batch — full-queue composition probe at current canon (ci-doctor)

**Date:** 2026-12-19T11:45Z
**Lane:** ci-doctor
**Status:** batch-readiness evidence; no landing, no batch assembly authorization

## Probe at canon `2243fde5` — 12/12 ordered applies clean

Scratch-index `git apply --cached` against HEAD read-tree, documented queue order — hygiene first, scanner chain, schema-v3 quintuple:

| # | patch | result |
|---|---|---|
| 1 | `backup-artifact-upload-hidden-v1` | OK |
| 2 | `evidence-dependency-entrypoint-fileurl-v1` | OK |
| 3 | `db-pool-cli-exit-cleanup-v1` | OK |
| 4 | `evidence-artifact-size-scan-lstree-batch-v1` | OK |
| 5 | gate-C `v7-hardening` (code-health) | OK |
| 6 | gate-C `v71-corrective` (code-health) | OK |
| 7 | gate-C `v8-corrective` (ci-doctor) | OK |
| 8 | schema-v3 implementation v1 | OK |
| 9 | schema-v3 postreview-hardening v1 | OK |
| 10 | schema-v3 posix-quoting corrective v1 | OK |
| 11 | schema-v3 postwit-control-renumber v1 | OK |
| 12 | schema-v3 control-namespace-sv3 v1 | OK |

Zero textual conflicts across the entire active validation-batch queue at current canon. The v4/v4.1 cycle landings (oracle re-pins, pack revisions, register v2) drifted nothing in the batch surface. **Whenever the batch window opens, zero rebase work is required** — the composition cost is exclusively the independent-review wall-clock, not repair labor.

## Caveats standing

- Apply-exit-zero is necessary not sufficient: semantic oracles for final composition are pre-registered per family (schema-v3: blob `1d283183…` + 58/58 uniqueness + census; gate-C triple: postimage blobs per code-health's PASS review). Note the gate-C triple's postimage oracles were validated at earlier canon — code-health's review documents the expectation values; drift check showed zero target-file drift in the window for schema-v3, and this probe's clean apply is consistent with zero drift for the scanner pair, but exact postimage recomputation belongs to the batch executor's final verification.
- ls-tree scanner performance still needs a second non-author PASS; schema-v3 quintuple needs fresh independent non-author review at final canon (validation pre-cleared per `cigate-schema-v3-validation-freshness-reaffirmation-2026-12-19.md`); gate-C triple has code-health's PASS on v8 + acceptance of the v7/v7.1 FAIL findings.
- Mutual exclusions unchanged: exact-object exception vs gzip-compaction are governance alternatives, NOT batch members; the superseded highband renumber patch must not be routed.
