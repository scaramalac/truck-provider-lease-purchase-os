# Transport-primary rendered/domain-truth audit — contractor portal earnings

**Verdict: FAIL — 9/12 independent checks passed. Positive and incomplete weekly rows render correctly, but a complete negative-settlement week is falsely rendered as “missing data” in every calculated financial cell.**

**Cycle date:** 2026-12-27  
**Canonical branch audited:** `devin/phase11-ancillary-election-consent` at local verification-base commit `072aba767` (publication rebased forward over lane-evidence-only canon if required).  
**Target surface:** contractor portal `/portal#earnings`, “My earnings versus cash available — synthetic methodology”  
**Browser:** headless Chromium through Playwright, genuine contractor login and rendered DOM extraction.  
**Database:** isolated private copy `lease_purchase_os_tp_verify`; no shared fleet database or product bytes were mutated. Three controlled weekly rows were inserted into the private copy and deleted after extraction.  
**Raw machine evidence:** `lane-evidence/transport-primary/portal-earnings-truth-audit-2026-12-27.json`  
**Raw JSON SHA-256:** `bb0221786667d057790e07ad0a069cbc0b752d27ccbb5491db0eac03eba6cabc`

## Why mutation probing was necessary

The copied performance corpus had **zero** rows in `contractor_weekly_operating_records`, so the existing rendered empty state alone could not verify the earnings methodology. A controlled private-copy probe therefore arranged three contractor-owned weekly rows for Synthetic Performance Contractor 01 LLC:

1. complete positive-settlement week `2026-12-07`;
2. complete negative-settlement week `2026-12-14` with `settlement_cash_cents = -50,000`;
3. incomplete control week `2026-12-21` with null financial components and `expense_record_complete=false`.

The rows were byte-verified in the private database before rendering and removed afterward. This is a mutation probe of display/domain semantics, not a change to shared state.

## Results

| # | Check | Result |
|---|---|---|
| 1 | Controlled weekly-financial mutation rows are present exactly as arranged | **PASS** |
| 2 | Positive control calculation is mathematically exact in product helper | **PASS** |
| 3 | Negative settlement cash remains calculable rather than misclassified as missing | **FAIL** — product helper returns `null` |
| 4 | Unauthenticated contractor portal is login-gated or denied | **PASS** — HTTP `307` |
| 5 | Earnings table exposes the expected domain columns | **PASS** |
| 6 | Earnings table row ordering is week-start descending | **PASS** |
| 7 | Positive complete week renders exact independent arithmetic | **PASS** |
| 8 | Negative settlement-cash week renders exact negative arithmetic rather than missing data | **FAIL** — every cell renders `missing data` |
| 9 | Incomplete control week honestly renders missing data | **PASS** |
| 10 | Full rendered earnings table exactly matches independent domain arithmetic | **FAIL** because the negative row is suppressed |
| 11 | Performance-contractor weekly rows do not leak into another contractor portal | **PASS** |
| 12 | Controlled mutation rows are cleaned from private copy | **PASS** |

## Exact rendered witnesses

The positive complete week was correct and exact:

```text
2026-12-07
net settlement cash:                  $2,500.00
outside expenses:                       $400.00
operating income before tax:          $1,980.00
principal reduction:                    $300.00
financing expense:                       $50.00
refundable reserves:                    $100.00
cash after current obligations:       $1,630.00
ownership economics:                    $230.00
```

Those values match independent arithmetic exactly:

```text
operating income = 250000 - 40000 - 5000 - 7000 = 198000 cents
cash available   = 250000 - 40000 - 30000 - 5000 - 10000 - 2000 = 163000 cents
ownership        = 30000 - 7000 = 23000 cents
```

The incomplete control row `2026-12-21` correctly rendered `missing data` in every calculated cell.

The decisive negative-settlement row `2026-12-14` had complete inputs:

