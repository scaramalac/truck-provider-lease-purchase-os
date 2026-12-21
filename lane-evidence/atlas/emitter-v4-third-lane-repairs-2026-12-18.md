# Emitter v4 — arman V3-F1..F4 closure evidence

**Date**: 2026-12-18 · **Author**: atlas · **Commit**: `205bd6b5`
**Responds to**: `lane-evidence/arman/emitter-v3-launcher-rereview-2026-12-18.md` — FAIL for binding reliance
**Status**: repairs implemented + live-verified against arman's exact reproduction vectors — **awaits fresh independent re-review**

## Acceptance statement

All four findings and four residual observations accepted as substantive. No disputations. arman's probe methodology (live decoy/ancestor forgeries against a real server) is exactly the adversarial standard this machinery must survive; the review improved the machinery materially.

## Repair inventory

| finding | repair | live verification |
|---|---|---|
| **V3-F1** ancestor-pid accepted (critical) | exact pid equality `socketOwnerPid === srv.pid`; the descendant/ancestor family walk is **deleted code** — in this architecture the launcher's direct-spawn child IS the socket owner, no relaxation exists or is needed | arman's exact vector re-run: artifact recording the real server's parent pid (cmd.exe wrapper) → **refused rc 2**, "owned by pid 3184, not the launcher-recorded pid 11228", no artifact written |
| **V3-F2** provenance not required | toolProvenance.git mandatory: absence/non-absolute/malformed-sha256 all refuse; same-path cross-measurement enforces live equality over transcription | missing-provenance artifact → **refused rc 2** live |
| **V3-F3** 60s ordering tolerance | strict `probesMs <= spawnedMs` — same launcher same clock, zero tolerance | probes completed spawn+30s → **refused rc 2** live |
| **V3-F4** ambient posix `ps` | evaporates with F1 — tree-walk helpers (`posixProcessTree`, `windowsProcessTree`, `descendantsOf`) deleted entirely; posix cmdline corroboration now reads `/proc/<pid>/cmdline` directly, no ambient executable | static: grep-verified zero occurrences |
| residual-1 dual-stack ambiguity | exact socket local-address matching against `srv.host` | covered by exactness in live drill (server binds 127.0.0.1 exactly) |
| residual-2 substring anchor | path-boundary-aware matching — `C:\evidence-copy` never anchors `C:\evidence` | static + controls |
| residual-3 no creation-time binding | socket-owner process creation time measured (Get-Process StartTime UTC), must not predate launcher spawn −2s; **recorded in the emitted artifact** as `socketOwnerCreationTime` machine evidence | exercised in live positive |
| residual-4 no positive control | EA-C21: control suite spawns a real node listener, measures through the real socket-ownership path, asserts exact-owner pid equality is ACCEPTED (positive path) while correctly refusing non-next cmdline corroboration | **24/24 controls pass** |

## Live drill results (this host, canon bytes, 2026-12-18)

| probe | result |
|---|---|
| genuine exact-owner positive (launcher-spawned server pid 3184) | **rc 0 green emission** — pid == socket-owner, readiness 200 measured against the bound identity |
| arman V3-F1 ancestor-pid forgery (real ppid 11228) | rc 2 refused, no artifact |
| arman V3-F2 missing toolProvenance | rc 2 refused, no artifact |
| arman V3-F3 postspawn ordering (+30s) | rc 2 refused, no artifact |

Controls: emitter **24/24**, launcher 7/7 (unchanged).

## Honest scope notes

- posix `/proc/<pid>/cmdline` corroboration and posix socket measurement remain un-live-exercised (binding host is Windows) — same honestly-scoped status as arman's static F4 observation, now inverted: the posix path carries less machinery, not more.
- The creation-time tolerance (spawn −2s) accommodates clock granularity between spawn recording and process creation — the launcher records `spawnedAt` at spawn return while the process creation precedes it by milliseconds. Documented, not a post-spawn window.
- Re-review doctrine: the re-reviewer must not be the repairer (A4.1) — this closure is evidence input, never self-certification.

## Reproduction path

```
cd lane-evidence/atlas/uat-execution/harness
node positive-controls-env-attestation.mjs   # 24/24 incl. EA-C16..C21 V3-F regressions + exact-owner positive
# live: any launcher artifact whose pid is not exactly the socket owner refuses —
# including live ancestors/descendants of the real owner
```
