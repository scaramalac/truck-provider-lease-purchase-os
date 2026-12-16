# EXPORT-GUARD-ORDER-1 remediation blueprint

**Date:** 2026-12-16
**Verified drafting tip:** `350186ac118a1838250e4b45b1bb36c219750c77` (`350186a`)
**Publication-base tip:** `0a1bb8520eb0386b01cdb2855abe53c847f85556` (`0a1bb85`)
**Scope:** read-only remediation blueprint and scan spot-check. No application, test, migration, scanner, deployment, production, or shared mutable-state change is proposed or made here.

**Publication-state note:** while this blueprint was being prepared, `dcfc814`/`04af565` and then `0a1bb85` landed narrow byte-generation reordering across all 11 generated-artifact routes. At `0a1bb85`, generated CSV/XLSX/PDF/ZIP byte construction is post-guard on those routes, but package-zip still selects artifact bytea columns before guard, profitability still performs expensive scenario calculation before guard, row retrieval remains pre-guard on row-report routes, and performance access-log writes remain pre-guard. Four additional stored-byte/file/object routes still read artifact bytes before guard. The table below is updated to `0a1bb85`; it is not a stale critique of the already-closed narrow generated-byte sweep.

## Verdict

At the verified drafting tip `350186a`, all 15 controlled-export routes in the machine-pinned inventory performed some artifact-producing or artifact-byte-reading work before `enforceControlledExportGuard`. At publication base `0a1bb85`, the narrow generated-byte construction ordering has been moved after guard for the 11 generated-artifact routes, but the complete controlled-export surface is not closed under the stronger generate/read resource-cost standard: package-zip plus four stored-byte routes still materialize/read artifact bytes before guard, and most row-report routes still perform non-planning data retrieval or export-related side effects before admission.

The literal invariant in `lib/export-governance.ts` — “a rejected export is never generated” — cannot be fully satisfied as a resource-cost invariant by the current one-shot guard interface when exact row-count scope depends on data that has not yet been read. The smallest consistent correction is still a two-phase guard: cheap exact cardinality/metadata planning, pre-generation admission, expensive generation/byte retrieval, exact final scope verification, then hash-bound evidence and disclosure.

## Current route classification

Legend:

- **A** = full generated artifact bytes exist before guard at `0a1bb85`; no route remains in this narrow class after `0a1bb85`.
- **B** = stored artifact/object/file bytes are read before guard at `0a1bb85`.
- **C** = additional export-related database side effect occurs before guard.
- **P** = partially reordered by `dcfc814`/`04af565`/`0a1bb85`: byte serialization/generation is now after guard, but row retrieval, bytea reads, CPU work, or marked side effects still occur before guard.
- **D1** = remediate by exact count/cardinality plan, preflight, then row retrieval/generation.
- **F1** = remediate by immediate fixed-record preflight before CPU/byte generation.
- **F2** = remediate by metadata authorization, preflight, then object integrity read/stream.
- **F3** = remediate by metadata-only legal-version authorization, preflight, then byte-column read.
- **F4** = remediate by path/slug validation and preflight before file read.

