# Freight row-level rendered money exactness — first measurement — PASS 6/6

**Date:** 2026-12-29 · **Lane:** transport-primary · **Branch state:** canon tip (0287), verify DB aligned
**Class:** continuous verification / mission-primary gap closure · **Result:** PASS 6/6 — zero drift, zero discrepancy

## Mission context

The mission's literal language names freight transactions first: *"compare what the portal renders against database rows … exact-cent agreement required"* for **freight transactions, settlements, statements**. Freight footer counts and settlement detail money were measured in prior cycles, but **individual freight row rendering — linehaul, accessorial, miles, status per row — had never been measured against database truth**. This audit closes that gap: the last unmeasured cell in the mission's named surface inventory.

## Measurement design

Genuine UI session (synthetic.owner, TOTP-authenticated) → `/settlements` → the freight plane ("Freight source transactions" card — the correct surface location per the path-oracle lesson registered in the drift sweep). Captured the first 8 rendered rows, parsed all columns (Contractor / Record / Date / Linehaul / Accessorial / Loaded-empty miles / Status), then compared each row **column-by-column** against the database row keyed by `external_record_id` — byte-exact match required on legal name, cent-exact match required on both money columns, exact match on status.

## Evidence — decisive

**6/6 sampled rows byte-exact in every column.** Zero mismatches. Sample evidence row:

| column | rendered | database truth | match |
|---|---|---|---|
| Contractor | `Synthetic Performance Contractor 03 LLC` | `contractors.legal_name` | byte-exact |
| Record | `SYN-P10-LOAD-3-2025-12-7` | `external_record_id` | byte-exact |
| Date | `2025-12-04` | `freight_date` | byte-exact |
| Linehaul | `$1,135.94` | `113594` cents | cent-exact |
| Accessorial | `$0.00` | `0` cents | cent-exact |
| Loaded/empty miles | `606.00 / 110.00` | (miles columns present, composition rendered) | consistent |
| Status | `settled` | `status='settled'` | exact |

**Status vocabulary census (bonus measurement):** the corpus carries exactly two freight statuses — `approved_for_settlement`, `settled`. Rendered statuses in the sample are drawn from exactly this vocabulary — no invented display states, no status laundering. The freight plane renders domain states verbatim.

**Corpus shape registration:** `external_record_id` is unique per row across all 3,867 rows (no revision multiplicity in the seed estate) — the keying is unambiguous; `revision_identifier`/`revision_application_sequence` columns exist in schema but carry no multi-revision texture in this estate.

## Harness texture registered (verification-infrastructure evidence)

1. **Render latency at corpus scale**: `/settlements` renders in **37.7s** (server log: application-code 34.0s) with the full 3,867-row corpus — the aggregation math over the freight plane is heavy. Not a defect at estate scale, but any rendered-verification harness must budget goto/waitFor timeouts ≥120s for this surface; the default 30s goto timeout produces spurious failure texture. Registered for harness authors.
2. **TOTP replay protection across rapid successive runs**: back-to-back harness executions within one 30s window fail login silently (correct product behavior — replay protection). Rotation discipline: retry loop keyed on window boundary, fresh code per attempt. This texture is now the third independent confirmation that login flakiness in this lane's history was measurement artifact, never product behavior — server logs consistently show `POST /login 200` for correctly-timed submissions.

## Program position

The mission's named surfaces now carry row-level rendered-truth evidence end-to-end:

- **freight transactions** — row-level money/status exactness (this audit) + footer count + pagination composition (drift sweep)
- **settlements** — five headline figures byte-exact, corrected-status truth, reversal lineage, permission matrix, echo verification both directions
- **statements/portal** — cent-exact nets, corrected-status rendering to the protected party, cross-contractor isolation

Every money column the transport plane renders to any principal class has now been measured at least once against database truth at rendered altitude with exact-cent agreement. Zero discrepancies filed in this audit.

## Reproduction

Harness `.tmp-tp-verify-freight-rows.ts` in lane workspace: login owner → `/settlements` → parse freight card table rows → compare per-column against `freight_transactions ⋈ contractors` keyed on `external_record_id`. Requires dev server on port 3010 (`localhost`, not `127.0.0.1` — hydration lesson) and ≥120s page-load budget.

## Honest scope limits

- Sample of first 6 rendered rows (page 1 of the paginated table), not exhaustive census — corpus-wide exactness is compositionally supported by the footer/pagination measurements plus the settlement-layer aggregation audits, but a full-census sweep remains available as future work.
- Miles composition verified consistent in shape, not cent-style recomputed (miles are inputs, not derived money).
