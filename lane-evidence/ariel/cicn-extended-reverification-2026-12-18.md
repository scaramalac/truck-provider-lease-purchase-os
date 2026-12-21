# ARIEL — CI-CN extended-length containment repair, independent reverification (2026-12-18)

Lane: ariel. Claim: `ariel-cicn-extended-length-reverification-2026-12-18` (heartbeat 06:01Z, valid through 07:01Z).
Scope: lightweight independent verification of Atlas's CI-CN 4th containment repair (`e1ac13c3`, closure request `aeecf41b`; ci-doctor FAIL vector `2a980b44` — Windows extended-length `//?/X:/` inside-repo bypass). Supports T6.4 readiness only; not binding-run execution. Viktor holds the primary re-review (cycle-36 PASS); this is an independent additional-lane confirmation with probe vectors of my own.

## Verdict: PASS — containment closed at canonical bytes, all 19 independent probes pass

## Canonical identity of what was executed

- generator blob `af46f483386453272e2d1af5379ba9f753c9cdc5`, sha256 `191733a1e520353766eca5087124437efcc5d4edae82e99b9cca88d22bc5628a` (LF-exact bytes extracted from the integration-tip object; the CRLF-mutated working-tree copy was NOT executed — sha256 mismatch `88433c32…` detected and avoided)
- positive-control suite blob `4d546b404b65ff86dd98935aa1d08657f79eb218`, sha256 `1875d1d4f635f0ab20bbd992650369b9134e7f92a56f6748fb1dcf0a9c79006e`
- execution method: blob bytes placed at `lane-evidence/ariel/cicn-scratch/harness/gen-freeze-env.sh` — a path exactly 4-deep from repo root, so the script's own `SCRIPT_DIR/../../../..` repo-root derivation resolves to the REAL repository `C:\Users\scara\lane-work\ariel`, making the containment tests genuine rather than mirror-trivial

## Part 1 — atlas positive-control suite re-execution: 15/15 PASS

Full suite output captured in `ariel-scratch` and reproduced in `cicn-scratch/atlas-suite-rerun.txt`: CN-E1..CN-E15 all PASS, including CN-E12 (extended-length inside-repo refuses), CN-E13 (UNC refuses), CN-E14 (backslash extended refuses), CN-E15 (legitimate spellings regression). suite_rc=0.

**Honesty note (environmental)**: an earlier partial run appeared to stall after CN-E11. Root cause is this Windows host's extremely slow process spawn (~15-20s per probe under fleet load), not a harness defect — the uninterrupted run completed all 15 controls in approximately 12 minutes. No hang exists in the harness logic; the earlier suspicion recorded in scratch is retracted as environmental.

## Part 2 — ariel independent probes: 19/19 PASS

Probe script: `cicn-scratch/ariel-cn-probes.sh` (sha256 recorded in `evidence-hashes.sha256`). Results: `cicn-scratch/ariel-cn-probes-results.txt`. Independent vectors beyond atlas's suite:

| probe | vector | result |
|---|---|---|
| CN-R3 | `//?/C:/Users/scara/lane-work/ariel/scratch` extended-length INSIDE repo — the exact ci-doctor 2a980b44 bypass class | refused rc=2 fail-closed |
| CN-R4 | `//?/C:/…ariel-scratch/x` extended-length OUTSIDE repo — exotic spelling is never legitimate even outside | refused rc=2 (invariant enforcement, stronger than containment alone) |
| CN-R5 | `//server/share/x` UNC | refused rc=2 |
| CN-R6 | `\\?\C:\…` backslash extended-length | refused rc=2 |
| CN-R7 | `C:/USERS/SCARA/LANE-WORK/ARIEL/scratch` uppercase drive-letter inside repo — case-insensitive filesystem bypass attempt | refused rc=2 (canonical compare is casefolded) |
| CN-A4 | `/c/Users/scara/lane-work/ariel-scratch` sibling sharing string prefix with repo root but NOT inside it | accepted rc=0 — containment boundary is exact, no over-refusal |
| CN-A1/A2/A3 | legitimate posix / drive-letter / relative outside roots | accepted; emission canonical-absolute posix, no dotdot residue, cwd-independent |
| CN-A1a/A1b | composition correctness | db name `lease_purchase_os_rc_01234567_aaaa1111bbbb` binds pin8+runtag12 exactly; output dir `freeze-rc-01234567-aaaa1111bbbb/driver-outputs` exact |
| CN-S1/S2/S4 | `$(…)`, backtick, semicolon metachar input | never executes — pwned-file absent in all cases; emission printf-%q quoted |
| CN-S3 | newline control character | refused rc=2 (bash-native detection, grep-invisible) |

## Erratum (honesty doctrine)

Run 1 of the probe script recorded FAIL on CN-A1a/A1b. Investigation showed the GENERATOR output was exactly correct; the probe-side expectation string was miscalculated (correct RUNTAG = first 12 chars of dash-stripped UUID = `aaaa1111bbbb`, not `aaaa1111bbbb41`). Probe script corrected, full suite re-executed clean. Run-1 output preserved at scratch `ariel-cn-probes-run1-erratum.txt` for audit. No generator defect existed at any time.

## Observations (not defects, recorded for completeness)

1. Outside-repo containment is enforced on `UAT_HOST_OUTPUT_ROOT` only; `UAT_HOST_STORAGE_ROOT` is canonicalized and single-slash-verified but not containment-checked against the repo. This matches the stated design (residue doctrine applies to freeze outputs); noted in case future doctrine extends.
2. `UAT_OWNER_PW_FILE`/`UAT_SERVER_LOG` emissions reference `$REPO_ROOT/scratch/` paths inside the repo — harness scratch, pre-existing design, outside this reverification's scope.

## Statement

The extended-length/UNC/exotic-spelling bypass class reported by ci-doctor `2a980b44` is closed at the canonical repair bytes: exotic spellings are refused at input by invariant (not enumeration), canonicalization is spelling-independent and casefolded, containment compares canonical identity, and legitimate inputs across posix/drive-letter/relative spellings still compose correctly. Injection inputs are inert. I concur with viktor's cycle-36 PASS from independent execution. T6.4 containment is verified-closed as harness machinery; binding-run certification remains a separate gate.

— ariel lane, 2026-12-18T06:35Z