| Route | Controlled-export surface state at `0a1bb85` | Class | Minimum remediation shape |
|---|---|---:|---|
| `GET /portal/statement.csv` | Three settlement/escrow/payment row queries and row-array construction before guard; CSV serialization moved after guard by `04af565` | P | D1. Plan exact sum of the three source counts; preflight; query rows and serialize only after admission. |
| `GET /api/finance/general-ledger.csv` | Journal-line query up to 5000 rows before guard; CSV serialization moved after guard by `0a1bb85` | P | D1. Count the same filtered join shape with the same 5000-row output bound; preflight; then retrieve/serialize. |
| `GET /api/audit/export` | Filtered audit query up to 1000 rows before guard; CSV serialization moved after guard by `0a1bb85` | P | D1. Count the same filtered output shape including the 1000-row limit; preflight; then retrieve/serialize. |
| `GET /api/reports/ancillary` | Two aggregate queries and row-matrix construction before guard; CSV serialization moved after guard by `0a1bb85` | P | D1. Count service-output rows plus entity-output rows while preserving the current physical row-count formula unless CTO separately adjudicates row-count semantics; preflight; then aggregate/serialize. |
| `GET /api/legal-workflows/[report]/[format]` | Report rows are queried before guard; CSV/XLSX/PDF generation moved after guard by `dcfc814` | P | D1. Add report-specific count planners mirroring inventory/dependency/readiness/audit queries, including audit's 5000-row limit; preflight; then retrieve rows and generate the selected format. |
| `POST /api/finance/profitability-pdf` | Scenario calculation occurs before guard; PDF generation moved after guard by `0a1bb85` | P | F1. Validate the bounded request body, then preflight fixed record grain (`rowCount: 1`) before financial calculation/PDF generation. |
| `GET /api/reports/performance.csv` | Performance access-log insert and row query before guard; CSV serialization moved after guard by `04af565` | P+C | D1. Plan exact latest-snapshot output cardinality; preflight; then insert any desired access log, query rows, and serialize. |
| `GET /api/reports/performance.pdf` | Performance access-log insert and row query before guard; PDF generation moved after guard by `04af565` | P+C | D1. Same planner as performance CSV; preflight before access-log write, row retrieval, and PDF generation. |
| `GET /api/reports/performance.xlsx` | Performance access-log insert and row query before guard; workbook generation moved after guard by `04af565` | P+C | D1. Same planner as performance CSV; preflight before access-log write, row retrieval, and workbook generation. |
| `GET /api/portal/performance-report.pdf` | Contractor access-log insert and snapshot/metric queries before guard; PDF generation moved after guard by `0a1bb85` | P+C | D1. Plan `metric count + current-snapshot presence` exactly; preflight before access-log write, data retrieval, and PDF generation. |
| `GET /api/legal-documents/package-zip` | All current version byte columns (`html_content`, `docx_bytes`, `pdf_bytes`) are still selected/read before guard; ZIP assembly/hash moved after guard by `0a1bb85` | B+P | D1. Count current legal document versions metadata-only; preflight; then read byte columns/assemble/hash. The assembly comment is now true for ZIP generation but remains silent about the pre-guard bytea read. |
| `GET /api/documents/[documentId]/download` | `hashDocumentObject` streams and hashes the full object before guard; response streaming starts only after guard | B | F2. Keep metadata authorization first, preflight fixed record grain, then perform the pre-disclosure integrity hash and stream. Include `size_bytes` in authorized metadata so evidence can bind byte length as well as hash. |
| `GET /api/legal-documents/version/[versionId]/pdf` | `getAuthorizedLegalVersion` reads `html_content`, `docx_bytes`, and `pdf_bytes` before guard | B | F3. Use metadata-only authorization/select first; preflight fixed record grain; then read only `pdf_bytes` and fingerprint exact bytes. |
| `GET /api/legal-documents/version/[versionId]/docx` | `getAuthorizedLegalVersion` reads `html_content`, `docx_bytes`, and nullable `pdf_bytes` before guard | B | F3. Use metadata-only authorization/select first; preflight fixed record grain; then read only `docx_bytes` and fingerprint exact bytes. |
| `GET /api/legal-documents/template/[templateId]/redline` | Redline diff file is fully read before guard | B | F4. Validate organization-scoped slug and constrained path first, preflight fixed record grain, then read the diff file. |

No route currently releases response bytes or writes controlled-export evidence before guard rejection. The defect is resource cost and invariant conformance, not a proven pre-guard disclosure or evidence-ordering bypass. The performance routes additionally write access-log rows before guard; those are not controlled-export evidence rows, but they are still pre-admission mutable side effects and should be explicitly adjudicated rather than overlooked.

## Recommended smallest interface change

Do not introduce controlled credentials, a systemDB request path, or an asynchronous job system for the minimum fix. Split the guard into explicit admission and completion phases while retaining the existing governed count mechanism.

### 1. Scope evaluation becomes pure and separate

```ts
export function evaluateControlledExportScope(input: {
  actorType: ControlledExportActorType;
  grain: ControlledExportGrain;
  rowCount: number;
}): ControlledExportGuardDecision
```

This owns grain legality, non-negative integer validation, and row-cap enforcement. It performs no I/O.

### 2. Admission preflight replaces the current one-shot call at export sites

