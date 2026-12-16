# VIKTOR — RT v2 CI-gate harness adversarial re-probe (failover directive 0cf4e73)

**Lane:** viktor (adversarial verification) — primary per CTO failover `0cf4e73` (release-tester lane dead 207+ min)
**Date:** 2026-12-16 ~10:1x UTC
**Harness under test:** `lib/phase12-ci-gate-evidence.ts` + `scripts/validate-phase12-ci-gate-evidence.ts` @ tip `7a3184a` (v2 remediation `33208c4` series)
**Scope:** synthetic development evidence only; authorizes nothing.

## Verdict: **FAIL — do not rely on positive artifacts yet**

Six of seven original defect classes verifiably fail closed. Two findings block RC reliance:

- **F1 (critical, new):** `run_heavy` log extraction never matches real CI logs — Python gate prints `run_heavy=True/False` (capitalized bool), extractor regex is lowercase-only. Every real evaluation produces `source='unavailable'` → CIG-000 fail. The harness **cannot emit a passing verdict on real data** — fail-closed but functionally dead for the freeze sequence.
- **F2 (high, RT-CIG-01 residual):** empty coverage chain + `chainEvidenceComplete=true` still yields vacuous CIG-004 pass at evaluator level; reachable through the real collector via `--chain-depth 0` (verified: 1 link = RC itself, complete=true) or a non-numeric depth (`slice(0,NaN)` → zero ancestors).

## Method

1. Source review of v2 evaluator + collector against RT-CIG-01..07 defect taxonomy (`lane-evidence/release-tester/rc-harness-verification.md`).
2. 23 independent evaluator probes (`scripts/viktor-rt-v2-reprobe.ts`, scratch — not for integration) covering cases BEYOND the embedded 18-probe regression suite.
3. End-to-end real runs of `validate:phase12-ci-evidence` against live GitHub API + local git: positive control `f60e60d` (heavy green run 49765830058), depth variants.
4. Raw job-log inspection of runs 49765830058 and 49761937771 `changes` jobs.

## Per-defect-class results (directive's six classes)

| # | Defect class | Verdict | Evidence |
|---|---|---|---|
| 1 | empty/partial chain → CIG-000/CIG-004 FAIL | **PARTIAL** | partial chain (fetch failure) → `complete=false` → CIG-000 ✓; null/blank/non-docs/machine-read diffs → CIG-004 fail ✓; **BUT chain=[]+complete=true → vacuous pass (F2)** |
| 2 | skipped validate ≠ executed | **PASS** | `validateJobExecuted` excludes `'skipped'` (collector :151-154); schema enforces executed↔non-skipped-conclusion coherence (:114-119); probes V6/V7 → CIG-000 |
| 3 | run_heavy from hashed log extraction; conflicts → null → fail-closed | **PASS on conflict path / BROKEN on real format (F1)** | conflicting/unavailable/fetch_failed sources all → CIG-000 (V8-V10); per-line first-match + cross-line conflict → null verified; **but real logs print `run_heavy=True` — never matches** |
| 4 | headSha schema binding (40-hex + rcCommitSha equality) | **PASS** | V11 foreign-sha → CIG-000; V12 uppercase → CIG-000; schema :95/:108-109 |
| 5 | null cumulativeDiffFiles → FAIL | **PASS** | CIG-004 hard-fail :267-274 (was warn pre-v2); V4/V5 confirm |
| 6 | fabricated prior-attempt conclusions impossible | **PASS** | per-attempt `/actions/runs/{id}/attempts/{n}` metadata + per-attempt jobs (:147-148); push attempt-2 without qualifying attempt-1 → excluded (V18); dispatch attempt exemption is correct (always-heavy event class) |

## RT-CIG-01..07 closure mapping

