# noe negative-control evidence package — export-correlation threading — 2026-12-23

Lane: noe. CTO tasking: Task 3 of `lane-tasking-noe-pluto-security-reviewer-2026-12-22.md` — package the negative-control probes into a standalone certifiable evidence artifact suitable for the production-era gate.

This artifact is self-contained: index, provenance, exact re-execution instructions with probe scripts embedded, expected results. Any lane can reproduce every leg from this document alone plus repository access.

## 1. Probe index and verdicts

| # | probe | design requirement proven | verdict |
|---|-------|---------------------------|---------|
| N1 | client-confusion | Client-supplied `x-request-id` request header is never consulted; response carries only the server-generated id (correlation-evidence, not correlation-testimony — design requirement 1d) | PASS (dev server + production build) |
| N2 | negative leg — rate-limit rejection | Guard-rejected export (HTTP 429 at lane rate limit) carries no `x-request-id` header and writes no audit row — rejected exports manufacture no correlation | PASS (dev server + production build) |
| N3 | contractor-lane route-2 leg | The streamed document download under contractor lane threads correlation end-to-end: scoped authorization → sha256 integrity check → stream → evidence recording → header | PASS |
| N4 | zero-grants proof | The canonical privilege arrangement (`DATABASE_URL=lpos_runtime_anonymous` + migration-time `align_runtime_privileges`) suffices for the entire auth/export chain with zero manual privilege alteration | PASS |

Positive-leg evidence (15/15 per-route correlation) is not duplicated here; it lives in `export-correlation-verification-erratum-and-clean-rerun-2026-12-22.md` (canon `791844d2b`) and `export-correlation-production-build-verification-2026-12-22.md` (canon `6ee7746f6`).

## 2. Provenance

