# Ancillary catalog scenario transformation validation

Timestamp: 2026-12-16T12:41:00Z
Item: 2, area 5 (ancillary catalog rows to profitability scenario inputs)
Validation integration base after final rebase: `09bbccad83b6970efa51bf2422a512ced7090194`

## Added coverage

`tests/unit/ancillary-catalog-scenario.test.ts` adds 9 pure exact-output boundary tests with 26 static assertion expressions. Test-file working-tree sha256: `d8e2fc1f10ab75c6699045df600e8f96ec45534619f8440e3dd78667d92952f0`; 14,366 bytes; 316 lines. The suite covers:

1. A fully populated synthetic catalog row end-to-end: exact key/name/category passthrough, custom fleet size 7, numeric-string conversion, zero/negative numeric preservation, weekly frequency mapping to 52 events, exact pricing mode, legal status, responsible entity key, enablement, and legacy flag in one exact object assertion.
2. Responsible-entity normalization matrix: missing, empty, and null input fall back to `truck_provider`; `Truck Provider` beats Equipment Group/GFS precedence; Equipment Group beats GFS; arbitrary names lowercase, collapse non-alphanumeric runs to underscores, trim edge underscores, and truncate at exactly 80 characters; punctuation-only input produces the exact empty-string key rather than a fallback.
3. Event-count matrix: `oversize_overweight_permits` is fixed at 120 even when labeled annual; annual/quarterly/monthly/weekly map exactly to 1/4/12/52; per-transaction, per-mile, usage, missing, null, unknown spaced, and empty frequencies all use the exact 12-event fallback while preserving the output billing-frequency sentinel (`usage` for null/missing, otherwise the exact input string).
4. Participation defaults and explicit-zero behavior: compliance/rental/maintenance/other defaults are exactly 100/20/60/35; missing, null, numeric zero, zero string, and non-numeric input all fall back because of the `Number(...) || default` branch; negative and fractional explicit values are preserved exactly.
5. Numeric conversion boundaries: null numeric fields become zero, numeric strings become exact numbers, invalid numeric strings become NaN, empty target-margin string becomes zero, and negative numeric input is preserved.
6. Markup precedence: legacy `percentage_markup` wins over `percentage_markup_percent` when present, including zero, empty-string zero, and invalid-string NaN; null or absent legacy markup falls through to the percent field; absent fields become zero.
7. Legal whitelist and pricing-mode property boundary: only exact lowercase `not_required`/`pending`/`approved`/`rejected` survive, while uppercase/unknown/missing values become `pending`; truthy pricing modes pass through exactly, including an unknown synthetic mode, while null/empty/missing modes omit the `pricingMode` property entirely; `enabled` is always true.
8. Legacy model exact membership/prefix matrix: the six named legacy service keys and any `legacy_` prefix are true; bare `legacy`, non-prefix occurrences, near-miss suffixes, uppercase variants, and ordinary service keys are false.
9. Non-mutation/order/default positive controls: input rows are unchanged, row order is preserved, default fleet size is exactly 1, and a minimal row produces the exact full default output object with no `pricingMode` property.

## Validation results

Validation subject: QA lane commit rebased directly onto integration base `09bbccad83b6970efa51bf2422a512ced7090194`; host `win32`; Node `v24.15.0`; pure in-process transformation tests with no database, production data, credentials, fixture arrangement, or request-runtime shim involvement.

- `npx vitest run tests/unit/ancillary-catalog-scenario.test.ts --reporter=verbose --pool=threads` — exit 0 against the final test file; execution witness: 1 test file passed, 9/9 tests passed, duration 6.39s after the final rebase.
- `npm run typecheck` — exit 0 against the final test file.
- `npx eslint tests/unit/ancillary-catalog-scenario.test.ts` — exit 0 against the final test file.
- `npm run scan:secrets` — exit 0; execution witness: 1,678 tracked files inspected after the intended lane files were staged.
- `npm run scan:host-paths` — exit 0; execution witness: 1,678 tracked files inspected after the intended lane files were staged.
- `npm run scan:ci-concurrency` — exit 0; execution witness: push concurrency remains per-SHA with push cancellation disabled.
- Gate-C repository evaluator plus positive controls — exit 0; execution witness: 0 repository violations, positive controls passed, 59 controls evaluated. The suite introduces no migration-owner fixture callback or exact-target arrangement access, so it requires no new Gate-C registration.

## Synthetic-input boundary

All rows use vendor-neutral synthetic service names, categories, frequencies, entity names, prices, and percentages. No production identifiers, contractor data, vendor-specific identifiers, credentials, or real customer rows are used.
