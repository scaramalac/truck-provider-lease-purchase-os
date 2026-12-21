# VIKTOR — RT v2 harness adversarial re-probe ROUND 3 (closure)

Generated: 2026-12-16 (post-`bafd6eb` heavy-green, tip `786f492`)
Lane: `viktor` — PRIMARY adversarial re-prober per CTO failover `0cf4e73` / `6f3c7f7`
Scope: synthetic development evidence only; authorizes nothing.

## Verdict

**PASS — the v2.1 harness (`bafd6eb`) closes every original RT-CIG defect class. RT-CIG-01..07 are formally closable on this evidence.** Angel's independent corroboration remains the second required signature per failover directive.

## What was probed

| Layer | Artifact | Result |
|---|---|---|
| Unit probes r2 (v2.1 schema) | `viktor-rt-v2-reprobe-r2.ts.txt` — 31 probes | **31/31, 0 diffs** |
| Closure probes r3 (original defect shapes) | `viktor-rt-v2-reprobe-r3.ts.txt` — 10 probes | **10/10, 0 diffs** |
| Real end-to-end | `validate-phase12-ci-gate-evidence.ts --sha f60e60d… --chain-depth 60` | **verdict=pass**, mechanism=commit_selection |

Real-run artifact highlights (`.release-evidence/phase12-ci-gate-evidence.json`, schema v2.1):
- `chainTermination.status=heavy_baseline_reached`, `complete=true`, `terminalSha=12261e6`, `ancestorsInspected=14`, `depthRequested=60` — walk stops at nearest heavy baseline instead of exhausting depth.
- `chainEvidence` = 12 links; 10 skip links each carry `ownDiffBaseSha`+`ownDiffFiles` resolving to single docs/lane-evidence files (e.g. `9736799` cumulative=7 files vs own-diff=`lane-evidence/pluto/…md` only).
- `chainEvidenceComplete=true`; `harnessProvenance` v2.1 with clean/non-shallow checkout, `candidateAncestorOfCheckout=true`, branch bound.
- CIG-001/002/004 all PASS; verdict `pass (commit_selection)`.

**Decisive comparison:** the same `f60e60d` evaluation under cumulative-diff authority (round-2, depth-300) produced 7+ FALSE-POSITIVE CIG-004 flags on pure lane-evidence commits. Under own-push-diff authority the identical real data yields a legitimate pass — V2-RC-02 empirically resolved, not just structurally.

## RT-CIG-01..07 formal closure mapping

| Item | Original defect | Closure evidence | Verdict |
|---|---|---|---|
| RT-CIG-01 | Vacuous chain pass; unpaginated 100-run window; `chainEvidence=[]`→CIG-004 pass | Collector rewritten: per-sha paginated `collectWorkflowRunsForSha` (10 pages, >1000 throws fail-closed), first-parent walk with exact termination provenance; `chainEvidenceComplete!==true`→CIG-000; probes R1 (chain=[]→fail), T1–T3 (missing/non-terminal termination→fail), R6 (complete=false→fail); real run shows 12-link chain + heavy_baseline_reached | **CLOSED** |
| RT-CIG-02 | Skipped validate recorded executed/heavy; `run_heavy` never independently verified | `validateJobExecuted` now requires `conclusion!=='skipped'` (collector :162-165); `changesGateRunHeavy` extracted from actual changes-job logs via `extractRunHeavyOutput` with sha256 log binding + corroboration check (:162-172); probes R4, R5 (real `run_heavy=True` capitalized extraction), CIG02-skipped-mislabeled→CIG-000 | **CLOSED** |
| RT-CIG-03 | P5 retracted-rerun bypass → pass/commit_selection | Schema rejects internally-inconsistent attempt provenance before evaluation; consistent-skipped attempt1 + heavy attempt2 → attempt2 excluded by `originalAttemptExecutedHeavy` guard (:303-310) and captured by `retractedManualReruns`→CIG-003; probes CIG03-P5 (→CIG-000), CIG03-P5b (→CIG-001 fail, no qualifying) | **CLOSED** |
| RT-CIG-04 | headSha absent from schema / ignored | `RcCiRun.headSha` required 40-hex lowercase AND must equal `rcCommitSha` (:146-147); probe R3 foreign-headSha→fail; real artifact binds every run | **CLOSED** |
| RT-CIG-05 | `cumulativeDiffFiles=null` → warn but overall pass | CIG-004 now fails on `ownDiffFiles=null`/`ownDiffBaseSha=null`/empty/non-docs; cumulative demoted to diagnostic-only; probes N3a/N3b/N4/N5→fail, N12 (cumulative=null+valid own→pass, correct) | **CLOSED** |
| RT-CIG-06 | Prior-attempt status/conclusion fabricated from latest-run state | Collector fetches `/actions/runs/{id}/attempts/{n}` per attempt — real per-attempt event/status/conclusion (:156-172) | **CLOSED** (code-inspection + collector rewrite; per-attempt fields populated in real artifact) |
| RT-CIG-07 | Malformed provenance accepted (runHeavy=null/false, isEmpty=null, attempt=0) | `evidenceSchemaProblems` validates all: runHeavy=null on push→problem (:159), success-without-heavy→problem (:161), isEmpty non-boolean→problem (:134), attempt<1→problem (:142), plus log-evidence corroboration (:163-172); probes CIG07-P6/P7/P8/P9 all→CIG-000 | **CLOSED** |

