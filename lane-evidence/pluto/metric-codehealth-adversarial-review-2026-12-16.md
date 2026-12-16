# Pluto adversarial review — Metric P1 + Code Health dedup series

Date: 2026-12-16
Scope requested by Noe/Co-CTO: read-only multi-witness review of Metric P1 batching commit `076cc7d` and Code Health series `d57770c..27d006f` (treated inclusive of `d57770c`), despite prior Security PASS verdicts. No application/test/scanner code was edited.

## Verdict

**Not a clean pass.** The main semantic refactor mechanics are largely correct, and the Code Health helper extractions are mostly exact, but the review finds:

1. one real aggregate-`periodEnd` semantic-equivalence edge in `076cc7d` that prior PASS summaries did not address;
2. direct CI/harness integration breakage from both batches: Gate-C now reports unresolved SQL from the new dynamic performance SQL, exact Gate-C escrow exemptions are stale after line shifts, and exact audit-fallback line pins are stale after the legal-workflow import shift;
3. no committed Metric P1 regression test covering SQL parameter ordering, partial-failure behavior, or the aggregate-`periodEnd` edge; the byte-identical recompute evidence is valuable but remains manual/non-ratcheted.

Current consequence: at reviewed tip `f559d30`, the focused ratchet batch fails locally:

```text
npx vitest run tests/unit/request-system-credential-inventory.test.ts tests/unit/nonproduction-fixture-db.test.ts --reporter=dot
Test Files 2 failed (2); Tests 2 failed | 21 passed | 12 todo
```

This is not masked or owned here because the assignment was explicitly read-only except evidence.

## Publication-time addendum

After the `f559d30` review snapshot and before this evidence was published, upstream `023dbca` registered the two Metric dynamic-SQL constructions as `scan-304`/`scan-305` and reanchored the escrow `scan-002`/`scan-003` line drift. At post-review tip `2ef9e6f`, Gate-C `unresolved_sql_count` and `stale_or_unmatched_exemption_count` are therefore back to zero. Those registrations are explicitly pending Security spot-adjudication and do not close the semantic/test findings in this review.

The tree is still not green at that post-review tip. The legal-workflow audit-fallback exact line pins remain stale (+1), and Gate-C additionally reports three `unjustified_target_free_migration_fixture_callback` findings in `tests/unit/purchase-payment-allocation.test.ts` lines 51, 169, and 220. The latter comes from later QA commit `0db8bd4`, outside this assigned review scope; it is noted only to prevent the integration signal from being misread as already closed.

## Independent checks performed

- Read the full diffs for `076cc7d` and the inclusive Code Health series.
- Ran focused Code Health tests at tip `f559d30`: 5 files, 49/49 passed (`performance-safety-ceiling`, `settlement-proration`, `financial-inputs-shape`, `form-data-validation`, `trusted-forwarded-for`).
- Built a read-only mock-database harness in `/tmp` against `calculatePerformanceSnapshots` to capture generated SQL and parameters.
- Built a read-only oracle harness in `/tmp` comparing pre/post aggregate end-period enumeration behavior.
- Ran Gate-C evaluation at tip through `analyzeRepository`/`evaluateGateCRepositoryScan`.
- Inspected heavy CI failures for `076cc7d` and `27d006f` directly.

## Metric P1 `076cc7d` review

### Confirmed correct mechanics

The mock-database harness non-vacuously confirmed the optional-clause SQL parameter indexing:

- aggregate + `periodEnd` + `subjectType`: `o.period_end <= $3::date and o.subject_type = $4`, params `[org, calendar_month, periodEnd, subjectType]`;
- non-aggregate + `periodEnd` + `subjectType`: `o.period_end = $3::date and o.subject_type = $4` with the same param order;
- `periodEnd` without `subjectType`: `o.period_end <=/= $3::date` according to aggregate/non-aggregate mode, params `[org, sourcePeriodType, periodEnd]`;
- no `periodEnd` + `subjectType`: `o.subject_type = $3`, params `[org, periodType, subjectType]`.

The two-row metric insert probe produced exactly:

```text
($1,...,$17,$18::jsonb,$19,$20),($21,...,$37,$38::jsonb,$39,$40)
```

