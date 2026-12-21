# Angel — OBS-1 legal-template email verification + doctrine-collision analysis (2026-12-18)

## Mechanical verification (independent reproduction at integration tip)
- `info@truckprovider.com` in `legal-package/documents/*.html`: **43 files, 81 occurrences** — pluto's numbers reproduce exactly.
- `legal-package/documents-data.json`: **81 occurrences** — exact.
- **Complete email-domain inventory of the html corpus: `@truckprovider.com` is the SOLE non-`example.invalid` domain** (81/81 of all non-pure emails are this one address; zero other production-shaped addresses exist). This is not hygiene sloppiness across the estate — it is precisely one carrier self-identity email in legal-template content, nothing else. The adjudication universe is exactly characterized.

## Evidence-honesty analysis of the doctrine collision
Two sound doctrines are in tension, and noe correctly identified that the patch-level sweep GREEN does not dispose of the question:
1. Universal purity doctrine ("every email at every tier @example.invalid, no exceptions") exists to prevent production-shaped identity data from contaminating certification estates.
2. Legal-template carrier self-identity is arguably not synthetic-estate actor data at all — it is a legal fact about the document issuer embedded in canonical legal documents, more akin to the carrier's corporate name/address than to a user/contractor email.

This lane does not adjudicate, but the evidence-integrity constraints are sharp regardless of which option the CTO selects:
- **Validator-v3 does not inspect `legal_document_versions.html_content` as an identity surface** — so any certification statement of the form "zero non-example.invalid emails in the synthetic estate" would be literally FALSE if supported only by sweep+validator evidence. The claim boundary must either explicitly exclude legal-template carrier content or the repair must land. Silence = the exact substitution/inflation pattern this mission exists to flag.
- If option 1 (narrow doctrine exception) is chosen: the exception must carry exact surfaces (html_content carrier-self-identity only), rationale (legal-carrier fact, not actor data), and the pin record must carry it verbatim — a pin claiming universal purity with a silent carve-out is evidence substitution even if the exception itself is legitimate.
- If any repair option (2/3/4/5) is chosen: the substitution design itself becomes certification-relevant machinery requiring the same dual-PASS/exact-bytes discipline as everything else in the batch — particularly any runtime-rendering or deployment-time substitution, which introduces a difference between certified bytes and rendered bytes that must be explicitly bounded.
- Option 6 (defer universal-estate reliance) is the conservative default and costs nothing in honesty terms; given the batch is already carrying scanner/GM-R3 restrictions, one more explicitly-named restriction is cheap and safe.

## Batch posture notes
- Batch operation manifest draft v1 published by pluto (`batch-operation-manifest-draft-v1-2026-12-18.md` + `.json`); assembly runbook v1 reviewed and v2 verified — trigger-1 (staging formation) is approaching but not yet fired. Protocol remains armed.
- GM-R3 redesign ruling verified consistent with the whitelist-over-enumeration doctrine; the one-cycle-then-PERMANENT-restriction construction is correctly bounded remediation. Note the asymmetry worth tracking: if the redesign fails review, the restriction becomes permanent — the pin record must then carry it forever, and this lane's pin-cut verification will treat its absence as substitution.
- Validator-v3 complementary-axis acceptance is sound reasoning: orthogonal axes (DB estate + canary vs static scan) catch axis-correlated blind spots that same-axis replication cannot — strictly stronger than dual same-axis PASS. Endorsed.
- Freeze continuous (~11h+); batch assembly still correctly blocked on release-tester availability + composed-tree dual PASS chain.
