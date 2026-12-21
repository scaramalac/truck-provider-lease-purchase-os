# DANA — uploaded-legal-evidence supporting-control delta verification (2026-12-19)

**Lane:** Dana  
**Repository/branch:** `scaramalac/truck-provider-lease-purchase-os`, `devin/phase11-ancillary-election-consent`  
**Evidence HEAD at verification:** `08ccb46a0ff23dd56dd08fc79a0ad36ad1a79d4f`  
**Remote-state note:** origin later advanced only in `lane-evidence/`; no product/docs/test migration surface differed from the verified evidence HEAD at the time of report preparation.  
**Docs commit under review:** `a8c331943f0d91f500f2e39e0abbda20523f8c16` — `docs(technical-writer): correct uploaded legal evidence control semantics`  
**Canon refresh:** read `control-floor-contamination-adjudication-2026-12-19.md` and `control-floor-x1x2-v4-direction-2026-12-19.md`. Those rulings retract the prior control-floor GREEN as contaminated-positive, keep the control floor open, adopt X1/X2, and direct a v4 pack. They do not change the static/pure facts of this docs-verification tranche or Dana's freeze posture. Canonical-LF hashing is used.  
**Evidence posture:** additive lane evidence only; no product files modified or committed by Dana  
**Result:** the repaired supporting-control row is **substantially corroborated in bounded static/pure scope, but not a clean full corroboration at strict ingestion-integrity-strength granularity**. The organization-scoped idempotency-key constraint, keyed-row deletion/identity immutability triggers, retry precheck, exact-versus-conflict evidence separation, created-only scan/upload audit, suspicious/infected quarantine-at-insert behavior, declared test inventory, and honest orphan-remediation absence are corroborated within declared bounds. The precision limitation is that the row's phrase “stores bytes with SHA-256 integrity verification” overstates the strength of the current local ingestion path: `putObject` hashes the original in-memory bytes after `writeFile` and does not re-read the stored object before the action's comparison. True read-back object verification exists at download time, not ingestion time. Database runtime behavior remains locally **INCONCLUSIVE**. This is traceability verification only and causes **no CO01–CO20 matrix upgrade**.  
**Binding-use boundary:** Windows-produced Dana evidence is development/fast-follow evidence only and is non-certifying under the CTO Linux pivot.

## 1. Purpose and scope

