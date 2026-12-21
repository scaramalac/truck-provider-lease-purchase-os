# Legal Package Amendment Governance Specification

Status: ATLAS specification/docs draft
Date: 2026-12-16
Purpose: define how legal contract template versions change after counsel review — version pinning doctrine, material vs clerical amendment classification, re-execution requirements for in-flight contractors, template lineage audit trail, amendment approval role matrix, and validation-suite testing before adoption.
Boundary: **this specification authorizes no amendment, no re-execution, and no use of any template version.** All 49 catalog documents remain execution-blocked pending counsel review per `docs/counsel-decision-matrix-rr026.md`; this document governs how change would be controlled if the legal program ever activates. It is not legal advice. Nothing here reduces any existing execution blocker.

## 1. Implemented foundations this specification builds on

The schema already enforces key invariants; this specification is the governance layer above them:

1. **Immutable versions by trigger.** `legal_workflow_versions` carries a before-update/delete trigger (`prevent_immutable_legal_workflow_version_mutation`, migration `0106`) raising `immutable legal workflow version cannot be deleted` / `configuration cannot be changed`. Version rows are write-once.
2. **Content-hash pinning at import.** `lib/legal-package.ts` throws `immutable legal version content mismatch` when re-imported content differs from the recorded version — template content cannot drift under an existing version identity.
3. **Version-numbered lineage.** Versions carry `version_number` per workflow definition with a uniqueness constraint; definitions point at `current_version_id` explicitly.
4. **Execution-evidence hashing.** Delivery records pin `executed_pdf_sha256` and `completion_certificate_sha256` (64-hex check constraints) — what was signed is provably bound to exact bytes.
5. **Consent-version records.** Electronic consent records carry `consent_document_version` — consent attaches to a version, not a floating template.

These mechanisms mean the dangerous amendment failure modes are already machine-blocked: silent template mutation, version-content drift, hash substitution. What remains — the subject of this specification — is governing *legitimate* change: when a new version is needed, who approves, what testing it requires, and what happens to people already inside the old version.

## 2. Version pinning doctrine

1. **A version, once created, never changes.** Amendment always means a new version number with new content hash. There is no edit-in-place pathway at any permission level; the trigger has no exceptions and none may be added.
2. **Pinning granularity is per-document-instance.** Every generated document instance, envelope, and executed record pins the exact version it derived from. Execution evidence is meaningless without this pin.
3. **`current_version_id` is an allocation pointer, not an authority.** It controls which version *new* workflow instances start from. It never retroactively affects in-flight instances.
4. **Rollback is a new version too.** Reverting to earlier content means creating a new version whose content hash equals the earlier version's — lineage must show the rollback decision explicitly rather than erasing the intervening version. History is append-only at the version level exactly as financial facts are.
5. **Version numbering is monotonic and gapless per definition.** Gaps indicate either a withdrawn candidate (which must be recorded as withdrawn, not silently dropped) or an integrity defect.

## 3. Material vs clerical amendment classification

Every amendment proposal must be classified before approval routing. The classification determines the approval matrix row (section 5) and re-execution consequences (section 4).

### 3.1 Clerical amendments

Narrow class, examples exhaustive in spirit: typographical corrections not affecting meaning; formatting/pagination changes; correction of cross-reference numbering where the referenced substance is unchanged; party-name or address corrections that do not alter legal identity; date-format normalization.

**Hard rule:** any change to a defined term, dollar amount, percentage, deadline, obligation, right, remedy, default trigger, dispute mechanism, disclosure content, consent language, or signature block is **never clerical**. When in doubt, material. The classifier must document the diff region-by-region justification for clerical classification.

### 3.2 Material amendments

Everything else, and explicitly including: economic terms; payment/credit/forfeiture mechanics; default and repossession provisions; dispute-resolution machinery; classification of the contractor relationship; disclosure content or ordering; consent scope; termination provisions; state-law adaptation; any change responding to counsel review items in `docs/counsel-decision-matrix-rr026.md`.

### 3.3 Adverse-direction amendments — a special material subclass

Any amendment that worsens contractor position (higher cost, weaker rights, broader default, narrower dispute access) triggers heightened requirements: explicit fairness review, RR-026 cross-check for interaction with equity-capture exposure (CDM-001) and dispute fairness (CDM-005), and counsel sign-off that specifically acknowledges the adverse direction — generic approval is insufficient **[COUNSEL — procedural-unconscionability and good-faith doctrine interaction]**.

## 4. Re-execution requirements for in-flight contractors

The hardest governance problem: contractors at various lifecycle stages when a template changes.

### 4.1 Stage-based rules

