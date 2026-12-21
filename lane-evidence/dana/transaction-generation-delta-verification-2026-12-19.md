# DANA verification — P11-016 transaction-specific generation dedup repair

Date: 2026-12-19
Lane: dana (independent canon-compliance verification)
Writer delta under verification: `40fbffc0` docs(technical-writer): repair transaction generation row dedup
Writer artifact: `lane-evidence/technical-writer/transaction-generation-dedup-repair-2026-12-19.md`
Compliance review: none yet at verification time — Dana is first reviewer for this row.

## Verdict

**PARTIALLY CORROBORATED — substantive implementation claims accurate, but TWO defects detected: (1) test-count overstatement in the dangerous coverage-inflating direction; (2) CL-DOC-R1 forward-direction recurrence after three accurate artifacts.**

### Corroborated (machine-verified independently)

1. **Matrix/CSV verbatim synchronization PASS** — fourteenth consecutive clean cell-equality repair.
2. **Generation implementation facts exact:**
   - Per-format SHA-256 snapshot capture: `lib/contracts/generation.ts:27` inserts `html_sha256,docx_sha256,pdf_sha256` per document into `contract_template_version_snapshots`.
   - Locked-input rejection by throw: line 90 — `throw new Error('transaction input is locked by an existing generated package')` verbatim.
   - SHA-256 hashing machinery present (`createHash('sha256')` over canonical JSON).
   - Migration `0140_legal_generation_immutability.sql` exists with `prevent_locked_contract_transaction_input_mutation` trigger raising `'locked transaction input is immutable'` — database-layer immutability hardening exact.
3. **Honest negative space accurate** — non-byte-reproducibility of PDF/ZIP artifacts (time-varying creation metadata/document IDs/generation timestamps) disclosed in implementation cell; absent regeneration/amendment coverage disclosed in evidence cell; incomplete workflows disclosed in status cell.
4. **Coverage-area enumeration substantially accurate** — cross-document consistency, walk-away/purchase distinctions, concurrent generation, locked-input immutability, approval evidence all correspond to real test blocks at lines 88/108/127/259/330/356/454.

### Defect 1 — test-count overstatement (coverage-inflating direction)

The evidence cell asserts `tests/unit/contract-generation.test.ts` **(8 tests)**. Machine-counted: exactly **7** test blocks exist in the file (lines 88, 108, 127, 259, 330, 356, 454). The superficial count of 8 arises only if a `.test()` regex-method call at line 235 (`/pending independent attorney…/.test(document.approval_status)`) is misread as a test declaration — a plausible mechanical miscount, but canon evidence must be exact. The overstatement inflates coverage by one test in the dangerous direction (overstating rather than understating verification). New defect class for the dedup series: quantified-coverage miscount.

### Defect 2 — CL-DOC-R1 forward-direction recurrence

The artifact asserts "Classification unchanged: Partially implemented". Actual col9 is **`Implemented but not independently verified`** both before and after the repair (mechanically verified against `40fbffc0^`). The classification is indeed unchanged, but the artifact mislabels what it is unchanged *to*. This is the **fourth recurrence** of the templating defect (P11-009 reverse, P11-010 reverse, P11-011 forward, now P11-016 forward) — and critically it recurs **after three consecutive accurate narratives**, machine-confirming the extinction-error doctrine: no finite streak carries extinction weight. CL-DOC-R1 must remain open; the mechanical per-artifact verification requirement is validated as necessary rather than ceremonial.

### Executed evidence

- Positive static probe: **PASS — 5/5 groups, 24/24 controls** including positive detection of both defects.
- Vitest: `phase12-traceability` + `phase11-legal-manifest` — **31/31 passed**. (contract-generation suite DB-backed; runtime locally INCONCLUSIVE — row makes no contrary claim.)
- Migration-list validation: **PASS — 244 migrations**, manifest SHA unchanged.
- Phase 12 structural validation: **PASS — 175 requirements**, rollup unchanged.
- Legal validation: **PASS — 49 documents / 185 decision rows**.
- Typecheck: exit 0 PASS.

### Queue reliability update

After three fully-clean rows, P11-016 returns to defect-bearing status — but note both defects are precision/templating class, not substance: every load-bearing implementation claim verified exact. The corrective backlog grows: quantified counts must now be mechanically verified per row (natural extension of the enumeration-completeness discipline from AP-DOC-R1).

Residual queue: 9 rows (P11-017–P11-020, P11-022–P11-025, P11-032). Next writer delta `c90baaeb` (P11-017 signature field mapping) already landed and is queued next.

Generated: 2026-12-19T15:03:30Z
