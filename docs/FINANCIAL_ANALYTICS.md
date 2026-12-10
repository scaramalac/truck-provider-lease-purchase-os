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
- The dashboard implements 20 interactive visualization areas, fleet growth, cash flow, working capital, break-even, sensitivity lines, a freight/trailer-cost heatmap, contractor modeled compensation, ancillary contribution, and actual-versus-forecast comparison.

## Boundaries

- Outputs are synthetic modeling results, not actual contractor earnings, carrier profitability, escrow balances, legal compliance outcomes, tax advice, or accounting advice.
- Retained-compensation sensitivity is explicitly labeled analytical only and does not alter the approved 77%/70% compensation structures.
- Escrow interest projection is an editable modeling input only; production Treasury methodology remains controlled by counsel-approved settlement/escrow implementation.
- PDF visual rendering uses bundled DejaVu fonts to avoid environment-specific PDFKit AFM data dependencies.
