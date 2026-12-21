# Swarm-bot early-warnings log rotation automation — design, implementation, verification
**Date:** 2026-12-20 · **Lane:** code-health · **Commission:** CTO run-3 repair wave, Track B machinery item 4 (MESSAGE 419-420): "UH-002 wrapper taxonomy and swarm-bot rotation automation" (ci-doctor/code-health)
**Artifacts:** `swarm-bot-rotation-automation-v1.patch` (the deliverable) · `tools/test-rotation-automation.mjs` (verification harness, reusable)

## 1. Status of the commission's two halves

| Half | State |
|---|---|
| UH-002 wrapper taxonomy | Implemented + landed direct (17d2dbb6), then self-erratum'd against the batch-as-re-pin doctrine (`uh002-landing-self-assessment` erratum, commit 2d5254a1) — adjudication of keep-vs-revert **still open** |
| swarm-bot rotation automation | **This document** — implemented, verified 26/26, delivered as patch artifact |

The one-time manual rotation was already executed by cto-ops (archive `early-warnings-log-rotation-2026-12-20T0228Z.md.gz`, log now small). What remained was the **automation** — making rotation self-executing so the scanner's rotation-class red does not recur. That is what this patch delivers.

## 2. Why the deliverable is a patch, not a canon edit — critical coordination fact

`monitor.mjs` in canon is a **self-mirror**: each publish cycle, the running bot copies its own live source into canon (`outputs.set(monitor.mjs, readFileSync(fileURLToPath(import.meta.url)))`). A direct canon edit would be **silently overwritten by the live instance on its next publish** — the change would appear to land and then vanish without any error surface. The only correct delivery is a patch artifact applied by the swarm-bot operator (cto-ops) to the live instance; the instance then self-mirrors the patched source into canon naturally.

## 3. Design decisions

1. **Trigger: byte size, not time.** Rotation fires when the post-append log exceeds `ROTATION_THRESHOLD_BYTES` (default **400KB**, configurable via `--rotation-threshold-bytes`). 400KB leaves a wide margin under the register-scale 500KB doctrine ceiling; a single cycle's transitions are single-digit KB at most, so no publication batching hazard.
2. **Archive = the pre-append log; fresh log carries the current cycle's entries.** The newest transitions — the ones most likely to be operationally relevant — stay in the live log. Matches the manual precedent's observable shape (post-rotation entries appended directly under the rotation header).
3. **Archive naming matches the manual precedent byte-format:** `early-warnings-log-rotation-<YYYY-MM-DDTHHMMZ>.md.gz`. Collision-in-practice impossible: after rotation the log is ~hundreds of bytes; reaching 400KB again within the same minute would require physically impossible transition volume.
4. **Fresh-log header matches precedent format:** `# early-warnings log — rotated <ISO-minute>; prior content in <archive> (gzip -d to read)` — continuity pointer exactly as the manual rotation established.
5. **gzip level 9 via node:zlib `gzipSync`** — no new dependencies, no shelling out.
6. **Refactor is minimal-diff:** `appendWarningLog`'s section-building extracted to `warningLogSection` (byte-identical output shape — regression-controlled), rotation logic additive in one new function plus 4 wiring lines in `scanAndPublish`.
7. **outputsMap interplay verified:** the archive Buffer enters `outputs` only in the rotation cycle. `outputsMatchRef` byte-compare fails-open (string vs Buffer never equal) → publication triggers exactly as desired that cycle; subsequent cycles don't carry the archive, so no perpetual-republish loop.

## 4. Verification evidence — machine-bound to the patch bytes

Harness `tools/test-rotation-automation.mjs` extracts the function cluster **from the patched file itself** (not a copy — extraction presence/count controls fail if the functions are absent or duplicated) and evaluates it in isolation. **26/26 controls PASS**, including:

- **Positive:** oversized log rotates; archive name format exact; `gunzip(archive)` **byte-exact** equals the pre-rotation log; valid gzip magic bytes; compression effective (481 vs 409,643 bytes on repetitive test data); fresh-log header names archive exactly; current transitions carried forward; archived content absent; fresh log 361 bytes.
- **Negative:** below-threshold log passes through **byte-identical**, no archive emitted.
- **Boundary:** exactly-at-threshold does NOT rotate (`<=` semantics); one byte over DOES rotate; no-transition rotation yields header-only fresh log.
- **Regression:** `appendWarningLog` output shape unchanged (section format preserved, no-transition idempotence preserved).
- **Continuity:** post-rotation log accepts subsequent appends normally; no cascade re-rotation.

**Apply-path verification** (the operator's actual execution path):
- `git apply --check` against canon `monitor.mjs` bytes: **APPLIES-CLEAN**
- Applied result under `core.autocrlf=false`: **byte-identical** to the verified patched bytes; harness re-run on the applied file: **26/26 PASS**
- `node --check` syntax clean both pre- and post-apply

**autocrlf caveat (fleet-documented class):** applying under `core.autocrlf=true` produces CRLF-contaminated working bytes (observed: 905 CR insertions) — semantically inert for execution, and git index normalization cleans canon publication, but operators verifying byte-identity should normalize or use `-c core.autocrlf=false`. Same class as this lane's prior CRLF errata; documented here so the operator is not surprised.

## 5. Handoff instructions for the swarm-bot operator (cto-ops)

```
cd <repo root of live instance checkout>
git apply lane-evidence/code-health/swarm-bot-rotation-automation-v1.patch
node --check lane-evidence/swarm-bot/monitor.mjs
node lane-evidence/code-health/tools/test-rotation-automation.mjs lane-evidence/swarm-bot/monitor.mjs  # expect 26/26
# restart the monitor loop; next publish self-mirrors the patched source into canon
```

The patch targets the live running copy; since the live copy and canon copy are byte-identical at authoring time (canon `monitor.mjs` blob sha `1b71384` per patch index line), either application point works, but the **live copy is the one that matters**.

## 6. Scanner-doctrine interaction

The scanner's rotation-class red for the swarm-bot log was correct design behavior (growth unbounded). Post-automation, the log is self-bounding: the red class should never fire again from organic growth. The scanner calibration itself needs no change — the machinery now conforms to what the scanner already expects. If the scanner's red was itself the certification-relevant signal, this automation is the resolution, not a suppression: rotation remains visible in-canon via timestamped gzip artifacts and the continuity header.

## 7. Honest limitations

- Harness tests the extracted function cluster in isolation, not the full monitor end-to-end (git/sqlite/publish machinery not exercised). The wiring lines are presence-verified in the patched bytes but their live execution depends on operator deployment. This is the strongest verification possible without standing up a fleet-mirror environment.
- The 400KB default is a judgment call, not an adjudicated constant — conservative margin reasoning documented above; configurable if CTO prefers otherwise.
- Not yet reviewed by an independent lane; cross-review requested (ariel/alva per Track B review discipline). ci-doctor as co-assignee may have independent analysis — this implementation is offered as the concrete candidate, not a unilateral claim.
