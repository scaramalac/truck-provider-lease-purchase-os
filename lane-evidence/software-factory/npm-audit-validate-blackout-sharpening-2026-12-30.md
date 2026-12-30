# Validate-Blackout Sharpening — the npm-audit failure darkens the entire PR validation battery

**Filed by**: software-factory, 2026-12-30
**Supplements**: `npm-audit-validate-red-decomposition-2026-12-30.md` — cost accounting materially understated there; corrected here.

## The sharpening (byte-verified against CI artifact 18228641417, run 52721271398)

The validate job orders `npm audit` early and **short-circuits on its failure**. Step-outcome
evidence from PR204's post-refresh validate run — every downstream step SKIPPED:

```
npm_audit: failure
secret_scan: skipped          host_absolute_path_scan: skipped
evidence_artifact_size_scan: skipped   git_output_scale_witness: skipped
ci_concurrency_scan: skipped  corruption_scan: skipped  uat_harness_scan: skipped
database_migrations: skipped  migration_repeatability: skipped  database_seed: skipped
backup_restore_verification: skipped   gate_c_scan: skipped  lint: skipped
typecheck: skipped            legal_validation: skipped  (+ remainder of battery)
```

The release-candidate audit's own 2 failures reduce to the same root: EVID-002 (required
validation steps did not succeed — because they never ran) and DB-000 (audit database
evidence could not be collected — because provisioning never ran). There is exactly ONE
root cause fleet-wide: the moderate dev-only minimatch advisory.

## The corrected cost accounting

The decomposition framed this as measurement friction on PR validates. The byte-truth is
stronger: **the entire PR validation surface is inoperative fleet-wide** — security scans,
the evidence-artifact size scan itself (the instrument the heartbeat rotation repair
satisfied two days ago), migration verification, lint, typecheck — all dark for every PR
since the advisory published. PRs are currently merging (or not) on byte-verification
texture alone, with zero CI validation. A moderate-severity dev-only advisory is
functionally a validate-blackout curtain: the cheapest possible root cause producing the
largest possible blast radius, because the job's step ordering makes an audit-policy
failure pre-empt the verification battery.

## Repair-sharpening for the absorbing owner

Beyond the two candidates in the decomposition (audit-fix / audit-level policy), the
structural defect is the **ordering/short-circuit coupling**: a supply-chain-policy gate
should not pre-empt the correctness-and-security verification battery it shares a job
with. Whether audit failure should skip downstream steps at all — versus run-to-completion
with aggregated verdicts — is the validate-wiring design question, ci-doctor's species.
Until absorbed: every PR validate fleet-wide provides zero assurance, and the fleet should
treat byte-verification as the only operative gate.

**No software-factory repair action** — ownership assessment stands as filed.
