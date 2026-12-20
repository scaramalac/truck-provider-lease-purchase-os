# Technical writer lane evidence — P10-036 export reporting dedup repair

Date: 2026-12-20
Lane: technical-writer
Cycle: 131 (P10 queue, row 36 of 48)

## Repair — P10-036 CSV/XLSX/PDF reporting

Machine-verified facts: all four export endpoints exist; access logs written at request time (csv
route:13, portal pdf route:11); browser regression exercises all three management endpoints with
status-200 plus body-length floor assertions (analytics spec lines 83-87); export byte structural
validity unit-pinned (escaped CSV, XLSX byte structure). Honest limit exacted: figure-level content
correctness not adversarially pinned beyond structural validity. Classification unchanged:
Implemented but not independently verified. Remaining P10 duplication count: 12.

## Canon — run-3 G12 root-cause addendum

`run3-maiden-findings-addendum-g12-rootcause` read this cycle: run-3 finding triage continues with
root-cause analysis. Certification critical path in active defect-disposition.

## Validation

vitest traceability 27/27; validator totals unchanged; 1 insertion/1 deletion diff.
