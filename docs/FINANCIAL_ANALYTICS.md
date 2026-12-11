# Financial analytics implementation

The Profitability module implements an interactive synthetic financial modeling dashboard using one shared TypeScript calculation engine. It is not an accounting system of record and does not create journal entries, settlement transactions, escrow transactions, or contractual terms.

## Implemented controls

- Canonical four-program commercial structure is preserved in `lib/finance/engine.ts`.
- Canonical regression values are enforced by unit tests, including `$66,483.85`, `$74,283.85`, `$76,883.85`, `$89,083.85`, ancillary net `$5,033.85`, and the 5/5/5 standard/newer/inclusive fleet separation case.
- Carrier-only economics are separated from independent equipment-lessor economics. Equipment-lessor income is never presented as carrier revenue.
- Editable assumptions are scenario inputs only. Contractual contractor compensation percentages and fixed program charges are not edited by the dashboard.
- Missing actual data produces an explicit insufficient-data state and is never treated as zero.
- Scenario saves are tenant-scoped, versioned, hash-identified, audit-logged, and separated into base/conservative/optimistic/stress/custom types.
- Export formats are generated from the same in-memory calculation rows: CSV, dependency-minimal XLSX ZIP/XML output, and server-generated PDF.
- The dashboard implements 28 interactive visualization areas, fleet growth, cash flow, working capital, break-even, sensitivity lines, a freight/trailer-cost heatmap, contractor modeled compensation, ancillary contribution, actual-versus-forecast comparison, Equipment Group acquisition/financing portfolio economics and stress scenarios.

## Final financial reconciliation controls

- The same `fleetMix`/scenario object feeds dashboard cards, charts, CSV/XLSX rows and server-generated PDF sections; exports are not calculated from a separate implementation.
- Posted accounting records remain exact integer cents. Scenario forecasts use documented modeling rounding: integer-cent unit amounts, exact annual event volume, and half-up rounding only when a fractional monetary subtotal is materialized. Forecasts are not authoritative ledger postings.
- Final reconciliation regression tests cover all four program structures, profit-bridge totals, carrier/equipment-owner entity separation, ancillary services, IFTA/IRP/ELD/fuel administration, insurance, tax/registration/permit services, maintenance and equipment-rental catalog coverage, Indiana relocation impacts, escrow-interest expense and additional separately modeled operating costs.
- The required permit regression is fixed at a `$30` contractor charge, `$10` cost and `$20` gross contribution per permit, with 200% markup on cost and approximately 66.67% gross margin.
- Disabled ancillary services contribute zero to scenario portfolio totals; services already represented in legacy inputs remain visible for review but are excluded from additional catalog contribution to prevent double-counting.
- Government taxes, government fees and premium reimbursements are pass-through amounts, not commercial revenue or profit. Legally pending/rejected compensation is separately quantified as an unapproved opportunity and is not approved earnings.
- Equipment Group sale margin is one-time acquisition/resale economics, never recurring annual revenue from the same truck. The recurring carrier/equipment contribution excludes that one-time margin; any first-year combined figure is explicitly labeled mixed-period management economics and is not approved consolidated GAAP profit. Financed principal recovered is capital recovery, never profit. Equipment Group profit is excluded from Truck Provider's carrier-only margin. Contractor escrow and refundable maintenance reserves are prohibited sources of acquisition capital.
- Final accounting approval is required before these modeled methodologies are used for actual operational reporting.

## Boundaries

- Outputs are synthetic modeling results, not actual contractor earnings, carrier profitability, escrow balances, legal compliance outcomes, tax advice, or accounting advice.
- Retained-compensation sensitivity is explicitly labeled analytical only and does not alter the approved 77%/70% compensation structures.
- Escrow interest projection is an editable modeling input only; production Treasury methodology remains controlled by counsel-approved settlement/escrow implementation.
- PDF visual rendering uses bundled DejaVu fonts to avoid environment-specific PDFKit AFM data dependencies.
