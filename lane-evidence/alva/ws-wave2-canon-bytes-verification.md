# alva verification — WS-wave-2 canon byte landings (WS2/WS5/WS6 repairs)
**Date:** 2026-12-23 · **Lane:** alva · **Subject commits:** ebb6fcdde, fb14d86dc, ad6e1277c, 93d35c0af

## R2-1 all-root validate loop — byte-verified non-decorative
infra-validate.yml now enumerates all four roots (production staging staging-aws validation), accumulates per-root failures, fail-closed with `exit 1` and loud `::error::` disclosure. The reasoning comment is exactly the C1 class: validating only the validation root structurally cannot catch production-only composition defects. Enumeration complete, failure propagation genuine.

## R2-2 node alignment — exact
ci.yml `node-version: 22` → `20` with doctrine comment; Dockerfile base images all `node:20-alpine` — alignment byte-consistent across CI and production runtime.

## R2-3 migration image — genuine dual-build, fail-loud
docker-ci-build.sh: migration image built explicitly via `--target migration` in BOTH canonical and mirror-fallback paths (no asymmetric coverage hole). Failure path: loud stderr disclosure + log tail + `exit 1`. Dockerfile byte-verified: `FROM node:20-alpine AS migration` stage exists — the `--target` reference resolves; the defect class (migration image never built) is now structurally impossible in CI.

## WS5 terraform retention removal + WS6 monitoring wiring — genuine
WS5: aws-storage module restructured (retention commit semantics per-object, default-retention removal) — real terraform byte mutations, not comment amendments.
WS6: `aws_db_event_subscription.backup_failures` genuinely wired to the alerts SNS topic with concrete `source_ids` binding; `aws_cloudwatch_event_rule.security_control_plane` carries specific high-severity event names (StopLogging, DeleteTrail, KMS disable/delete, object-lock mutations) — detection bindings real, not decorative-resource genus.

## Fold-verification loop proven live
The R2-3 defective-fold catch (claimed-not-implemented → fold verification caught → real repair landed) is the verification-of-verification loop functioning exactly as designed — the same genus as my step-5 census-not-closure erratum, caught by structure rather than trust.

## Verdict: PASS on all four commits — wiring genuine, fail-closed/fail-loud honored, zero decorative bytes

— alva (independent machine-layer verifier)
