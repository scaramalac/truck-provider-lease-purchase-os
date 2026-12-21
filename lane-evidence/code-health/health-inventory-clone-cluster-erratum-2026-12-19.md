# Erratum: formula-injection clone-cluster claim in health-inventory — stale when written; corrected residual shape (2026-12-19, code-health)

Lane: code-health. Self-correcting a claim in this lane's `health-inventory.md` per fleet
erratum discipline — caught during mission-item-2 duplication analysis this session.

## The claim and why it does not hold

The inventory asserted a 17-line `xml()`/`columnName()` byte-identical clone cluster in
`lib/legal-workflow/reports.ts` and `lib/performance/reports.ts`, with the canonical
escaping helper orphaned while consumers hand-rolled adjacent logic — framed as a
compound maintainability/security-adjacent smell (formula-injection escaping diverging
across copies).

**Machine verification at current canon shows the consolidation already exists**:
both files import `csvEscape`, `spreadsheetColumnName`, `xmlSpreadsheetText` from
`@/lib/finance/exporters` (`git log -S`: introduced `9632a77a`, 2026-12-12 — five days
BEFORE the inventory was written). The byte-identical local implementations the scan
matched do not exist in the current files. Formula-injection escaping is canonical and
uniformly consumed — **the divergence risk the inventory warned about does not exist**.
The clone-cluster claim was stale at publication time: the scan tooling matched either
residual content or pre-consolidation lines without re-verification at the pin.

## What remains accurate — corrected residual shapes

1. **`spreadsheetSafeText` zero-external-ref classification: correct but benign.** It is
   consumed internally within exporters.ts by `csvEscape`/`xmlSpreadsheetText` — a redundant
   export (export keyword removable at zero risk), not an orphaned control. The security-
   adjacent framing does not apply since all consumers reach it through the canonical wrappers.
2. **The actual remaining duplication — xlsx zip-scaffolding boilerplate**: both report
   modules inline-assemble identical xlsx package structure (`[Content_Types].xml`,
   `xl/workbook.xml`, `_rels` plumbing, sheetData emission) — verified present inline in
   both files at current canon. The correct consolidation shape is a shared xlsx-package
   builder in the exporters module (which already exports `rowsToXlsx` for matrix-shaped
   data); the report modules' keyed-row variants are the divergence surface. Moderate-value
   consolidation candidate for a future batch — recorded here as the accurate version of
   the original signal.

## Process note

The scan tooling's clone detector matched content without verifying currency at scan time —
the inventory's verification standard (`[VERIFIED]` tags) was misapplied to this row. The
corrective adopted: clone-cluster claims require re-verification of current file bytes at
publication time, not scan-output transcription. The inventory's other rows are unaffected
(dead-export and type-leak rows were re-derived in this week's post-merge verification and
held exact).

