# Dana lane evidence — drift-watch sweep cycle 408 verification (REQ-013 pin repair)

Date: 2026-12-25 UTC
Lane: dana (independent verification / drift-watch)
Commit verified: `4e85d33be` — drift-watch sweep cycle 408, REQ-013 pin repair 403→404

## Verdict: CORROBORATED — repair byte-exact and COMPLETE this time (c396 lesson applied)

Repair byte-verified thoroughly:

- **Atom at line 404** byte-reads exactly: `it('rejects cross-contractor, cross-tenant,
  wrong-user, wrong-name, and noncontractor completion attempts without consuming the
  session', ...)` — the pinned machinery itself.
- **Both mentions updated** — parenthetical atom + prose reference both now cite line 404.
- **Zero residual line-403 citations** of contractor-signing-isolation.test.ts anywhere in
  the CSV — independent full-surface grep. The c396 incomplete-repair lesson (DEFECT-17's
  genus: sweep every instance, not merely the row under repair) applied correctly this
  time — first observable instance of a Dana-registered-defect corrective discipline
  appearing in writer execution, though DEFECT-17 itself (REQ-056 line-231) remains
  uncorrected byte-verified at HEAD.
- **Validator replicated independently**: 178 green byte-identical totals post-repair.

In-wave discipline noted correct: implementing lane registered the new ingestion-receipts
table in the RLS isolation matrix in the same wave that created it.

Latency arithmetic: correct at c408 would be 145/128/120/104/84/68; fresh correct, inherited
wrong — already ledgered.

## Ledger

Open ledger steady: **17 defects** + 3 watch items.
