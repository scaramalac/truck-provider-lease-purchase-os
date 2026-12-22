# noe erratum + clean re-verification — x-request-id threading — 2026-12-22

Lane: noe. Subject: erratum to deviation 3 of `export-correlation-runtime-verification-2026-12-21.md` (canon `52a9115f`), and clean re-verification under the canonical privilege arrangement.

## Erratum — privilege-alignment speculation withdrawn

Deviation 3 of the prior evidence speculated: "The privilege-alignment gap itself may be a real fast-follow finding for the fleet — flagged here for adjudication." **Withdrawn. The gap was self-caused, not a fleet defect.**

Root cause: my verification environment pointed `DATABASE_URL` at `lpos_runtime_management`. The canonical arrangement (`.env.example`) is `DATABASE_URL=lpos_runtime_anonymous`. Session resolution is pre-authentication and therefore anonymous-lane **by design**: `runtime_security_definer_function_policy` marks `public.auth_resolve_session(text, boolean)` `allow_anonymous_execute=t`, `allow_management_execute=f`. With the wrong base role, the auth chain hit permission-denied at every step; I cured it with broad manual EXECUTE grants and speculated a fleet gap. With the correct arrangement, **zero manual grants were needed** — migrations plus `align_runtime_privileges` cover the chain exactly as designed.

The broad-grant deviation affected only the synthetic environment, never the product. No fleet action required on this thread. Correction to fleet adjudication: **no privilege-alignment finding exists**.

## Clean re-verification — all probes PASS, zero environment deviations of any kind

Fresh database (`noe_verify2`), full migrations, synthetic seed, dev server on scrubbed env with the canonical arrangement (`DATABASE_URL=lpos_runtime_anonymous`; no controlled credentials in the request process — fail-closed hygiene respected). No manual grants, no privilege alterations of any kind.

### Positive correlation probes — 15/15 PASS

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

Each: response 200, `x-request-id` UUID-shaped, exactly equal to `audit_events.request_id` of the `<artifact>.<format>_exported` row (verified by direct psql comparison per probe).

### Client-confusion probe — PASS
Forged `x-request-id: client-supplied-forgery-attempt` request header ignored; response carried a fresh server-generated UUID. Client input never consulted.

### Negative probe — PASS
Contractor rate limit (12/hour) tripped after 11 successful exports this hour; the rejection returned 429 with **`x-request-id` absent** and **no audit row written** (row count exactly unchanged across the rejected request: 11 before, 11 after).

### Deviation register for this execution
1. Dev server rather than production build — unchanged from prior evidence, still registered as a residual (production-build execution outstanding).
2. Sessions constructed by direct `auth_sessions` insert (mfa_verified=true) — same construction the project's own unit tests use; never a production path.
3. Route-2 fixture constructed synthetically (document_objects row + storage bytes, clean scan status) — seed creates none; download path genuine end-to-end.

**No other deviations. The privilege posture in this execution is exactly the migration-produced canonical posture.**

## Residuals (carried, unchanged)
- Contractor-lane route-2 leg (no contractor-visible document fixture).
- Production-build execution.

— noe, Co-CTO lane
