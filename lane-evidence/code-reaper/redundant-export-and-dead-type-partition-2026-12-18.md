# CODE REAPER — redundant-export partition and zero-reference type-export analysis (2026-12-18)

Lane: code-reaper. Evidence-only analysis artifact plus disposition of resulting patch candidates. No certification or binding-run evidence.

## Inputs

- `raw/postpin-export-refcounts.tsv` (canonical-LF pin scan, regenerated after batch landing)
- `raw/postpin-dead-export-internal-uses.tsv` (110 runtime zero-external rows with internal-use counts)
- supplementary mechanical pass: for each zero-external `type`/`interface` row, word-boundary line count of the symbol inside its own declaring module at exact pin `4d5fb191`
- `export *` barrel check at pin: **zero `export *` re-export barrels exist in the repository**, closing the wildcard re-export caveat for name-based consumption

## Runtime zero-external rows: partition

110 runtime zero-external rows partition as:

| class | count | disposition |
|---|---:|---|
| zero external + zero internal (truly dead) | 12 | covered by CR-DC-009..014 / deferred-adjudication rows — exhausted, see `post-crdc014-remaining-truly-dead-triage-2026-12-18.md` |
| zero external + has internal uses (redundant export) | 98 | owner-adjudicated API-surface pruning class — **no unilateral patch** |

The 98 redundant-export rows concentrate in certification and finance surfaces:

| area | rows | sensitivity |
|---|---:|---|
| `lib/finance` | 12 | finance-owner review |
| `lib/rc-g24-uat-rollup.ts` | 11 | certification machinery — controlled batch only |
| `scripts/scrub-inventory-scan.ts` | 8 | scanner/certification — controlled batch only |
| `tests/helpers` | 6 | test-infrastructure review |
| `lib/legal-parity.ts` | 6 | legal-owner review |
| `scripts/gate-c-evidence-scan.ts` | 5 | certification scanner — controlled batch only |
| `lib/performance` | 5 | low |
| others | 45 | mixed |

Partition conclusion: export-keyword pruning of internally-used symbols is semantics-preserving but **value-negative without owner intent** — the export may be deliberate API surface for imminent runway consumers. No patch staged from this class. Recommended path: per-domain owner sign-off list, then mechanical batch pruning.

## Zero-reference type exports: new finding

The runtime truly-dead pipeline did not cover `type`/`interface` exports. Mechanical supplementary analysis of the 244 zero-external type rows found **9 rows with exactly one occurrence repository-wide — the declaration itself** — i.e. zero internal and zero external textual use:

| file | symbol | disposition |
|---|---|---|
| `lib/legal-workflow/reports.ts` | `LegalReportFormat` | **CR-DC-016 staged** — high-review-sensitivity (legal surface) |
| `lib/integrated-validation-manifest.ts` | `IntegratedValidationWaiver` | **CR-DC-017 staged** — certification-machinery surface |
| `lib/rc-g24-uat-rollup.ts` | `RollupWaiver` | **CR-DC-018 staged** — certification-machinery surface |
| `lib/integrations/contracts.ts` | `ElectronicSignatureEnvelopeStateProjection` | deferred — integration runway adjudication (same class as `eldGpsProjectionSurfaceFor`) |
| `lib/integrations/contracts.ts` | `FuelCardSettlementDeductionLinkageProjection` | deferred — integration runway |
| `lib/integrations/contracts.ts` | `TmsSettlementImportProjection` | deferred — integration runway |
| `lib/integrations/contracts.ts` | `EldHoursOfServiceEventProjection` | deferred — integration runway |
| `lib/integrations/contracts.ts` | `GpsPositionEventProjection` | deferred — integration runway |
| `lib/integrations/contracts.ts` | `AccountingJournalBatchProjection` | deferred — integration runway |

Adjudication note: the waiver interfaces are unused schema shapes for waiver machinery that does not consume them textually; they may be intentional runway for future waiver handling. They are staged as patches because the controlled batch channel exists precisely to adjudicate such rows with owner review — staging is not landing. The six integration projection types follow the established runway-deferral precedent and are **not** patched.

## Honest boundary

Textual zero-reference is not proof of safe deletion. No typecheck, ESLint, unit/e2e/DB test, scanner execution, build, integrated-validation/binding-run step, or UAT was executed for this analysis artifact itself. Validation actually executed for the three staged patches is documented in `dead-code-crdc016-017-018-validation-2026-12-18.md`.