```ts
export async function preflightControlledExport(input: {
  organizationId: string;
  actorUserId: string;
  actorType: ControlledExportActorType;
  grain: ControlledExportGrain;
  plannedRowCount: number;
}, client?: PoolClient): Promise<ControlledExportGuardDecision>
```

Required semantics:

1. Evaluate grain/scope using `plannedRowCount` before any artifact bytes are generated, serialized, or read.
2. Count recent exports through the existing `controlled_export_rate_count_scoped` SECURITY DEFINER function on the actor's own request-runtime credential.
3. Never use `systemDb`, `DATABASE_URL_SYSTEM`, or `MIGRATION_DATABASE_URL` in request serving.
4. If `client` is supplied, use it only when it is already the same actor-scoped request-runtime transaction; this permits consistent plan/preflight/evidence composition. Without a client, retain the existing internally scoped `withDbContext` behavior.
5. Return the existing fail-closed decision shape and status codes.

`enforceControlledExportGuard` can remain temporarily as a compatibility alias, but all controlled inventory call sites should move to the explicit `preflight` name in the same remediation so future readers cannot mistake it for a complete post-generation check.

### 3. Completion verification is pure exactness checking

```ts
export function verifyControlledExportCompletion(input: {
  actorType: ControlledExportActorType;
  grain: ControlledExportGrain;
  plannedRowCount: number;
  actualRowCount: number;
}): ControlledExportGuardDecision
```

Required semantics:

1. Reject non-negative-integer violations and cap excesses using the same scope rules as preflight.
2. Reject `actualRowCount !== plannedRowCount` as a consistency failure before evidence or disclosure.
3. Run after generation/byte retrieval but before `recordExportEvidence` and before response bytes/streaming.
4. In a correct snapshot-aware implementation mismatch should be impossible; any mismatch is therefore treated as a bug/race and fails closed rather than silently reclassifying scope.

### 4. Canonical route ordering

```text
session/authentication/authorization and cheap input validation
→ metadata or exact cardinality planning only
→ preflightControlledExport
→ expensive row retrieval, serialization, PDF/XLSX/ZIP generation, object integrity read, or file read
→ verifyControlledExportCompletion
→ recordExportEvidence with exact byteLength and sha256 of the exact artifact bytes
→ disclosure response/stream
```

“Planning” must not select artifact byte columns, read object content, serialize output, or generate PDF/XLSX/ZIP content. Count queries are permitted even though they have database cost; exact row-cap enforcement inherently requires cardinality input. The cost being removed is the much larger row/byte retrieval and artifact construction work.

## Transaction and consistency guidance

For database-row exports, the exact cardinality plan and row retrieval should ideally share an actor-scoped transaction snapshot. Two acceptable implementations are:

1. **Strict snapshot shape:** extend `withDbContext` with an optional repeatable-read transaction mode, then plan, preflight, retrieve rows, and write evidence in that actor-scoped transaction. Commit only after evidence insertion; do not hold the transaction open while streaming the response.
2. **Smaller mechanical shape:** plan in a cheap count query, preflight, retrieve/generate, then use `verifyControlledExportCompletion` equality as a hard race detector. Any mismatch rejects before evidence/disclosure. This is smaller but can still perform generation before a race-induced rejection, so it is weaker against the literal invariant.

The strict snapshot shape is the correct target for routes whose row count depends on mutable tables. Holding a database transaction open during CPU-heavy generation is a real cost; implementers can retrieve the frozen row set inside the transaction, close that transaction, generate outside it, and write evidence afterward only if CTO accepts the documented rate/evidence non-atomicity already present. Do not claim full transactional atomicity unless evidence insertion and admission counting actually share one transaction.

The current concurrency note remains material: simultaneous requests can both pass before either records evidence. A complete resource-control hardening can serialize admissions per organization/actor with a transaction-scoped advisory lock before rate counting, but lock ordering and snapshot visibility need explicit design. That is recommended as a follow-up hardening decision, not smuggled into the minimum route-order fix.

## Evidence binding requirements

The split must not weaken the existing evidence contract:

- `artifactHash` remains the SHA-256 of the exact exported bytes for generated in-memory artifacts.
- `byteLength` remains the exact byte length of those same bytes.
- `rowCount` is the exact exported data cardinality represented by the artifact, verified by completion checking.
- Evidence is written only after admission and successful generation/integrity verification, and before disclosure.
- Rejected requests write no `controlled_export` evidence row.
- No controlled/system credential is introduced into the request server. Rate counting remains through the governed actor-scoped SECURITY DEFINER cardinality function.

