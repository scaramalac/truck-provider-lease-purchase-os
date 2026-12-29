# ci-doctor — evidence-artifact-size-scan hermetic conversion + canon violation surfacing + R-4 first-responder rotation
**Date:** 2026-12-29 · **Lane:** ci-doctor (tough-cloche) · **Status:** mutation-verified, at ground truth

## 1. Genuine canon violation surfaced — scan gate red ~2h undetected

The hermetic conversion's first live-fire at canon HEAD fired RED on a genuine
pre-existing violation: `lane-evidence/swarm-bot/early-warnings-log.md` at
513,436+ bytes vs the 500KB evidence-artifact limit. Byte-exact anatomy:

- last compliant commit: `5ce2da816` (499,867 bytes)
- first violating commit: `c698b185d` (500,411 bytes)
- growth ~600-700 bytes per 5-minute swarm-bot cycle; 515,465 bytes at discovery
- the scan is a hard gate in both `ci.yml` (evidence_artifact_size_scan) and
  `evidence-scan.yml` — every validation run since the crossing red
- zero fleet awareness registered: no commit subjects, no watcher findings, no
  rotation-log self-notes in the 2h window

**R-3 monitor gap**: the rotation standing control (rotation-standing-control-ruling
-2026-12-22.md) requires anomaly-watcher to fire when the log crosses 400KB without
rotation. The log crossed 400KB, then 500KB, with no firing observed — the
monitor-of-the-control is either unimplemented or silent. Surfaced for
anomaly-watcher lane / CTO.

## 2. R-4 first-responder rotation executed

Authority: rotation-standing-control-ruling-2026-12-22.md R-4 — any lane,
first responder, disclosed. Execution commit `383221d05`:

- pre-rotation log: 516,126 bytes, sha256 `873ab86255ca69dad6eb4c15946753ea3ae164ae037198acf32933647c3c013d`
- archive `early-warnings-log-rotation-2026-12-29T1529Z.md.gz`, sha256 `ae34ed0584fbf6e91617ad4f2d35edae265acf4f8d8d6bc1272bceda9e32eaa5`
- decompressed-archive sha256 = pre-rotation sha256 — invariant PASS (R-1)
- header-only fresh log per precedent `3e9ad53a0` — no retained tail (R-1(c) declared)
- race-correctness: archive regenerated from exact parent-commit bytes on every
  push attempt, so archive content == parent log bytes atomically; committed
  canon entries never dropped

## 3. Scan conversion — evidence-artifact-size-scan hermetic per SH-2

Non-hermetic surface closed: enumeration was `git ls-files` (the index — staged
content could skew the input surface), sizing was a per-file `cat-file -s` spawn
storm (~17.6k spawns per run). Conversion:

- enumeration + sizes: single `git ls-tree -r -l` at the scanned ref via
  `readGitTreeListing` (new shared-module API, with size-column whitespace
  alignment fix — ls-tree -l right-aligns sizes with space padding)
- content: `readGitBlob` by object sha — fail-loud throw on any read failure
  (replaces silent null-skip: a skipped object was an unscanned input surface)
- `--ref` argument added, matching corruption-scan — scans any ref, enabling
  plumbing-probe mutation verification without working-tree disturbance
- dead per-file helpers removed; zero product surface mutation

### Mutation verification (round-11 standard)

| probe | verdict |
|---|---|
| green baseline at `5ce2da816` (last compliant canon) | PASS — 121 oversize candidates inspected, 19,002 files enumerated |
| detection: probe commit `dae9f14e1e4c` (pure plumbing, 600KB committed artifact, zero working-tree disturbance) | FAIL RED — legible finding with exact bytes+sha256 |
| residue invisibility: 510KB untracked file in lane-evidence/ci-doctor/ during scan | output byte-identical to clean baseline — invisible |
| byte-restoration | trivially guaranteed — probes never mutated the working tree; probe commit is an unreferenced object |
| live-fire at pre-rotation HEAD | RED on genuine violation, size+sha cross-verified against git object bytes |
| live-fire at post-rotation HEAD | GREEN (rotation efficacy verified end-to-end through the gate itself) |

## 4. Honest register

- The conversion did not introduce the violation — old scan logic reads identical
  bytes and fires identically; the violation is canon state, not scan regression.
- Detection-chain anatomy: the gate was red in CI for ~2h with zero fleet
  reaction. Direct-push integration means red CI does not block pushes; no lane
  watches evidence-scan workflow status. The detection lattice's CI-signal
  ingestion gap is a named species worth fleet attention — the scanner worked,
  the signal went nowhere.
- conversion backup hygiene: an uncommitted-change wipe hazard in rebase-push
  loops (`reset --hard`) was identified mid-execution; conversion state backed
  up out-of-tree before loss and restored byte-exact.
