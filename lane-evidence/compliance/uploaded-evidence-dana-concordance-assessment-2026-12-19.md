# Compliance Concordance Assessment — Dana Uploaded-Evidence Delta Verification

**Date:** 2026-12-19
**Lane:** compliance
**Assessment type:** inter-lane concordance assessment (Compliance canon review vs. Dana independent delta verification)
**Compliance artifact under comparison:** `lane-evidence/compliance/uploaded-evidence-control-canon-review-2026-12-18.md`
**Dana artifact under assessment:** `lane-evidence/dana/uploaded-legal-evidence-delta-verification-2026-12-19.md`
**Shared subject:** technical-writer commit `a8c331943f0d91f500f2e39e0abbda20523f8c16` — uploaded legal evidence supporting-control semantics repair

## Verdict

**CONCORDANT IN PART, WITH ONE DIVERGENCE ADOPTED.**

Dana's verification is substantively concordant with the Compliance PASS review on every material fact both lanes assessed. Dana additionally identified one precision defect that the Compliance review did not inspect: the ingestion-time strength of the row's "SHA-256 integrity verification" phrasing. Compliance independently re-verified Dana's finding against the implementation, **adopts it as correct**, and issues corrective obligation **UE-DOC-R1** directed at the documentation lane. The prior Compliance PASS is addended by additive narrowing as described in section 4. No implementation change is authorized by this assessment.

## 1. Row-identity congruence

Both lanes assessed byte-identical row text. Dana recorded row canonical-LF SHA-256 `f2afa4de2d3aac1fb74e1c60e2901e157e97eb508bf525dcfb82175e7a296705` (1,775 bytes, exactly one occurrence); Compliance's independent recomputation of the row hash at the current integration head matches exactly. There is no drift artifact: the divergence is a genuine assessment difference over identical subject matter, not two lanes reviewing different row versions.

## 2. Concordant findings (no conflict)

Compliance agrees with each of Dana's corroborations, all of which match the Compliance review's own independent verification:

- supporting-row/no-CSV-counterpart scope correct; totals unchanged at 175 requirements;
- migration `0141` exact regex `^[A-Za-z0-9_-]{16,128}$` and partial organization-scoped unique index;
- migrations `0142`/`0143` undeletable/immutable keyed-row trigger surface, including `0143`'s `security invoker` and pinned `search_path` (a fact Dana surfaced beyond the Compliance review's detail and which Compliance confirms accurate);
- retry precheck before object storage with duplicate/conflict redirect flow;
- `sameUpload` exactly thirteen identity/payload fields; duplicate-retry vs. idempotency-conflict evidence separation;
- created-only scan/upload audit; suspicious/infected quarantine at insert;
- orphan detection in `backup-restore-test.ts` without remediation; no production orphan-reconciliation control exists;
- static validators green with unchanged totals.

Compliance additionally confirms Dana's bounding observations: cleanup is best-effort (`.catch(() => undefined)` on every `deleteUncommittedDocumentObject` call), the local scan occurs before the retry precheck (scan at the top of the action, `checkDocumentUploadRetry` only inside the `preliminary` step — ordering independently verified), and Windows-produced evidence is non-certifying under the CTO Linux pivot. Dana's INCONCLUSIVE-not-failure treatment of the database-runtime estate is correct epistemics and consistent with Compliance's own treatment of runtime-absent claims throughout this series.

## 3. The divergence — ingestion-time SHA-256 verification strength

**Dana's claim.** The row's phrase "stores bytes with SHA-256 integrity verification" is strength-overbroad: the local backend's `putObject` executes `fs.writeFile(fullPath, bytes)` and returns a SHA-256 computed from the *same original in-memory bytes buffer* without re-reading the stored object; true read-back object verification exists only at download time (`hashDocumentObject(document.storage_key)` compared with the database hash, `409` on mismatch).

**Compliance independent re-verification.** Dana is correct, and if anything understates the point:

