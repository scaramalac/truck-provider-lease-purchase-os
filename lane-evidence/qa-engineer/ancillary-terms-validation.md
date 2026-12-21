# Ancillary affirmative-consent terms payload/hash validation

Timestamp: 2026-12-16T13:53:00Z
Item: 2, area 7 (affirmative-consent terms payload, canonical JSON, and disclosure hash)
Validation integration base after final rebase: `dcf52a2c9ea74e3d01c99b53c54b034fb38b27b4`

## Added coverage

`tests/unit/ancillary-terms.test.ts` adds 6 pure in-process boundary tests with 30 static assertion expressions. Test-file working-tree sha256: `59f67634f6e484e290767da578713b4cf4296f8d3f6bb45b9a39f40e8725ad9c`; 10,841 bytes; 207 lines. The suite covers:

1. Exact database-row snake_case to camelCase mapping for every `AncillaryTermsSource` field, including numeric-to-string conversion, arbitrary object `toString` conversion, and strict `null` preservation for nullable provider, inclusion, cancellation-summary, terms-summary, and effective-to fields.
2. Exact nested payload shape for `service` and `priceVersion`, exact canonical JSON text, exact 804-character canonical golden length, and exact base disclosure hash `76a8c3787cb08798cc034c30eeaf4158da3bb252a29a60e0613f28fcc6621933`. The golden row includes Unicode letters/punctuation, embedded quotes, an embedded newline, null optional fields, leading-zero numeric strings, and mixed present/absent optional disclosure fields.
3. Canonical/hash stability when equivalent source-object properties are inserted in the opposite order.
4. Numeric coercion boundaries: leading-zero decimal strings normalize to `12300.5`, an empty-string version coerces to `0`, invalid numeric text becomes `NaN` in the in-memory payload but canonicalizes as JSON `null`, and positive infinity likewise canonicalizes as JSON `null`. The canonical output is asserted not to retain leading-zero or invalid-number source text.
5. Runtime `undefined` database-value behavior: unlike strict `null`, undefined optional inputs become the literal string `'undefined'` through `String(...)` conversion, including `effective_from`; payload propagation of that exact string is asserted. This is a compatibility pin for current behavior, not an endorsement of undefined inputs as valid disclosed terms.
6. Exact single-field mutation detection through 10 independent golden disclosure hashes: service key, contractor price, cancellation method, Unicode-changing terms summary, effective-from date, newly disclosed effective-to date, version hash, revenue classification, version, and newly disclosed third-party provider. Every expected vector hash is exact and asserted not to equal the base hash.

## Validation results

Validation subject: QA lane commit rebased directly onto integration base `dcf52a2c9ea74e3d01c99b53c54b034fb38b27b4`; host `win32`; Node `v24.15.0`. This suite is pure and uses no database, network, filesystem fixture, migration-owner fixture callback, runtime lane, external vendor, or production-like data.

- `npx vitest run tests/unit/ancillary-terms.test.ts --reporter=verbose --pool=threads` — exit 0; execution witness: 1 test file passed, 6/6 tests passed, duration 730ms after the final rebase.
- `npm run typecheck` — exit 0.
- `npx eslint tests/unit/ancillary-terms.test.ts` — exit 0.
- Paired dependency regression `npx vitest run tests/unit/canonical-json.test.ts --reporter=verbose --pool=threads` — exit 0; execution witness: 1/1 test passed, duration 4.11s.
- Gate-C repository evaluator plus positive controls — exit 0; execution witness: 0 repository violations, positive controls passed, 59 controls evaluated, runtime exact-target access count 12/12 approved. The suite is pure in-process transformation coverage, so no new Gate-C registration was required.
- `npm run scan:secrets` — exit 0 after the final rebase; execution witness: 1,699 tracked files inspected.
- `npm run scan:host-paths` — exit 0 after the final rebase; execution witness: 1,699 tracked files inspected.
- `npm run scan:ci-concurrency` — exit 0 after the final rebase; execution witness: push concurrency remains per-SHA with push cancellation disabled.

## Synthetic-input boundary

All services, identifiers, versions, prices, disclosure text, providers, categories, dates, hashes, and mutation vectors are synthetic and vendor-neutral. No production identifiers, contractor data, vendor-specific identifiers, credentials, or real customer rows are used.
