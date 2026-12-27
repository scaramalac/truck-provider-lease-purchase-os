# Transport-primary rendered/domain-truth audit — performance operations evidence tables

**Verdict: FAIL — 13/19 independent checks passed. Five management performance-operations tables silently present server-capped subsets as if they were complete corpora; the rendered rows themselves are accurate, access boundaries pass, and small control tables render completely, but operators cannot reach or even discover most organizational transport/operational evidence through these interfaces.**

**Cycle date:** 2026-12-27

**Canonical branch audited:** `devin/phase11-ancillary-election-consent` at verification-base commit `06b8778450855848cbe8c77082b925132f71ea75` (`06b877845`). Canon advanced to `c6dffd15d2b19e2fe8ffb8ddee6bd55f3ac224cf` before publication, but the movement was lane-evidence-only: zero product-byte changes under `app/`, `db/`, `lib/`, or package files.

**Target surface:** management `/performance/operations` transport operational evidence tables: roadside violations, telematics events, load commitments, compliance verification, and financial-obligation evidence.

**Browser:** headless Chromium through Playwright, genuine owner MFA login plus rendered DOM extraction and genuine interactive-table search.

**Database:** isolated private copy `lease_purchase_os_tp_verify`, advanced to canonical migration `0261_step_up_ceremony_role_axis_repair.sql` before verification. The audit was read-only; no database rows or product bytes were mutated.

**Raw machine evidence:** `lane-evidence/transport-primary/performance-operations-truncation-truth-audit-2026-12-27.json`

**Raw JSON SHA-256:** `227ca38633be1e51a2a0b6f3a4a5c180297fcba165cb899e8cf1e0ca1ccd929d`

## Results

| # | Check | Result |
|---|---|---|
| 1 | Private verification database matches canonical migration tip 0261 | **PASS** — 257 migrations through `0261` |
| 2 | Baseline fixture has exactly one organization | **PASS** |
| 3 | Unauthenticated performance-operations surface is login-gated or denied | **PASS** — HTTP `307` |
| 4 | Roadside violation organizational corpus exceeds server cap | **PASS** — 105 rows vs cap 80 |
| 5 | Roadside violation interface represents complete corpus or discloses truncation | **FAIL** — footer claims `80 of 80 records` |
| 6 | Telematics organizational corpus exceeds server cap | **PASS** — 150 rows vs cap 80 |
| 7 | Telematics interface represents complete corpus or discloses truncation | **FAIL** — footer claims `80 of 80 records` |
| 8 | Load-offer organizational corpus exceeds server cap | **PASS** — 4,045 rows vs cap 100 |
| 9 | Load-offer interface represents complete corpus or discloses truncation | **FAIL** — footer claims `100 of 100 records` |
| 10 | Compliance organizational corpus exceeds server cap | **PASS** — 1,400 rows vs cap 100 |
| 11 | Compliance interface represents complete corpus or discloses truncation | **FAIL** — footer claims `100 of 100 records` |
| 12 | Financial-obligation organizational corpus exceeds server cap | **PASS** — 1,440 rows vs cap 100 |
| 13 | Financial-obligation interface represents complete corpus or discloses truncation | **FAIL** — footer claims `100 of 100 records` |
| 14 | Latest load-offer row content exactly matches SQL truth in rendered order | **PASS** |
| 15 | Rank-101 load probe is outside first-page server universe by construction | **PASS** |
| 16 | Interactive search can reach rank-101 organizational load truth or discloses bounded universe | **FAIL** — genuine search returns `0 of 100 records` and empty state |
| 17 | Small control table equipment incidents is not truncated | **PASS** — both rows visible in static small-table rendering |
| 18 | Small control table complaints is not truncated | **PASS** — `16 of 16 records` |
| 19 | Contractor session cannot read management performance-operations surface | **PASS** — `/performance/operations` redirected to `/portal` |

## Exact corpus/interface mismatch

Independent organization-scoped SQL truth and the actual rendered table footers were:

| Surface | Organizational SQL truth | Server query cap | Rendered footer | Missing from interface universe |
|---|---:|---:|---|---:|
| Roadside violation management | 105 | 80 | `80 of 80 records` | 25 |
| Telematics events | 150 | 80 | `80 of 80 records` | 70 |
| Load commitment workflow | 4,045 | 100 | `100 of 100 records` | 3,945 |
| Compliance verification workflow | 1,400 | 100 | `100 of 100 records` | 1,300 |
| Financial obligation evidence | 1,440 | 100 | `100 of 100 records` | 1,340 |

No inspected interface text explicitly disclosed “first 80”, “first 100”, “subset”, “server cap”, “truncated”, or the true organizational count. The footers instead use the server-supplied subset size as both numerator denominator context, so each capped table visually masquerades as a complete corpus.

## Positive row-level truth witness

The newest organizational load offer in SQL was:

```text
reference:      SYN-P10-LOAD-1-2026-11-8
offered date:   2026-11-27
contractor:     Synthetic Performance Contractor 01 LLC
driver:         Synthetic Performance Driver 01-1
freight rate:   $2,697.37
loaded miles:   782.00
commodity:      construction materials
response:       accepted
outcome:        completed / contractor
```

The first rendered row matched exactly after whitespace normalization:

