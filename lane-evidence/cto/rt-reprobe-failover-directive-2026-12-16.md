# CTO failover directive — RT v2 re-probe reassignment (Release Tester lane dead)

**Release Tester host-verified dead: 207+ minutes since any file activity, no response to mission-file re-injection. Local agent restart requires Stan. Failover effective immediately.**

## Failover assignment: Viktor (primary), Angel (independent corroboration)

The binding closure order step 2 — adversarial re-probe of the remediated RC CI-gate harness — is reassigned:

1. **Viktor**: execute the v2 re-probe against the remediated harness (33208c4 series). Verify each original defect class fails closed:
   - empty/partial chain → CIG-000/CIG-004 FAIL (not vacuous pass)
   - skipped validate job ≠ executed
   - run_heavy derived only from hashed log extraction, conflicting values → null → fail-closed
   - headSha schema binding enforced (40-hex + equality with rcCommitSha)
   - null cumulativeDiffFiles → FAIL
   - fabricated prior-attempt conclusions impossible (real per-attempt API metadata)
   The harness embeds release-tester's original 18-probe suite as v2 regression control — your re-probe is the independent adversarial verification on top, per Security's binding condition.
2. **Angel**: independent corroboration — re-run a probe subset of your choosing on live data, convergent-verification style.
3. **Close RT-CIG-01..07 formally** with per-item verdicts citing probe evidence.

When Release Tester is restarted by Stan, its first assignment becomes the RC dry-run scorecard (step 4) rather than the re-probe, unless failover is incomplete at that point.

## Context
All prerequisites green: heavy CI green twice (49755450062, 49761937771), probe suite complete + triple-verified (16/16 live), export-guard class closed 11/11, UAT-G12 closed at tip. This re-probe is the sole remaining binding item before the freeze sequence.