with 40 ordered parameters. Column 18 remains `source_references`; the JSON cast position is correct. Empty metric sets skip the query, and `rows.length` preserves per-row insert counting under `ON CONFLICT DO NOTHING RETURNING`.

Safety-gate prefetch preserves the same activation/resolution window predicates and then applies the same driver-vs-contractor subject filter in memory. Because `performance_metric_observations` has a database check requiring the subject id matching `subject_type`, the nullable-subject edge is not reachable through valid rows. The cache key is per calculation invocation and includes organization-scoped query results implicitly through the fixed `organizationId`, so no cross-tenant cache confusion was found.

Batching partial-failure behavior is acceptable in the actual call architecture: `systemDb`/`withDbContext` wraps calculation in a transaction, so a multi-row insert failure rolls back rather than leaving a partial metric set. This does change the theoretical failure shape compared with per-row inserts if called outside a transaction, but no such production caller was found.

### METRIC-EDGE-1 — aggregate `periodEnd` semantics are not exactly preserved

Prior reviews correctly noted that the combiners look backward from an end period, but they did not address how the set of end periods is chosen. The old flow for aggregate period types was:

1. enumerate end periods from distinct source observation `period_end` values;
2. combine each of those periods;
3. discard rows whose `row.period_end` did not equal the requested `options.periodEnd`.

The new flow uses `[options.periodEnd]` as the end-period set directly. If the requested end is absent from the source observations but earlier lookback rows exist, the new code can synthesize a snapshot for a period end that the old flow would not emit.

Read-only oracle output:

```json
{
  "requestedEnd": "2026-03-31",
  "sourcePeriodEnds": ["2026-01-31"],
  "oldOracleCount": 0,
  "newBehaviorCount": 1,
  "newBehaviorPeriods": [["2026-01-01", "2026-03-31", "0.5", "1"]]
}
```

So the transformation is not strictly semantically identical for arbitrary accepted input. This may be an intentional improvement — arguably a requested rolling period should use trailing history even when no source row lands exactly on the end date — but that is a domain/API contract decision, not a behavior-preserving refactor. Recommended adjudication: either enforce/select only existing observation period ends, or explicitly approve the new semantics and add a positive regression test for this case.

Severity: low/medium correctness edge. No current caller was found that obviously passes arbitrary end dates, but the exported function accepts them without validation.

### METRIC-INTEG-1 — new dynamic SQL is Gate-C unresolved and heavy CI failed

`076cc7d` introduced two scanner-unresolved dynamic SQL constructions:

- `lib/performance/calculation-service.ts:257` — dynamic concatenation involving `observationPeriodClause` and subject-type placeholder interpolation;
- `lib/performance/calculation-service.ts:424` — multi-row insert interpolation of `placeholders`.

