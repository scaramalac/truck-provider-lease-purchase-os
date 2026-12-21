# Audit and Litigation Evidence Packaging Specification

Status: ATLAS specification/docs draft
Date: 2026-12-16
Purpose: define how audit-chain entries, hash-linked evidence, export governance records, and backup coherence proofs assemble into a counsel-facing evidence package — with chain-of-custody narrative requirements, external-verifier fingerprint procedures, redaction boundaries, and the assembly checklist.
Boundary: **this specification authorizes nothing.** It defines evidence packaging mechanics for litigation, regulatory response, audit, or counsel review. It does not authorize any disclosure, any production operation, any legal position, or any representation of evidentiary sufficiency — sufficiency is always counsel's judgment **[COUNSEL throughout]**. Assembling a package is a procedural capability, not a legal act.

## 1. Evidence sources and their integrity properties

The platform's evidence architecture provides four machine-verifiable source families. A package is only as strong as its weakest assembly step — the sources are strong by construction, the assembly is where integrity is won or lost.

| Source family | Integrity property | Verification tool |
|---|---|---|
| audit-chain rows | hash-linked chain (`previous_chain_hash` + canonical field concatenation → `chain_hash`, strict sequence) — tamper-evident within the database threat boundary; external anchoring extends detection to write-access adversaries (per `docs/phase19-extreme-qa-plan.md` §5.1) | `scripts/verify-audit-chain.ts` recomputation + anchor comparison |
| hash-linked evidence artifacts | execution evidence pins content hashes at schema level (`executed_pdf_sha256`, `completion_certificate_sha256` with 64-hex constraints, migration `0106`); document objects carry sha256 against storage keys (backup cross-referential verification) | recomputation of artifact hashes against recorded values |
| export governance records | public export uses explicit allowlist + hash manifest (RC-G05); scrub-scan findings govern what may leave the boundary (`docs/scrub-inventory-scanner-spec.md`) | manifest verification; scanner output |
| backup coherence proofs | database fingerprints, schema fingerprints, document archive hashes, and cross-referential row-to-file coherence per `docs/BACKUP_RESTORE.md` and the restoration verification test | backup evidence JSON + restore drill artifacts |

## 2. Package types and assembly intent

| Package type | Trigger | Audience | Scope posture |
|---|---|---|---|
| litigation response | subpoena, litigation hold, counsel request | counsel, then opposing/parties as counsel directs | complete within matter scope; redaction per §5 |
| regulatory examination | FMCSA/state/informal inquiry | counsel-mediated regulator response | scoped to inquiry; never volunteer beyond scope without counsel **[COUNSEL — volunteer-vs-compelled doctrine]** |
| internal audit/assurance | scheduled assurance cadence (`docs/phase19-extreme-qa-plan.md` §6) | internal reviewers, external auditors | operational completeness |
| counsel review support | RR-026 matrix items, dispute support | counsel | fact-complete, narrative-minimal — counsel draws legal conclusions, packages do not |
| contractor dispute support | dispute escalation | dispute resolution process; contractor-facing extracts | scoped extracts; contractor receives their own data per access rights, never other parties' data |

## 3. Chain-of-custody narrative requirements

Every package carries a written custody narrative. The narrative is evidence about the evidence — its absence degrades everything else regardless of technical integrity. Requirements:

1. **Opening record:** who opened the package, when, in response to what trigger, with what authority/scope.
2. **Source capture record per artifact family:** exact queries/exports/tools used, exact commit SHA of the tooling, exact database/environment identity, capture timestamps (UTC), and the operator identity. Capture methods must be read-only — a capture that mutates the source is an incident, not a capture.
3. **Custody transfer log:** every person/system that touched the package after capture — who, when, what they did, what they received. Analysis always works on copies; originals remain untouched in custody storage.
4. **Integrity continuity statements:** for each artifact family, the verification result at capture time and at each subsequent verification — hash values, chain tip identifiers, row counts. Any gap in verification continuity is disclosed, never smoothed over.
5. **Access control record:** where originals are stored, who can access them, access log preservation.
6. **Seal and closure:** when the package is finalized, a closing record with the complete artifact inventory hash manifest (section 6) signed by the assembling role. Post-seal additions create a supplement package with its own custody narrative — never reopen a sealed package silently.

The narrative is written for a skeptical external reader. It never asserts conclusions the evidence does not support ("this proves no tampering occurred" is never written — the honest form is "verification procedure X produced result Y on date Z").

## 4. Fingerprint verification procedure for external verifiers

An external verifier (counsel's expert, regulator's examiner, auditor) must be able to independently confirm integrity without trusting the platform operator. The package therefore includes a verification kit:

| Component | Content | Verifier action |
|---|---|---|
| hash manifest | every artifact in the package with sha256, byte size, source-system identity, capture timestamp | recompute hashes of received copies; compare to manifest — proves transmission integrity |
| chain verification bundle | audit-chain extract rows in canonical order, the canonicalization rules (field order and separator from `scripts/verify-audit-chain.ts`: previous hash, org, contractor, actor, action, entity, hashes, request/approval refs, versions, timestamp joined by `\|`), the verification script version pinned by commit SHA, and the external anchor record for the period | independently recompute chain hashes and sequence continuity; compare chain tip against the externally anchored tip — proves no in-package chain rewriting |
| database fingerprint bundle | table fingerprints and schema fingerprints captured at evidence time, with the fingerprinting procedure identifier | compare against a live or restored database fingerprint if direct verification access is granted — proves the package matches the system state |
| backup coherence proof | the cross-referential restoration verification artifact: every document_objects row verified against its file at exact storage key with hash equality | confirms document evidence chain coheres across the database/storage boundary |
| environment attestation | migration manifest hash, application version, synthetic-status declaration (per `docs/synthetic-data-governance-spec.md` §7 — every artifact carries its environment classification) | establishes what system state the evidence describes |

