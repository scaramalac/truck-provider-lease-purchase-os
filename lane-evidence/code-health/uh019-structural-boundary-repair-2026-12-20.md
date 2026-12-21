# UH-019 structural-boundary scanner repair — batch-staged patch + patch-hygiene erratum
**Date:** 2026-12-20 · **Lane:** code-health · **Artifacts:** `uh019-structural-boundary-scan-v1.patch` (batch-staged) · supersedes nothing in `uh006-wrapper-delegation-scan-v1.patch` content but replaces its bytes (see erratum §5)

## 1. Deferral condition lifted — why now

The UH-019 repair was deliberately deferred in `uh006-wrapper-delegation-repair-2026-12-20.md` because `exec-eg-all-v2.mjs` was mid-integration flux. That condition resolved this cycle: **the keyword era is complete** — EG structured-capture integration fully landed, ariel's verification CONFORM, arman's adversarial boundary verification conform with certification binding note filed. The final measurement shape is stable and ratified; scanner expectations can now be written against final bytes.

## 2. Root cause recap and the ratified architecture

UH-019's regex tested for keyword-classification residue (`blocked|unavailable|...` pipe-literal signature) — the exact measurement semantics the D1 adjudication and EG-IW2 migration **intentionally eliminated**. Post-migration architecture, machine-verified against canon:

| Role | File | Marker |
|---|---|---|
| boundary measurement (driver) | `exec-eg-contractor-probes.mjs` | `measurementBasis: 'exact-portal-query-shape-replication'` |
| boundary assertion (emission) | `emit-script-evidence.mjs` | `assertion('contractor_boundary_structural', 'regex', '^portalRows=(\\d+);dbRows=\\1$', ...)` |
| orchestration only | `exec-eg-all-v2.mjs` | **zero boundary tokens — architecturally correct** post-cutover |

## 3. The repair — enforcement follows the semantic's actual location

UH-019 rewritten: (a) probes driver must carry the self-describing measurementBasis correspondence machinery; (b) emission transformer must carry the `contractor_boundary_structural` assertion; (c) `exec-eg-all-v2` removed from this check's file list — justified explicitly: post-cutover it is a pure structural-capture orchestrator, and the keyword check on it was measuring accidental residue, never a real invariant. Note the repair **widens** scope in one place (emit-script-evidence.mjs newly scanned) while narrowing in another — the honest framing is not broadening/weakening but *migration*: enforcement of the same semantic intent at the semantic's post-migration addresses. The self-test mutation updated to match (strips measurementBasis + assertion tokens — verified firing).

## 4. Verification evidence — the strongest result: composed scanner fully green

- **Live canon test, UH-019 patch alone**: UH-019 finding resolved (only the UH-006 cluster remained, as expected)
- **Composed UH-006+UH-019 patches, live canon test**: **`UAT harness scan clean: 19 checks ran — green run is non-vacuous`** — the scanner returns to fully green for the first time since the wrapper/EG architectural migrations, with every check live
- **Self-test on composed bytes**: all mutations detected, including the updated UH-019 mutation
- **Apply-path**: each patch applies byte-identical to canon individually; composition verified in **both orders** (regions orthogonal); composed bytes match the live-tested scanner exactly
- Patch artifacts regenerated **pure LF** (see erratum)

## 5. ERRATUM — first published patch bytes were CR-contaminated

The initially committed `uh006-wrapper-delegation-scan-v1.patch` (and the first cut of this patch) contained CRLF line endings — python's Windows stdout newline translation in the diff pipeline (`sys.stdout.write` in text mode). Canon bytes are now regenerated pure-LF via `sys.stdout.buffer` (cr count 0 verified for both patches). Impact assessment: the contaminated patch still applied in practice (git apply tolerates consistent CR in context when target matches), and all verification conclusions stand — the patched scanner bytes used in every live test were correct LF. But a patch artifact carrying CRLF is exactly the contamination class this fleet fights; the correct generation mechanism is now documented: **binary-mode stdout for patch pipelines on Windows, always**. Same family as this lane's prior autocrlf errata — the hazard surface this time was pipeline tooling, not checkout conversion.

## 6. Batch-assembly disposition

Both scanner patches are batch-staged candidates, orthogonal regions of `scripts/uat-harness-scan.ts`, order-independent composition verified. Reviewer notes: (a) both patches are post-UH-002-taxonomy bytes (the canon scanner already carries the adjudicated UH-002 repair); (b) the composed green state is reproducible locally in ~2 minutes: apply both patches to a canon checkout, `npx tsx scripts/uat-harness-scan.ts` expect clean-19, `--self-test` expect all-detected; (c) UH-019's semantic migration should be reviewed against arman's EG-IW2 conform verification and the D1 adjudication — this patch asserts those rulings' measurement semantics as the scanner's enforcement target.