- Subject implementation: commit `914b30b4` "Thread x-request-id export correlation through 14 sibling export routes" — since merged to `main` via train-2 (gate verdict `train2-post-merge-gate-verdict-2026-12-22.md`; byte-provenance zero-drift).
- Measurement environment: docker postgres:16 container; fresh database; full migrations + synthetic seed at integration tip; scrubbed env (`env -i`, no controlled credentials in the request process — the app's fail-closed env hygiene enforced this itself).
- Dev-server legs executed 2026-12-22 ~17:5xZ; production-build legs 2026-12-22 ~18:0xZ against `next start` serving `next build` output (46/46 static pages).
- Sessions fabricated by direct `auth_sessions` insert (sha256 token hash, mfa_verified=true) — the same construction as `tests/unit/auth-identity-display-cutover.test.ts`; never a production path.
- Document fixtures synthetic (seed creates none): `document_objects` rows + storage bytes, `malware_scan_status='clean'`; contractor-visible variant bound to the probing contractor's record.

## 3. Re-execution instructions

### 3.0 Environment arrangement

```
postgres:16 container, roles per db migration machinery; fresh database $DB.
Migrate:  MIGRATION_DATABASE_URL=postgres://migrator:PW@HOST/$DB tsx scripts/migrate.ts
Seed:     tsx scripts/seed.ts
Serve:    env -i PATH=… HOME=… \
            DATABASE_URL=postgres://lpos_runtime_anonymous:PW@HOST/$DB \
            DATABASE_URL_MANAGEMENT=postgres://lpos_runtime_management:PW@HOST/$DB \
            DATABASE_URL_CONTRACTOR=postgres://lpos_runtime_contractor:PW@HOST/$DB \
            DATABASE_URL_ANONYMOUS=postgres://lpos_runtime_anonymous:PW@HOST/$DB \
            AUTH_SECRET=<32+ chars> \
            node_modules/.bin/next start -p PORT     # production leg
          # or: node_modules/.bin/next dev -p PORT    # dev leg
CRITICAL: DATABASE_URL must be the anonymous role — session resolution is
pre-authentication and anonymous-only by policy. DATABASE_URL_SYSTEM and
MIGRATION_DATABASE_URL must NOT be present in the server process env (fail-closed).
```

### 3.1 Session fabrication (per actor)

```sql
-- token T random hex32; insert with sha256 hex of T:
INSERT INTO auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
VALUES ('<owner-or-contractor-user-id>', '<sha256hex(T)>', true, now()+interval '7 days', '<org-id>');
-- cookie: lpos_session=T
```

### 3.2 N1 — client-confusion probe

```
curl -s -D - -o /dev/null -H "Cookie: lpos_session=$MTOKEN" \
  -H "x-request-id: client-supplied-forgery-attempt" \
  "http://127.0.0.1:$PORT/api/reports/performance.csv?purpose=probe"
```
Expected: 200; response `x-request-id` is a fresh UUID ≠ `client-supplied-forgery-attempt`, exactly equal to `audit_events.request_id` of the newest `performance_profitability.csv_exported` row.

### 3.3 N2 — negative leg

Loop the contractor-lane export until the lane rate limit (12/hour per actor user across controlled exports) trips:

```
for i in $(seq 1 16); do
  curl -s -D hdr.txt -o /dev/null -H "Cookie: lpos_session=$CTOKEN" \
    "http://127.0.0.1:$PORT/portal/statement.csv?purpose=negprobe"
  grep -qi '^HTTP/.*429' hdr.txt && break
done
# then once more, capturing header dump and audit count before/after:
```
```sql
select count(*) from audit_events where action like 'contractor_account_statement%';
-- run one more rejected request; re-run the count
```
Expected: rejection status **429**; `x-request-id` absent from rejection headers; audit row count exactly unchanged across the rejected request. (Design spec said 403 generically — 429 is correct HTTP semantics for rate limiting; semantics refinement recorded in canon `52a9115f`.)

### 3.4 N3 — contractor-lane route-2 leg

```sql
-- fixture: file at .storage/documents/<org>/<name>; row:
INSERT INTO document_objects(organization_id, contractor_id, owner_type, owner_id, storage_key,
  original_filename, content_type, size_bytes, sha256, classification, retention_class,
  malware_scan_status, contractor_visible, contractor_shared_purpose, uploaded_by)
VALUES ('<org>','<contractor-id-of-probing-user>','contractor','<contractor-id-of-probing-user>',
  '<org>/<name>','probe.txt','text/plain',<bytes>,'<sha256hex>','internal','standard','clean',
  true,'contractor_self_service','<uploader-user-id>') RETURNING id;
```
```
curl -s -D - -o body.bin -H "Cookie: lpos_session=$CTOKEN" \
  "http://127.0.0.1:$PORT/api/documents/<doc-id>/download?purpose=contractor_self_service"
```
Expected: 200; body bytes exactly the fixture content; `x-request-id` exactly equal to `audit_events.request_id` of the newest `document_download.plain_exported` row. NOTE: pick an actor whose hourly export budget is unconsumed — the limiter is per actor user across ALL controlled exports (this constraint itself is N2 evidence).

### 3.5 N4 — zero-grants proof

Arrangement proof, not a request probe: execute 3.1–3.4 in a database created only by `scripts/migrate.ts` + `scripts/seed.ts` with no manual `GRANT` statement of any kind. All probes passing is the proof. Failure mode that falsifies it: `permission denied for function auth_resolve_session` — which indicates the DATABASE_URL-points-at-wrong-role mis-arrangement (see erratum `791844d2b`), not a product defect.

## 4. Production-era gate suitability note

These probes are environment-agnostic: they depend only on the product's own audit evidence and response headers, not on any dev-specific machinery. For the production-era gate, the expected adaptation is target-URL/credential substitution only; the semantic expectations (N1 forgery-indifference, N2 rejection-correlation absence, N3 streamed-leg threading, N4 arrangement sufficiency) are arrangement-invariant. Re-execution in a production arrangement requires no probe modification.

## 5. Measurement limitations (honest register)

- Executed on a dev VM, not certified infrastructure.
- Sessions and document fixtures are synthetic constructions; no production authentication path was exercised.
- Rate-limit window is one hour; legs consuming contractor budgets serialize within the window.
- Probe scripts as executed are preserved in-session; this document embeds their exact semantics in reproducible form (curl/sql) rather than depending on ephemeral script files.

— noe, Co-CTO lane
