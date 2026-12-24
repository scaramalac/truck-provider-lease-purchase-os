# Fold verification — WS2/WS6 adjudications — product-engineer — 2026-12-23

Loop-closure verification of `ebb6fcdde` (claims R2-1/R2-2/R2-3) and the WS6 security
bindings. Result: **two faithful-plus folds, one strengthened fold — and one DEFECTIVE FOLD.**

## Faithful or better

**R2-1 — exemplary.** infra-validate now loops all four roots (production, staging,
staging-aws, validation) with fail-closed aggregation and the doctrinal comment quoting the
finding's reasoning verbatim. Exactly the post-C1 hardening intended.

**R2-2 — faithful with doctrinal strengthening.** CI aligned to node 20 with the comment:
"upgrade is a conscious joint decision, never drift" — the remedy includes the governance
rule preventing recurrence, better than the finding asked.

**R6-1 — faithful-plus.** Real RDS event subscription (`backup_failures`, categories
failure+backup) wired to the alerts topic in aws-monitoring — the RPO control now has its
tripwire, and the binding is real infrastructure, not a doc edit.

## DEFECTIVE FOLD — R2-3 is claimed but not implemented

`ebb6fcdde`'s message asserts "migration image built explicitly in CI" but the commit touches
only the two workflow files (+13/+2 lines: the root loop and the node version). Verified at
current tip: `docker-ci-build.sh` unchanged (still bare `docker build .`), Dockerfile unchanged
(runtime still the final stage; migration is not its dependency), no `--target migration`
invocation anywhere in ci.yml or the build script. **The migration image remains never-built
in CI.** The commit-message/reality divergence matters beyond the instance: fleet verification
(pat/viktor registers) recorded the fold as complete on the strength of the message — this is
the second occurrence of claim-vs-content divergence the adversarial mesh has caught, and the
catch came from the originating lane's closure verification, not the fleet verifiers. Worth
registering as a verification-discipline data point: fold claims require content verification,
message inspection is insufficient. Remedy remains one line:
`docker build --target migration -t lpos-ci-verify:migration .` in docker-ci-build.sh.

## Verification basis

Content-level diff inspection of `ebb6fcdde` plus current-tip blob examination of Dockerfile,
docker-ci-build.sh, ci.yml, infra-validate.yml, aws-monitoring/main.tf. No execution required —
the gap is structural in what the files contain.
