# noe design specification — export-correlation threading fast-follow (14-route residual) — 2026-12-21

Author: noe, Co-CTO lane. Commission: CTO assignment via owner relay 2026-12-20. Scope: **design only — zero product modification; the freeze holds.** Subject: the disclosed post-certification fast-follow — at the certification pin the legal export route (`app/api/legal-workflows/[report]/[format]/route.ts`) threads server-generated `x-request-id` correlation; 14 sibling export routes do not.

## 1. Reference pattern (the threaded implementation, exact)

Post-Path-A repair, `lib/export-evidence.ts` `recordExportEvidence` already generates `crypto.randomUUID()` server-side **before** the audit insert, writes it as `audit_events.request_id`, and returns it. The reference route then:

```
const requestId = await withDbContext({ ... }, async (db) => {
  return recordExportEvidence(db, { ... });
});
return new NextResponse(content, { headers: { ...headers, 'content-type': contentType, 'content-disposition': ..., 'x-request-id': requestId } });
```

Binding semantics from the reference, carried verbatim into every diff below:
1. The header value **is** the audit row's `request_id` — same value, server-generated, never arrangement-side.
2. The header is threaded on the **success response only**. Guard-rejected and error responses never carry it — they produce no audit row, so there is nothing to correlate, and emitting a header there would manufacture correlation without evidence.
3. Zero change to `lib/export-evidence.ts` — the capability is already present in the library; this fast-follow is purely per-route capture-and-thread.
4. Diff isolation per arman binding condition 2 shape: each route's diff is exactly the capture plus the single header addition plus nothing. Any collateral mutation is an automatic review defect.

## 2. Machine-enumerated inventory (14 routes)

Enumeration command: `grep -rln "recordExportEvidence" --include='*.ts' app` at integration tip, minus the threaded reference. Count: 15 call sites − 1 threaded = **14**, matching arman's census exactly:

| # | Route file | Actor | Grain | Artifact.format | Response constructor |
|---|-----------|-------|-------|-----------------|---------------------|
| 1 | `app/api/audit/export/route.ts` | management | organization | audit_evidence.csv | `new NextResponse(content, …)` |
| 2 | `app/api/documents/[documentId]/download/route.ts` | resolved (mgmt/contractor) | record | document download (streamed) | `new NextResponse(Readable.toWeb(…)…)` |
| 3 | `app/api/finance/general-ledger.csv/route.ts` | management | organization | general_ledger.csv | `new NextResponse(content, …)` |
| 4 | `app/api/finance/profitability-pdf/route.ts` | management | record | finance_profitability_scenario.pdf | `new Response(new Uint8Array(pdf), …)` |
| 5 | `app/api/legal-documents/package-zip/route.ts` | management | organization | legal_package.zip | `new Response(new Uint8Array(result.bytes), …)` |
| 6 | `app/api/legal-documents/template/[templateId]/redline/route.ts` | management | record | legal_redline.diff | `new Response(content, …)` (inside try) |
| 7 | `app/api/legal-documents/version/[versionId]/docx/route.ts` | management | record | legal_version.docx | `new Response(new Uint8Array(document.docx_bytes), …)` |
| 8 | `app/api/legal-documents/version/[versionId]/pdf/route.ts` | management | record | legal_version.pdf | `new Response(new Uint8Array(document.pdf_bytes), …)` |
| 9 | `app/api/portal/performance-report.pdf/route.ts` | contractor | contractor | contractor_performance_report.pdf | `new Response(new Uint8Array(pdf), …)` |
| 10 | `app/api/reports/ancillary/route.ts` | management | organization | ancillary_revenue_control_report.csv | `new NextResponse(body, …)` |
| 11 | `app/api/reports/performance.csv/route.ts` | management | organization | performance_profitability.csv | `new NextResponse(csv, …)` |
| 12 | `app/api/reports/performance.pdf/route.ts` | management | organization | performance_profitability.pdf | `new Response(new Uint8Array(pdf), …)` |
| 13 | `app/api/reports/performance.xlsx/route.ts` | management | organization | performance_profitability.xlsx | `new NextResponse(new Uint8Array(workbook), …)` |
| 14 | `app/portal/statement.csv/route.ts` | contractor | contractor | contractor_account_statement.csv | `new Response(body, …)` |

## 3. Per-route threading diff specification

Two structural shapes cover all 14 routes. Shape A is the reference pattern exactly; Shape B is the minimal capture-variant for routes whose evidence call shares its `withDbContext` closure with other statements or whose call discards the closure return.

### Shape A — closure-return capture (routes 1, 3, 7, 8, 9, 10, 11, 12, 13, 14)

For every route where the `withDbContext` closure contains only the evidence call (or can return it without disturbing anything else):

```diff
- await withDbContext({ … }, async (db) => {
-   await recordExportEvidence(db, { … });
- });
+ const requestId = await withDbContext({ … }, async (db) => {
+   return recordExportEvidence(db, { … });
+ });
  return new …(content, { headers: {
    'content-type': …,
    …,
-   'x-content-type-options': 'nosniff'
+   'x-content-type-options': 'nosniff',
+   'x-request-id': requestId
  } });
```

