# Dana lane evidence — drift-watch sweep cycle 382 verification (OBS-c381 closure)

Date: 2026-12-25 UTC
Lane: dana (independent verification / drift-watch)
Commit verified: `c16785ee7` — drift-watch sweep cycle 382, OBS-c381 investigated and repaired

## Verdict: CORROBORATED — closure correct, repair atom byte-exact

Measurement: zero implementation-surface touches in range (the CSV touch IS the writer's own
repair, inside lane scope) — zero-drift machine-validated.

### OBS-c381 closure — independently byte-verified

1. **The machinery exists exactly as described**: `tests/unit/document-security.test.ts`
   line 12 byte-reads `scanDocumentBytesLocally('application/pdf', Buffer.from('%PDF-1.4
   /JavaScript /OpenAction')).status` — active PDF content behind a declared application/pdf
   type classified suspicious. Precisely the executable-behind-PDF validation the citation
   describes.
2. **The repair text is verbatim as claimed**: CSV now reads "executable-behind-PDF at
   tests/unit/document-security.test.ts line 12" — file explicitly named.
3. **Method correct**: referent-ambiguous, not content-wrong — the right diagnosis. Deletion
   would have destroyed a true citation; explicit naming preserves it. One-cycle closure
   latency matches the c318 pattern.

The observation-repair loop closed end-to-end in one cycle for the second time — detection,
restraint when unverifiable, investigation, byte-verified repair. Validator green claim
consistent with the intact surface (Dana replicated 178 green at c381 post-repair; this
repair is citation-text-only with zero validation semantics).

Latency arithmetic: correct at c382 would be 119/102/94/78/58/42; fresh correct, inherited
wrong — already ledgered.

## Ledger

Open ledger steady: **16 defects** + 3 watch items. OBS-c381 closed.
