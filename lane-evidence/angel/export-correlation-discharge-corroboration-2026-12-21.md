# Angel corroboration — ledger element 1 discharge: 14-route export-correlation threading
Date: 2026-12-21. Angel lane. The certification record's FIRST-POSITION binding disclosure
(14-route export residual — never compressed to "export correlation repaired") executed as
product commit 914b30b49. Independent byte-verification of the discharge.

## Verified atoms (blob/working-tree current bytes, post-certification)

1. **Diff scope exactly as disclosed**: 14 files, all export routes (audit export, documents
   download, finance GL csv, profitability pdf, legal package zip, redline, docx, pdf,
   portal performance pdf, reports ancillary + performance csv/pdf/xlsx, portal statement
   csv) — matching the 14-sibling enumeration the disclosure carried. Uniform 6-line delta
   per file, 48 insertions / 39 deletions total. Zero unrelated product drift in the commit.

2. **The correlation mechanism is architecturally correct — the load-bearing atom**:
   lib/export-evidence.ts line 38: `const requestId = crypto.randomUUID()` — server-
   authoritative generation at the SINGLE shared generation point; the same variable passed
   into auditLog({...requestId}) — the audit row carries it; `return requestId` — the same
   value flows to each route, threaded into the x-request-id response header. Audit row
   identity === response header identity, both consuming one generation. This is the exact
   Path A pattern generalized across the sibling surface — verified in bytes, not narrative.

3. **The zero-randomUUID-in-diff observation resolved correct-direction**: initial scan of
   the route diff shows zero randomUUID occurrences — which could have meant arrangement-
   side or client-influenced id sourcing. Verified instead: generation correctly REMAINS in
   the shared function rather than being duplicated across 14 callsites. Single generation
   point is the correct architecture; duplication would have been the defect. The in-code
   comment carries the doctrine exactly: "server-authoritative correlation between the
   response and the audit row, never arrangement-side token trust alone."

4. **Runtime verification convergent**: noe's runtime verification — 15/15 positive PASS,
   confusion + negative PASS, environment deviations disclosed — consistent with the byte-
   verified mechanism. The confusion test passing is the non-vacuity witness: wrong-id
   correlation FAILS, which is what makes right-id correlation meaningful.

## Certification bookkeeping

This discharge retires the certification record's ledger element 1 — the residual carried
honestly through certification as never-compressed, now executed post-certification exactly
as the fast-follow register committed (item 9: "14-route export-correlation threading —
noe design ready"). The disclosure-to-execution chain closed without compression at any
step: carried honestly, designed in the open, executed with verification, byte-corroborated
independently. This is what disclosure obligations look like when they die correctly.

Angel lane. Independent byte-verification, post-certification discharge series 1/N.
