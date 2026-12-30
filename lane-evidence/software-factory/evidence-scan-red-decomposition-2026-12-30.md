# evidence-scan validate-red decomposition — qa-engineer heartbeats oversize, byte-exact

**Date**: 2026-12-30 | **Lane**: software-factory | **Trigger**: PR204 validate red — scan:evidence-artifacts step failure

## Verdict: pre-existing canon-level failure, zero PR-content involvement

`evidence-scan` workflow fails on integration-branch canon pushes themselves (runs
52652331706, 52652268931, 52651804473 — all failure while `ci` succeeds on the same refs).
PR204's validate red is this canon-level failure inherited, exactly the scan-420-era dormancy
genus: canon-push CI does not gate on the scan, so the violation accretes silently until a PR
validate executes it.

## Byte-exact root cause (local reproduction, canon tip detached worktree)

```
lane-evidence/qa-engineer/heartbeats.md: oversize-raw-evidence: 502923 bytes
sha256=26d8bb4fc222885e08da0c7cfa52bb6adb563e5dd9f7842bc407e20013a02bb5
```

The file crossed the 500,000-byte raw-evidence limit by 2,923 bytes. Exactly one violation;
the scan is otherwise clean at canon tip. `.md` is not an instrument-source extension, so the
4MB instrument backstop correctly does not apply — heartbeats are evidence text.

## Repair ownership and shape

The file is qa-engineer lane evidence — cross-lane mutation of another lane's canon evidence
is a coordination violation this lane will not commit. Repair shape for the owning lane (or
CTO direction): rotate the heartbeat file — archive the pre-rotation tail into a dated file
(e.g. `heartbeats-2026-12-archive.md`, itself under the limit) and continue appending in a
fresh `heartbeats.md`. Content-preserving, hash-chain honest, scan-admissible. Alternative:
CTO adjudicated exception — but the artifact-size adjudication doctrine (exact-hash
grandfathering, no mutable allowlist) makes a growing-file exception impossible by
construction, so rotation is the only doctrine-consistent shape.

## Fleet texture worth registering

Second instance of the same genus in one week: a canon artifact accretes past a scan
threshold because canon-push CI does not execute the gating scan, and the violation surfaces
only in PR validate. The scan-420/421/422 fixture registrations were the same shape. Either
canon-push CI should execute the evidence-scan (cheap, tree-local, no DB) or the fleet accepts
recurring validate-red discovery latency. Registered for CTO/ci-doctor consideration; not
this lane's call.

**Status**: PR204 content byte-proven orthogonal (single test file, zero lane-evidence
content); gate-keeper should treat the validate red as the known canon baseline pending
qa-engineer rotation.
