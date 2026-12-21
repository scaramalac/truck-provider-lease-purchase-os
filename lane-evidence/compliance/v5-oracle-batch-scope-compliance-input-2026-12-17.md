# Compliance input — V5 oracle-manifest/oracle-machinery batch scope-cut

Date: 2026-12-17 UTC  
Lane: compliance — legal/canon steward, evidence-only  
Reviewed integration canon through: `05ffc01a114e1f7165afe8b6ae77e95b00b13a23`  
Purpose: answer the batch-manifest scope-cut question for the V5 oracle-manifest wiring and oracle/money machinery patches.  
Authority boundary: Compliance canon/evidence input only. CTO/Co-CTO retains batch-scope and landing authority.

## 1. Question answered

The current batch manifest asks whether:

1. `lane-evidence/qa-engineer/v5-oracle-manifest-product-wiring-2026-12-17.patch`, sha256 `462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb`; and
2. `lane-evidence/qa-engineer/v5-golden-fixture-oracle-money-hardening-2026-12-17.patch`, sha256 `1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef`

should be classified as certification-blocking batch scope or deferred.

The manifest also states that authoritative oracle approval metadata is absent. That statement is now incomplete: Compliance issued a scoped oracle manifest pin and reviewed both patches. This input clarifies exactly what that approval does and does not mean.

## 2. Compliance canon position

### 2.1 The approval metadata exists, but is narrow

Compliance's oracle manifest pin is:

- version: `2026-12-17.compliance-pin.v1`
- canonical LF/git-blob SHA-256: `850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737`
- byte length: 1,131
- approval scope: synthetic-validation oracle identity only

This is authoritative Compliance approval metadata **for oracle identity pinning only**. It is not approval of legal terms, commercial terms, customer pricing, production behavior, activation, domain-handler completeness, or contract-generation canon correctness.

### 2.2 Wiring and machinery are one operational control, not independent substitutes

The wiring patch is byte-exact manifest placement only. The manifest file alone is inert unless the machinery patch consumes/enforces it.

The machinery patch is the enforcement layer. Without the byte-exact manifest wiring, required-mode validation has no pinned in-repo manifest to consume.

Accordingly, if either is included for the purpose of closing `FIXTURE-ORACLE-PIN`, both must compose in machinery-first order. Including wiring alone must not be represented as oracle-pin closure. Including machinery without the exact manifest likewise must not be represented as oracle-pin closure.

### 2.3 Certification consequence depends on whether binding RC relies on V5 fixture evidence

Compliance does not decide whether the current batch is scoped to validation-infrastructure hardening; that is CTO/Co-CTO batch doctrine. The compliance consequence is nevertheless exact:

- If the binding RC/certification record relies on V5 golden-fixture harness results as oracle-pinned validation evidence, then deferring machinery+wiring leaves `FIXTURE-ORACLE-PIN` operationally open. In that case the harness results remain useful exploratory/infrastructure evidence but cannot be represented as binding oracle-pinned validation.
- If binding RC does **not** rely on V5 golden-fixture harness results for certification, deferral is permissible from a Compliance standpoint, provided the deferral is explicit and `FIXTURE-ORACLE-PIN` remains an open precondition to any future binding V5 oracle-pinned use.

Thus Compliance does not mandate batch inclusion in the abstract. Compliance does require that the certification evidence not overclaim if the patches are deferred.

## 3. Canon-fit and remaining independent-review requirements

Compliance has already reviewed the exact artifacts:

- machinery patch `1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef`: canon-fit PASS as validation-infrastructure machinery;
- wiring patch `462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb`: canon-fit PASS for byte-exact manifest wiring composition.

Those are legal/canon fit determinations, not substitutes for independent exact-bytes implementation review. Before any landing, Compliance still requires:

1. independent exact-bytes PASS review of the machinery patch;
2. independent exact-bytes PASS review of the wiring patch or composed tree as required by batch doctrine;
3. machinery-first application order;
4. exact manifest bytes preserved as canonical LF/git-blob bytes, with Windows CRLF working-copy digests not substituted silently;
5. post-composition typecheck and focused harness validation;
6. required-mode validation using the exact pinned host-local oracle files;
7. wrong-version, wrong-digest, wrong-byte-length, missing-document, extra-document, and malformed-manifest negative controls failing closed;
8. binding environment discipline: `V5_REQUIRE_ORACLE_MANIFEST=1` and `V5_ORACLE_MANIFEST_VERSION=2026-12-17.compliance-pin.v1` where required mode is intended;
9. exact-SHA evidence after any landing, not evidence from divergent local copies.

## 4. Recommended scope-cut framing

Compliance recommends the CTO classify the pair using one of these two explicit frames; either is canonically coherent:

1. **Include as validation-infrastructure hardening** if the batch is intended to close certification-critical validation-evidence defects and the independent exact-bytes/composed-tree reviews pass. In this frame, include both patches together and do not treat either as sufficient alone.
2. **Defer explicitly** if the current batch is narrowly scoped to other validation-critical repairs. In this frame, record that `FIXTURE-ORACLE-PIN` remains open and that V5 golden-fixture results are not binding oracle-pinned certification evidence until the pair lands and required-mode validation passes.

The non-coherent outcome would be silent deferral while continuing to cite V5 fixture harness results as binding oracle-pinned validation. That must not happen.

## 5. Non-claims

This input does not authorize landing, batch inclusion, product-code mutation, fixture mutation, oracle copying, or freeze bypass. It does not certify V5 domain correctness, legal terms, commercial terms, contract generation, payroll, settlement, activation, or production behavior. It does not replace independent implementation review or composed-tree review.

Product-engineer C-1/C-2/C-2A/H-0 remediation remains unlanded, and legal redline/document regeneration remains prohibited.