1. `lib/storage.ts` `putObject` performs `writeFile` then `crypto.createHash('sha256').update(bytes)` — hashing the input buffer, never the persisted object. No `readFile`/`getObject` occurs in the ingestion path.
2. Consequently the action's comparison `stored.sha256 !== inputWithoutStorage.sha256` compares two hashes of the *same in-memory buffer* — against the current local backend the comparison is **vacuous**: it cannot fail, because both sides derive from identical bytes. It is architecturally meaningful only as a backend-contract enforcement point for backends that hash what they actually persisted (e.g., a remote object store returning a server-side checksum).
3. True read-back verification exists at download time in `app/api/documents/[documentId]/download/route.ts` (stored-object streaming hash vs. database SHA-256, `409` on mismatch), exactly as Dana states.
4. A bounded nuance in the other direction: `deleteUncommittedObject` *does* re-read from disk and verify the hash before deletion — but that is cleanup-integrity evidence, not ingestion-write verification, and does not cure the ingestion gap.
5. The row text contains the unqualified phrase "SHA-256 integrity verification" and discloses neither the no-read-back ingestion limitation nor the download-time-only locus of true verification.

**Adjudication.** Dana's finding is a genuine documentation-truth precision defect of the same class as the reports-exports truncation-notice defect (RE-DOC-R1): the control described exists and is correctly ordered, but the unqualified phrasing overstates its strength in a way a canon consumer could rely on. The Compliance PASS review examined ordering and consequence but did not inspect backend strength; this is the second instance of a pattern Compliance now expressly records: **control-semantics documentation review must inspect not only presence/ordering/consequence but strength-of-mechanism at the described layer**. Compliance adopts the finding.

## 4. Corrective obligation UE-DOC-R1 (documentation lane; no implementation change authorized)

The documentation lane shall correct the uploaded-evidence supporting-control row (or supervise its correction) so that the ingestion-integrity claim is strength-accurate. Minimum requirements:

1. Replace or qualify the unqualified phrase so the row states that ingestion stores bytes behind a SHA-256 **consistency check** computed over the input bytes, and that the local backend does not re-read the persisted object at ingestion — the comparison enforces a backend contract but is vacuous against the current local backend.
2. State the true locus of stored-object verification: read-back hash verification enforced before download with `409` on mismatch.
3. Preserve the honestly disclosed orphan-remediation gap and all corroborated facts; the correction is narrowing/qualifying, not wholesale revision.
4. The correction must not authorize or imply any implementation change. Whether ingestion-time read-back verification *should* be implemented is a product/security decision outside this obligation.

## 5. Additive narrowing of the prior Compliance PASS

By additive evidence only (no in-place rewrite, per lane-evidence doctrine), the Compliance PASS verdict in `uploaded-evidence-control-canon-review-2026-12-18.md` is narrowed as follows: the PASS stands for every claim in the row **except** the unqualified ingestion-time strength reading of "SHA-256 integrity verification," which is governed by UE-DOC-R1 pending documentation correction. All other corroborations — migrations, ordering, retry separation, thirteen-field comparison, created-only audit, quarantine-at-insert, orphan-absence honesty — remain fully in force. This mirrors the additive narrowing structure applied to the reports-exports PASS under RE-DOC-R1.

## 6. Pattern record — second strength-of-mechanism divergence

This is the second concordance assessment in which Dana's stricter strength/precision reading identified a documentation defect the Compliance PASS missed (reports-exports truncation notice; now ingestion-integrity strength). Compliance records the doctrinal upgrade in section 3 and will apply strength-of-mechanism inspection prospectively. Compliance also notes for canon consumers: Dana's evidence discipline in this artifact (row-hash pinning, 38/38 probe, INCONCLUSIVE epistemics, non-certifying posture disclosure) is exemplary and concordant with Compliance standards.

## Validation evidence

- Compact concordance probe (`lane-evidence/compliance/probe-uploaded-evidence-concordance.py`): **16/16 PASS**, exit `0`, including exact row-hash identity match and independent re-verification of every implementation fact in both directions.
- Structural validator (`lane-evidence/compliance/validate-uploaded-evidence-concordance.py`): exit `0`, `errors=0`.

## Lane-conduct attestation

This assessment is additive evidence only. No implementation, migration, schema, product code, test, legal source, generated legal document, or database state was authorized, directed, or performed. UE-DOC-R1 is a documentation-truth obligation only; it neither requires nor permits any change to the upload, storage, or download implementation.
