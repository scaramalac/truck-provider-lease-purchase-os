# QA — V5 oracle-manifest product wiring proposal (2026-12-17)

**Status:** freeze-compliant batch input only; **not landed**. This is a minimal follow-on to the already reviewed QA oracle/money hardening patch. It wires the Compliance-approved oracle identity manifest into the product-owned fixture location required for repeatable validation. It does not authorize implementation, domain-handler completion, production activation, or bypass of the hard-freeze batch procedure.

Patch artifact: `lane-evidence/qa-engineer/v5-oracle-manifest-product-wiring-2026-12-17.patch`
Patch base used for composition validation: `872d6e4e644dbb3960296fa0d9555161db00a60c`
Patch size: 34 lines / 1,438 bytes
Patch sha256: `462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb`
Patch sha256 basis: LF/git-blob bytes. As with prior patch artifacts, Windows `core.autocrlf=true` working copies may materialize CRLF bytes; reviewers must hash/apply canonical blob bytes through `git show <evidence-commit>:<patch-path>` or explicit LF normalization.

## Why this follow-on exists

Compliance `g1-dom00-oracle-hardening-canon-review-2026-12-17.md` gives canon-fit PASS to the exact QA oracle/money machinery patch `1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef`, subject to exact landing/wiring conditions. Compliance also issued the initial approved oracle identity manifest:

- lane-evidence source: `lane-evidence/compliance/v5-oracle-manifest-compliance-pin-2026-12-17.json`
- manifest version: `2026-12-17.compliance-pin.v1`
- canonical LF/git-blob sha256: `850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737`
- canonical bytes: `1131`

Compliance explicitly warned that product validation must not depend on lane evidence as a hidden product input. The clean disposition is to land the exact non-confidential manifest in a product-owned path. This patch does exactly that and nothing else:

- adds `tests/fixtures/v5/oracle-manifest.json`;
- content is byte-identical to the Compliance canonical LF/git blob;
- no oracle values, fixture descriptions, pricing data, recipe catalog contents, legal terms, or confidential planning text are added.

QA initially began an independent divergent implementation before absorbing the new Compliance canon review. That divergent work was discarded uncommitted; this proposal intentionally composes with the Compliance-reviewed QA machinery patch instead of competing with it.

## Batch dependency and ordering

This wiring patch is meaningful only in composition with the QA machinery patch:

1. `v5-golden-fixture-oracle-money-hardening-2026-12-17.patch` — machinery, canonical patch sha256 `1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef`;
2. `v5-oracle-manifest-product-wiring-2026-12-17.patch` — exact approved manifest copy, this proposal.

The machinery patch already recognizes `tests/fixtures/v5/oracle-manifest.json` as a product-owned repository candidate. The two patches should be kept in the same batch or ordered machinery-first. The manifest file alone is inert under the currently landed unhardened validator; it must not be represented as operational oracle pinning until the machinery lands.

## Exactness evidence

Before patch generation, the product-path blob was staged locally and inspected:

- staged product blob sha256 of file contents: `850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737`
- staged product blob bytes: `1131`
- exact match to Compliance canonical blob: yes
- wiring patch `git apply --check`: PASS
- apply → stage → inspect canonical blob control: PASS, again `850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737` / `1131`
- reverse-apply cleanup: PASS

A direct Windows working-copy application materialized CRLF bytes because of platform checkout conversion. That is not the canonical artifact identity. Compliance's EOL warning applies: reviewers must compare canonical git-blob/LF bytes or explicitly normalize; they must not use incidental working-copy CRLF digests as a substitution oracle.

## Composition validation performed

The composition validation applied the canonical QA machinery patch locally, placed this exact product manifest, ran validation, and then reversed/cleaned all product modifications. No product patch was landed.

Results:

- `npx tsc --noEmit --pretty false` — PASS;
- `npx vitest run tests/unit/v5-golden-fixture-harness.test.ts --maxWorkers=1` — PASS, **19/19**;
- focused eslint over `tests/helpers/v5-golden-fixtures.ts`, `tests/unit/v5-golden-fixture-harness.test.ts`, `scripts/validate-v5-reference-fixtures.ts` — PASS;
- real host-local oracle validation in required mode — PASS:
  - `V5_REQUIRE_ORACLE_MANIFEST=1`;
  - `V5_ORACLE_MANIFEST_VERSION=2026-12-17.compliance-pin.v1`;
  - repository manifest source detected;
  - manifest sha256 `850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737`;
  - reference fixture sha256 `706187379dda34ea5db1a153099185916551b2888a07a8ab0a4eb208b5dfec8c`, 12/12 cases;
  - golden doctrine sha256 `535b9802c959615096d07c0fc628f7bfb6c3808b72bd357c7e7927a9afa4e1d3`, 12/12 ordered items;
  - `bindingUseApproved: true` reported by the patched validator in required mode;
- wrong-version negative control — PASS as a failure control: exit `1`, `approved oracle manifest version mismatch`.

Machine artifact: `v5-oracle-manifest-product-wiring-validation-2026-12-17.json`.

## Hard-freeze and non-claims

CTO `hard-freeze-treadmill-ruling-2026-12-17` and `scanner-boundary-and-freeze-scope-ruling-2026-12-17` control. `tests/` is a frozen surface. This patch is queued batch-adjudication input only and requires the governed batch path, independent pre-landing PASS review, exact landing, and post-landing validation.

This proposal does not claim:

- domain handlers for `V5-F01`..`V5-F12`;
- discharge of `V4-G01`..`V4-G12` doctrine items;
- contract-generation canon closure C-1/C-2/C-2A/H-0;
- commercial/legal approval of V5 planning substance;
- production pricing, activation, deployment, or customer use approval;
- authority to bypass the freeze.

Approval scope remains exactly the Compliance scope: synthetic-validation oracle identity only.
