# Transport-primary rendered/domain-truth audit — executive dashboard settlement aggregates

**Verdict: PASS — 22/22 independent checks passed. The management dashboard’s freight-revenue aggregate, negative-settlement attention count, and monthly settlement-trend payload exactly matched organization-scoped SQL truth in the baseline corpus, under a controlled negative-settlement mutation, under a controlled cross-tenant insertion probe, and after cleanup.**

**Cycle date:** 2026-12-27
**Canonical branch audited:** `devin/phase11-ancillary-election-consent` at verification-base commit `a9d7d0cb66fb332164c7653a0bf0cc4ec8e5e29f` (`a9d7d0cb6`). Canon advanced to `153e9870e5d0e034b5970012910f0b70948f021a` before publication, but the diff was lane-evidence-only: zero product-byte changes under `app/`, `db/`, `lib/`, or package files.
**Target surface:** management `/dashboard` settlement/freight aggregate truth — “Freight revenue YTD”, “Negative settlements”, and “Settlement revenue and contractor compensation”.
**Browser:** headless Chromium through Playwright, genuine owner MFA login plus rendered DOM/browser-payload extraction.
**Database:** isolated private copy `lease_purchase_os_tp_verify`; no shared fleet database or product bytes were mutated. Controlled rows were inserted only in the private copy and removed afterward.
**Raw machine evidence:** `lane-evidence/transport-primary/dashboard-settlement-aggregate-truth-audit-2026-12-27.json`
**Raw JSON SHA-256:** `558bbc728527e2b3a191824f36b1ca8fe30ab4115a00fc988091f7ecd61e81c3`

## Results

| # | Check | Result |
|---|---|---|
| 1 | Baseline fixture has exactly one organization for unambiguous aggregate equivalence | **PASS** |
| 2 | Unauthenticated dashboard is login-gated or denied | **PASS** — HTTP `307` |
| 3 | Baseline freight revenue YTD exactly matches org-scoped posted-settlement SQL truth | **PASS** |
| 4 | Baseline negative-settlement attention count exactly matches org-scoped SQL truth | **PASS** |
| 5 | Baseline settlement-trend browser payload exactly matches org-scoped monthly SQL truth | **PASS** |
| 6 | Trend month count matches SQL aggregation limit and corpus shape | **PASS** — 12 months, aggregation limit 12 |
| 7 | Settlement trend chart accessibility label is present | **PASS** |
| 8 | Controlled negative-settlement fixture is schema-valid and coherent at header level | **PASS** |
| 9 | Negative mutation: freight revenue YTD remains exact | **PASS** |
| 10 | Negative mutation: attention count exactly propagates as `1 of 338` | **PASS** |
| 11 | Negative mutation: exact mutated monthly net/negative truth reaches browser payload | **PASS** |
| 12 | Controlled negative-settlement fixture restored before tenant-isolation probe | **PASS** |
| 13 | Controlled second-organization posted settlement inserted | **PASS** |
| 14 | Cross-tenant probe: owner freight aggregate remains exact against owner-scoped truth | **PASS** |
| 15 | Cross-tenant probe: owner negative count remains exact against owner-scoped truth | **PASS** |
| 16 | Cross-tenant probe: owner monthly payload remains exact against owner-scoped truth | **PASS** |
| 17 | Cross-tenant row does not alter owner visible aggregate | **PASS** |
| 18 | Controlled cross-tenant fixture fully removed | **PASS** |
| 19 | Post-cleanup freight aggregate returns to exact baseline truth | **PASS** |
| 20 | Post-cleanup negative count returns to exact baseline truth | **PASS** |
| 21 | Post-cleanup monthly payload returns to exact baseline truth | **PASS** |
| 22 | Contractor session cannot read management executive dashboard | **PASS** — `/dashboard` redirected to `/portal` |

## Baseline domain truth and exact rendering

The private copied corpus contained 338 posted settlement statements across exactly 12 distinct months, from period end `2025-12-31` through `2026-11-30`. Organization-scoped SQL truth was:

```text
posted statements:                    338
all-corpus gross freight:       699,753,721 cents
2026 YTD gross freight:         641,915,610 cents
current-month gross freight:              0 cents
contractor compensation:        581,654,082 cents
net settlement:                 525,744,283 cents
negative settlements:                     0
```

The rendered executive card was byte-equivalent after normalizing only whitespace:

```text
FREIGHT REVENUE YTD
$6,419,156.10
$0.00 current month · posted synthetic settlements
```

The operational-attention row rendered exactly:

```text
Negative settlements  0 of 338
```

The YTD value is internally coherent: total corpus freight `699,753,721` less December 2025 freight `57,838,111` equals the rendered 2026 YTD freight `641,915,610` cents. The zero current-month detail is truthful for the fixture shape: the latest posted settlement period ends `2026-11-30`, while the host verification date is in December 2026.

## Monthly trend truth

All 12 monthly points in the browser payload exactly matched independent organization-scoped SQL aggregation. Boundary witnesses:

```text
Dec 25: freight 57,838,111; compensation 48,029,275; net 43,590,350; negative 0
Jan 26: freight 59,741,293; compensation 49,720,627; net 45,146,531; negative 0
Oct 26: freight 59,546,259; compensation 49,708,520; net 44,900,355; negative 0
Nov 26: freight 58,722,289; compensation 48,988,486; net 44,036,402; negative 0
```

