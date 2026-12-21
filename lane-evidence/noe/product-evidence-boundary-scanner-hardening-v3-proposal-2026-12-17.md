# NOE — product/evidence scanner hardening v3 pre-landing proposal (2026-12-17)

**Status:** review-only proposal. The product/validation-machinery edits are **not committed or landed**. Under the CTO freeze doctrine, this package requires independent pre-landing PASS review before any landing.

**Patch artifact:** `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v3-2026-12-17.patch`

**Patch sha256:** `e4a16f2248711fadac129179c8029c80683c18b7889d4028bd2b0487df24aa1e`

**Patch size:** 273 lines

## What the patch changes

Scanner schema advances to `product-evidence-dependency-scan/v3` and adds two finding classes:

1. `evidence-noncode-reference` — literal `lane-evidence/` references in executable non-code/config surfaces:
   - `.sh`, `.yml`, `.yaml`, `.json`, `.py` under `app`, `components`, `db`, `deploy`, `infra`, `lib`, `scripts`, `tests`, `.github/workflows`;
   - root `package.json`;
   - comment-only `#` lines are ignored for shell/YAML-style surfaces.
2. `evidence-opaque-input` — environment/argv-controlled paths passed to filesystem, process, or require surfaces in validation/test input surfaces.

The opaque-input implementation intentionally distinguishes tiers:

- fully opaque runtime/data paths outside validation input surfaces are **not** automatic violations;
- parameters are not automatically violations by themselves;
- same-file helper parameters are resolved through call sites, so an environment-selected path passed into a validation helper is detected;
- declared certification/evidence consumers are explicit allowlist entries with input-boundary justifications rather than silent exemptions.

The patch also expands the explicit certification-consumer registry with detailed justifications for validation orchestration, CI evidence validators, integrated-validation collector/evaluator, runtime conformance, rollup tooling, inventory scanning, and V5 external fixture loading. Several entries state residual trust-root/hash-pinning duties rather than claiming final artifact legitimacy.

## Validation performed before patch export

- Typecheck: **PASS** (`npx tsc --noEmit`).
- Focused scanner unit suite: **19/19 PASS**.
  - Existing 14 controls remain green.
  - New negative controls cover shell/workflow/package lane-evidence literals.
  - New negative control covers direct environment-selected validation input.
  - New negative control covers environment input passed through a same-file validation-helper parameter.
  - New positive controls cover legitimate opaque runtime input and unpassed helper parameters.
  - New positive control checks that declared certification consumers carry explicit input-boundary justifications.
- Focused eslint on scanner + test: **PASS**.
- Live repository scan with the patch applied: **PASS**, zero findings, schema v3.
- Temporary-tree machine reproduction before allowlist/orchestration exemptions: **4 expected findings** —
  - shell literal `lane-evidence/release-tester/probes.json` => `evidence-noncode-reference`;
  - workflow YAML literal => `evidence-noncode-reference`;
  - `package.json` script literal => `evidence-noncode-reference`;
  - env-selected validation artifact path => `evidence-opaque-input`.

## Important limitations / review focus

This patch is a bounded hardening increment, not complete PB8 closure.

1. Non-code scanning is literal/textual. It does not claim semantic parsing of shell/YAML JSON command substitution, variable expansion, or generated config. A nonparseable executable surface is therefore not fully closed merely because no literal appears.
2. Opaque-input analysis is deliberately scoped to validation/test input surfaces and is not a full interprocedural type/dataflow solver. Cross-file propagation and aliases through complex object shapes can still evade it.
3. The expanded certification-consumer registry is explicit but broad at file granularity. Pluto/CTO should independently adjudicate whether each justification is artifact-backed enough, or whether specific entries require constraining/removal before landing.
4. `tests/helpers/v5-golden-fixtures.ts` remains an intentional external-fixture input path. The patch records stricter registry language requiring exact artifact hash pinning in final validation, but does not itself implement a new fixture trust-root.
5. No certification execution argv/env witness recorder is implemented in this patch.
6. Exact final-candidate execution and independent re-probing remain required after any landing.

## Requested review decision

Please review the exact patch artifact by hash and return one of:

- **PASS** — validation-machinery hardening approved for landing under the CTO freeze exception;
- **PASS with required amendments** — identify exact minimum amendments;
- **FAIL** — identify reproducible evasion/false-positive classes that must be repaired first.

No product runtime/schema behavior is changed by this patch; product-behavioral test logic is not modified.