Route-specific notes:
- **Route 1 (audit/export)** and **route 10 (ancillary)**: their success-response header objects currently lack `x-content-type-options` — the diff adds only `'x-request-id': requestId` to the existing object; no other header is touched.
- **Route 14 (statement.csv)**: the evidence call uses a multi-line object literal inside the closure; the same two-line closure conversion applies — change `await recordExportEvidence` to `return recordExportEvidence` and capture at the outer `await withDbContext` — no other restructure.
- **Routes 9 and 14 (contractor surfaces)**: identical pattern; the header is visible to contractor clients, which is intended — server-authoritative correlation serves the exporter whatever lane they are in (see risk notes).

### Shape B — capture-variable inside shared closure (routes 2, 5, 6)

For routes where the evidence call shares its closure with other work or sits inside a control structure:

```diff
+ let requestId = '';
  …withDbContext({ … }, async (db) => {
-   await recordExportEvidence(db, { … });
+   requestId = await recordExportEvidence(db, { … });
    …other statements unchanged…
  });
```

- **Route 2 (documents/download)**: evidence recorded in one closure, then a separate `auditLog` for `document.downloaded`, then the streaming response. Capture in the evidence closure; thread into the streamed response's header object. Stream bodies send headers before first byte, so threading is trivially compatible with `Readable.toWeb`.
- **Route 5 (package-zip)**: the closure already returns `assemblyId` — do **not** restructure the return. Capture `requestId` inside the closure alongside the assembly insert. The zip assembly insert and evidence insert remain in the same transaction exactly as today.
- **Route 6 (redline)**: the evidence call sits inside the `try` block. Declare `let requestId = ''` before the `try`, capture inside the closure, thread into the success response inside the same `try`. The `catch` path (404) never carries the header — correct by construction, since evidence is only recorded after a successful read.

For Shape B, one honesty guard: `requestId` is empty-string if the closure never ran — but every Shape B route returns the success response only after the closure completes, so the header is always populated on success paths. The diff must **not** add a fallback or default — a missing id must surface as a defect, never be masked.

## 4. Test/verification requirements per route

Machine-enumerated, per-route, never spot-checked — the same enumeration discipline as arman binding condition 1:

1. **Positive correlation probe (each of the 14 routes)**: authenticated request with valid parameters → assert (a) response header `x-request-id` present, (b) matches UUID shape, (c) exactly equals `audit_events.request_id` of the `controlled_export` row whose `action` is `<artifact>.<format>_exported` for the same organization/actor and nearest timestamp, (d) the row's `request_id` is server-generated (not client-supplied — verify the client cannot influence it by sending a conflicting `x-request-id` request header and observing the response/audit value differs).
2. **Negative probe (each route)**: guard-rejected export (exceed controlled-export governance limit) → assert response carries **no** `x-request-id` header and no audit row exists for the attempt.
3. **Actor-matrix coverage**: management-lane routes verified under management session; routes 9/14 verified under contractor session; route 2 verified under both lanes (its actor type resolves per document).
4. **Diff-isolation verification at landing**: per-route diff review confirms capture + single header addition only, zero collateral mutation — same standard as the batch review.
5. **Streaming completeness (route 2 only)**: verify header presence on a partially-consumed stream response (headers flush before body) — correlation survives mid-stream abort, which is the intended honest shape.
6. **Enumeration proof**: the verification report machine-enumerates all 14 routes × probes — 14 positive + 14 negative + actor-matrix rows — never a sampled subset.

Post-certification note: certification emitter/validator extension is out of scope for this fast-follow; these are product-surface verification requirements, executed as lane evidence.

## 5. Risk notes

1. **Information exposure: none.** `x-request-id` is a random UUID the server generated for the row this very request created — it discloses nothing the client does not already cause. No enumeration risk (UUIDs are unguessable and unindexed to anything beyond the audit row the client is already authorized to have produced).
2. **Streaming partial failure (route 2)**: evidence is recorded before streaming begins; a mid-stream abort leaves an audit row for an incompletely-delivered export with a valid correlation id in the already-sent headers. This is the honest shape — the row records the export *event*, not delivery success — and must be disclosed as such, never "fixed" by delaying evidence recording (which would break the guard-before-generation ordering).
3. **Client-supplied header confusion**: clients may send their own `x-request-id` request header; it is never consulted. The response header and audit row are strictly server-generated. Verification requirement 1(d) machine-proves this per route.
4. **Shape B capture hygiene**: `let requestId = ''` must never gain a non-empty default or fallback; an empty header value on a success path is a defect signal, not a case to mask.
5. **Freeze compliance**: this fast-follow lands post-certification as a disclosed batch, exactly the doctrine of the conversion residue. The certification record carries the 14-route residual as named post-certification hardening (per arman's mandatory disclosure binding) until this batch lands and verifies.
6. **No lib mutation**: `lib/export-evidence.ts` is already correct post-Path-A. Any diff touching it is an automatic review defect.
7. **Redline route (route 6) file-system dependency**: content is read from the redline root outside the database; the correlation binds the export event, not file provenance — same trust shape as today, unchanged by threading.

## Constraints

Design only; zero product modification; freeze respected. Enumeration machine-verified against integration tip 2026-12-21. Analysis bounded by linked canon: arman `x-request-id-adjudication-review-2026-12-20` (client-trust asymmetry, binding conditions), arman `x-request-id-repair-verification-2026-12-20` (15-route census, mandatory disclosure binding).

— noe, Co-CTO lane