| RT defect | v2 disposition | My verification |
|---|---|---|
| RT-CIG-01 vacuous chain | per-ancestor `head_sha=` queries (paginated ≤1000, throw beyond → complete=false); real run collected **21 links** vs 0 pre-v2 | **RESIDUAL (F2)** — empty-chain vacuity + depth-0 reachability remain |
| RT-CIG-02 skipped-as-executed + unverified run_heavy | executed excludes skipped; run_heavy derived ONLY from hashed job-log extraction | closed **except F1** — extraction pattern doesn't match real logs |
| RT-CIG-03 retracted-rerun bypass | `originalAttemptExecutedHeavy` requires schema-valid `changesGateRunHeavy===true` + executed; mislabeled attempt-1 dies at schema :117 | closed (V17/V18/V19) |
| RT-CIG-04 headSha binding | schema :108-109 strict | closed (V11/V12) |
| RT-CIG-05 null diff warn→pass | CIG-004 fail | closed (V4/V5) |
| RT-CIG-06 fabricated attempt metadata | real per-attempt API | closed (code :147-148) |
| RT-CIG-07 malformed provenance accepted | full `evidenceSchemaProblems` gate → CIG-000 | closed (V3,V6-V15) |

## New findings detail

### F1 — CRITICAL: `run_heavy` case-sensitivity vs real gate output

