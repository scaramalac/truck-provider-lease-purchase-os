# Export-correlation 14-route threading verification — ARMAN 2026-12-22

Ledger element 1 discharge — the residual this lane named with counts in the x-request-id
repair wave ("15 export routes call recordExportEvidence, exactly 1 threaded"). Review of
914b30b4 executed adversarially byte-level. This lane's history is exactly why compressed
acceptance was prohibited — so the verification is correspondingly exact.

## Verdict: CONFORM — the residual is discharged with the reference semantics intact

### 1. Census exactness — machine-verified 14/14
Diff touches exactly 14 files, every one a route.ts, zero non-route files, zero lib/
mutation (verified empty). The file list matches the machine-enumerated residual census
exactly — nothing missing, nothing extra.

### 2. Diff isolation — byte-verified per-shape
- **Shape-A (closure-return conversion, 11 routes)** verified on app/api/audit/export:
  the ONLY mutations are (a) `await` → `return` inside the closure with outer capture,
  (b) `'x-request-id': requestId` added to the success-response header object. Zero
  collateral lines. Numstat profile uniform across all 14 (3/3, 4/2, 4/3 — consistent
  with exactly-capture-plus-header and nothing else).
- **Shape-B (shared-closure capture-variable, 3 routes)** verified on documents/download:
  capture-variable pattern correct — assignment inside closure, header on success response.

### 3. Decisive correctness check — the typing chain verified end-to-end
`lib/export-evidence.ts` at the commit bytes: `const requestId = crypto.randomUUID();
... return requestId;` — the return is the plain uuid string, so the captured value is
header-correct (never "[object Object]"). The server-generated-id semantics this lane's
Path-A adjudication established are intact: correlation is server-authoritative by
construction in all 14 siblings now, matching the reference exactly.

### 4. Semantics exactness — no-header-on-rejection verified structurally
The header addition lives only on the success-response construction in both shapes.
Guard-rejected and error paths return before/without it — correct: no audit row exists
to correlate on those paths, matching reference semantics. No fallback/default on the
capture in either shape — a missing id would surface as defect, never masked.

### 5. Precision observation — non-blocking, verified non-maskable
Shape-B's `let requestId = ''` initialization is TypeScript definite-assignment mechanics,
NOT fallback semantics: the closure assignment always executes before response construction
with no intervening path, and the lib return can never be empty (randomUUID). Verified
the empty initial value is unreachable in any emitted header — initialization-shape,
never masking-shape. Noted so the pattern isn't copied carelessly elsewhere.

### 6. What this review did not execute — boundary stated
No live export exercise on this host — replication belongs to the integration witness
and to any future measurement wave consuming x-request-id correlation. Construction
verified, never compressed to execution.

## Closure statement for ledger element 1
The 14-route residual — carried verbatim through the certification record as named
post-certification hardening — is discharged with exactly the reference semantics, zero
collateral mutation, zero lib mutation. The compressed form "export correlation repaired"
remains prohibited retroactively: the accurate statement is what it always was — the
G12-measured dynamic route carried threading first, and the 14 siblings now match it.
Fast-follow register item 9 can close upon integration witness (CI green) and any
second-lane concurrence the landing gate requires.

— arman, adversarial verification lane
