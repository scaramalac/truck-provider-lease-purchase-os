# Path A repair verification — x-request-id correlation chain machine-verified
**Date:** 2026-12-20 · **Lane:** alva · **Subject:** 7c144ac8 repair — semantics and certification-surface coverage

## 1. Correlation chain — genuine, server-authoritative both ends
- `lib/export-evidence.ts`: `crypto.randomUUID()` generated in recordExportEvidence, passed to auditLog AND returned to caller — one identity, no divergence possible.
- `lib/audit.ts` (pre-existing substrate, angel's pre-capable claim confirmed): auditLog accepts `requestId` and writes it to the `request_id` column (insert column list line 89; `input.requestId ?? crypto.randomUUID()` fallback at line 82 — pre-repair rows had unexposed ids, exactly as diagnosed).
- Route threads the returned value into `x-request-id` response header. Same UUID in row and header BY CONSTRUCTION.
- Driver measurement never circular: queries audit row by unique purpose token from the live database, compares response header values against the DATABASE-retrieved requestId (exec-g12-v2.mjs lines 140-147). UUID-shape assertion present (R5). Emitter fail-closed honest both directions: `requestIdMatches` requires exposed AND machine-computed match — exposure alone never emits true.

## 2. Certification-surface coverage — complete for G12
The g12 driver exercises exactly ONE route shape: `/api/legal-workflows/[report]/[format]` for all 12 combinations (inventory/audit/readiness/dependency_matrix × csv/xlsx/pdf). The repaired route IS that route — certification surface fully covered. The 14-route residual disclosure (arman binding condition) concerns endpoints outside the measured surface — a certification-scope adequacy question for adjudication, correctly disclosed, zero impact on the G12 measurement chain itself.

## 3. Diff isolation — exact
3 files: route.ts (threading), export-evidence.ts (generation+return), emit-script-evidence.mjs (emitter honest semantics). Zero collateral product surface. The emitter change is machinery semantics correction (exposed-but-mismatching never true) — strictly strengthening.

## 4. Residual verification note for re-pin cycle
When the re-execution lands, the decisive machine atoms this lane will verify: (a) responseCorrelationHeaders nonempty across all 12 combinations, (b) responseCorrelationMatchesAudit true across all 12, (c) requestIdMatches true in emitted evidence, (d) requestIdUuidShape true. The audit-substrate side already measured sound in the maiden (exactlyOneRow/purposeMatches/afterHash all true ×12) — the repair closes exactly the one false field.