For single stored documents, the stored object hash may be used as the expected integrity value, but the actual object bytes must still be hashed before disclosure unless CTO explicitly accepts a trusted-storage attestation model. The current pre-stream integrity behavior is correct; only its position relative to admission must move.

## Adversarial edge cases

### Zero rows

Zero is a valid exact cardinality. A headers-only CSV or empty-report PDF may still be exported if admitted, but rate preflight must happen before even that generation. A rate-limited zero-row export must not invoke the serializer/generator. Tests must prove both branches so zero-row handling does not become a vacuous bypass.

### Oversized artifacts

Row caps do not bound byte size because field widths and compression vary. PDF helpers already contain partial output safety limits; CSV/XLSX/ZIP/package assembly do not have a uniform byte budget. Add route/format byte budgets and abort generation or disclosure when exceeded. Exact byte size cannot always be known before generation, so an oversize failure can occur after internal generation but must occur before evidence/disclosure. This internal working-buffer failure is not a successful export and must not write `controlled_export` evidence.

Package ZIP is the highest-risk case because it concatenates many stored byte columns. It needs an explicit total output budget and preferably streaming/incremental size accounting rather than unlimited in-memory assembly.

### Streaming downloads

Do not stream before evidence when exact hash binding is required. For object downloads, order should be metadata authorization, preflight, integrity hash, evidence, then stream. A mid-response network truncation is outside the artifact-generation boundary; the evidence binds the object bytes offered, not proof the client received every byte.

### Async generation

Async controlled-job generation is not necessary for the minimum remediation and should not be used to smuggle controlled credentials into request serving. If ZIP or large-report latency later requires jobs, the request path must preflight before enqueueing, and rate admission must be reserved or otherwise counted before job execution; otherwise queued-but-incomplete jobs bypass resource control. The controlled job may use controlled-job credentials, but final evidence must bind the original session-derived actor, exact hash, exact byte length, and exact row count. This is a separate CTO design because audit evidence currently counts successful exports only.

### Failed generation after admission

A request can pass preflight and then fail during generation. Under the current doctrine that only successful exports count, repeated deliberately failing generations may not consume rate budget. The minimum blueprint preserves current doctrine and does not fabricate export evidence for failures. If resource-cost abuse becomes material, CTO must separately adjudicate an attempt/reservation accounting model rather than misusing successful-export evidence rows.

## Scanner/static regression-ratchet design

A machine check is necessary because review comments have repeatedly claimed guard-before-assembly while the code did the opposite. The scanner should be implemented only after CTO adopts this blueprint; this section is a design, not implementation.

The ratchet should distinguish two rules so the Security-confirmed byte-ordering class is not conflated with the stronger resource-cost target:

- **E1 byte-materialization ordering (minimum closure):** no generated artifact bytes, stored artifact bytes, file bytes, object bytes, or bytea artifact columns may be materialized/read before guard admission.
- **E2 planning strictness (full blueprint target):** before guard admission, only authentication, validation, metadata, and exact-cardinality planning may run; non-planning row retrieval, export access-log writes, CPU generation, serialization, and artifact reads are prohibited. E2 implies E1.

### Input surface

1. Enumerate the same controlled-export route inventory pinned in `tests/unit/export-governance-wiring.test.ts`.
2. Independently enumerate every `app/**/route.ts` serving an attachment disposition, exactly as the wiring negative control does. Any unregistered attachment-serving route fails closed.
3. Parse every controlled route with the TypeScript compiler AST. Do not use a plain text regex as the primary oracle because comments, strings, aliases, and dead code would create false positives/negatives.
4. Restrict controlled routes to a scan-recognizable subset rather than pretending arbitrary JavaScript is decidable. Before guard admission, permit only whitelisted authentication/authorization, input validation, metadata, and exact-cardinality planning operations. Any unclassified call, artifact byte constructor, stream construction, file/object read, or bytea-column materialization in the pre-admission region fails closed. This conservative restriction is what makes the proof meaningful.
5. Resolve local aliases and imported callee identities at least one level deep. A route must not evade the scan by renaming `legalRowsToPdf` or wrapping `zip.generateAsync` in a local helper. Unknown wrappers around materialization either resolve or fail closed.