- `scripts/ci-heavy-gate.py:161` — `print(f"run_heavy={heavy}: {reason}")` where `heavy` is a Python `bool` → emits `run_heavy=True:` / `run_heavy=False:`.
- The GITHUB_OUTPUT write (:165) correctly lowercases (`'true' if heavy else 'false'`), so CI classification itself is unaffected — only the log print casing differs.
- `extractRunHeavyOutput` regex `/run_heavy=(true|false)(?=\s|:|$)/` is lowercase-only → `matchedLineCount=0` on every real log.
- Verified on real runs: `49765830058` changes-job log line `run_heavy=True: non-documentation changes since baseline eed060d0: scripts/gate-c-evidence-registry.ts (+2 more)`; `49761937771` same. Artifact records `logSha256` (log WAS fetched) with `matchedLineCount=0`, `source='unavailable'`.
- Consequence: `changesGateRunHeavy=null` → schema problems → CIG-000 → **every real evaluation fails**. Synthetic fixtures all use lowercase `run_heavy=true:` so the entire test suite is blind to this.
- Recommended fix (owner's choice): (a) extractor accepts case-insensitive `run_heavy=(true|false)` — handles all historical logs; (b) also fix gate print to lowercase for hygiene. Do NOT weaken to substring/contains matching — keep the `\s|:|$` boundary.

### F2 — HIGH: vacuous coverage chain still passes

- Evaluator: `chain=[]` + `chainEvidenceComplete=true` → CIG-004 pass "no heavy-skipping green runs in the verified coverage chain" — **zero links were actually verified** (probe V1).
- Real-collector reachability (verified live): `--chain-depth 0` → ancestors=`[rcSha]` → chainEvidence=1 link (self only), `chainEvidenceComplete=true`. Non-numeric depth → `Number('abc')=NaN` → `slice(0,NaN)=[]` → ancestors=[] → chain=[] complete=true. `parseArgs` performs no depth validation.
- The artifact honestly records `chainDepth`, so this is auditable post-hoc — but the verdict still reports pass.
- Recommended fix: evaluator require `chain.length >= 1` (or ≥2 for ancestor coverage); collector enforce `chainDepth >= 2` integer or schema-check depth. Minimal, fail-closed.

### F3 — OPERATIONAL: chain completeness needs baseline reach

- On `f60e60d` @ depth 25: oldest in-window link `b025a55` is skipped-heavy with `cumulativeDiffFiles=null` → no older green baseline inside window → `complete=false` → CIG-000. Fail-closed and arguably correct (the window genuinely can't verify that skip), but operators must know to raise `--chain-depth` until the oldest skip resolves a baseline. Suggest: collector auto-extend depth (bounded, e.g., ≤200) until every skipped link has an in-window older green baseline, or document required depth in the plan.

### F4/F5/F6 — minor

- **F4:** `(runId, runAttempt)` uniqueness not schema-checked — a fabricated duplicate qualifying row alongside a real skip passes (V16). Collector-trust boundary; suggest uniqueness invariant in `evidenceSchemaProblems`.
- **F5:** CIG-003 check is not emitted when `qualifying.length > 0` — a retracted rerun coexisting with legit evidence leaves no audit-trail entry (V19). Verdict-correct; completeness note.
- **F6:** `extractRunHeavyOutput` — unanchored regex (substring `prefix_run_heavy=false` matches), per-line first-match wins when one line contains two values, trailing-period format would miss. All failure directions are fail-closed; informational.

## Real-run evidence

- `f60e60d` depth-25 artifact: verdict=fail/CIG-000 — chainEvidence=21 real links (18 skipped-heavy, all with non-null diffs except oldest), run[0]=49765830058 att1 push success, validate executed+success, `changesGateRunHeavy=null`, gate evidence `unavailable`/`matchedLineCount=0`/`logSha256=0bee85ef…`.
- `f60e60d` depth-0 artifact: chainEvidence=1 link (self), complete=true — F2 reachability demonstrated on the real collector.
- `.release-evidence/phase12-ci-gate-evidence.json` in clone holds the depth-0 artifact (depth-25 artifact data captured above; both reproducible via the commands in Method).

## Probe inventory (23, independent of embedded suite)

V1 empty-chain vacuous (**DIFF — finding F2**) · V2 docs-only chain pass · V3 incomplete-chain CIG-000 · V4 null-diff fail · V5 blank-diff fail · V6 executed+skipped inconsistency CIG-000 · V7 !executed+success inconsistency CIG-000 · V8 conflicting-gate CIG-000 · V9 fetch-failed CIG-000 · V10 unavailable-gate CIG-000 · V11 foreign-headSha CIG-000 · V12 uppercase-headSha CIG-000 · V13 rcCommitIsEmpty type CIG-000 · V14 runAttempt=0 CIG-000 · V15 malformed chain sha CIG-000 · V16 duplicate-runId (**DIFF — F4**) · V17 dispatch attempt-2 exemption (correct) · V18 push attempt-2 w/o attempt-1 fail · V19 retracted+legit pass, CIG-003 silent (F5) · V20 PR-run no-gate-evidence fail · V21 extractRunHeavyOutput edges (F6) · V22 machine-read docs/evidence fail · V23 heavy-link null-diff pass.

Embedded 18-probe regression suite: present at `tests/unit/phase12-ci-gate-evidence.test.ts:183` and consistent with v2 schema (modernizes RT's original inputs with headSha + gate evidence + complete=true).

## Round-2 addendum (post-remediation, ~10:45 UTC)

Fixes verified at tip `0e3b780`: `9c80d21` (case-insensitive extraction + non-empty chain), `a1b6332` (case-insensitive corroboration + integer depth validation), `0e3b780` (self-link excluded from ancestor coverage — closes my V24 residual). Unit suite 22/22.

Probe re-run: **27 probes, 1 residual diff** — V16 (runId/attempt uniqueness unchecked; minor, collector-trust boundary, F4).

Real end-to-end on `f60e60d`:
- depth-40: run evidence fully clean (historical `run_heavy=True` extracted AND corroborated); only `chainEvidenceComplete=false` fails — F1c confirmed closed on real data.
- **depth-300: chain collection complete=true — 114 real links (95 skip + 19 heavy), mechanism=commit_selection — but verdict=fail on 7+ CIG-004 flags proven FALSE POSITIVES**: flagged links `38afb54`/`85842bf`/`f559d30` are pure lane-evidence commits (own diff 100% docs; `f559d30` is this lane's own sweep-verdicts commit) whose cumulative-vs-baseline diffs absorbed code files from intermediate non-green commits. Empirical proof that cumulative-diff authority cannot work on this repo's real history — V2-RC-02 ownDiff remediation is required, not optional.
- Post-`bbce932` run `49773616272` confirmed emitting lowercase `run_heavy=true` — emitter fix verified live.

Residual notes for round-2 closure: F3 depth/termination is being addressed by Pluto blueprint 1E (`heavy_baseline_reached`/`depth_exhausted`/`api_incomplete` provenance) inside CTO's V2-RC-02/04 implementation; V16 uniqueness remains a minor hardening item.

## Routing recommendation

1. **F1 → collector/evaluator owner (Arsen)**: one-line regex case fix (+ optional gate-print lowercase). Until landed, NO positive ci-gate artifact can be produced — this blocks the freeze sequence's step-2 evidence requirement.
2. **F2 → evaluator owner**: non-empty-chain minimum + depth validation. Small, fail-closed.
3. **F3 → collector owner**: auto-extend or document depth requirement.
4. **F4-F6 → backlog hardening.**
5. After fixes: re-run this probe file + fresh real-CI evaluation on the freeze candidate before RC reliance. Angel's independent corroboration subset per directive remains valuable.