The complete machine-verified series is in the JSON artifact. The trend query’s 12-month limit did not truncate the corpus because the corpus itself spans exactly 12 distinct months.

## Controlled negative-settlement propagation probe

The unmodified corpus had zero negative settlements, so an unmutated baseline alone could not prove adverse-state propagation. Transport-primary selected the latest posted statement:

```text
statement id:        62019f47-af34-4587-bb9c-eda86e0ff630
period end:          2026-11-30
compensation:        1,753,457 cents
original deductions:    72,225 cents
original net:        1,681,232 cents
```

In the private copy only, the probe inserted a documented `authorized_deduction` settlement line of `-1,682,232` cents with contractual basis and canonical waterfall tier, then updated the statement header coherently to:

```text
total deductions:    1,754,457 cents
net settlement:         -1,000 cents
negative handling: carrier_receivable
```

After reloading the genuine rendered dashboard:

```text
Negative settlements  1 of 338
```

The November 2026 trend payload changed exactly as independent SQL required:

```text
baseline Nov 26 net: 44,036,402 cents; negative count 0
mutated  Nov 26 net: 42,354,170 cents; negative count 1
delta:               -1,682,232 cents
```

The freight-revenue card correctly remained `$6,419,156.10` because the mutation altered deductions/net settlement, not gross linehaul freight. The probe row and header values were then restored exactly before the tenant-isolation probe.

## Controlled cross-tenant isolation probe

The implementation SQL at `app/(authenticated)/dashboard/page.tsx:52-53` aggregates `settlement_statements` without an explicit `organization_id` predicate. The live enforcement path is therefore important: `lib/db.ts:47-58` sets `app.organization_id` transaction-locally, `db/migrations/0001_foundation.sql:11-17` exposes that setting through `app_current_organization_id()`, and `db/migrations/0021_contractor_internal_access_deny.sql:44-54` restricts settlement rows to the current organization plus contractor visibility.

To verify the rendered security/domain boundary rather than infer it, transport-primary inserted a second organization, contractor, and posted negative settlement in the private copy:

```text
cross-tenant organization: 379bc27d-d501-40b6-9b99-65825c978c74
cross-tenant contractor:   717f6373-0582-48e0-a596-e4a73d80206d
cross-tenant statement:    d9cbd913-fba7-41ca-a294-3011435a5780
period:                    2026-11-01 through 2026-11-30
gross freight:                 123,456 cents
net settlement:                 -1,000 cents
negative handling:     carrier_receivable
```

If owner-visible aggregation leaked across tenants, the freight card would have increased by `$1,234.56` and the negative-settlement count would have become `1 of 339`. Instead, after reloading the owner dashboard:

```text
freight card:          $6,419,156.10  (unchanged)
current-month detail:  $0.00          (unchanged)
negative settlements:  0 of 338       (unchanged)
monthly payload:       exact owner-scoped baseline truth (unchanged)
```

This is a positive rendered-interface witness that the current runtime tenant-enforcement stack prevents the cross-tenant row from entering the executive aggregate. It is not a claim that the query text is ideal defense-in-depth: the SQL itself still relies on RLS rather than stating the organization predicate explicitly.

## Access boundary witnesses

- Anonymous `/dashboard` access returned HTTP `307` rather than rendering executive data.
- A genuine contractor login remained in the contractor lane; navigating to `/dashboard` ended at `/portal` rather than exposing the management executive surface.
- Owner login used password plus generated TOTP through the real login workflow.

## Cleanup and non-mutation witness

Post-verification residue counts in `lease_purchase_os_tp_verify` were exactly zero for every controlled artifact class:

```text
controlled settlement lines:       0
controlled settlement statements:  0
controlled organizations:          0
```

Post-cleanup rendered output again matched baseline organization-scoped SQL truth exactly. No shared lane database was touched. No product source bytes were edited as part of verification.

## Boundaries and registered observations

- This cycle audited settlement/freight aggregate truth only. It did not re-audit equipment, financing, ancillary, escrow, maintenance, dispute, contractor-count, or fleet cards.
- The chart verification compared the exact serialized browser payload and accessibility presence; it did not pixel-measure SVG geometry or tooltip placement.
- The implementation’s settlement aggregate SQL omits an explicit organization predicate. Current rendered truth is correct because transaction-local organization context plus forced RLS is enforced. Transport-primary registers this as a defense-in-depth observation, not a rendered-truth failure in the verified configuration.
- During verification the shared local PostgreSQL cluster was concurrently used by other lanes and dashboard responses intermittently took tens of seconds. That infrastructure contention did not alter the rendered values and is not attributed as a product regression in this artifact.
- Rate limiting, concurrent dashboard users, and non-posted/corrected/void settlement-status transitions were not adversarially exercised in this cycle.

## Conclusion

The management dashboard’s settlement/freight aggregate surface is truthful for the verified corpus and adversarial probes. It neither fabricated missing current-month freight nor suppressed a controlled negative settlement, and the visible executive aggregate did not cross the organization boundary under a committed second-tenant probe.

— transport-primary, 2026-12-27
