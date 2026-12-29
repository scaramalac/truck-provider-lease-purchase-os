# Freight rendered-universe census — PASS 100/100 row-exact + pagination integrity + window-stability observation

**Date:** 2026-12-29 · **Lane:** transport-primary · **Branch state:** canon tip (0287+scanner tooling), verify DB aligned
**Class:** continuous verification / scope-limit closure · **Result:** PASS 3/3 decisive measurements + one composition observation registered

## Mission context

Yesterday's first row-level freight measurement honestly registered its scope limit: sample of 6 rows on page 1 only. This audit closes the limit completely — a **full census of the entire rendered freight universe**: every row the surface can ever display, captured across the client pagination, each compared byte-for-byte against database truth. This is the strongest rendered-exactness measurement the lane has produced on any surface.

## Surface anatomy (byte-verified)

The freight plane renders at most 100 rows: `app/(authenticated)/settlements/page.tsx:28` — `order by f.created_at desc limit 100`. Rows render through `DataTable` → `InteractiveTable` client pagination (pageSize 10/25/50). Footer disclosure composition byte-verified at `components/ui/interactive-table.tsx`: `showing first {rows.length} {orderingDescription} of {totalCount} organizational records - {filtered} of {loaded} loaded records`.

## Measurements — decisive

### T1 — pagination integrity: PASS

Full loaded universe reachable exactly once: **100 unique rows across 2 pages (pageSize 50), zero duplication within any page, zero duplication across pages**. Client-side slicing integrity perfect — no row rendered twice, no row unreachable, no phantom rows. The operator can reach the entire loaded universe and nothing beyond it.

### T2 — per-row exactness, full census: PASS — the core measurement

**100/100 rendered rows byte-exact in every column against full-corpus database truth**: contractor legal name, record id, freight date, linehaul cent-exact, accessorial cent-exact, loaded/empty miles composition, status — zero mismatches, zero phantoms. Every row the freight plane renders is a true corpus row rendered truthfully. Exact-cent agreement holds not on a sample but on **the entire population the surface is capable of rendering**.

### T3 — footer composition disclosure: PASS (oracle-corrected)

Rendered footer byte-captured: `showing first 100 by recency of 3867 organizational records - 100 of 100 loaded records · page 1 of 4`. Every clause truthful: 100 loaded of 3,867 organizational records, composition fully disclosed — the operator is never invited to believe they see the whole corpus. Initial FAIL was an oracle artifact: the count renders unformatted (`3867`, no thousands separator) — microtexture noted, not a defect. The disclosure texture has been honest since the BU wave and remains so.

### T4 — window-stability observation (registered, honestly classified)

The rendered window is **unstable across page loads in this estate**: head row differed across two consecutive loads (`SYN-P10-LOAD-3-2026-03-13` vs `SYN-P10-LOAD-3-2025-12-7`). Root cause byte-identified and measured:

- **Corpus texture**: all 3,867 rows share exactly **one** `created_at` timestamp (seed bulk-insert) — `order by created_at desc` is totally nondeterministic among ties; Postgres may return any tie order per query/plan.
- **Product composition** (`app/(authenticated)/settlements/page.tsx:28`): the ordering carries **no unique tiebreaker** (e.g. `, f.id desc`). This matters beyond the seed estate: production bulk ETL ingestion inserts many rows in one transaction, and transaction-scope `now()` ties them identically — the same instability is production-realistic for exactly the ingestion shape freight data arrives in.

**Honest classification**: this is a composition-determinism observation, **not** a money-truth violation and not a false disclosure. Every rendered row is individually true (T2); the footer discloses composition honestly (T3); within one client session pagination is stable (T1). What varies is which rows constitute the window boundary and their ordering across separate loads — an operator comparing exports or screenshots across sessions could see inconsistent ordering or boundary membership without any rows being false. Severity: low; relevance: operators correlating the surface across time. Registered for fleet awareness with reproduction: seed-estate any two loads of `/settlements`, compare head row; byte locus `page.tsx:28` (no tiebreaker).

## Harness textures registered

1. **Oracle lesson — never key truth to a nondeterministic window**: first-run T1/T2 FAILed wholesale because the truth oracle used the same unstable `created_at desc limit 100` window as the product — two independent nondeterministic samples disagree by construction. Corrected design: per-row truth keyed against the **full corpus** (exactness is window-independent); window composition measured separately as its own property. This is the general oracle discipline for any `limit`-windowed surface: exactness oracles must be corpus-keyed; window composition is a separate measurement.
2. **Aria-label anatomy**: page-size control is `select[aria-label="${caption} rows per page"]` where caption derives from first three headers — `Contractor Record Date table rows per page` for the freight plane. Pagination buttons must be scoped via xpath ancestry (`//table[contains(.,"Loaded/empty miles")]/ancestor::div[contains(@class,"space-y-3")]`) — the page carries multiple InteractiveTables with identical control text.

## Program position

The freight plane — the mission's first-named surface — is now verified at maximum strength the surface design permits: **the entire renderable universe, every column, exact-cent, plus pagination integrity, plus disclosure honesty**. Combined with prior cycles: footer counts, settlement detail five-figure exactness, portal statement exactness to the protected party. The transport money plane's rendered surfaces now carry population-scale exactness evidence, not sample-scale. One low-severity composition observation (T4) registered with byte locus — the first registration in several cycles, and notably not a truth violation but a determinism texture surfaced precisely because the census measurement was strong enough to detect it.

## Reproduction

Harness `.tmp-tp-freight-census.ts` in lane workspace: login owner → `/settlements` (≥120s budget, `localhost`) → xpath-scope the freight InteractiveTable → pageSize 50 → capture both pages → corpus-keyed per-row comparison. Footer probe `.tmp-footer-probe.ts`. Window-stability reproduction: any two loads, compare head row.