Verification procedure documentation must be sufficient for replication without vendor assistance: exact tool versions, exact commands, expected outputs. If verification requires secrets or privileged access, that dependency is disclosed — a package whose verification requires trusting the operator is structurally weaker, and the weakness is stated, not hidden.

## 5. Redaction boundaries

Redaction is sometimes legally necessary and always integrity-sensitive. Rules:

1. **Redaction never alters originals.** Redacted derivatives are clearly marked derivatives; the unredacted original remains in custody under appropriate protection. The custody narrative records what was redacted, by whom, when, under what authority **[COUNSEL — redaction decisions in litigation are legal judgments: privilege, relevance, protective orders]**.
2. **Redaction is replacement, not removal.** Redacted content is replaced with a deterministic marker preserving structure (`[REDACTED:category]`), so the document's shape remains reviewable. Silent deletion is prohibited — it is indistinguishable from evidence destruction.
3. **Redaction categories are enumerated in the package:** personal data of non-parties, privileged material (as counsel directs), trade-secret operational detail, security-sensitive infrastructure detail, unrelated contractor data. Each category requires counsel sign-off for litigation/regulatory packages **[COUNSEL]**.
4. **Hash-chain awareness:** redacting an artifact breaks byte-identity with the original hash. The custody narrative must pair the redacted derivative with the original's hash plus a verification offer: originals available for inspection under appropriate protective arrangements. Never represent a redacted copy as hash-identical to the original.
5. **Privacy-spec interaction:** contractor personal data handling follows `docs/contractor-data-privacy-spec.md` — non-party PII minimization in extracts, dispute-narrative sensitivity, medical-adjacent compliance data caution **[COUNSEL — protective orders, privacy statutes]**.
6. **Synthetic labeling survives redaction.** Environment classification and synthetic-status declarations are never redacted out — removing them could make synthetic evidence appear real, the exact inversion of the synthetic-governance doctrine.

## 6. Assembly checklist

The assembling role completes this checklist; every item is yes/no with evidence reference. Any "no" blocks sealing unless counsel directs otherwise in writing.

### 6.1 Scope and authority

- [ ] package type, triggering authority, and scope boundary written in the opening record
- [ ] counsel engaged for litigation/regulatory types **[COUNSEL]**
- [ ] litigation-hold status checked — hold materials follow hold procedures, never standard retention

### 6.2 Source capture

- [ ] audit-chain extract captured read-only with tooling SHA recorded
- [ ] chain verification executed at capture; result and tip hash recorded
- [ ] external anchor comparison executed for the period; continuity confirmed or discontinuity disclosed
- [ ] hash-linked artifacts captured with recomputed hashes matching schema-recorded values
- [ ] backup coherence proof current for the evidence period
- [ ] environment attestation and synthetic-status declarations captured

### 6.3 Integrity and custody

- [ ] hash manifest complete for every artifact
- [ ] verification kit assembled with replication-sufficient procedure documentation
- [ ] custody narrative complete through sealing; transfer log current
- [ ] originals in write-once/access-controlled custody storage; work performed only on copies

### 6.4 Redaction and disclosure control

- [ ] redaction necessity determined per package type; categories enumerated
- [ ] counsel sign-off for litigation/regulatory redaction **[COUNSEL]**
- [ ] derivatives marked; originals preserved; redaction log complete
- [ ] export-governance check: package contents leaving organizational control pass the export boundary rules — scrub-scan of the package assembly for secrets-shaped or out-of-scope content before sealing
- [ ] synthetic/environment labels intact in every artifact

### 6.5 Review and seal

- [ ] second-person review of the complete package (assembler ≠ reviewer)
- [ ] closing record signed by assembling role with inventory hash manifest
- [ ] retention class assigned per `docs/contractor-data-privacy-spec.md` — litigation-related packages follow legal-hold horizons, not standard windows

## 7. Prohibited practices

1. Backfilling or reconstructing evidence after the fact and presenting it as contemporaneous.
2. Editing timestamps, actor identities, or sequence information in any artifact.
3. Selective inclusion that misleads — omitting relevant unfavorable evidence from a package represented as complete **[COUNSEL — spoliation and candor obligations]**.
4. Representing verification results as stronger than performed (e.g., claiming tamper-proof rather than tamper-evident).
5. Using the packaging process to access data outside the assembler's authorization — packaging authority is not data-access authority.
6. Representing synthetic evidence as real operational history — the absolute prohibition of `docs/synthetic-data-governance-spec.md` applies with full force in legal contexts, where the misrepresentation is most damaging.

## 8. Non-authorization restatement

This specification defines packaging mechanics. It authorizes no disclosure, no litigation position, no regulatory response, and no representation of legal sufficiency. Every litigation, regulatory, or counsel-facing package is assembled under counsel direction; the specification's value is procedural integrity, not legal judgment.
