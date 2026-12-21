# QA — synthetic-email estate validator proposal (2026-12-17)

**Status:** freeze-compliant batch input only; **not landed**. This is QA verification infrastructure for the CTO-mandated universal `@example.invalid` synthetic estate. It is not the Product Engineer email sweep implementation and does not duplicate Noe's existing sweep candidate. It prepares the exact QA canary/seed/static-estate verification surface required before and after a corrected sweep is batch-adjudicated.

Patch artifact: `lane-evidence/qa-engineer/synthetic-email-estate-validator-2026-12-17.patch`
Patch base used for generation/validation: `2e5b99fed7c8e0a35ac7e984ea2265604a425504`
Integration canon at publication preparation: `468a66a38db89fe79878b73cdc8826e1fda94ca8`
Product-surface delta between those commits: zero paths under `app/`, `lib/`, `db/`, `scripts/`, `tests/`, or `package.json`
Patch size: 481 lines / 22,584 bytes
Patch sha256: `7a9a3be5cbefd4749824d771c0a2b9b705d90b0ddfc53ab88587d3558722080d`
Patch sha256 basis: LF/git-diff bytes; the artifact contains 481 LF bytes, zero CRLF sequences, and zero lone CR bytes.

## Scope

The patch adds:

1. `scripts/validate-synthetic-email-estate.ts` — executable validator entrypoint;
2. `tests/helpers/synthetic-email-estate.ts` — deterministic static scan, exact `example.invalid` classifier, database-estate inspection, and fail-closed evaluation helpers;
3. `tests/unit/synthetic-email-estate-validator.test.ts` — focused positive/negative unit controls;
4. one `package.json` script, `validate:synthetic-email-estate`.

The validator has three independent controls:

- **Static literal scan:** scans active `app`, `lib`, `db`, `scripts`, and `tests` surfaces for production-shaped `*@truckprovider.com` literals. It also scans for non-`example.invalid` user/contractor identity email literals in identity contexts, including template-literal interpolation forms such as `${tag}-actor@synthetic.test`. Identity contexts are deliberately transparent and narrow: nearby `insert`/`update` of `users` or `contractors`, sign-in call context, or a local email binding. Explicit negative controls are permissible only in `tests` and only when annotated with the exact `synthetic-email-negative-control` marker in the local annotation window.
- **Database estate inspection:** uses the non-production migration-owner conformance-oracle lane (`migrationDb`) to inspect nonsecret synthetic estate data in `users`, `contractors`, and active `company_owner` identity rows. This is estate/conformance evidence only, not runtime application behavior evidence.
- **Scratch-only negative canary:** when explicitly enabled, arranges one committed production-shaped synthetic user in an explicitly named disposable scratch database, verifies that the same database-estate inspection detects it, and deletes the arrangement. The probe refuses to run unless `SYNTHETIC_EMAIL_SCRATCH_DATABASE` exactly matches `current_database()` and is prohibited in production.

## Relationship to the existing sweep candidate and CI-SES-1

Noe's implementation candidate is separately queued as `lane-evidence/noe/synthetic-email-universal-sweep-2026-12-17.patch`, sha256 `91a2ea7e56def3880585984f4a377955cc2b903fcdc9be7c63d20122e47bffa3`. CI Doctor's independent review (`synthetic-email-sweep-review-2026-12-17.md`) found the exact `info@truckprovider.com` rotation mechanically correct but FAILed it as universal closure because ordinary synthetic-estate users remain at `@synthetic.test`/`@example.com` and deliberate violation-injection controls are not classified.

This QA validator is designed for that corrected universal scope. In pre-sweep canon it detects exactly the seven additional unannotated identity literals CI Doctor enumerated:

- `tests/unit/auth-control-plane-foundation.test.ts:540` — `production-owner-${unique}@example.com`;
- `tests/unit/auth-control-plane-foundation.test.ts:556` — `synthetic-name-${unique}@example.com`;
- `tests/unit/settlement-floor-lifecycle-actions.test.ts:72` — `${tag}-${role}@synthetic.test`;
- `tests/unit/settlement-floor-lifecycle-actions.test.ts:607` — `dispute-${tag}@example.com`;
- `tests/unit/settlement-floor-lifecycle-actions.test.ts:752` — `${tag}-triage@synthetic.test`;
- `tests/unit/settlement-floor-lifecycle-actions.test.ts:783` — `${tag}-triage@synthetic.test`;
- `tests/unit/settlement-floor-lifecycle-actions.test.ts:795` — `${tag}-attribution-probe@synthetic.test`.

The validator does not decide whether the two auth-control-plane literals are legitimate violation-injection probes. It makes the required classification explicit: either rotate them to `@example.invalid` or annotate them as exact test-local negative controls. Unannotated occurrences fail closed.

The intended sequencing is:

1. Product Engineer/Noe repair of the sweep candidate for CI-SES-1;
2. independent semantic review of the corrected exact candidate;
3. batch scope/ordering adjudication, including scanner e2e allowance interaction;
4. exact landing through the governed batch channel;
5. QA exact-candidate verification using this validator against a fresh migrated/seeded scratch estate, including portal/legal-signing/lifecycle/runtime harness regression evidence owned by the appropriate lanes.

## Validation performed

Machine artifact: `lane-evidence/qa-engineer/synthetic-email-estate-validator-validation-2026-12-17.json`.

Summary:

- exact patch reverse/apply control: PASS;
- `git apply --check` after reverse: PASS;
- `git diff --check` on the patch-applied product surfaces: PASS;
- typecheck: PASS;
- focused eslint: PASS;
- focused unit tests: PASS, 4/4;
- scratch schema migration through `0248`: PASS;
- full validation command against the disposable scratch database `lease_purchase_os_qa_seedsem_v5`: exit `1` with exactly the expected pre-sweep failures:
  - `unannotated production-shaped email literals remain: 41`;
  - `unannotated non-example.invalid identity email literals remain: 7`;
- static scan in that run: 689 files scanned, 48 relevant occurrences, 48 unannotated violations, zero annotated negative controls;
- database estate in that run: users 1/1 `example.invalid`, contractors 1/1 `example.invalid`, active company-owner subject 1/1 `example.invalid`;
- negative canary: PASS; the committed production-shaped scratch user was detected through migration-owner conformance-oracle inspection and then deleted;
- post-probe residual count for `synthetic.negative.%@truckprovider.com`: zero.

A full `db:seed` attempt was terminated for host-capacity reasons while the large synthetic performance fixture transaction was still inserting performance rows. It was a scratch-only, uncommitted arrangement and no production or shared state was affected. The validator database evidence above therefore uses a fully migrated scratch schema plus a minimal explicit synthetic owner/contractor estate arrangement, not a complete application seed. Fresh full-seed verification remains mandatory after the actual corrected sweep lands.

## Hard-freeze and non-claims

`tests/`, `scripts/`, and `package.json` are frozen/controlled surfaces. This patch is queued batch input only and requires independent exact-bytes review, CTO/batch disposition, exact landing, and post-landing validation. Nothing product-side is landed by this proposal.

This proposal does not claim:

- the synthetic-email sweep is implemented, corrected, reviewed, or landed;
- portal, legal-signing, contractor-ui, lifecycle, runtime-conformance, or performance harness regression;
- production approval, activation readiness, legal readiness, or RC closure;
- authority to mutate any production or shared database;
- authority to bypass hard freeze or batch adjudication;
- semantic PASS for Noe's sweep candidate.

QA's role remains verification/canary ownership; Product Engineer implementation ownership and independent review boundaries are unchanged.