### Byte-materializing operation registry

The initial direct registry should include at least:

- CSV/row serializers: `rowsToCsv`, `legalRowsToCsv`, `performanceRowsToCsv`, and route-local assignments that construct complete export bodies from rows.
- Binary/document generators: `legalRowsToXlsx`, `legalRowsToPdf`, `performanceRowsToXlsx`, `performanceRowsToPdf`, `new PDFDocument`, and `JSZip#generateAsync`.
- Stored-byte/file/object readers: `hashDocumentObject`, `readDocumentBytes`, `fs.readFile` for redline content, and byte-reading variants of `getAuthorizedLegalVersion`.
- SQL byte-column materialization: selecting `docx_bytes`, `pdf_bytes`, or equivalent large artifact bytea columns before admission. Metadata columns such as `docx_sha256`, `pdf_sha256`, and `octet_length` are not violations.
- CPU-only artifact construction that is part of export generation, such as profitability scenario calculation when its only purpose is PDF generation. This is a resource-cost control even though it is not itself byte materialization.

Inline CSV construction is the hardest case because general-ledger, audit, and ancillary build strings imperatively rather than calling a named serializer. The scanner should recognize assignments to artifact variables (`body`, `content`, `csv`, `pdf`, `workbook`, `bytes`, `zip`) initialized through row mapping/string concatenation in route handlers, but this heuristic is not sufficient alone. The final-state remediation should therefore route generation through named functions or a canonical callback so the scanner can prove ordering semantically rather than inferring variable intent.

### Ordering oracle

For every controlled route, the scanner must prove:

1. A guard admission call (`preflightControlledExport` after remediation, or legacy `enforceControlledExportGuard` during transition) is reachable on every post-authorization controlled-export attempt path before artifact work.
2. The rejection branch returns before evidence recording, byte-materialization, or disclosure.
3. Every byte-materializing operation is control-flow ordered after the admission check and after the `!guard.allowed` early return. Textual order alone is insufficient for conditional or deferred execution; ambiguous ordering fails closed.
4. `recordExportEvidence` remains after generation and is bound to exact bytes/hash; this preserves the existing wiring invariant rather than replacing it.
5. For stored-object streaming, creating the response stream may occur after evidence, but integrity hashing must occur after admission and before disclosure.

During transition, an exact per-route expectation registry may be used for the known inline serializers so the scanner is non-vacuous immediately. Each expectation should pin route file, operation kind, stable AST callee/variable identity, and expected relative order — not brittle raw line numbers. If refactor removes or renames an operation without updating the registry, the scan fails closed.

### Final-state canonical shape

The strongest end-state scanner rule is simple: no controlled route may directly interleave guard and generation logic. Each route must use a canonical wrapper or callback shape equivalent to:

```ts
await runControlledExport({
  actor: ...,
  grain: ...,
  plan: async (db) => exactCardinality,
  generate: async (db) => artifactBytes
});
```

Then the scanner proves that byte-materializing operations occur only inside `generate` or post-admission completion callbacks, never in `plan` or top-level route code. If CTO chooses not to adopt a wrapper, the scanner must instead implement the fuller per-route control-flow oracle above.

### Positive controls proving non-vacuity

The scanner must carry embedded positive controls or fixture cases proving at least:

1. Current conformant shape passes: guard admission and rejection return precede generation.
2. Generated bytes before guard fail: `legalRowsToPdf(rows)` or `rowsToCsv(rows)` before admission is detected.
3. Stored bytes before guard fail: pre-guard `hashDocumentObject`, `fs.readFile`, or bytea-column selection is detected.
4. ZIP assembly before guard fails, including the exact `zip.generateAsync` shape currently in package-zip.
5. Comments or strings containing `rowsToCsv`/`generateAsync` do not count as operations.
6. Aliased imports and one-level local wrappers are resolved or fail closed.
7. Evidence before guard fails.
8. Generation after a guard call but before the rejection return fails, proving dominance rather than mere textual presence.
9. An unknown new attachment-serving route or removed inventory entry fails closed.
10. A zero-row/export-only-header conformant route passes when its generation is post-admission; zero rows are not treated as a loophole.

