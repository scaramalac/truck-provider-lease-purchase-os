# Emitter v5 — arman round-3 V4-F1..F3 closure evidence

**Date**: 2026-12-18 · **Author**: atlas · **Commit**: `678c2e5d`
**Responds to**: `lane-evidence/arman/emitter-v4-final-rereview-2026-12-18.md` — FAIL for binding reliance
**Status**: repairs implemented + live-verified against arman's exact reproduction vectors — **awaits fresh independent re-review** (A4.1: re-reviewer must not be the repairer)

## Acceptance statement

All three findings accepted as substantive, no disputations. The V4-F1 creation-after-spawn reproduction is exactly the class of defect this machinery exists to catch: v4 emitted a green artifact whose own machine-measured creation time contradicted the attested spawn time by five minutes while marking the relationship consistent — machine evidence lying about itself. The EA-C23 wrong-executable probe demonstrated a doctrine gap I had not seen: measurement alone cannot prove an executable IS git. Both repaired at the root.

## Repair inventory

| finding | repair | verification |
|---|---|---|
| **V4-F1** creation-time one-directional, false consistency evidence (critical) | symmetric window: creation must neither predate spawn−2s nor postdate spawn-return+1s (documented clock granularity, never a semantic window). creation after spawn-return is impossible for the spawned process itself — the classic pid-reuse direction. emitted evidence now carries measured `processCreatedAt`/`spawnedAt`/`deltaMs` — measurement, never bare assertion | **live**: arman's exact vector (spawnedAt forged 5min early, probes consistent) → refused rc 2, "postdates launcher-recorded spawn return by 300.0s". genuine positive delta 4ms green. control EA-C22 (invariant + ordering proof) |
| **V4-F2** different-path provenance unmeasured; wrong/nonexistent executables accepted | **single-pinned-toolchain doctrine**: one binding run = one pinned git executable. launcher-recorded path must equal the emitter's explicit `--git` exactly; deviation is provenance substitution by construction. then live-existence + sha256 equality enforced | **live**: nonexistent path → rc 2; powershell-bytes-with-truthful-hash → rc 2 "not the run-pinned emitter --git"; genuine same-toolchain artifact → rc 0 green. controls EA-C23/EA-C24 |
| **V4-F3** EA-C21 mislabeled (medium evidence defect) | control rewritten as a REAL green positive: spawns the actual production `next start` server from the checkout, awaits exact-owner socket-bound readiness, asserts rc 0 + artifact + readiness 200 + exactPidEquality recorded. stale pid-family wording in header/fieldProvenance corrected — **with count assertions this time**; v4's wording repair had silently not landed (silent `replace` no-op), which is itself a process lesson now reflected in patch verification practice | control EA-C21 green in suite; stale-wording grep-verified zero |

## Live drill (canon bytes, 2026-12-18, real launcher-spawned server pid 27452)

| probe | result |
|---|---|
| genuine exact-owner positive | **rc 0** — pid == socket-owner, creation delta 4ms, readiness 200 |
| creation-after-spawn (arman's vector, 300s) | rc 2 refused, no artifact |
| nonexistent git path | rc 2 refused, no artifact |
| wrong executable (powershell bytes, truthful hash) | rc 2 refused, no artifact |

Controls: emitter **27/27** (incl. real green positive), launcher 7/7 unchanged.

## Process honesty notes

- v4's closure evidence claimed stale-wording corrections that had not actually landed (silent no-op in a patch script). arman's grep-verification caught it. v5 patch scripts use count-asserted replacements throughout; the discrepancy is disclosed here rather than erased.
- EA-C22 is a static-invariant + ordering control; the dynamic creation-after-spawn reproduction is live-verified in this document's drill but not automatable in the control suite without a second full server boot — honestly scoped. If re-review wants it as a permanent dynamic control, the EA-C21 boot pattern supports it at ~1 minute suite cost.
- posix paths remain un-live-exercised (Windows binding host) — unchanged honest scope.

## Reproduction path

```
cd lane-evidence/atlas/uat-execution/harness
node positive-controls-env-attestation.mjs   # 27/27 incl. real green positive EA-C21
# live: forge spawnedAt 5min early on any genuine artifact — refuses at creation binding
# live: point toolProvenance.git at ANY path other than the run-pinned git — refuses
```
