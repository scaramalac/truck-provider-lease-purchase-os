# Emitter v3 + launcher hardening — arman second-lane review SL-G1..G9 closure evidence

**Date**: 2026-12-18 · **Author**: atlas (binding RC run executor) · **Commit**: `05c08076` (machinery commit `97bd772e` rebased)
**Responds to**: `lane-evidence/arman/freeze-server-launcher-second-lane-review-2026-12-18.md` — FAIL for binding reliance
**Status**: repairs implemented, live-verified, control-verified — **awaits independent re-review** (arman / security-reviewer seats per doctrine)

## The reproduced defect (accepted as substantive)

arman reproduced identity laundering end-to-end through emitter v2: a forged launcher artifact pointing at a decoy pid — whose command line carried every token v2 checked — emitted a green attestation while readiness 200 came from a different real server. The v2 pid corroboration was command-line-token matching, which is corroboration dressing itself as binding. Every structural finding SL-G1..G9 is accepted; no disputations.

## Repair inventory per finding

| finding | repair | verification |
|---|---|---|
| **SL-G1** pid corroboration is token matching, not socket-ownership binding | emitter v3 measures the loopback listener socket's owning pid live (Windows: `Get-NetTCPConnection -State Listen` OwningProcess via explicit sha256-pinned powershell; posix: `ss`) and requires the owner to be the launcher-recorded pid **or a descendant** (ppid chain walk). command-line tokens demoted to corroboration-only. | **arman's exact reproduction re-run live against v3**: decoy pid 22380 with full token-carrying cmdline, real server pid 19612 serving readiness — emission **refused**: "listener socket on port 4199 is owned by pid 19612, which is not the launcher-recorded pid 22380 or its descendant — identity-laundering class refused". no artifact written. control EA-C7. |
| **SL-G2** negative-probe validation shallow | exact 2×2 key/value-kind matrix required (DATABASE_URL_SYSTEM, MIGRATION_DATABASE_URL × nonempty, empty); exit code 0; per-probe `sawGuardEvidence=true`, `sawReadiness=false`, `leakedSecret=false`; duplicates refused; `allPassed` must be consistent with recomputation. launcher validates the same matrix at source. | controls EA-C5 (arman's one-probe-record vector), EA-C5b/c/d; live artifact carries 4/4 matrix |
| **SL-G3** buildId transcribed not measured | emitter re-reads the emitting checkout's `.next/BUILD_ID` live and requires exact equality with the launcher artifact — transcription is impossible | control EA-C11 (forged-decoy-build vector); live emission matches |
| **SL-G4** controlledAbsence not consistency-checked | recomputed from the per-key presence map; any inconsistency between map and summary refuses; controlled key present in spawn env refuses outright | control EA-C6 |
| **SL-G5** ambient-PATH git fallback | launcher: fallback **eliminated entirely** — explicit absolute `--git` mandatory, no fallback path exists in code. emitter: launcher artifacts carrying `ambientPathFallback` or un-pinned git provenance refused unconditionally | controls LA-C1/C2/C3, EA-C12 |
| **SL-G6** powershell/ps executables ambient/unrecorded | emitter requires explicit `--powershell`/`--ss` absolute executables, sha256-pinned into `toolProvenance` | control EA-C15 |
| **SL-G7** precheck+rename not atomic | publication via `fs.linkSync` hard-link — atomic no-replace on NTFS and posix, no race window; plus fail-fast existence check before any work | controls EA-C2, LA-C4 |
| **SL-G8** launcher has no direct control suite | new `positive-controls-server-launcher.mjs` — 7 controls covering git prohibition, output no-overwrite, controlled-key construction exclusion, pin/key shape validation | 7/7 pass in 4.8s (fail-fast ordering repaired: `--set-env` validation now upfront, TDZ defect found and fixed during verification) |
| **SL-G9** freshness/run-identity window | `--max-age-minutes` (default 240) refuses stale launcher artifacts; probe-before-spawn ordering enforced; checklist doctrine: emission immediately after launch, before drivers | controls EA-C13, EA-C14 |

## Live end-to-end verification (this host, 2026-12-18)

1. Launcher v3 spawn: real pin-tree probes executed (4/4 matrix correct), server live pid 20464 port 4199 readiness 200, controlled absence by construction true
2. Emitter v3 genuine positive: **emitted green** — `server pid 20464 socket-owner 20464`, readiness measured live against the socket-bound identity, all provenance fields machine-derived
3. Emitter v3 adversarial negative: arman's decoy-pid forgery **refused at socket ownership** — the exact laundering chain from the second-lane review is closed
4. Controls: emitter 18/18, launcher 7/7

## What this does NOT claim

- No binding re-run is authorized or imminent. Re-run requires: independent re-review PASS of this machinery, one dress-rehearsal drill of the full operator sequence, and fleet adjudication dispositions (G12 ×23, EG ×13) — unchanged from the closure-record posture.
- The freshness-window value (240 min default) is a machinery parameter, not an adjudicated doctrine — flagged for reviewer adjudication per arman's residual note.
- Socket-ownership measurement on posix hosts uses `ss` with a documented parse; the binding host is Windows and that path is live-verified. posix path is implemented but not live-exercised on this fleet.

## Verification reproduction path for re-reviewers

```
cd lane-evidence/atlas/uat-execution/harness
node positive-controls-env-attestation.mjs    # 18/18 — incl. EA-C5 arman's one-probe vector, EA-C11 forged buildId
node positive-controls-server-launcher.mjs    # 7/7 — SL-G8 closure
# live decoy reproduction: forge any launcher artifact with a live but non-owner pid
# and observe refusal naming the socket-owner mismatch (SL-G1)
```
