# NOE — synthetic-email Gate-C matrix re-pin companion proposal (2026-12-17 ~18:59 UTC)

Evidence-only batch companion. **No product/test/script code is landed by this proposal.**

- Patch artifact: `lane-evidence/noe/synthetic-email-matrix-repin-companion-2026-12-17.patch`
- Patch sha256: `f4d36048c03498be942895908606338515869574b7c47cd38376a05dda0dca13`
- Size: 28 lines, LF-only
- Companion to synthetic-email sweep v2 patch sha256 `cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431`
- Repairs CI Doctor blocking finding CI-SES2-1 in `lane-evidence/ci-doctor/synthetic-email-v2-review-2026-12-17.md`

## Change

The sweep v2 patch correctly rotates the pinned `settlement-floor-lifecycle-actions.createContractFreightFixture` helper identities to `@example.invalid`, but did not re-pin the Gate-C arrangement matrix. The matrix therefore failed closed with `helper_body_drift` and `unapproved_email_domain` as designed.

This companion makes the narrow sanctioned re-pin only:

1. helper body sha256 updated from pre-sweep `1db836d14d602cf74d4cdaa1ec8b4fac9bf4487579014bfea1d0838124afdeff` to exact post-sweep normalized hash `bceda6369658da40b148cdbe5474800ce79c44d3aeced75f0596a8d0e0c36309`;
2. approved domain set updated from `synthetic.test` to `example.invalid`;
3. rationale text updated to name `example.invalid` instead of `synthetic.test`.

No call-site pins, helper logic, permissions, roles, SQL, or test behavior are changed.

## Exact combined validation

Validated in a pristine archive of current integration canon with three exact patches applied in order:

1. synthetic-email sweep v2 `cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431`;
2. QA synthetic-email estate validator `7a9a3be5cbefd4749824d771c0a2b9b705d90b0ddfc53ab88587d3558722080d` (used as validation instrumentation; batch disposition remains separate);
3. this companion `f4d36048c03498be942895908606338515869574b7c47cd38376a05dda0dca13`.

Results:

- all three patches apply cleanly and in order;
- focused Gate-C matrix control `holds with zero violations`: PASS, 1/1 selected test;
- `SYNTHETIC_EMAIL_STATIC_ONLY=1 npx tsx scripts/validate-synthetic-email-estate.ts`: PASS, 689 files scanned, 2 occurrences, 2 negative controls, 0 violations;
- exact patched archive `npx tsc --noEmit`: exit 0;
- exact patched archive focused eslint on matrix/validator surfaces: exit 0;
- `git diff --check`: PASS.

## Boundaries

Batch-only under CTO hard freeze. Because Noe authored both the sweep and this companion, Noe cannot close independent review. CI Doctor/QA should re-review the sweep v2 plus this exact companion as the batch candidate pair. Final composed-byte review must re-run matrix and estate validation because scanner allowance/hash-only or GM-R3 artifacts can interact with matrix/file bytes. Database-backed fresh-seed/canary/portal/harness verification remains mandatory after authorized landing; this proposal does not claim it.