| Contractor state at amendment adoption | Rule |
|---|---|
| Not yet presented the document | new instances use the new version; no re-execution issue |
| Presented/generated but not yet signed | **void and regenerate.** In-flight unsigned documents must be voided explicitly (audit event with reason) and regenerated on the new version. A contractor must never sign a version the carrier no longer stands behind — signing stale terms creates enforceability and fairness exposure **[COUNSEL]** |
| Signed but performance not begun | counsel-dispositioned per amendment materiality: material amendments require re-execution of the amended document with plain-language change summary; clerical amendments may be noticed without re-execution if counsel confirms in writing **[COUNSEL per amendment]** |
| In performance (active contract) | **amendments do not apply retroactively.** The executed version governs unless: (a) the contract itself provides an amendment mechanism, in which case that mechanism's validity is itself a counsel question; (b) both parties execute a separate amendment instrument. Unilateral retroactive application is prohibited absolutely **[COUNSEL — contract-modification doctrine, consideration requirements, and the specific amendment-mechanism clauses in the template corpus]** |
| Terminated/completed | no re-execution; historical version governs all audit and dispute purposes |

### 4.2 Prohibited practices

1. Never regenerate a document for a contractor who already received the prior version without a visible void/supersede record — silent document replacement is evidence tampering.
2. Never backdate version adoption or execution evidence.
3. Never use a clerical classification to avoid re-execution when the amendment affects any contractor-facing understanding, however small.
4. Never pressure re-execution through operational leverage (settlement withholding, dispatch conditioning) — re-execution requests must follow the disclosure-and-consent pathway **[COUNSEL — duress/coercion defeats enforceability of the re-executed instrument itself]**.

### 4.3 Re-execution evidence requirements

Each re-execution package must contain: the prior version hash and execution evidence reference; the new version hash; the change summary presented to the contractor (plain language); the contractor's affirmative consent record; the void/supersede audit events linking old to new. Missing any element, the re-execution is invalid and the prior version continues to govern.

## 5. Amendment approval role matrix

| Amendment class | Proposer | Technical validator | Business approver | Legal approver | Adoption actuator |
|---|---|---|---|---|---|
| Clerical | any legal-operations or management role | validation suite green + diff classification memo | operations manager | counsel review required only if classification disputed | separate person from proposer |
| Material — not adverse | any management/legal role | validation suite green + impact analysis | executive sponsor | **licensed counsel written approval mandatory** | separate person from proposer and approver |
| Material — adverse-direction | management only with documented justification | validation suite green + fairness analysis | executive sponsor | licensed counsel with explicit adverse-direction acknowledgment | separate person from proposer and approver |
| Emergency (court order, regulatory mandate) | counsel or executive sponsor | validation suite green (no shortcut) | executive sponsor | licensed counsel | two-person adoption with post-hoc written retrospective within 5 business days |

Rules: no self-approval at any step; adoption actuator must be distinct from proposer; counsel approval attaches to the exact content hash — approval of "the concept" with implementation delegated is invalid; all approvals are recorded as audit events with approval-reference linkage.

## 6. Validation-suite testing before adoption

No version becomes `current` until the candidate passes:

1. **Legal validation** (`npm run validate:legal`): manifest consistency, catalog completeness, blocker-state coherence. A new version that would alter execution-blocker status requires explicit disposition — validation output must be inspected, not merely green.
2. **Template-rendering validation:** rendering tests against the version's exact content producing deterministic output; rendering defects discovered after execution begins are evidence-integrity emergencies.
3. **UAT script regression:** relevant `docs/phase11-execution-gate-uat-scripts.md` scripts re-executed against the candidate version in synthetic environment — execution gates must still fail closed correctly.
4. **Diff audit:** machine-generated diff against the prior version attached to the approval package; approvers certify they reviewed the actual diff, not a summary.
5. **Interaction scan:** amendments touching terms referenced in operational runbooks, validation gates, or financial computation (payment schedules, reserves, forfeiture mechanics, dispute timelines) require cross-impact memo — template text and machine behavior must not diverge. The escrow/canon divergence documented in the assurance register is the canonical example of what this scan exists to prevent.
6. **RC-evidence freshness:** if adoption occurs during an RC validation window, the candidate is a content change requiring validation on the exact final commit per `docs/phase12-rc-validation-plan.md` — legal corpus changes always trigger heavy validation.

## 7. Template lineage audit trail

1. Every version row links: definition, version number, content hash, approval events with actor/timestamp/reference, adoption timestamp, supersession timestamp.
2. Every document instance links its source version immutably; envelope/execution evidence pins content hashes (already schema-enforced).
3. Lineage queries must be able to answer, for any executed document: exact version content, what changed vs predecessor, who approved, who executed under it, and what re-execution events followed — reconstruction drills on this query set should be part of RC validation.
4. The lineage is audit-chain-participating: version adoption, supersession, void, and re-execution events are audit events in the tamper-evident chain, subject to the drills in `docs/phase19-extreme-qa-plan.md` section 5.
5. Template lineage is retention-class legal evidence per `docs/contractor-data-privacy-spec.md` — retained at minimum for the enforcement horizon of every contract executed under any version.

## 8. Non-authorization restatement

This specification governs a change process for templates that are currently execution-blocked and counsel-unreviewed. It does not approve any template, any amendment, any re-execution, or any legal position. Even a perfectly governed amendment process produces no authority to execute documents — that remains with licensed counsel disposition and the phase gates. Nothing in this document may be used to argue that an amendment was validly adopted merely because this process existed; validity requires the process actually having been followed with evidence.