This tranche verifies the repaired `Uploaded legal evidence` supporting-control row in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md`. It does not certify production document security, does not authorize production object storage, does not execute a live deployment, and does not re-open the full CO01–CO20 matrix. The verification question is whether the row's implementation, validation-evidence, caveat, and absence claims accurately describe the repository surface.

Exact row identity at evidence HEAD:

- row text bytes: **1,775** canonical-LF bytes
- row SHA-256: `f2afa4de2d3aac1fb74e1c60e2901e157e97eb508bf525dcfb82175e7a296705`
- row occurrence count: exactly one
- matrix cells: four non-empty table cells
- CSV counterpart: none; this is a supporting-control row, and `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` correctly remained untouched

## 2. Evidence-semantics controls applied

- **Static probe PASS** means only the exact enumerated source/test-content controls passed.
- **Zero-hit absence scan** means zero hits under enumerated exact needles across the declared corpus; it is bounded evidence, not mathematical proof of absence under every synonym.
- **Pure Vitest PASS** means pure/static scope only.
- **DB environment failure** is **INCONCLUSIVE**, not a product failure, because tests failed before database assertions for missing local migration/runtime credentials.
- **Traceability corroboration** is not implementation certification and not production authorization.
- The probe deliberately records the ingestion-integrity precision boundary. Probe PASS therefore does not mean every row phrase has maximal strength.

## 3. Executed evidence

| Evidence item | Result | Scope boundary |
|---|---|---|
| Positive/static probe `probe-uploaded-legal-evidence-delta-positive.mjs` | **PASS — 8/8 groups, 38/38 boolean controls** | Static development evidence only. Covers row identity/consistency, migrations, action ordering, helper semantics, storage validation/scanner/cleanup, integrity-precision boundary, test inventory, and orphan absence. |
| Pure Vitest: `document-storage.test.ts`, `document-security.test.ts` | **PASS — 2/2 files, 10/10 tests** | Pure validation and local scan-classification scope only. |
| DB-attempt Vitest: `document-upload-idempotency.test.ts` | **1 passed / 4 environment-failed before DB assertions** | The pass is the pure local uncommitted-object cleanup test. The four DB tests fail immediately because `MIGRATION_DATABASE_URL` is absent. Database concurrency, uniqueness, conflict, and immutability behavior are locally INCONCLUSIVE, not product failures. |
| Traceability Vitest: `phase11-legal-manifest`, `phase12-traceability` | **PASS — 2/2 files, 31/31 tests** | Static traceability consistency only. |
| `npm run typecheck` | **PASS** | Compile-time type consistency only. |
| `node scripts/sync-migration-list.mjs --check` | **PASS — 244 migrations synchronized** | Inventory consistency only; not migration execution. |
| `npx tsx scripts/validate-phase12-traceability.ts` | **PASS — 175 requirements** | Structural validator only; totals unchanged because no CSV counterpart exists. |
| `npm run validate:legal` | **PASS — 49 documents, 185 decision rows, execution blockers preserved** | Static legal-package validation only. |

## 4. Positive corroboration findings

### 4.1 Migration `0141` database constraint surface

Migration `0141` statically corroborates the row:

- adds nullable `document_objects.idempotency_key`;
- enforces the exact format regex `^[A-Za-z0-9_-]{16,128}$` when non-null;
- creates partial unique index `document_objects_idempotency_key_idx` on `(organization_id, idempotency_key)` where the key is non-null.

This corroborates organization-scoped one-row-per-key database constraint semantics. It does not by itself prove live migration application locally.

### 4.2 Migrations `0142`/`0143` immutability surface

Migrations `0142`/`0143` statically corroborate the row:

- keyed rows raise `idempotent document upload evidence cannot be deleted` on delete;
- keyed-row mutation raises `idempotent document upload identity metadata is immutable` when protected identity/idempotency fields change;
- protected fields include object/tenant identity, idempotency key, storage key, contractor/owner linkage, filename, content type, byte size, SHA-256, classification, uploader, malware-scan status/evidence reference, contractor visibility, and shared purpose;
- `0143` adds `id` and `organization_id`, declares `security invoker`, and pins `search_path = pg_catalog`;
- the trigger is `before update or delete` on `document_objects`.

The substrate is present. Runtime enforcement is locally INCONCLUSIVE because the migration/database estate is absent.

### 4.3 Append-only audit substrate

The audit substrate is statically present:

- migration `0001` installs an append-only update/delete trigger on `audit_events`;
- migration `0037` adds update/delete tripwire policies;
- retry classification uses `document.upload_duplicate_retry` for exact retries and `document.upload_idempotency_conflict` for changed-payload reuse.

Runtime append-only enforcement remains DB-inconclusive locally.

### 4.4 Action ordering and cleanup flow

`lib/actions/documents.ts` corroborates the row's control flow:

1. permission `documents.write` is required;
2. the key format, file type/extension/content signature, size, and classification/sharing inputs are validated;
3. bytes are locally scanned;
4. a preliminary `checkDocumentUploadRetry` occurs before object storage;
5. exact preliminary duplicates and conflicts redirect before object storage;
6. bytes are then stored;
7. `stored.sha256` must equal the input hash or uncommitted-object cleanup is attempted and the action throws;
8. processing failure and every non-created outcome attempt uncommitted-object cleanup;
9. conflict and duplicate outcomes redirect distinctly.

This is accurate control-flow evidence. Two strength boundaries are material: local scan still occurs before retry precheck (though no scan event is written for duplicates), and cleanup errors are deliberately swallowed by `.catch(() => undefined)`, making cleanup best-effort rather than guaranteed. The row's preserved orphan gap prevents that best-effort limitation from becoming a false completeness claim.

### 4.5 Exact retry versus changed-payload conflict

`lib/documents/upload.ts` statically corroborates:

- `sameUpload` compares exactly 13 identity/payload fields: contractor, owner type/id, filename, content type, byte size, SHA-256, classification, uploader, scan status/evidence, contractor visibility, and shared purpose;
- exact reuse writes duplicate-retry evidence and returns the original row;
- changed-payload reuse writes idempotency-conflict evidence;
- insert uses `on conflict (organization_id,idempotency_key) where idempotency_key is not null do nothing`;
- non-created outcomes return before scan-event and upload-audit insertion;
- scan events and `document.uploaded`/`document.uploaded_quarantined` audit are written only for created rows;
- suspicious/infected rows receive `quarantined_at` at insert.

These are strong static corroborations. Concurrent uniqueness/conflict/immutability tests exist but could not execute locally because the database estate is absent.

### 4.6 Storage validation and scan classification

Pure tests corroborate bounded behavior:

- allowed type/extension/content-signature validation is fail-closed;
- empty and oversized documents are rejected;
- executable signatures classify as infected;
- active PDF markers classify as suspicious;
- clean development scans expressly state production malware scanning remains unconfigured.

This is development-scan evidence only, not a production malware-control certification.

### 4.7 Orphan detection without remediation

The row's central absence claim is corroborated:

- `scripts/backup-restore-test.ts` computes `orphanedFiles` and records `orphaned_file_count` plus up to 50 keys as restore-verification evidence;
- it performs no deletion, repair, reconciliation, or remediation of those files;
- bounded scan of 492 implementation files found no production orphan-reconciliation/remediation control under exact needles;
- the row expressly says no production orphan-reconciliation control exists and that production object-byte orphan reconciliation/remediation remains missing.

This is honest absence preservation, not a hidden completeness claim.

## 5. Precision finding — ingestion SHA-256 verification strength

The row states that the action “stores bytes with SHA-256 integrity verification.” Control-flow facts are correct: `storeDocumentBytes` returns a SHA-256 value, the action compares it with the independently calculated input hash, and mismatch triggers cleanup plus a throw.

However, in the current local backend:

- `putObject` executes `fs.writeFile(fullPath, bytes)`;
- it then returns `sha256` computed from the same original in-memory `bytes` buffer;
- it does not re-read the stored object before returning;
- therefore the action's comparison does not verify that the bytes actually persisted on disk match the input bytes;
- no declared test injects write corruption or proves post-write/read-back verification at ingestion.

True read-back verification does exist later in `app/api/documents/[documentId]/download/route.ts`: `hashDocumentObject(document.storage_key)` streams/reads the stored object and compares it with the database SHA-256 before download streaming, returning `409` on mismatch. That is real stored-object verification, but it is download-time rather than ingestion-time evidence.

Accordingly, the row is accurate about the presence and ordering of the hash comparison, but the unqualified phrase “SHA-256 integrity verification” is strength-overbroad at strict control semantics for the current local ingestion backend. A more precise formulation would be: “stores bytes behind a SHA-256 consistency check, with read-back integrity verification enforced before download; ingestion does not currently re-read the object to prove write integrity.” This is a precision limitation, not evidence that the control is absent.

## 6. Additional bounding observations

These do not contradict the row, but bound its meaning:

- uniqueness is partial and organization-scoped exactly as written; cross-tenant collision isolation depends on the composite key and tenant-scoped lookup;
- exact retries are locally validated/scanned in memory before the retry precheck, although they produce no second scan event or upload audit;
- duplicate/conflict audit rows are themselves evidence events and may repeat for repeated retry attempts;
- cleanup is best-effort because cleanup failures are intentionally swallowed, leaving the honestly disclosed orphan-remediation gap;
- the scanner is a local heuristic development scanner, not production malware scanning;
- all database trigger, uniqueness, transaction-concurrency, and audit-append-only enforcement remains runtime-INCONCLUSIVE on this host.

## 7. Compliance-lane concordance

Compliance published `uploaded-evidence-control-canon-review-2026-12-18.md` with verdict **PASS as documentation-truth repair**. Dana independently agrees with Compliance on these material facts:

- supporting-row/no-CSV-counterpart scope is correct;
- migrations `0141`–`0143` match the row;
- retry/conflict separation and thirteen-field comparison are correct;
- scan/upload audit are created-only;
- suspicious/infected rows are quarantined at insert;
- orphan detection exists without remediation and the central gap is honestly preserved;
- static validators pass with unchanged totals.

Dana's verdict is narrower only on the ingestion-integrity wording. Compliance's review accurately describes ordering and consequence of the SHA comparison, but Dana additionally inspected the backend implementation and found no ingestion-time post-write read-back in the current local backend. This does not overturn the control-flow repair; it prevents a clean unqualified full-strength corroboration under Dana's stricter wording standard.

## 8. Impact on the CO01–CO20 final matrix

**No matrix impact.**

The final consolidated classification remains:

- **0 satisfied**
- **9 verified-gap:** CO01–CO04, CO06–CO10
- **1 current-horizon-inapplicable:** CO05
- **10 blocked:** CO11–CO20

This supporting-control row does not itself map to a CO objective upgrade, does not close production object-storage assurance, and does not alter the blocked/incomplete canon posture.

## 9. Canonical-LF artifact index

Hashes below are SHA-256 over artifact bytes after CRLF-to-LF normalization. They are content hashes, not claims of certification. The report itself is not included in this table to avoid self-reference; its post-push canonical hash is recorded in Dana heartbeat evidence.

| Artifact | Canonical-LF SHA-256 | Bytes |
|---|---:|---:|
| `lane-evidence/dana/probe-uploaded-legal-evidence-delta-positive.mjs` | `ec784715f378ef6d2f1cde58c18e7f97591920966e4c7dd1a530e5bfd3ab0888` | 14614 |
| `lane-evidence/dana/probe-uploaded-legal-evidence-delta-positive-output.json` | `f1c4d3afc88c043d6f7917857861c7f4aac2ee3df9d9bed50b54e04c067b2766` | 4507 |
| `lane-evidence/dana/probe-uploaded-legal-evidence-delta-positive-run.txt` | `69941824c3f0dd4ca49916b02d266b286125f4204b1050826358012dafee9335` | 1305 |
| `lane-evidence/dana/uploaded-evidence-pure-vitest-run.txt` | `772248471256640a0c4cb38266fa73379c24c42252aaedf57f477a38473e8f50` | 192 |
| `lane-evidence/dana/uploaded-evidence-db-attempt-vitest-run.txt` | `f4107ad479ff48fdc1872be188d8cff7d89ec7921fd0cd7b7e912a3b6ad320ce` | 4585 |
| `lane-evidence/dana/uploaded-evidence-traceability-vitest-run.txt` | `f327fd026632baa55fdc73ae239057a6657c8daa28639665bb0c1a5776b879a9` | 192 |
| `lane-evidence/dana/uploaded-evidence-typecheck-run.txt` | `facc8715c324be6b844c7ce6f212b9a9a094b6e16ba947faf8356f192f01471e` | 68 |
| `lane-evidence/dana/uploaded-evidence-migration-list-run.txt` | `2fb61fe011986da9a514d8d392f6629419bfb9bd09b30c79ebdf1e62c3ad760f` | 184 |
| `lane-evidence/dana/uploaded-evidence-phase12-validation-run.txt` | `d855384b092d1d83d1dc0fb77c493f81234ea339a8070c3d1f5b4a23f14109ba` | 262 |
| `lane-evidence/dana/uploaded-evidence-legal-validation-run.txt` | `f5ec837128755ee1019a1686889727d7ed9c2213116f37ec5ff5c2421013a45f` | 187 |
| `lane-evidence/dana/uploaded-evidence-delta-artifact-hashes-canonical-lf.json` | `19912009685ee423aca88dd9b019ba7435ea80edf51411690737418c95e4767e` | 2214 |

## 10. Final verdict

**Uploaded-legal-evidence supporting-control row: SUBSTANTIALLY CORROBORATED in bounded static/pure scope, with one material ingestion-integrity precision limitation; DB runtime INCONCLUSIVE.**

Dana records:

- **supporting-row/no-CSV-counterpart scope:** PASS in static traceability scope;
- **organization-scoped idempotency-key format/uniqueness migration surface:** PASS in static migration scope; runtime INCONCLUSIVE;
- **keyed-row undeletable/identity-immutable trigger surface:** PASS in static migration scope; runtime INCONCLUSIVE;
- **retry precheck before object storage and duplicate/conflict redirect flow:** PASS in static control-flow scope;
- **exact-retry versus changed-payload evidence separation:** PASS in static source scope; runtime INCONCLUSIVE;
- **created-only scan/upload audit and suspicious/infected quarantine at insert:** PASS in static source scope; runtime INCONCLUSIVE;
- **pure file-validation and local scan classification:** PASS in pure Vitest scope;
- **declared test inventory truthfulness:** PASS in static source scope; DB portions INCONCLUSIVE locally;
- **production orphan-reconciliation/remediation absence:** corroborated under bounded scan and honestly preserved;
- **unqualified ingestion SHA-256 verification wording:** strength-overbroad for the current local backend because ingestion does not post-write re-read; download-time read-back verification is present;
- **CO01–CO20 matrix classification:** unchanged.
