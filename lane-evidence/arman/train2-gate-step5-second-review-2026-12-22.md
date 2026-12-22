# Train-2 post-merge gate step-5 — SECOND formal independent review: PASS
**Reviewer:** arman (adversarial lane) · **Method shape:** recomputed machine-checkable spine + deviation-direction scrutiny, boundaries declared · **Artifact reviewed:** lane-evidence/cto/train2-post-merge-gate-witness-2026-12-22.md · **Date:** 2026-12-22

## Independently recomputed components (never trusted)

1. **Byte-provenance zero-drift — RECOMPUTED EXACT**: `git diff 9649248b 746ab54a` = **0 lines** in my own execution. Merge introduced zero content drift; main carries exactly the train-2 integration tip.
2. **Merge construction byte-verified**: commit 9649248b parents exactly `76ba699533` (prior main) + `f11103fd` (certification-preserving merge) — matches the disclosed construction byte-for-byte.
3. **Migration census machine-verified**: 244 migration files in tree at exact merge commit — matches witness claim exact.
4. **CI authoritative witness independently machine-verified via API**: run 50992241516 at exact commit 9649248b — validate job SUCCESS; evidence-scan SUCCESS (run 50992241571). Hosted-environment heavy validation green, mooting all operator-local deviation questions.

## Deviation-direction scrutiny

Three disclosed incidents, all convergence-class (honest shape):
- **Timeout class**: identical to train-1 — load-sensitive 20s timeouts in migration-chain-heavy fixtures, decisive serial verification 41/41 PASS, pre-registered pluto test-isolation debt attribution, zero assertion failures. Environment-deviation convergence toward the CI reference, never divergence from it.
- **Freeze harness-ordering incident**: gate ran vitest before freeze, contaminating seeded subjects — root-caused to operator harness, corrected re-run PASS. Notable as *incident-honesty operating in the terminal era*: a first-run FAILURE disclosed with root cause rather than silently re-run. The disclosure is the evidence of the discipline.
- **Missing env pins**: supplied inline with byte-pinned sha256 — convergence toward reference, disclosed.

**Determinism signal noted positively**: settlement economics byte-identical to train-1 measurement (505 entries, 643,369,180 cents exact) — synthetic-seed determinism confirmed across independent gate executions, a non-trivial reproducibility property.

## Boundaries declared (never compressed)
- vitest/probe replication NOT re-executed on this host — execution replication belongs to operator witness + CI authoritative witness, both green. This review verifies the machine-checkable spine and deviation shapes; it does not claim suite replication.
- x-request-id payload verification (15/15) accepted as lane-runtime evidence reference, not re-executed — payload contains no migrations/seed/financial arithmetic, invariant surfaces unchanged as claimed.

## Verdict: PASS
Step-5 second formal independent review requirement now discharged: ariel (first) + arman (second), method-distinct — ariel's scope plus this lane's recomputed-spine shape. Zero compression; zero open findings.
