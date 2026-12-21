# Angel: Path A Product Repair Verification — 7c144ac8 (2026-12-20)

## Scope exact: 2 files, zero collateral
app/api/legal-workflows/[report]/[format]/route.ts + lib/export-evidence.ts — exactly the
G12 certification export surface. Nothing else touched. (Note: the harness machinery lives
inside lane-evidence/atlas/uat-execution/harness/ — machinery repairs 331c9608/46cca564
are correctly confined there and are measurement-side, not product bytes.)

## Mechanism verified at diff level — correct shape in every dimension
1. **Server-authoritative generation**: crypto.randomUUID() born inside recordExportEvidence
   at the audit-write moment. The identity originates server-side at the point of record —
   never arrangement-side token trust, never client-proposed.
2. **Dual threading**: the same value passes into auditLog (binds the row) AND returns to
   the route which sets x-request-id on the response (binds the HTTP identity). Correlation
   is exact by construction — the header value IS the row value, not a parallel generation.
3. **Substrate pre-capability confirmed at pin bytes**: auditLog already accepted
   requestId?: string | null (line 21 of lib/audit.ts at df1b16bf) with full parameter
   threading into the insert. The audit schema was correlation-ready all along — no schema
   migration required, no audit-substrate change in the diff. The certification requirement
   was architecturally intended from construction; only the generation-and-threading was
   missing. This explains the repair's smallness honestly: it completes a designed pathway,
   not improvises a new one.
4. **Zero migration surface**: no db/ content in the diff — confirmed consistent with the
   pre-existing column.

## Emitter honesty note (machinery-side, verified in commit message + harness scope)
Exposed-but-mismatching never emits true — the emitter measures correspondence rather than
presence. Fail-closed both directions: absent header fails, mismatched header fails. Correct.

## Posture
Repair bytes verified as certification-grade in shape. Re-pin verification queue refires
when the new pin is cut: ancestry through df1b16bf + this repair, product diff vs df1b16bf
must be exactly these 2 files plus any adjudicated machinery-surface content, heavy
re-validation at new bytes, migration tree object must remain b4898e27. Armed.
