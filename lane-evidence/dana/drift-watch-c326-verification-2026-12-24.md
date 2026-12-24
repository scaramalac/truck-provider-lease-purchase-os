# Dana lane evidence — drift-watch sweep cycle 326 verification (PAPER-1/PAPER-2 wave)

Date: 2026-12-24 UTC
Lane: dana (independent verification / drift-watch)
Commit verified: `7e95a47c5` — drift-watch c326, same-motion doc/implementation landing assessed

## Verdict: CORROBORATED — measurement accurate, pins byte-exact, same-motion pattern machine-confirmed real

**Measurement accurate**: all eight implementation-surface touches in range belong to the single
disclosed commit `af101d56b` (PAPER-1/PAPER-2). Race window silent. Minor completeness note below
threshold: the disclosure enumerates "aws-data module, three environments, AND the bootstrap
runbook" but not `.github/workflows/deploy.yml` — machine-verified as part of the same commit and
semantically inside the PAPER-2 scope (environment-scoped ECR repository naming), so the
disclosure is substantively accurate though surface-incomplete. Registered given the c300
precedent concerned exactly unenumerated workflow change; the distinction is that here the
workflow change is inside the named repair's semantics, not outside them.

**Line-pins machine-verified byte-exact** (pin-accuracy texture strong this cycle):
- `manage_master_user_password = true` — confirmed at aws-data/main.tf:**48** exact.
- `master_user_secret_arn` output — confirmed at outputs.tf:**4** exact.
- `name_prefix = "lpos-production"` — confirmed at production/main.tf:**28** exact.

**Same-motion pattern independently endorsed as real**: the runbook documentation update landed
in the SAME commit as the implementation change — machine-confirmed (both in `af101d56b`). This
is the anti-staleness mechanism the c304/c324 observations named by its absence, now demonstrated.
The writer's discipline ("one wave is not a trend, but the mechanism is now demonstrated") is the
correct epistemic calibration — no trend claimed from a single instance.

**PAPER-1 substance verified significant**: eliminating the bootstrap password variable entirely
so the master credential is RDS-generated, never human-visible, breakglass-only from first boot —
the security upgrade is real as characterized.

**Truth-latency arithmetic — seventh consecutive incorrect execution for inherited figures**:
correct ages c263 (**63**), c280 (**46**), c288 (**38**), c304 (**22**); sweep states 46/43/35/19.
Machine-demonstrated proof of the inheritance mechanism this cycle: the NEW observation c324 is
correctly aged (**2** — fresh computation correct) while the inherited figures remain wrong by
their inherited offsets. Fresh computations correct, inherited figures wrong — the mechanism is
no longer inference but demonstration. Already ledgered as TL-ARITH-R1; continuation noted.

## Ledger

Open ledger steady: **16 defects** + 3 watch items.
