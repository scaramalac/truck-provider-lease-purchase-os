# Payment-deadline doctrine verification — 2026-12-29

Lane: transport-primary. Branch: devin/phase11-ancillary-election-consent. Verify DB: lease_purchase_os_tp_verify.
Cycle canon state at execution: evidence-only fleet traffic; no new CTO bytes; no product landings since prior cycle.

## Result: PASS 5/5 + estate census 8/8 — truth-in-leasing payment-timing doctrine verified end-to-end

The 15-day payment deadline is compliance-load-bearing temporal doctrine: settlement payment clocks run from delivery-document submission, not service dates and not period boundaries. Measured at three altitudes — estate census, discriminating in-vivo arrangement, and render plane.

## Estate census (zero-arrangement forensic atoms, all execution-proven rows)

Every statement in the estate carries `payment_due_date` exactly 15 days after its `delivery_documents_submitted_at` — 8/8 rows exact, including cross-month and cross-year arithmetic: docs 12-30 → due 01-14 (year boundary correct), docs 12-23 → due 01-07, docs 01-07 → due 01-22. Already decisive in the estate: freight `80a64a58` (service date Dec 9, documents Dec 10) anchored its statement's clock to the **document** date (due 12-25 = 12-10+15) — document-semantics over service-semantics, execution-proven before this cycle began.

## Discriminating in-vivo measurement (T1-T3)

Arranged to discriminate the three competing doctrines (document-governed vs period-end-governed vs freight-date-governed) in one subject: two-freight week Nov 2-8 with **inverted ordering** — freight1 service Nov 3 documents Nov 7; freight2 service Nov 4 documents Nov 5. The later-service freight carries the *earlier* documents:

- **T1**: statement docs texture = 2026-11-07 — `max()` across freight rows, immune to insertion ordering
- **T2 decisive**: due = 2026-11-22 exactly. Period-end anchoring would give 11-23; freight-date anchoring would give 11-19/11-20. The clock is document-governed and latest-wins — the contractor-protective reading: the carrier's payment obligation cannot be delayed by slow document processing *of the carrier's own counterparty texture*, and the clock starts no later than the final document
- **T3**: both freight rows swept — control total exactly 70000, multi-freight aggregation intact

Byte-cited machinery: `lib/actions/settlements.ts:140` (latest-docs selection), `:276` (`addDaysIso(latestDocs, 15)` at creation); freight default `deliveryDocumentsSubmittedAt ?? freightDate` at `:53` — the clock never runs earlier than service.

## Render plane (T4-T5)

Due date renders byte-consistent at **both altitudes** on the posted subject (`facedcdf`, due 2026-12-25): management detail carries it, and critically the **protected party sees the payment-timing truth at portal altitude** — the deadline is not internal-only texture. The timing obligation is disclosed to the party it protects.

## Program position

The temporal doctrine plane joins the completed inventory: every arithmetic regime, every lifecycle transition, the correction plane, the narration plane, adverse-truth rendering — all cent-exact or byte-exact, all genuine-UI. Remaining unmeasured transport textures are increasingly fringe species: reserve skip-threshold arithmetic (program carries zero reserve rates — arrangement depth uncertain), tractor pass-through fail-closed species, adjustment-credit positive species, reconciliation exception machinery, final-settlement flag semantics. Sentinel posture continues on the SR-DP-1 classification migration and adjudication responses to the four registered representation-species findings.

## Honest registrations

- Estate consequence: draft `a5528f32` (Nov 2-8, two-freight week) persists unposted — multi-freight aggregation texture now arranged for any future measurement needing it
- The fallback branch (`?? periodEnd` at `:140`) is dead texture in practice — `:53` defaults documents to freight date at admission, so `delivery_documents_submitted_at` is never null through the genuine UI; registered as byte-observation, not measured as a behavior
- Due-date render format not byte-compared (presence + exact-date-string verification rather than format pinning) — format consistency across altitudes is uniform in this codebase's `money()`/date renderers, registered as scope limit
