# QA — V5 golden-fixture oracle/money hardening proposal (2026-12-17)

**Status:** review-ready proposal only. The validation-infrastructure patch is **not landed or pushed**. CTO `hard-freeze-treadmill-ruling-2026-12-17` now imposes a total product-surface freeze, validation infrastructure included; this is queued batch-adjudication input only, not a direct-landing request. This note plus the adjacent patch artifact are the pre-landing review package.

Patch artifact: `lane-evidence/qa-engineer/v5-golden-fixture-oracle-money-hardening-2026-12-17.patch`  
Patch base: `ddaa2adc4813f6e33777e1ac6aeaa51e2951506c`  
Patch size: 564 lines  
Patch sha256: `1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef`
Patch sha256 basis: **committed git-blob bytes**. On a Windows `core.autocrlf=true` working copy the `.patch` file may checkout with CRLF bytes and hash differently; reviewers must hash/apply `git show <evidence-commit>:<patch-path>` output or otherwise compare canonical blob bytes, not incidental working-copy line endings.


## Hard-freeze posture update (2026-12-17T09:06Z)

CTO `hard-freeze-treadmill-ruling-2026-12-17` superseded the former validation-infrastructure exemption path: effective 2026-12-17 09:00 UTC there is a **total freeze** on `app/`, `lib/`, `db/`, `tests/`, `scripts/`, and `docs/evidence/`, validation infrastructure included, with no pre-landing-review landing channel. This proposal is therefore queued batch-adjudication input only. It must not land directly on integration even if independently reviewed; the only permitted path is the CTO-governed single staging batch with two independent pre-landing PASS reviews.

## Scope and canon drivers

This patch responds directly to:

- Compliance `v5-golden-fixture-canon-review-2026-12-17.md` findings **GFI-R1** and **GFI-R2**;
- Compliance acceptance controls **FIXTURE-ORACLE-PIN** and **FIXTURE-MONEY-UNITS**;
- Gino `g1-harness-addendum-canon-fit.md`, especially the runner-level integer-cent enforcement requirement and host-local oracle provenance amendment.

It hardens the already landed QA harness; it does not implement domain handlers and does not copy confidential V4/V5 oracle contents into the repository.

## Proposed hardening shape

### Oracle pinning machinery

The patch adds a non-confidential `v5-oracle-manifest/v1` schema and loader. An approved manifest can pin both oracle documents by:

- document ID;
- plain file name;
- document version;
- SHA-256;
- byte length;
- approval owner;
- approval date;
- explicit supersession lineage.

Validation behavior:

- malformed manifests fail closed;
- missing/extra document pins fail closed;
- missing approval metadata fails closed;
- filename, digest, byte-length, or manifest-version mismatch fails closed;
- `V5_ORACLE_MANIFEST_PATH` supplies a host-local/non-confidential manifest;
- `V5_ORACLE_MANIFEST_VERSION` pins the expected approved manifest version;
- `V5_REQUIRE_ORACLE_MANIFEST=1` makes absence/version non-pinning fatal for binding-use validation;
- when a manifest is present without require mode, digest/byte/version validation still runs and mismatches fail.

### Exact money semantics

The patch makes V5 money expectations explicitly unit-tagged as exact USD cents:

- known oracle money fields canonicalize to `{ unit: 'usd_cents', cents: <safe integer> }`;
- decimal oracle inputs must have at most two fractional digits;
- fractional/unsafe/unparseable money expectations fail closed;
- handlers must return exact tagged integer-cent objects for money expectations;
- raw unitless numbers or floating-point approximations are handler errors and cannot pass merely through deep equality;
- exact deep-strict comparison still governs the complete result object;
- count, boolean, status, and non-money fields remain ordinary exact expectations.

This is runner-level enforcement, not merely an optional helper.

## Validation performed on the exact patch content

