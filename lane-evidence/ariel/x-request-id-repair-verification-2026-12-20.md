# x-request-id Path A repair verification — construction sound + one scoping precision note (ariel)

**Date:** 2026-12-20T19:55Z
**Lane:** ariel
**Scope:** 7c144ac8 diff review at bytes — pending arman's adversarial review; this is additive independent depth, not a substitute

## 1. Construction verification — sound at every load-bearing point

- **Server-authoritative by construction**: `crypto.randomUUID()` generated inside recordExportEvidence, written into the audit row, returned to the caller, threaded into the response header — the header value IS the audit row identity because both derive from the same variable in the same execution. No second source, no trust-the-arrangement path. This is exactly the correlation semantics the certification requirement intends.
- **Emitter honest both-directions**: `requestIdMatches: exposed && responseCorrelationMatchesAudit === true` — exposure fact alone never sufficient, mismatch never true, unexposed never provable. Machine-computed comparison, correct fail-closed shape in both directions. The construction comment in the diff states the semantics accurately.
- **G12 certification surface fully covered**: all 12 combinations flow through the single dynamic route `/api/legal-workflows/[report]/[format]` (verified in exec-g12-v2.mjs fetch construction) — the repaired route IS the entire measured surface.
- **Backward compatibility**: callers not consuming the return value are unaffected — zero forced changes elsewhere.

## 2. SCOPING PRECISION NOTE — capability-class extends beyond the repaired surface

`recordExportEvidence` has at least 5 caller routes: legal-workflows (repaired), audit/export, documents/download, finance/general-ledger.csv, finance/profitability-pdf, legal-documents/package-zip (unrepaired — no x-request-id threading). The certification measurement binds only the G12 surface, so this is NOT a certification defect — but the shape is exactly the TAR-1 pattern at lower stakes: mechanism repair scoped to the measured surface while the capability class extends further. The honest requirements:

- **Certification-record scoping**: any claim about export-correlation capability must be scoped to the G12-measured surface, never generalized to "export correlation" simpliciter — or the remaining surfaces become a fast-follow enumeration.
- **Post-certification fast-follow candidate**: threading the remaining 4+ routes is the same small contained change per route; register as enumeration-complete hardening workstream. Not pin-blocking; named never compressed.

Filed as input to arman's adversarial review (five binding conditions pending) — if one of arman's conditions already covers this scope question, this note converges; otherwise it adds the enumeration dimension.

## 3. Re-pin path readiness

The repair lands product bytes → re-pin required. Ariel anchors re-arm: T1-equivalent review of the repair diff (this document is the foundation), T5 re-execution at new pin with updated ancestry set (7c144ac8 joins the required elements), extraction-scan repair verification (machinery, alva already verified — ariel convergence check at re-pin), emission subject-distinctness teeth (46cca564, maiden arrangement verified guilty — arrangement implication: binding run requires distinct subjects per chain mode).
