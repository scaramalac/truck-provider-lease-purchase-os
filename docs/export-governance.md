# Controlled-Export Governance Boundary

Machine-enforced anti-exfiltration doctrine for every export of controlled
data leaving the application as a downloadable artifact.

## What is inside the regime

A route is a **controlled export** when it responds with a
`content-disposition: attachment` — bytes assembled for removal from
organizational control. The boundary is enumerated mechanically, not by
intention: `tests/unit/export-governance-wiring.test.ts` walks every
`app/**/route.ts` source, and any attachment-serving route absent from the
controlled inventory fails the suite. A new export route cannot ship without
enforcement, and a controlled route cannot drop enforcement, without a
machine-visible failure.

Inline rendering (HTML previews, application UI responses without attachment
disposition) is application display, not export, and sits outside this
regime.

## Controlled routes and grains

| Route | Grain | Lane |
|---|---|---|
| `GET /portal/statement.csv` | contractor | contractor self-service settlement statement |
| `GET /api/portal/performance-report.pdf` | contractor | contractor self-service performance report |
| `GET /api/finance/general-ledger.csv` | organization | management bulk |
| `GET /api/audit/export` | organization | management bulk |
| `GET /api/reports/ancillary` | organization | management bulk |
| `GET /api/reports/performance.csv` `.pdf` `.xlsx` | organization | management bulk |
| `GET /api/legal-workflows/[report]/[format]` | organization | management bulk |
| `GET /api/legal-documents/package-zip` | organization | management bulk legal package |
| `POST /api/finance/profitability-pdf` | record | management single-scenario artifact |
| `GET /api/documents/[documentId]/download` | record | single document artifact (either lane) |
| `GET /api/legal-documents/version/[versionId]/pdf` `/docx` | record | single legal-version artifact |
| `GET /api/legal-documents/template/[templateId]/redline` | record | single redline diff artifact |

Grain mapping doctrine:

- **Bulk exports** spanning the organization bind `organization` grain.
- **Contractor-facing self-service exports** bind `contractor` grain.
- **Single-artifact downloads** (one document, one version, one scenario, one
  diff) bind `record` grain with `rowCount` 1 — including when the requesting
  actor is management, because the exfiltration scope is one record.
- Document downloads resolve the actor lane dynamically: contractor actors
  are guarded and evidenced as contractor, management actors as management.

Single legal-version downloads are governed at record grain *because* the
package-zip is governed at organization grain: the zip carries exactly those
artifact bytes in bulk, so ungoverned individual downloads would bypass the
boundary member-by-member.

## Enforcement ordering

Ordering is machine-pinned in every controlled route:

1. **Guard before disclosure** — `enforceControlledExportGuard` evaluates
   `grain_forbidden → scope_exceeded → rate_limited` in that order and the
   rejection response returns before any evidence write or response bytes.
2. **Evidence before response** — `recordExportEvidence` writes the
   `controlled_export` audit event (actor, grain, purpose, row count, byte
   length, artifact hash) strictly before response bytes leave.
3. **Rejection records nothing** — a rejected export produces no evidence
   event, no assembly or package state, and no disclosure; only successful
   exports count against rate limits.

## Rate and scope constraints

Per-role rate limits count `controlled_export` evidence events inside the
organization over the trailing window: management 60/hour, contractor
12/hour. The count executes through the governed SECURITY DEFINER function
`controlled_export_rate_count_scoped` (migration 0237) on the actor's own
request-runtime credential — never the system context, which production-like
request serving deliberately does not carry. The function derives the actor
class from the registered runtime role (caller input cannot forge it), pins
the counted actor to the transaction user context, validates transaction
organization scope fail-closed, bounds the window, and returns cardinality
only — no rows, event content, or chain material. Contractors are denied
audit-history SELECT by migration 0036 policy, so this governed function is
the only architecture that enforces both lanes uniformly without breaching
the credential trust-lane boundary. Per-role row caps by grain forbid
contractor organization-grain exports entirely and bound management scope.
Guards fail closed with 429 (rate) or 403 (grain/scope) before bytes leave.

## Content fingerprint binding

Every evidence event binds `artifactHash` — the sha256 of the exact exported
bytes — so the evidence chain can later prove precisely which content left
organizational control. For artifacts whose integrity hash already exists
(document objects, package assemblies), the pre-computed hash is exactly the
fingerprint of the same bytes; all other surfaces fingerprint the response
bytes directly. Export purpose is sanitized through `exportPurpose` with a
lane-appropriate fallback and is never freeform-attested.

## Wiring pins

`tests/unit/export-governance-wiring.test.ts` pins, per controlled route:
guard/evidence/purpose/artifact-hash references, guard-before-evidence
ordering, rejection-before-evidence ordering, the adjudicated grain literal
and no other, exact set equality between the attachment-serving route
enumeration and the controlled inventory (the negative control), coverage of
every controlled request path in the rate-count inventory registration, and
a vacuity control proving the assertions engage.
