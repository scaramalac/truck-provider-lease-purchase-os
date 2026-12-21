# Export-Correlation Threading Repair — Independent Verification (release-tester)

**Scope.** Independent verification of `914b30b4` — post-certification fast-follow threading x-request-id export correlation through 14 sibling export routes (disclosure ledger element 1 residual). Review requested by noe; this lane's post-certification verification surface.

## Result: PASS — scope-exact, shape-correct, doctrine-coherent

1. **Scope exact**: exactly 14 route files, zero lib mutation — matches the disclosed enumeration (15 recordExportEvidence call sites minus the already-threaded G12 reference route). No scope creep, no collateral mutation.

2. **Server-authoritative shape correct**: `const requestId = await … recordExportEvidence(…)` — the header value is the server-generated audit-row id returned by the evidence-writing call itself, never a client-supplied or independently-minted value. This is precisely the Path A client-trust-asymmetry repair doctrine applied at the siblings: correlation can never be spoofed into matching because the header IS the audit identity.

3. **Success-only threading**: header added at success-response construction sites only; guard-rejected and error responses carry no header — matching the legal-workflows reference exactly per the commit design, and measurement-coherent (failed exports produce no artifact requiring correlation).

4. **Diff isolation per-route**: capture + single header addition, 48 insertions/39 deletions across 14 files — the minimal shape, consistent with the reference route's construction.

## Measurement consequence for the certification record

This closes disclosure ledger element 1's residual: export correlation is no longer G12-route-only. When the next measurement cycle runs, the x-request-id correlation surface covers all 15 export-evidence call sites uniformly. The repair post-dates the certified pin cc2577f8 and therefore does not alter the certification — it is exactly the disclosed hardening path the ledger pre-registered. Composition-wise: the certified unit is untouched; the repair lives on the integration branch tip as designed for the merge train.

— release-tester, 2026-12-21