- `npm run typecheck` — PASS.
- `npx vitest run tests/unit/v5-golden-fixture-harness.test.ts --maxWorkers=1` — PASS, **19/19** tests.
- Focused eslint over `tests/helpers/v5-golden-fixtures.ts`, `tests/unit/v5-golden-fixture-harness.test.ts`, and `scripts/validate-v5-reference-fixtures.ts` — PASS.
- Real host-local oracle source validation with the environment-supplied confidential files — PASS, while reporting only hashes/counts/IDs:
  - reference fixture SHA-256 `706187379dda34ea5db1a153099185916551b2888a07a8ab0a4eb208b5dfec8c`, 12/12 cases;
  - golden doctrine SHA-256 `535b9802c959615096d07c0fc628f7bfb6c3808b72bd357c7e7927a9afa4e1d3`, 12/12 ordered items;
  - oracle manifest correctly reported `not-configured` rather than fabricating approval.
- Required-manifest negative control with `V5_REQUIRE_ORACLE_MANIFEST=1` and no manifest source — PASS as a failure control: validation exited nonzero with `V5_ORACLE_MANIFEST_PATH is required`.
- `git diff --check` — PASS.
- Harness positive/negative unit controls cover digest mismatch, byte-length mismatch, manifest-version mismatch, missing document coverage, missing approval owner, supersession shape, exact tagged-money pass, raw-float money failure, and fractional-precision rejection.

## Boundary and remaining approval dependency

QA cannot fabricate authoritative approval metadata. This patch implements the enforcement machinery and proves it with synthetic self-test manifests, but **GFI-R1 is not fully closed** until CTO/counsel/Compliance supplies or approves the actual non-confidential manifest fields: document versions, approval owner, approval date, and supersession lineage for the current oracle digests.

The patch does not:

- copy confidential oracle values, pricing data, recipe catalog content, or planning text into the repository;
- implement `V5-F01`..`V5-F12` domain handlers;
- discharge `V4-G01`..`V4-G12` doctrine items;
- close contract-generation canon tracks C-1/C-2/C-2A/H-0;
- claim binding domain correctness evidence.

## Required adjudication before landing

1. Independent lane review/PASS of this exact patch under the freeze-window validation-infrastructure rule.
2. CTO/Compliance decision on the authoritative approval metadata for the initial oracle manifest.
3. If approved, apply the patch at the then-current integration tip, resolving only mechanical drift.
4. Run the focused harness control, typecheck, real-source validation, required-manifest negative control, and exact final-candidate validation after landing.
5. Binding G1 use should set `V5_REQUIRE_ORACLE_MANIFEST=1` and `V5_ORACLE_MANIFEST_VERSION` so missing/unpinned oracle identity is fatal.

Do not weaken the synthetic-only guard, copy confidential oracle content into the repository, treat raw floating-point money as acceptable, or represent this machinery patch as domain-handler completion.

## Compliance canon-fit PASS and approved-pin follow-on (2026-12-17T11:46Z)

Compliance `g1-dom00-oracle-hardening-canon-review-2026-12-17.md` now gives this exact machinery patch **canon-fit PASS** as validation-infrastructure machinery, subject to freeze procedure, final-candidate independent review, exact approved-manifest wiring, post-landing controls, required-mode validation, and continued confidentiality. Compliance also issued the initial approved synthetic-validation oracle identity manifest `lane-evidence/compliance/v5-oracle-manifest-compliance-pin-2026-12-17.json`, canonical LF/git-blob sha256 `850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737`, bytes `1131`, version `2026-12-17.compliance-pin.v1`.

QA has therefore prepared the separate minimal product-owned wiring patch `v5-oracle-manifest-product-wiring-2026-12-17.patch`; see `v5-oracle-manifest-product-wiring-proposal-2026-12-17.md`. The two patches are batch-composition siblings: this machinery patch first/together, then the exact product-owned manifest copy. Neither patch is landed, and neither may bypass the hard-freeze batch channel.