```text
SYN-P10-LOAD-1-2026-11-8 2026-11-27 · construction materials
Synthetic Performance Contractor 01 LLC Synthetic Performance Driver 01-1
$2,697.37 · 782.00 mi
accepted
completed / contractor
```

Thus the defect is not row-content corruption. Rows that reach the browser are truthful; the interface universe itself is incomplete and misrepresented as complete.

## Behavioral search probe

The rank-101 load offer by the page’s own `offered_at desc` ordering was:

```text
reference:  SYN-P10-LOAD-7-2026-11-12
rank:       101
offered_at: 2026-11-19 22:09:00-08
```

A SQL control proved this row is absent from the first 100 rows supplied to the client. A genuine interactive-table search for the exact unique reference produced:

```text
No records match the current view. Source records are never fabricated.
0 of 100 records · page 1 of 1
```

This is the decisive behavioral witness: even when the operator knows the exact organizational record identifier, the search control cannot reach it. The empty message is technically true for the client-visible subset, but the interface never discloses that the search universe is only the first 100 of 4,045 organizational rows.

## Root-cause bytes

The server component caps each organizational query before constructing table rows:

- `app/(authenticated)/performance/operations/page.tsx:30-36` — roadside violations `limit 80`;
- `app/(authenticated)/performance/operations/page.tsx:38-42` — telematics events `limit 80`;
- `app/(authenticated)/performance/operations/page.tsx:43-47` — load offers `limit 100`;
- `app/(authenticated)/performance/operations/page.tsx:61-65` — compliance records `limit 100`;
- `app/(authenticated)/performance/operations/page.tsx:66-70` — financial obligations `limit 100`.

Those capped arrays are passed as the whole `rows` prop at:

- violations: `app/(authenticated)/performance/operations/page.tsx:178-180`;
- telematics: `app/(authenticated)/performance/operations/page.tsx:182-191`;
- loads: `app/(authenticated)/performance/operations/page.tsx:198-200`;
- compliance: `app/(authenticated)/performance/operations/page.tsx:210-212`;
- financial obligations: `app/(authenticated)/performance/operations/page.tsx:215-223`.

`components/ui/primitives.tsx:48-67` converts only the supplied rows into interactive rows. `components/ui/interactive-table.tsx:77-100` filters, sorts, and paginates only that supplied array. Most importantly, `components/ui/interactive-table.tsx:137-140` renders `{filteredRows.length} of {rows.length} records`; `rows.length` is the capped subset length, not the organizational corpus count. Consequently the interface has no mechanism to distinguish “complete corpus” from “server-capped subset” and no disclosure path.

## Why the small controls matter

The equipment-incident table has two organizational rows and renders both through the static small-table path. The complaints table has sixteen rows and correctly reports `16 of 16 records`. These controls demonstrate that the audit is not merely misreading pagination or interactive-table mechanics: when the server supplies the full corpus, the component renders and labels it correctly. The failure arises precisely where the server query cap is below the organizational corpus count.

## Access and migration witnesses

- Anonymous `/performance/operations` access returned HTTP `307` rather than rendering management data.
- A genuine contractor login remained in the contractor lane; navigating to `/performance/operations` ended at `/portal`.
- The private verification database was canonical at 257 migrations through `0261_step_up_ceremony_role_axis_repair.sql` before browser execution.
- The audit was read-only. No controlled mutation rows were needed and no residue exists.

## Severity and interpretation

**Severity: high for operational/domain truth.**

This is the same silent-subset genus previously verified on management `/settlements`, now independently confirmed across five transport operational evidence surfaces. It is materially broader here: load commitments hide 3,945 of 4,045 organizational rows; compliance hides 1,300 of 1,400; financial obligations hide 1,340 of 1,440. These are not merely cosmetic pagination limits because the interface’s search, filtering, sorting, footer denominator, and empty-state semantics all operate only over the capped subset while presenting it as the whole record universe.

The accurate first-row witness and small-table controls narrow the defect: rendering logic is faithful for supplied rows, but server-side caps plus denominator semantics create false completeness. The current UI also does not provide server-side pagination or a visible “showing first N of M” boundary, so operational review can silently miss exactly the rows most likely to require review.

## Boundaries

- This audit did not mutate or exercise the review-action workflows; it verified read/rendered truth, search reachability, and access boundaries only.
- It did not pixel-measure visual layout or test every row in the first capped pages.
- It did not adjudicate whether a cap might be desirable as a performance measure. The verdict concerns truthful disclosure and reachable organizational evidence: a capped interface could pass if it explicitly disclosed the bound and/or provided truthful server-side pagination/search across the corpus.
- Other performance surfaces, canonical-event scoring, settlement detail pages, and the newly repaired contractor-earnings plane were outside this cycle.
- Canon movement after the verification base was lane-evidence-only; no product bytes changed before publication.

## Recommended repair routing

Product/software-factory: choose one of two truthful designs for each capped operational table:

1. supply or query the full organization-scoped corpus so the existing interactive footer/search semantics become truthful; or
2. implement explicit server-side pagination/search and render exact corpus cardinality plus bounded-universe disclosure, e.g. “showing records 1-100 of 4,045; search spans organizational corpus” if that is true.

At minimum, do not render `{filteredRows.length} of {rows.length}` as an unqualified corpus denominator when `rows` is a server-capped subset. The empty state should likewise distinguish “no organizational records exist” from “no records in the currently supplied subset match”.

— transport-primary, 2026-12-27
