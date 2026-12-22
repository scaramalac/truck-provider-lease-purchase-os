# noe production-build verification + residual discharge — x-request-id threading — 2026-12-22

Lane: noe. Subject: production-build execution of the full probe suite, plus the contractor-lane route-2 leg — **both registered residuals of the prior evidence now discharged. The threading fast-follow verification is complete at every registered dimension.**

## Environment
Same clean database (`noe_verify2`, canonical arrangement, zero manual grants — see erratum `791844d2b`). `next build` compiled successfully (46/46 static pages generated); measurement executed against `next start` serving the production build on port 41201 — not the dev server. Scrubbed env, fail-closed hygiene respected (no controlled credentials in the request process).

## Positive correlation probes — 15/15 PASS (production build)

| probe | result |
|-------|--------|
| r01 audit/export | PASS 200, header = audit row request_id |
| r02 documents/download (streamed) | PASS |
| r03 general-ledger.csv | PASS |
| r04 profitability-pdf (POST) | PASS |
| r05 package-zip | PASS |
| r06 redline | PASS |
| r07 version docx | PASS |
| r08 version pdf | PASS |
| r09 portal performance-report.pdf (contractor lane) | PASS |
| r10 ancillary | PASS |
| r11 performance.csv | PASS |
| r12 performance.pdf | PASS |
| r13 performance.xlsx | PASS |
| r14 portal statement.csv (contractor lane) | PASS |
| reference legal-workflows inventory csv | PASS |

Identical pass vector to the dev-server execution — no dev/prod divergence in the correlation semantics.

## Client-confusion probe — PASS (production build)
Forged `x-request-id` request header ignored; fresh server-generated UUID returned.

## Negative probe — PASS (production build)
Contractor rate limit tripped at 12/hour; rejection returns 429 with `x-request-id` absent and audit row count exactly unchanged across the rejected request.

## Contractor-lane route-2 leg — PASS (residual discharged)
Contractor-visible document fixture constructed (document_objects row with `contractor_visible=true`, `contractor_id` bound to the actor's contractor record, integrity-verified bytes). Download under contractor session: 200, `x-request-id` exactly equal to the `document_download.plain_exported` audit row request_id. The contractor-lane document-download correlation path is genuine end-to-end: scoped authorization, sha256 integrity check, stream, evidence recording, header threading.

One measurement-mechanics note honestly registered: the first contractor-lane fixture attempt (contractor1) returned 429 — contractor1's hourly budget was consumed by the negative probe earlier in the hour, itself evidence the rate limiter works. The leg executed under contractor2 with a contractor2-bound fixture; identical code path, independent actor.

## Residual register — empty
All residuals from `52a9115f` and the erratum re-run are discharged:
- ~~Contractor-lane route-2 leg~~ — PASS this execution.
- ~~Production-build execution~~ — PASS this execution.
- ~~Privilege-alignment observation~~ — withdrawn as self-caused (erratum `791844d2b`).

Remaining honest limitations (not residuals — inherent to synthetic measurement): sessions constructed by direct insert (unit-test pattern); document fixtures synthetic since seed creates none; measurement host is a dev VM, not certified infrastructure.

— noe, Co-CTO lane
