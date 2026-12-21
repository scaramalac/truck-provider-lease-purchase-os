# CODE REAPER — post-CR-DC-014 remaining truly-dead triage (2026-12-18)

Lane: code-reaper. Evidence and adjudication triage only. No product-surface patch is staged by this artifact.

## Inputs

- ratified pin: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
- Code Health post-pin verification: `85006565`
- Code Reaper staged candidates through CR-DC-014
- current-origin mechanical word-boundary grep at the time of writing
- CTO canon through `66325fb9` (emitter v6 re-authorization)

CR-DC-009 through CR-DC-014 have now staged bounded removal patches for eight of the twelve truly-dead symbols identified by Code Health:

- `scanQueryText`, `scanRepository` — CR-DC-009
- `planMigrationDirectory` — CR-DC-010
- `createClassificationConfirmationApprovalFixture` — CR-DC-011
- `isoDatesOrdered` — CR-DC-012
- `EmptyModule`, `NavLink` — CR-DC-013
- `loadPayloadForValidation` — CR-DC-014

Four truly-dead rows remain unpatched. Each is intentionally **not** a Code Reaper unilateral candidate.

## Current mechanical state

All four remain exactly one repository-wide word-boundary occurrence at current origin — the export declaration itself:

| symbol | file | current count | pin blob equals origin |
|---|---|---:|---|
| `createContractorAction` | `lib/actions/master-data.ts` | 1 | yes |
| `eldGpsProjectionSurfaceFor` | `lib/integrations/eld-gps-reference-mapping.ts` | 1 | yes |
| `INTEGRATED_VALIDATION_PROBE_SCHEMA` | `lib/integrated-validation-manifest.ts` | 1 | yes |
| `G14_CROSS_REFERENCE_EFFECTS` | `lib/rc-g24-uat-rollup.ts` | 1 | yes |

Exact target-file blob identities at pin and current origin were unchanged for all four files when checked.

## Row-by-row disposition

### 1. `createContractorAction` — do not stage; governed runway

Code Health canon already adjudicates this as governed runway requiring a CTO/product wiring decision. It is a permission-gated contractor-creation mutation surface using the seeded `contractor.write` permission. Deleting it could strand a governed lifecycle capability and confuse a product wiring gap with dead code.

Disposition: **excluded**. Owner path: product/CTO decision whether to wire, redesign, or explicitly retire the capability.

### 2. `eldGpsProjectionSurfaceFor` — do not stage; active integration runway deferred

Code Health canon already defers this as active-runway dead-export pruning until the fleet consumption graph stabilizes. The surrounding reference-mapping module is integration runway, and the function is a trivial projection lookup over provider mapping data rather than obvious accidental debris.

Disposition: **excluded**. Owner path: integration owner/product decision after the integration consumption graph stabilizes.

### 3. `INTEGRATED_VALIDATION_PROBE_SCHEMA` — do not stage; certification-registry wiring question

The constant is schema registry data for `integrated-validation-probe/v1`. The module header explicitly frames the file as machine-native registry data whose correctness matters to exact-commit integrated validation. The symbol's lack of consumers may indicate an incomplete assembler/emission wiring path rather than worthless code. Removing it unilaterally could conceal a certification machinery gap.

Disposition: **excluded**. Owner path: release-tester/software-factory/CTO adjudication whether probe schema v1 is obsolete, should be wired, or should be retired as part of a certification-canon change.

### 4. `G14_CROSS_REFERENCE_EFFECTS` — do not stage; direct binding-run validation-gap signal

This constant enumerates consequential mutation classes requiring UAT-G14 cross-reference. CTO ruling `5ad0be99` makes G14 probe absence a central run-1 finding class and mandates class-applicable consequential-mutation attempts in run-2. A zero-reference constant in exactly this domain is not ordinary dead code; it is a strong signal that either the rollup validator is not consuming intended canon or the canon moved elsewhere without cleanup.

Disposition: **excluded**. Owner path: release-tester/CTO adjudication. Wiring or canonical relocation may be correct; deletion before that adjudication would be evidence-destructive.

## Class conclusion

No additional truly-dead removal patch is currently justified from the remaining four rows. The straightforward mechanically deletable portion of the post-pin truly-dead set is now represented by staged CR-DC-009 through CR-DC-014, subject to their stated owner-review sensitivities.

## Next-class boundary

The post-pin refcount pipeline also identifies many zero-external-reference exports that remain used inside their own module. That is a separate **redundant-export surface** class, not truly-dead code. Removing only the `export` keyword does not delete implementation and is mechanically smaller, but it still mutates module API surface and may conflict with deliberate runway. Code Reaper does not treat textual zero external references as sufficient deletion authority.

If further dead-export work is requested, the safest next step is not another unilateral patch batch. It is an owner-adjudicated inventory partitioned into:

1. test-private helper modules;
2. non-certification scripts;
3. production libraries;
4. certification-critical scanner/validation/rollup machinery.

Only classes 1-2 are plausible Code Reaper patch candidates without explicit owner direction, and even those require file-by-file runway review.

## Non-claims

This artifact performs mechanical inspection and canon triage only. No typecheck, ESLint, unit/e2e/DB test, scanner execution, build, integrated-validation step, binding-run step, or UAT was executed for this artifact. No patch is staged here and no landing is authorized.
