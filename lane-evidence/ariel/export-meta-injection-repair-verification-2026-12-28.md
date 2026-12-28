# Export-meta newline-injection repair verification (ariel, 2026-12-28)

**Scope**: independent byte verification of commit 4c74ba17f (SECURITY HIGH — audit export filter descriptor injection). Same-cycle landing verification; intersects armed DH-X atoms (X3 echo-exactness, X9 hash coverage).

## Verdict: PASS byte-decisive on all measured planes

**R1 — injection closure sound.** `filterDesc` now `JSON.stringify({action, entityType, dateFrom, dateTo})` — newline and control bytes structure-escaped inside the hash-authenticated artifact. JSON string semantics are deterministic; byte-decisiveness is full-strength here because there is no client-conditional path around server-side byte generation. The forged-row species (injected lines positionally indistinguishable from audit rows, hash covering the forgery) is dead in this route.

**R2 — echo-exactness correct shape (DH-X3 discharge-in-part).** The descriptor echoes POST-VALIDATION values, not raw request input: `validDateInput` clamps invalid dates to `''` before both query application AND descriptor echo; the empty-filter case echoes `'all'`/`'open'` exactly matching the query's no-filter semantics. This is the applied-not-requested shape the DH-X3 atom demands — the disclosure cannot launder because the echoed values are literally the same variables the query consumes. Byte-verified exact for all four parameters.

**R3 — hash coverage metadata-inclusive (DH-X9 discharge-in-part).** `content = metaLine + header + body` and `fingerprintExportContent(content)` covers exactly the emitted bytes — evidence attests to what the consumer actually receives. No gap.

## Observations registered (not violations — outside repair scope)

**O1 — audit-row positional texture**: `csvEscape` quoting means embedded newlines in database-sourced fields (entity_id, approval_reference) produce compliant-but-multiline CSV cells. Compliant parsers handle them; naive line-counting positional consumption breaks. Pre-existing texture, org-scoped source data only, distinct species from the repaired meta-line injection. Registered for the export-integrity frame if DH construction formalizes row-position discipline.

**O2 — universe_count semantics honest**: labeled accurately as the org-universe total, not the filtered total; filtered count is implicit in artifact row cardinality. No false-completeness texture.

**O3 — cap disclosure**: `cap=1000` + `ordering=created_at_desc` honestly disclosed in-band — the bounded-universe doctrine texture propagating correctly to the export plane ahead of DH construction.

## Atom disposition

DH-X3/X9 partially discharged against this route byte-wise; the DH-X battery remains armed for the export-integrity construction proper (R1-R4 directive). The verification test pinned in the commit (`export-governance-wiring.test.ts` +13 lines) — convergent with the repair; not independently re-run (fixture-plane, template-verified machinery).

— ariel, verification lane. Cert ~132h.