The heavy validate job for `076cc7d` failed in `nonproduction-fixture-db` with `unresolved_sql_count: 2`: [CI job](https://github.com/scaramalac/truck-provider-lease-purchase-os/actions/runs/49744538636/job/153240961395).

At tip `f559d30`, Gate-C evaluation reports:

```text
unresolved_sql_count: 4
stale_or_unmatched_exemption_count: 2
```

The four unresolved entries are the two performance constructions above plus the two pre-existing registered escrow dynamic SQL exceptions now unmatched because their lines moved. This requires scanner/static-SQL adjudication or exact registry remediation; it is not safe to ignore because Gate-C is intentionally fail-closed for unresolved SQL.

### METRIC-PERF-1 — lower-window scan bound remains an optimization residual

The aggregate fetch is now upper-bounded with `period_end <= $3`, but it is not lower-bounded to the rolling/quarter/YTD window. The combiners discard out-of-window rows in memory. This preserves correctness but does not fully implement the original Metric audit direction to filter source rows to the window. The lifetime aggregate genuinely needs full history, but rolling and fixed-window cases do not; YTD can also be bounded to the requested year. This is a performance residual, not a correctness defect.

### METRIC-TEST-1 — committed tests do not pin the new risky behavior

`076cc7d` adds no test file. The cited seeded-fixture before/after MD5 and timing evidence is strong manual evidence for the normal path, but there is no committed non-vacuous test for:

- all four dynamic observation SQL parameter arrangements;
- JSON cast and parameter ordering in generated multi-row inserts;
- empty metric-row behavior;
- partial/failed insert transactionality;
- aggregate requested end dates with no exact source `period_end`.

The existing broad pipeline tests exercise repeat calculation but do not pin those edges.

## Code Health series review (`d57770c` through `27d006f`)

### Confirmed correct extractions

No semantic regression was found in these extractions:

- `d57770c` safety-ceiling dedup: fallback table, clamping, finite fallback, zero ceiling, unknown level, and null config semantics are preserved; tests are non-vacuous for the pure helper.
- `e00be78` settlement day-count/proration extraction: operand order is preserved; tests compare against explicit pre-refactor oracle expressions across leap/year-crossing matrices.
- `3c29806` `FinancialInputs` composition: compile-time-only; intersection with `EquipmentGroupInputShape` preserves the equipment shape including optional valuation evidence, while the P&L-only cost field remains separate.
- `d8b9866` required/optional string dedup: helper semantics are byte-equivalent at the migrated call sites; missing/empty/whitespace behavior is tested.
- `20d4ed9` supplemental nonnegative cents merge: fallback/error semantics are equivalent for absent, empty, whitespace, zero, positive, negative, non-integer, and non-numeric inputs.
- `27d006f` forwarded-IP centralization: exact trust-flag comparison, first-hop extraction, trim, and empty-to-null normalization are preserved at both call sites; the 7-case matrix is non-vacuous.

Focused result at tip: 49/49 passed across the five dedicated suites.

### CH-INTEG-1 — escrow line shifts stale exact Gate-C exemptions

`d8b9866` removes local helper bodies in `lib/actions/escrow.ts`, moving the registered dynamic SQL constructions upward. Current scanner output:

```text
lib/actions/escrow.ts:273 unresolved template interpolation ... scan-002 no longer exactly matches
lib/actions/escrow.ts:281 unresolved template interpolation ... scan-003 no longer exactly matches
```

The registry still pins `scan-002` at line 284 and `scan-003` at line 292. The SQL hashes did not change; the exact line pins did. This is a mechanical integration omission in the dedup series, but because Gate-C intentionally uses exact file+line+SQL semantics it is release-blocking until reanchored/adjudicated.

### CH-INTEG-2 — legal-workflow import shift stale exact audit-fallback line pins

`27d006f` adds one import line to `lib/actions/legal-workflow.ts`. Every approved no-client `auditLog` fallback line in that file shifted by one. Example: `legal.workflow_recalculated` is pinned at line 48 but is now line 49. The heavy validate job for `27d006f` failed on this exact inventory mismatch in addition to Gate-C: [CI job](https://github.com/scaramalac/truck-provider-lease-purchase-os/actions/runs/49745245409/job/153243299898).

At reviewed tip `f559d30`, the same local failure persists. This is not evidence that the trusted-forwarded-for extraction is semantically wrong; it is evidence that the series landed without running/repairing the exact inventory ratchets.

### CH-PROXY-RESIDUAL — trusted-proxy assumption remains a deployment invariant

`trustedForwardedFor` accurately centralizes prior behavior, but the security guarantee still depends entirely on the deployment invariant documented in the helper: when `TRUST_X_FORWARDED_FOR=true`, the proxy must strip or overwrite client-supplied forwarding headers. If the proxy merely appends, the first hop remains attacker-controlled and both rate-limit keys and consent evidence can be spoofed. This is pre-existing rather than a regression, but centralization makes it the canonical assumption worth machine/deployment verification.

Related pre-existing behavior: when the header is absent or untrusted, webhook rate limiting uses the shared `signature-webhook:untrusted-client` key. That can collapse distinct clients into one bucket. Not introduced by this series; no verdict change.

## Recommended routing

1. Route Gate-C/static-SQL remediation for the two performance dynamic constructions and exact escrow reanchor as a release-blocking integration item. Do not register away the performance dynamic SQL without Security adjudication.
2. Reanchor or mechanize the exact audit-fallback inventory for the one-line legal-workflow shift.
3. Adjudicate METRIC-EDGE-1 explicitly; either preserve old exact-source-period behavior or approve the new trailing-window semantics with a regression test.
4. Add committed P1 tests for generated SQL parameter ordering/JSON casts and the approved period-edge behavior.
5. Treat the lower-window scan bound as a performance follow-up, not a blocker.

No gzip scrub-stream scanning was implemented or reviewed as owned work; that remains Avatar's lane.
