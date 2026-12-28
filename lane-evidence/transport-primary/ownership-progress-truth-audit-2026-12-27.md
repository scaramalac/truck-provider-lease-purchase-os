# Rendered-interface/domain-truth audit — management `/ownership-progress` — 2026-12-27

**Lane:** transport-primary · **Verdict: FAIL — 33/36 checks passed**
**Verification base:** canonical `333236a40` (zero product-byte movement through `83c760dbd` — confirmed by `git diff --name-only` over app/components/lib/db, empty)
**Environment:** private verification copy `lease_purchase_os_tp_verify`, advanced to canonical migration tip `0267_escrow_post_draft_interim_amendment.sql` before execution. Portable postgres, owner desktop, dev server on port 3010, Playwright `domcontentloaded`/90s timeouts.
**Raw result JSON:** `ownership-progress-truth-audit-2026-12-27.json` · SHA-256 `ae92c555f0f11c1aad71265de61ca47d37b415546050edce519d9f3f3b49cc39`
**Controlled residue at close:** zero (witnessed by final residue check — controlled payment/applications deleted, expansion installments deleted, installment statuses and schedule flags restored exactly, post-cleanup rendering byte-identical to baseline).

## Failure 1 — null rate-equivalent fabricated as `0.00%` on the ownership surface (null-fabrication genus, fourth surface-specific instance)

The seeded purchase schedule carries `effective_annual_rate_equivalent_bps = null` — nothing has been computed or approved. Under controlled mutation (`in_house_financing=true`, bps still null), the purchase-schedule table rendered:

```
purchase_option_lease / counsel_review_required / EG in-house rate-eq 0.00%
```

A fabricated `0.00%` rate-equivalent — an affirmative numeric disclosure of nothing — rendered on the surface that tracks ownership/purchase economics. **Root cause:** `?? 0` null-coalescing in `app/(authenticated)/ownership-progress/page.tsx` line 80: `Number(row.effective_annual_rate_equivalent_bps ?? 0) / 100).toFixed(2)}%`. The positive control proves the path is otherwise exact: with bps set to 1250 the interface rendered `EG in-house rate-eq 12.50%` correctly.

**Genus consolidation:** this is the same null-fabrication genus verdicted on `/performance/analytics` (null rolling safety score scattered as `0.0`, cycle 7) and `/equipment-financing` (null bps rendered `0.00%` beside financing charge, cycle 9). The ownership-progress instance is the second in-house-financing surface carrying the identical `?? 0` defect literal — the defect is systemic across the financing/ownership plane, not surface-local. Remediation should sweep every `effective_annual_rate_equivalent_bps ?? 0` and null-to-zero numeric coercion in disclosure rendering.

## Failure 2 — silent server cap on payment-schedule installments with affirmative footer misrepresentation (bounded-universe genus, fifth surface)

Baseline SQL truth: 78 installments — rendered honestly (`78 of 78 records` footer, all 78 rows reachable through pagination, row-for-row exact). Controlled expansion of the corpus to **108** schema-valid installments produced:

```
footer: 100 of 100 records · page 1 of 4
```

while organizational SQL truth was 108 rows. **Root cause:** hard `limit 100` in the installments query at `app/(authenticated)/ownership-progress/page.tsx` line 18. The `InteractiveTable` footer treats the server-capped subset as the complete universe and affirmatively misrepresents it (`100 of 100`). No bounded-universe disclosure anywhere on the surface. Note the schedule-balance aggregates are **not** corrupted by this cap (schedule/payment-total queries are uncapped), but the installment evidence register itself silently truncates — an operator cannot see installments 101+ of any long schedule, and cannot tell anything is missing.

## Failure 3 — exact search affirmatively miscounts inside the server-bounded corpus

Decisive probe: exact search for the expansion due-date `2028-07-01` returned footer `22 of 100 records` (22 rows visible) while SQL truth is **30 rows** carrying that date across the 108-row corpus. Search is confined to the capped client universe yet presents its count as a count of the universe — the same bounded-search mechanics verdicted on `/escrow-reserves` and `/performance/operations`.

## Positive witnesses (33 passing checks)

- **Baseline arithmetic exact.** Metric cards: active `0`, principal reduced `$641.02`, outstanding principal `$49,358.98`, completed `0` — independent SQL reconstruction of `purchaseScheduleSummary` (`lib/lifecycle.ts`). Schedule row exact across all ten columns: obligation `$50,700.00` (0 initial + 65,000¢×78), paid `$650.00 / $641.02`, remaining principal `$49,358.98`, remaining obligation `$50,050.00`, progress `1.28% contractual / 1.28% principal`, projected ownership `2028-06-24`, title `blocked_legal_review`.
- **All 78 installment rows exact** across pagination — number, due date, scheduled/principal/financing decomposition (remainder-adjusted final installment `$641.03/$8.97`), status — row-for-row against SQL in order. Client-side pagination honestly discloses the corpus at baseline.
- **Voided-installment mutation propagates exactly.** Controlled void of installment 78: adjusted obligation `$50,050.00` with exact disclosure subtext `original $50,700.00 · voided $650.00`, remaining obligation `$49,400.00`, progress `1.3% contractual / 1.28% principal`, and the installment itself discoverable through exact search with `void` status and honest `1 of 78 records` footer.
- **Genuine write-path workflow end-to-end.** Real form submission of a $650.00 payment (64102/898/0 allocation): server action accepted, DB row persisted exactly, installment applications cover the payment exactly, installment 2 transitioned to `paid` in domain truth, and every dependent rendered surface updated exactly — metrics `$1,282.04`/`$48,717.96`, schedule row `$1,300.00 / $1,282.04` paid, `$49,400.00` remaining obligation, `2.56% / 2.56%` progress, payment-events table newest-first with exact controlled row.
- **Error banners exact** for `payment-allocation` and `inconsistent-schedule`; unrecognized error params fabricate no banner.
- **Access boundaries:** anonymous gated to login; contractor session cannot read the management surface (seeded-environment observation, not migrations-only authority-plane certification per AP-program doctrine).
- **Post-cleanup restoration byte-exact**; controlled residue zero.

## Scope limits registered

- Cross-tenant isolation probe not re-run this cycle (second-organization fixture chain through contract_instances is heavy); organization scoping on this surface relies on the transaction-local GUC + forced-RLS path positively witnessed on `/dashboard` and `/reports` cycles. The uncapped schedule/payment-total queries carry no explicit `organization_id` predicate — same defense-in-depth texture registered previously.
- Duplicate-payment retry semantics (idempotency-key reuse via browser retry) and title-transfer milestone submission workflow not exercised — the form keys rotate per render by design and title events are empty at baseline.
- Payments/title/acquisitions tables share the `limit 100` pattern but corpora are far below cap; only the installment cap was adversarially expanded.

## Canon absorption note

Canon absorbed through `83c760dbd`: no new CTO directives, no transport-primary retasking, zero product-byte movement since verification base. AP-W2/seed-actor-coherence work in flight in other lanes does not touch this surface. Harness correction disclosure: first execution false-failed three installment checks because the harness counted visible tbody rows without accounting for honest client-side pagination (25/page); measurement corrected to footer/pagination semantics consistent with prior cycles and the full cycle rerun — no product bytes changed in between.