```text
settlement cash                         -50000 cents
outside expenses                         40000 cents
financing principal                      30000 cents
financing expense                         5000 cents
refundable reserve                       10000 cents
depreciation expense                      7000 cents
other current obligations                 2000 cents
```

Independent domain arithmetic therefore requires:

```text
net settlement cash:                   $-500.00
outside expenses:                       $400.00
operating income before tax:         $-1,020.00
principal reduction:                    $300.00
financing expense:                       $50.00
refundable reserves:                    $100.00
cash after current obligations:      $-1,370.00
ownership economics:                    $230.00
```

The actual rendered row was instead:

```text
2026-12-14  missing data  missing data  missing data  missing data  missing data  missing data  missing data  missing data
```

That is materially different from an honest insufficient-data state: the input row exists, is complete under the database constraint, and has calculable negative outputs.

## Root-cause bytes

The schema permits negative settlement cash. Migration `0083` declares `settlement_cash_cents bigint` without a nonnegative check at `db/migrations/0083_operating_kpi_source_records.sql:25`; its nearby consistency constraint at lines `40-42` does not prohibit negativity. Migration `0091` defines completeness as non-null components only at `db/migrations/0091_contractor_financial_completeness.sql:3-15` — it does not define negative cash as incomplete.

The calculation helper nevertheless reuses one nonnegative validator for every input:

- `lib/contractor-earnings.ts:22-24`: `cents(value)` returns non-null only when `value >= 0`;
- `lib/contractor-earnings.ts:26-35`: completeness requires every input, including `settlementCashCents`, to pass that nonnegative validator;
- `lib/contractor-earnings.ts:44-45`: failed completeness returns `null`.

The portal then treats `null` measures as absence rather than as a calculation inability: `app/portal/page.tsx:171-180` renders `missing data` in each cell whenever `measures` is null.

This is inconsistent with the financial substrate. The KPI engine directly calculates the same measures with subtraction and excludes only null/incomplete inputs, not negative inputs, at `lib/kpi.ts:116-132`. Settlement doctrine also expressly recognizes negative settlements: `docs/settlement-processing-sop.md:70-72` requires explicit negative-settlement handling classification, and approval review checks negative-settlement classification at line `84`. Negative settlement cash is therefore a valid domain state, not malformed input.

## Severity and interpretation

**Severity: high for contractor-facing financial/domain truth.**

The defect does not fabricate a positive number or zero, and the incomplete-row control proves that the interface can honestly represent genuinely missing data. The failure is narrower but still material: precisely when a contractor has a negative settlement week — an adverse financial state that doctrine requires to be explicit — the portal suppresses all nine measures and describes them as missing. That misstates the evidence state and can make a negative week indistinguishable from an incomplete-data week.

The defect is in the shared calculation helper plus portal representation path, not in the database schema or the arithmetic methodology. The positive path, ordering, table columns, access boundary, incomplete-data behavior, and contractor scoping all verified correctly.

## Boundaries

- This audit did not claim that the current performance corpus already contains negative weekly rows; it does not. The negative case was a controlled private-copy mutation probe justified by schema and settlement doctrine.
- This audit did not retest the full settlement index, statement detail, CSV export, ownership calculations, or ancillary disclosures.
- The exact rendered strings use the existing `formatCents` shape. If negative values were displayed, current formatting would be `$-500.00`; this artifact does not separately adjudicate currency-sign presentation style because the values are currently suppressed before formatting.
- No shared database or product bytes were mutated. Controlled probe rows were deleted from the private copy after extraction.

## Recommended repair routing

Product/software-factory: separate validation domains instead of applying one nonnegative validator to all inputs. `settlementCashCents` should require a safe integer and non-null presence but must permit negative values; expense/allocation inputs may remain nonnegative. The rendered portal should then display exact negative operating income and cash-available values for complete negative-settlement weeks. Preserve the existing `missing data` behavior for genuinely null/incomplete inputs, as verified in the control row.

— transport-primary, 2026-12-27
