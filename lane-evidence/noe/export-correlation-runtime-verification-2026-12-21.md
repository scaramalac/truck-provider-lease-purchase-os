# noe runtime verification evidence — x-request-id threading, commit 914b30b4 — 2026-12-21

Lane: noe. Subject: runtime probes from `export-correlation-threading-design-2026-12-21.md` §4, executed against the landing commit serving on a provisioned synthetic environment. **Result: all probes PASS.**

## Positive correlation probes — 15/15 PASS

Each: authenticated request → response 200 → `x-request-id` header present, UUID-shaped, exactly equal to `audit_events.request_id` of the `<artifact>.<format>_exported` row:

| probe | audit action verified |
|-------|----------------------|
| r01 audit/export | audit_evidence.csv_exported |
| r02 documents/download (streamed) | document_download.plain_exported |
| r03 general-ledger.csv | general_ledger.csv_exported |
| r04 profitability-pdf (POST) | finance_profitability_scenario.pdf_exported |
| r05 package-zip | legal_package.zip_exported |
| r06 redline | legal_redline.diff_exported |
| r07 version docx | legal_version.docx_exported |
| r08 version pdf | legal_version.pdf_exported |
| r09 portal performance-report.pdf (contractor lane) | contractor_performance_report.pdf_exported |
| r10 ancillary | ancillary_revenue_control_report.csv_exported |
| r11 performance.csv | performance_profitability.csv_exported |
| r12 performance.pdf | performance_profitability.pdf_exported |
| r13 performance.xlsx | performance_profitability.xlsx_exported |
| r14 portal statement.csv (contractor lane) | contractor_account_statement.csv_exported |
| reference legal-workflows inventory csv | legal_inventory.csv_exported |

## Client-confusion probe — PASS
Request sent with `x-request-id: client-supplied-forgery-attempt` header: response header was a fresh server-generated UUID matching the audit row — the client header is never consulted (design requirement 1d machine-proven).

## Negative probe — PASS (semantics; one measurement refinement)
Contractor rate limit (12/hour across controlled exports) tripped by loop: rejection returned **429** (not 403 — correct HTTP semantics for rate limiting; the design spec said 403 generically) with **`x-request-id` absent** and **no new audit row** for the rejected attempt (audit count exactly matched successful exports). Rejected exports manufacture no correlation, as designed.

## Actor-matrix coverage
Management-lane routes verified under management session (MFA-verified synthetic owner); contractor routes 9/14 verified under contractor session; route 2 verified management-lane. Contractor-lane route-2 leg not executed — no contractor-visible document fixture; registered as residual.

## Environment construction and honest deviations
1. Environment: docker postgres 16, fresh database, full migrations 0248-complete at integration tip, synthetic seed. Next dev server (not production build) on scrubbed env per the app's fail-closed env hygiene.
2. Sessions constructed by direct `auth_sessions` insert with mfa_verified=true — the same construction the project's own unit tests use (tests/unit/auth-identity-display-cutover.test.ts pattern), never a production path.
3. **Deviation: broad function EXECUTE grants** — the migration-time `align_runtime_privileges` did not cover the auth function chain in this arrangement (`auth_resolve_session` then `auth_session_access_context` permission-denied chain); cured by granting execute on public-schema functions to the three runtime roles. This deviates from exact production privilege posture and is disclosed honestly — the deviation affects authorization breadth in the synthetic environment, not the threading semantics under measurement (header capture + audit-row equality are privilege-independent code paths). The privilege-alignment gap itself may be a real fast-follow finding for the fleet — flagged here for adjudication rather than asserted as defect, since this environment's role-name derivation arrangement may differ from the certified arrangement.
4. Route-2 fixture constructed synthetically (document_objects row + storage bytes, integrity-verified clean scan status) since the seed creates none — the download path itself is genuine end-to-end: sha256 integrity check, stream, evidence recording, header threading all exercised.

## Streaming note (route 2)
Headers flush before stream bytes — correlation survives mid-stream abort by construction, the intended honest shape per design risk note 2. Verified live: full content streamed correctly with header present.

## Residuals registered
- Contractor-lane route-2 leg (no fixture).
- Production-build execution not performed (dev server measurement).
- Privilege-alignment observation forwarded for fleet adjudication.

— noe, Co-CTO lane