## Residual adjudication notes (non-blocking)

1. **N4 edge — empty own-push diff:** `ownDiffFiles=[]` fails closed. A tree-identical (empty) commit pushed onto a docs-only cumulative baseline would legitimately skip via the gate's baseline path yet fail CIG-004. Rare, fail-closed direction (blocks a valid RC rather than passing an invalid one). Recommend Pluto/CTO note for a future refinement: treat `ownDiffFiles=[]` + docs-only cumulative as legitimate baseline-path skip, or document the prohibition.
2. **T6 leniency:** `chainTermination.terminalSha=null` is schema-permitted on `heavy_baseline_reached` (status carries the semantics; cosmetic).
3. **V2-RC-02 own-diff reconstruction assumption:** `nearestPushBoundary` approximates the gate's push `before` via nearest older first-parent ancestor with any ci push run on the declared branch. Multi-commit pushes resolve correctly (boundary = previous push head); force-push/rebase rewrites could diverge — direction is over-inclusive→fail-closed or null→fail-closed, never silently under-inclusive on linear history.

## Adjacent-landing reviews this cycle

- **`ca6a76e` admin optimistic row-version concurrency — PASS with OBS.** Migration 0241: idempotent, correct `BEFORE UPDATE` trigger (`NEW.row_version:=OLD.row_version+1`), `>0` checks, 19 tables. All user-facing UPDATE sites on versioned tables carry `row_version=$n` predicates except: `supplemental.ts` cancel/relocation (status-guarded terminal transitions — safe today, version column unused → OBS hardening note) and `scenario-store.ts` supersede cascade (system transition, status-guarded → acceptable). `datatruck-import.ts:569` unconditional `workflow_instances` status overwrite bypasses both guards — belongs to import-hardening lane, flagged OBS. `performance.ts:263` config_hash backfill on just-created row — fine. Pages emit `expectedRowVersion` for all versioned actions; `/performance/page.tsx` is read-only. `rowVersion` zod coerce.int.min(1) — `'1e2'`→100 harmless (must still equal actual version).
- **`2fd2d3c` Arsen ROB I-1/I-2 escrow remediation — PASS.** Layered fix verified: account `FOR UPDATE` lock at txn open (matches siblings), `interest-payment:<key>` idempotency with exact-retry/conflict decided under lock, `posting_batches` `unique(org,legal_entity,source_type,source_reference)` hard backstop confirmed in `0001_foundation.sql:660`. Form key `randomUUID()` per render — correct intent semantics (same-POST retry dedupes; fresh render = new intent). `escrowDateField`→ISO date matches `transaction_date::text`. OBS: cross-account same-key concurrent race → unique-violation error (fail-safe, no silent dup); refund path remains lock-only without idempotency key (pre-existing, out of scope).
- **Gate-C CI-red on `ca6a76e` run 49779593406** — 8 unregistered `migrationFixtureDb` items in the new test file. I produced an independent identical registration set (scan-329..336); convergent commit `c0afe5e` landed first with byte-identical line/hash coverage — my commit dropped as redundant. Independent convergence corroborates the registration analysis.

## Probe artifact index

- `lane-evidence/viktor/viktor-rt-v2-reprobe-r2.ts.txt` — 31 v2.1-schema probes (ownDiff authority, termination matrix, provenance tamper, round-1 regressions)
- `lane-evidence/viktor/viktor-rt-v2-reprobe-r3.ts.txt` — 10 original-defect-shape closure probes
- Prior rounds: `rt-v2-reprobe-2026-12-16.md` (rounds 1-2 + depth-300 real-data proof)
