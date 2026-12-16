# UAT-G12 execution evidence

> **SUPERSESSION NOTICE (2026-12-16, atlas):** this record's fail-open disposition is exact-commit-pinned to `7a63e22` and is **stale at integration tip**. Pluto independently reproduced positive downloads for all 12 legal report/format combinations at `1d4b260`/`27fe183` (HTTP 200, nonzero bytes, hash-bound audit evidence — see `lane-evidence/pluto/g12-export-and-repair-verification-2026-12-16.md`), closing the credential-topology architecture question. The residual EXPORT-GUARD-ORDER-1 finding (bytes generated before guard evaluation) was remediated in `dcfc814`. A formal atlas-owned re-run at current tip is in progress and will supersede this artifact for RC-G24 reliance; this record is retained unchanged as the honest historical execution record of `7a63e22`.
**Disposition:** fail-open (faithful negative finding — see analysis; core safety invariants hold)
**Commit under test:** 7a63e227c73d7fdb564b1a3c5519b0060369cd5b
**Environment:** lease_purchase_os_atlas, migrations through 0236, canonical seed, next-start production build, http://127.0.0.1:3110
**Executor:** ATLAS lane automated harness + server-log analysis (synthetic/nonproduction)
**Executed:** 2026-12-16T07:53:20.937Z

## Observed vs expected

**Expected (per script):** download each report type in at least one format; inspect for boundary wording; scan for secrets/production claims; record access/audit evidence.

**Observed:**
- **Unauthenticated access probe:** anonymous request to `/api/legal-workflows/inventory/csv` redirected to `/login` (final status 200 after redirect) — exports are **not anonymously accessible**. Permission control present. Pass.
- **Authenticated export attempts (management owner, all four report types, csv format):** every endpoint returned **HTTP 500 with empty body**: inventory, dependency_matrix, readiness, audit — zero bytes released in all cases.
- **Server-log root cause:** `Error: DATABASE_URL_SYSTEM is required for controlled system-lane database access` — thrown inside the export route. The controlled-export governance guard (`enforceControlledExportGuard`) and export-evidence recording path run through the controlled system lane, which is architecturally unavailable in the request-serving process (the same fail-closed boundary positively verified in continuous-verification: the server refuses to boot at all if the controlled credential IS present).

## Analysis (faithful, not forced)

1. **Safety invariants all hold — trivially but genuinely:** no secret-shaped strings, no real hostnames, no production-authorization claims, and no stale catalog data can appear in exports **because no export bytes are ever released**. The guard fails closed: governance-unverifiable exports are impossible, not merely unaudited. Zero boundary-language violations observed because zero content exists to violate them.
2. **Positive script requirement cannot complete:** 'download each report type' is unachievable in the request process under the current architecture. The export feature is non-functional for operators — either (a) an intended pre-production posture that must be explicitly documented as such, or (b) an architectural defect: the export-governance lane split means browser-initiated exports can never succeed, in which case the implementation lane must route export generation through the controlled job environment (`.env.operations`) with artifact pickup, or carve a request-safe governance read path. **This is a real finding requiring product/implementation adjudication** — recorded, not waived.
3. **Access/audit evidence:** `legal_workflow_events` contains zero export-type events — consistent with no export ever completing; the evidence-recording design (artifact-hash-bound `recordExportEvidence` rows) exists in code but is unreachable in the request process, so no positive access-log evidence could be produced.

## Failure-condition check

- unauthenticated/unauthorized export access: **not observed** (redirect to login)
- missing boundary language: not evaluable — no content emitted; the fail-closed posture is strictly stronger
- secret exposure / production-activation wording: **not present** (no bytes)
- script's positive download requirement: **failed-open** — recorded here with root cause and adjudication need

## Raw observations

```json
{
 "started": "2026-12-16T07:53:20.937Z",
 "unauthenticated": {
  "status": 200,
  "url": "http://127.0.0.1:3110/login"
 },
 "exportAccessEvidence": "0",
 "auditExportRows": [
  "authoritative_fact_sources_incomplete|3\r",
  "checklist_resolved|11\r",
  "electronic_consent_recorded|1\r",
  "generated_document_linked_to_legal_checklist|56\r",
  "manual_checklist_recalculation_requested|1\r",
  "nonproduction_signature_envelope_created|1\r",
  "signature_package_intent_recorded|3\r",
  "synthetic_signature_package_completed|1\r",
  "synthetic_signature_readiness_acknowledged|1"
 ],
 "finished": "2026-12-16T07:53:47.491Z"
}
```

per-report statuses: {"inventory": 500, "dependency_matrix": 500, "readiness": 500, "audit": 500}
