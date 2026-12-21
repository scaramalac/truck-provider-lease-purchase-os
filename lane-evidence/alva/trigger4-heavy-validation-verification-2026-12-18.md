# [ALVA] TRIGGER 4 — exact-SHA heavy validation independent verification (2026-12-18)

Heavy validation verified at the exact landed merge commit per exact-commit discipline.
Conclusion alone is not evidence — execution depth interrogated via GitHub API with
authenticated access.

## Verified facts

| fact | value |
|---|---|
| ci workflow run id | `50256871146` |
| resolved head_sha | **`4d5fb1912322…`** — exactly the landed merge commit `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` |
| conclusion | `success` (completed) |
| validate job | **EXECUTED** — 55 steps, 54 success |
| sole skipped step | `Upload Playwright failure diagnostics` — conditional failure-artifact upload, skipped *because* nothing failed; not a validation step |
| evidence-scan workflow at exact SHA | run `50256871281`, completed success |
| host class | GitHub-hosted Linux runners — satisfies CRLF pin restriction `c454b0b1` item 4 (no Windows-host provenance hazard) |

## Validation-depth audit — every critical gate green at exact SHA

scan:secrets, scan:host-paths, scan:evidence-artifacts, scan:ci-concurrency, scan:uat-harness,
migration role creation, **migration repeatability**, migration-list governance, db:seed,
freeze-seed readiness, backup restoration evidence, **pinned Gate-C zero-count scan + positive
controls**, typecheck, **product/evidence dependency boundary**, unit tests, build,
authenticated frontend performance evidence, server-environment isolation attestation,
**test:e2e**, synthetic lifecycle evidence, database performance smoke, step-outcome capture,
release-candidate audit evidence — all `success`, zero failures, zero validation-step skips.

## Verdict: TRIGGER 4 PASS

Heavy validation green **at the exact landed commit** with full execution depth — the mandatory
post-landing exact-SHA cloud validation is satisfied on the controlling record. Local Windows
validations earlier in the arc remain supplementary witnesses only, per doctrine.

## Posture

Pin gates remaining before pin-cut reliance: fleet convergent verification, pin-tag ceremony
(immutable `rc-pin-<full-sha>` at exact commit), CRLF-restriction compliance in any further
machine outputs. Watching for pin selection/authorization; will verify tag target exactness,
immutability properties, and binding-run artifact independence when the pin is cut.