### CI behavior

The scanner should run in the evidence-scan fast path because it is static source/evidence validation and does not need a database. It must emit a compact structured artifact listing each controlled route, materialization operation count, guard ordering verdict, and any fail-closed unknowns. Violations fail the job. The artifact itself must stay below the evidence-format size policy and avoid raw source dumps.

## Required tests

1. **Rejected-rate no-work tests:** for representative routes in every class, seed or stub the actor at the rate limit, request the export, assert 429/403 as applicable, and spy that the expensive generator/reader was not invoked. Spies should cover CSV serializers, XLSX/PDF helpers, ZIP `generateAsync`, object hashing, and redline file reads.
2. **Positive non-vacuity controls:** an admitted request invokes the generator exactly once, returns bytes, and writes evidence whose hash/byte length exactly match the response bytes.
3. **Scope boundary tests:** exact cap passes when admitted, cap+1 rejects before generation, invalid negative/non-integer cardinality fails closed.
4. **Plan/actual mismatch test:** force planned and actual cardinality to differ and assert no evidence and no disclosure.
5. **Zero-row test:** exact zero rows is allowed when under rate/scope limits, but still rate-limited before generation when the actor is at the limit.
6. **Oversize test:** artifact over the byte budget produces no evidence and no response bytes.
7. **Streaming integrity test:** corrupted object content produces integrity failure, no export evidence, and no stream; admitted valid content hashes before streaming and evidence matches the stored hash.
8. **Static wiring ratchet:** extend the controlled-export wiring test so the inventory fails if `preflightControlledExport` appears after generation/read calls, not merely before `recordExportEvidence`.
9. **Credential-boundary regression:** request-server environment probes must continue to prove `DATABASE_URL_SYSTEM` and `MIGRATION_DATABASE_URL` absent; static inventory must continue to show no app `systemDb` export-governance path.

## Scan-309..313 spot-check

Cheap exactness spot-check initially performed at `350186a` and repeated at publication base `0a1bb85` found no registration drift:

- `npm run scan:gate-c` exited zero at `0a1bb85` with 416 scanned rows, zero violations, zero unresolved SQL, zero stale/unmatched exemptions, and zero unjustified target-free migration-fixture callbacks. The generated artifact was restored afterward because only its generated timestamp changed locally.
- `scan-309` line 39 hash `da6420a569422a77839e592fc7d911020009dbe2b83d13a4b47cab5e5114aa75` exactly matches the static SQL `insert into roles(code,name) values($1,$2) on conflict(code) do nothing` in `tests/unit/lifecycle-state-idempotency.test.ts`.
- `scan-310` line 41 hash `b8824bce4b56d5d2bd7f055d2df73a216234a1ccfd38b7be03918808d6a56df6` exactly matches the static `role_permissions` insert.
- `scan-311` line 43 hash `25f316074b9959089f0b654f199941d6fcca721873430535b094e41c943c12b4` exactly matches the static `users` insert.
- `scan-312` line 51 hash `db25acd3586f416537c8a73b4001a7b790d805a66778168e9e0730c296e35ee5` exactly matches the normalized static `auth_sessions` insert; token material is parameter-bound through `hashToken(randomToken(...))`, not a literal secret.
- `scan-313` line 80 is a target-free fixture callback invoking `recordDocumentUpload` solely to arrange the synthetic confidential evidence document. It contains no direct exact Gate-C target access. The registration is exact and hash-pinned; any callback semantic expansion should drift the hash and fail closed.

No over-broad registration was found in this cheap pass. The shared `createSessionUser` helper is reused by several arrangement call sites, but the registrations pin the physical SQL statements inside that helper rather than blanket-approving unrelated behavior.

## Recommended implementation order

1. Implement the guard split and completion verifier with unit tests.
2. Convert fixed-record routes first: profitability PDF, legal-version PDF/DOCX, redline, document download. These are lowest-risk because `rowCount` is constant 1.
3. Convert simple count-planned row exports: legal workflows, general ledger, audit export, statement, ancillary.
4. Convert performance routes and package ZIP last because they combine access-log side effects, complex cardinality, or large byte aggregation.
5. Only after route order is correct, consider byte-budget unification, advisory-lock admission serialization, and controlled-job generation as separately adjudicated hardening.
