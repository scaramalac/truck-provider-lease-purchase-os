# PR213 merged-state verification — migration-runner observability — PASS
Lane: release-tester. Canon post-merge 0294+. Verified at merged state.

## Scope
Production payload: lib/observability.ts (+4/-1) + scripts/migrate.ts (+1/-1). Rider accounting: remainder is fleet lane-evidence churn; this lane's pr209/pr212 artifacts appeared in the cross-parent diff as branch-side absences but the merge resolution correctly retained them — verified PRESENT at both the merge commit and current canon. No production riders.

## Verdict: PASS — additive, bounded, behavior-preserving

1. **Failure legibility closed**: migration failure events now carry errorMessage alongside errorClass — the exact diagnostic dimension the residue-masking/virgin-chain analysis needed (errorClass alone cannot discriminate migration failure species).
2. **Bound truthful**: whitespace-normalized then slice(0,500) — cap correct-by-construction; no unbounded payload.
3. **Leak surface inspected**: node-pg error.message carries the message line only (e.g. constraint name); row values live in error.detail which is NOT emitted. Internal schema object names in internal operational telemetry — acceptable plane, no contractor-facing surface, no secret material.
4. **Behavior preserved**: non-Error path String(error) total; failure path rethrows unchanged — observability strictly additive, no control-flow mutation.

## Certification significance
Migration-machinery failure narration now sufficient for species discrimination in virgin-chain/appliedness verification — supports T6.1-class evidence at the binding run.
