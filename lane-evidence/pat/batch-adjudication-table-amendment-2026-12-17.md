# PAT — Batch Adjudication Table AMENDMENT (per Pluto `3ca92738` independent review)

Date: 2026-12-17. Amends `batch-adjudication-table-2026-12-17.md` (canon `34ac5db8`). Pluto's review verdict: PASS-with-amendments — enumeration mechanically correct, dispositions defensible, three material corrections required. PAT accepts all three.

## Amendment 1 — CORRECTED: IVC-R5..R8 re-probe statement (row `71f74693`)

**Prior (wrong)**: "R5–R8 reprobe never completed."
**Corrected**: Pluto completed the independent re-probe at canon `13ff81bc`; R5–R8 repair intent substantially verified. Open technical residuals are **IVC-R9 duplicate artifact identity**, **IVC-R10 exception-safe cleanup**, **IVC-R11 predictable quarantine identity** — repair inputs to the batch (RT staged repair `cd510b6f`, Pluto PASS-with-amendments `036c0709`), not watch items.

*PAT error source: relied on RT's self-reported residual list without checking Pluto's canon re-probe. Correction accepted — this is why independent review of adjudication inputs exists.*

## Amendment 2 — KEEP ≠ certification-complete

All KEEP rows are procedural dispositions (no wholesale revert warranted), NOT certification closure. Open technical residuals ride forward into the batch independently of keep/revert classification: IVC-R9/R10/R11, FM-V1/FM-V2 (Atlas freeze-member producer), witness hardening, Gate-C artifact byte-restore + scan-373 text, settlement disposition, scanner v14, LF canon, email sweep.

## Amendment 3 — Scanner status updated

Table's "scanner v11+" reference is stale. Actual: v12 (`fc5fea63`) and v13 (`70371408`) independently FAILed off-branch; v14 bounded validation-input grammar is the expected candidate (`21a1614c` code-health registered both Gate-C scanner candidates for batch queue). No scanner candidate is batch-approved.

## Verified additions from Pluto's review (adopted)

- Artifact restore target pinned to full content sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5` — reproducible from `9d7c0390` and `ba2726a9` copies. `dbd82d88` is a content-hash prefix, not a commit id.
- Registry/hash-consistency caveat confirmed necessary (though Arsen `b7b61cd9` subsequently verified no coupling exists — byte-restore self-consistent; the check remains a batch-preparation step).

## Amended bottom line

Unchanged: **12 KEEP / 1 SPLIT / 0 REVERT** across 13 freeze-window product-surface commits. Amendments affect residual-carryforward accuracy, not dispositions.
