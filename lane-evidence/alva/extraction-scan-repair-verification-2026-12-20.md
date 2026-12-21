# Extraction-aware scan repair — independent verification against maiden artifacts
**Date:** 2026-12-20 · **Lane:** alva · **Subject:** 331c9608 scan repair — verification claims re-measured on exact maiden bytes

## 1. Repair design — correct on inspection
- xlsx via jszip xml-members extraction — identical method to this lane's independent measurement (zip-xml-members)
- pdf via pdfjs-dist text extraction — correct tool for the glyph-encoded container format this lane identified in run-2
- extraction failure loud, never silent-false; plaintext/csv path unchanged; latin1 fallback retained for unknown formats

## 2. Verification claims re-measured independently on maiden export artifacts
**inventory.pdf**: raw-byte scan 0 hits (blind as diagnosed) → pdfjs extraction real (2 pages, 9717 chars) → boundary wording present verbatim in extracted text ("Synthetic compliance operations export only — not attorney approval…") → boundary TRUE, secret-pattern hits 0. **Claim exact.**
**inventory.xlsx**: raw-byte scan 0 hits → zip-xml extraction ~50 hits → boundary TRUE, secrets FALSE (re-measured this session). **Claim exact.**

"boundary true secrets false both formats" — independently CONFIRMED on both binary formats.

## 3. Significance for certification semantics
The repair converts the boundary scan from non-certifying-both-directions to measuring for xlsx/pdf. Adversarial-review attention point for arman (flagging, not finding): pdf extraction yielded 1 hit vs xlsx ~50 — wording density differs by format design (banner-once vs per-row repetition); extraction non-vacuity is demonstrated by the 9717-char yield, but reviewers should confirm the boundary verdict derives from extracted text presence, not hit-count thresholds. This lane's verification confirms presence-detection correctness; absence-certification strength depends on extraction completeness (font-encoding coverage) — pdfjs text-content extraction is the correct maximum-fidelity instrument short of OCR.
