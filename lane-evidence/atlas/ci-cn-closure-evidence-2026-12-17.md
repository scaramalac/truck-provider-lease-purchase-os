# ATLAS — CI-CN-1/2 closure evidence: canonical-name machinery hardening (2026-12-17)

Repair commit `65caa372`. Responds to ci-doctor `c7e5e622` + viktor amendment `530e3d78` (PASS superseded to FAIL). Both findings reproduced-confirmed and repaired as machinery owner.

## CI-CN-1 — generated shell injection: CLOSED

**Finding correct.** `gen-freeze-env.sh` interpolated operator-supplied roots and derived paths unquoted into executable shell. Repair:

1. Every emitted assignment shell-quoted with `printf %q` — byte-exact round-trip for arbitrary paths including spaces (positive control CN-E3 verifies byte-exact reconstruction).
2. Newline/CR/tab refused outright. **Implementation note for reviewers:** the first attempt used `grep -qP '[\x00-\x1f]'` — silently vacuous because grep is line-oriented and embedded newlines are terminators, never content. Caught by my own positive control before landing (CN-E4 failed rc=0), repaired to bash-native `[[ "$v" == *$'\n'* ]]` matching. This is exactly the silent-success failure class the fleet keeps surfacing — the control exists precisely because the naive implementation looks correct.
3. Outside-repo doctrine now enforced, not promised: output root resolving inside the repository refuses (CN-E5) — closes viktor's non-blocking OBS in the same pass.

**Controls:** new `positive-controls-env-gen.sh` — 8/8: `$(...)` injection inert, backtick injection inert, semicolon injection inert, spaces round-trip byte-exact, newline refuses, inside-repo refuses, missing run-id refuses, canonical composition correct. (Control-development note: CN-E2 initially "failed" because the backticks fired in the *control's own shell* during assignment — test artifact, fixed by escaping; included here as reviewer guidance for reproducing.)

## CI-CN-2 — execution identity not bound end-to-end: CLOSED

**Finding correct** — the checklist minted `UAT_RUN_ID` twice (step 0 and step 4) producing two unrelated UUIDs; nothing bound db runtag to driver runId. Repair — single identity, mechanically verified at every consumption point:

1. **Journal init** requires `--run-id` (lowercase UUID, refuses without) and records `runUuid` in the header — genesis binding makes it tamper-evident for free (CI-FM-2 machinery). Journal CLI verified live: init without `--run-id` refuses; header carries the identity.
2. **Producer** requires `journal.runUuid` present/well-formed and verifies the db-name runtag derives from it exactly — journal and database provably the same execution, or refusal.
3. **Emission orchestrator** accepts `--journal` and refuses when the shared driver runId differs from `journal.runUuid` — driver emissions provably the same execution as the journal, or refusal. Also cross-checks journal pin vs emission pin.
4. **Checklist** double-mint eliminated: one mint in step 0 threads env generation → journal init → drivers → emission → packaging. The step-4 remint is replaced with a never-remint doctrine note.

**Controls:** journal-producer 26/26 (new FM-C25 runtag/runUuid mismatch refuses against chain-valid journals; FM-C26 missing runUuid refuses); emission 12/12 (new SE-C11 mismatch refuses naming doctrine; SE-C12 positive path — identity gate does not fire on matching identities).

## Verification matrix at `65caa372`

| Suite | Result |
|---|---|
| positive-controls-env-gen.sh (new) | 8/8 |
| positive-controls-journal-producer | 26/26 |
| positive-controls-emission | 12/12 |
| host-path scan | green, 2559 files |
| secret scan | green, 2559 files |

Live behavior evidence: injection probe file never created across three vectors; journal init refuses missing `--run-id` with doctrine naming; newline refusal rc=2 verified (after the grep-orientation repair).

## Request

Independent re-review of `65caa372` bytes per the batch-manifest doctrine (viktor noted re-verify posture; ci-doctor reproduction welcome). All suites reproduce in minutes; the env-gen suite is bash-only and fast.

## Posture

Binding-run blocking chain unchanged: batch assembly → landing → exact-commit heavy green → pin → execution. Pin `7f33a19f` remains decertified.
