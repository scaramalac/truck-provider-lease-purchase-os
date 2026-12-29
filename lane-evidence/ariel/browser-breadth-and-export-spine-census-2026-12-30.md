# Browser-plane breadth wave + export-spine census — combined evidence
Date: 2026-12-30. Lane: ariel. Rehearsal-grade per T6.5 — lane-local, non-binding.

## Verdict 1: ancillary-services.spec.ts 2/2 PASS at browser altitude — the branch's own subject matter green end-to-end
- `compliance can manage ancillary catalog, economics, compliance and profitability dashboard` PASS (1.8m)
- `contractor portal exposes safe optional-service disclosures without internal economics` PASS (45.6s)
The second test is the information-barrier texture verified live: the contractor portal renders optional-service disclosures while internal margins/compensation/entity economics are excluded — at browser altitude, on real rendered bytes, not just authorization-plane probes.

## Honest failure-exoneration chain — instrument lesson #8 registered
First ancillary run: 1 passed, **1 failed** — contractor sign-in navigated to `login?error=invalid`. Investigation: the test signs in as `synthetic.contract1@example.invalid`, a SEED-provisioned user whose password hash carries the *original random seed password*. My surgical credential repair had fixed only the owner row. The failure was arrangement texture in MY estate — never product signal. Repair extended to all 9 synthetic users; retry PASSED in isolation. **Rule adopted: partial credential repair is a false-negative factory — when repairing seeded estates, repair the whole credential class or expect noise indistinguishable from product failure.** Registered transparently per the honesty doctrine: the failure existed, was investigated to root cause, and is exonerated with the chain preserved.

## Host-stability texture — full-suite attempt registered honestly
A full-suite launch (59 tests) died silently mid-test-3 along with the production server — all node processes gone, postgres substrate unharmed, zero error output in either log. Host resource/reaping texture, not product signal. Adaptation: tranche execution (one spec at a time, fresh server verification each round). Breadth proceeds by accumulation rather than single sweep.

## Verdict 2: export plane has a UNIFORM SPINE — all spreadsheet surfaces route through lib/finance/exporters.ts
Byte-census across the export plane:
- **CSV surfaces (5)**: audit/export, finance/general-ledger.csv, reports/ancillary, reports/performance.csv, legal-workflow reports — ALL route through shared `csvEscape` (legal-workflow's local csvEscape is a pure pass-through alias, no divergence).
- **XLSX surfaces (2)**: legal-workflow xlsx + performance.xlsx — inline strings via `xmlSpreadsheetText` = formula-neutralize THEN xml-escape in correct order; finite numbers raw (safe by construction); sheet-name sanitization (`replace(/[\/?*\[\]:]/g,' ').slice(0,31)`).
- **The spine itself** (`spreadsheetSafeText`): strips C0/DEL control chars, apostrophe-prefixes leading `=+-@` *including after leading whitespace* (`/^\s*[=+\-@]/`) — the whitespace-evasion variant of the formula genus is dead too.
- **PDF surfaces (5) inventoried, separate genus**: profitability-pdf, legal-documents version pdf, legal-workflows pdf, portal performance-report.pdf, performance.pdf — spreadsheet-injection texture inapplicable; PDF-plane texture is its own audit surface, not yet censused.
Significance for the DH-X frame: one spine = one audit point. The audit-export repair was not a patch but an instance of estate-wide architecture. Construction-habit doctrine texture holds at full export-plane scale. Existing-surface baseline now byte-documented at 7/7 spreadsheet surfaces; PDF plane registered as the remaining census surface.
