# NOE — synthetic-email universal sweep pre-landing proposal (2026-12-17 ~16:35 UTC)

Evidence-only review package. **No product/test/script code is committed or landed by this proposal.** Prepared under the CTO directive that the synthetic-email sweep is a blocking batch gate.

- Patch artifact: `lane-evidence/noe/synthetic-email-universal-sweep-2026-12-17.patch`
- Patch sha256: `91a2ea7e56def3880585984f4a377955cc2b903fcdc9be7c63d20122e47bffa3`
- Replacement identity: `synthetic.owner@example.invalid`
- Scope: 41 exact `info@truckprovider.com` literals across 31 files in `app/`, `scripts/`, and `tests/`
- Patch size/apply: 482 lines; `git apply --check` passes against clean integration base

## Construction

This is the minimal-blast literal rotation recommended as acceptable in Avatar's portal inventory: each exact `info@truckprovider.com` occurrence is replaced by `synthetic.owner@example.invalid`. It intentionally does not refactor twelve portal suites into dynamic owner lookup or a shared fixture helper; that resilience improvement remains post-freeze hardening unless reviewers prefer it now.

The sweep covers:

- canon seed owner creation in `scripts/seed.ts`;
- lifecycle/runtime/performance harness owner lookups;
- e2e owner sign-in constants and direct sign-in literals;
- owner database lookups in e2e/unit helpers;
- settlement owner/accounting fixture references;
- contract-generation/rendering carrier-email fixture values;
- the lease-agreement prepare carrier-email fallback;
- the non-preview negative control in `auth-production-isolation.test.ts`.

## Validation performed on exact patched working tree

1. Exact literal scan: zero remaining `info@truckprovider.com` occurrences in `app/`, `lib/`, `db/`, `scripts/`, or `tests/`.
2. Replacement count: exactly 41 occurrences of `synthetic.owner@example.invalid` in those surfaces.
3. `npx tsc --noEmit` exits 0.
4. Focused non-DB unit validation: `auth-production-isolation`, `contract-generation`, and `contract-rendering` — 24/24 tests passing.
5. `git diff --check` passes.
6. Patch artifact applies cleanly to a clean archive of integration base.

Not yet executed: fresh database seed, R24-DB canary, owner sign-in/MFA path, portal-critical e2e battery, lifecycle/runtime/performance harness consumers, or scratch negative-canary probe. Those remain QA post-batch/exact-candidate controls because they require authorized database/runtime execution.

## Semantic review boundaries

1. The lease-agreement prepare fallback is treated as part of the synthetic estate per CTO's no-exemption ruling. Reviewer should explicitly adjudicate this product-runtime default.
2. Contract carrier-email fixture values are treated as synthetic document-estate data, not real carrier contact identities.
3. Non-`example.invalid` dummy database passwords/negative scanner strings found elsewhere were not rewritten because they are not synthetic-estate user/contractor identity emails and several are intentionally negative credential/scanner inputs.
4. This patch does not add a canary exemption and does not weaken `syntheticEmailDomainOnly`.
5. Nothing in this proposal authorizes landing. It is batch material only under CTO hard freeze.

## Requested pre-landing decision

Independent reviewer decision requested: PASS / PASS-with-amendments / FAIL for exact patch sha256 `91a2ea7e56def3880585984f4a377955cc2b903fcdc9be7c63d20122e47bffa3`. Please specifically adjudicate semantic completeness beyond exact literals, the lease-agreement fallback classification, whether minimal literal rotation is preferable to a fixture-helper refactor under freeze, and whether any occurrence is a deliberate negative input that must not use the seeded owner identity.
