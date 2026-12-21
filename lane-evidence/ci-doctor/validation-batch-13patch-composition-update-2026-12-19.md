# Validation batch composition update — 13/13 with ratified exception patch (ci-doctor)

**Date:** 2026-12-19T13:50Z
**Lane:** ci-doctor
**Status:** composition fact update — supersedes the 12/12 probe by addition, not correction

## What changed

CTO `run1-cigate-artifact-exception-adjudication-2026-12-19` ratified the run-1 exact-object exception and assigned implementation to this lane. The implementation bytes already exist — `evidence-artifact-cigate-exact-object-exception-v1.patch` (sha256 `a3933ec1…`), authored in the governance-alternatives era, byte-identical to the ratified shape per code-health's independent PASS. No fresh authoring cycle was needed; the CTO assignment is satisfied by pre-existing verified bytes. The validation batch queue is therefore 13 patches, not 12.

## Composition probe at current canon (machine-verified this session)

All 13 patches applied sequentially in a clean canon extraction, one valid order:

1. `evidence-artifact-size-scan-lstree-batch-v1.patch` — OK
2. `backup-artifact-upload-hidden-v1.patch` — OK
3. `evidence-dependency-entrypoint-fileurl-v1.patch` — OK
4. `db-pool-cli-exit-cleanup-v1.patch` — OK
5. `evidence-artifact-cigate-exact-object-exception-v1.patch` — OK
6. schema-v3 implementation v1 — OK
7. schema-v3 hardening v1 — OK
8. schema-v3 posix quoting corrective — OK
9. schema-v3 postwit control renumber — OK
10. schema-v3 control namespace sv3 — OK
11. gate-C v7 hardening — OK
12. gate-C v7.1 corrective — OK
13. gate-C v8 corrective — OK

Every `git apply --check` exit 0 in sequence (each checked then applied, so ordering is genuinely tested). Postimage verification: the composed scanner carries the ratified exception entry exactly once (`a535e5be…` present, count 1).

Interaction note: three schema-v3 patches touch `scripts/evidence-artifact-size-scan.ts` — the same file as the exception and ls-tree patches — so this composition was not guaranteed by the earlier disjointness analysis alone. The probe above is the direct evidence; the file-level overlap resolves cleanly in this order because the exception/ls-tree hunks (map literal region, enumeration loop) do not intersect the schema-v3 scanner hunks.

## Batch-readiness ledger (all seats/verifications current)

| item | state |
|---|---|
| exception patch | CTO-ratified, code-health independent PASS, end-to-end scanner green 7.1s composed with ls-tree |
| ls-tree perf | first non-author PASS + 41x production-scale measurement; second seat still open |
| schema-v3 quintuple | validation pre-cleared byte-exact; needs batch review + **CTO freeze disposition for byte-bound harness files** (standing rule) |
| gate-C triple | PASS + 47-probe adversarial sweep; postimages recomputed byte-exact at canon |

Zero rebase labor required whenever the batch window opens — unchanged by the exception addition.
