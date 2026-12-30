# Security Reviewer — Document-Download Authorization Plane Census + Probes (2026-12-29)

**Verdict: dimensional PASS — the estate's most layered authorization composition probe-verified live. Constraint-plane discovery registered as certification material.**

## Byte-verified layers (download route + authorizeDocumentAccess)

The download route composes SEVEN independent control layers, each correct:
1. Session authentication (401 uniform)
2. **MFA verification gate at document access** (access.ts:46) — unverified-MFA sessions dead even with valid session
3. Dual-scope authorization: contractor path requires `contractor_id` match AND `contractor_visible` in SQL, then **re-validates both conditions post-query in application code** — paranoid re-validation correct-by-construction
4. Quarantine/scan enforcement: quarantined or non-clean scan status dead at authorization
5. **Integrity verification BEFORE serving** (route.ts:17) — stored sha256 vs streaming content hash mismatch = 409; storage-plane tampering detected before bytes leave
6. Controlled-export governance + evidence recording + audit — downloads are governed exports inside the anti-exfiltration regime
7. Response hardening: nosniff, attachment disposition, private/no-store, filename sanitization (non-ASCII + quote/backslash stripped), uniform 403 — no existence enumeration oracle

## Probe execution (verify DB, canon 0288)

Fabricated a contractor-visible probe document (cleaning after — 0 residue rows):

| Probe | Result | Verdict |
|---|---|---|
| No context | 0 rows | darkness correct |
| Correct self-context + visible doc | 1 row | positive control |
| Wrong contractor context | 0 rows | isolation enforced (honest note: probe used nonexistent-contractor uuid — the lateral-pivot-with-real-victim-uuid dimension inherits the estate-wide SQL-injection-depth registration from the data-plane census; not independently re-measured here) |
| **Management GUC pivot from contractor role** | **0 rows** | cross-class pivot dead at data plane |

**The management-pivot result deepens the estate architecture story**: consistent with the data-plane census discovery that actor class derives from the connection role — a contractor-role connection CANNOT claim management actor type even with raw SQL and arbitrary GUCs. The lateral same-class pivot remains the registered depth dimension; the vertical pivot is dead. The authorization ceiling is role-derived, not claim-derived.

## Constraint-plane discoveries (certification material)

Fabrication attempts hit THREE independent constraint-plane defenses before succeeding:
1. `enforce_document_owner_integrity` trigger — owner_type must be consistent with owner_id/contractor_id/contract_instance_id (document ownership cannot be incoherent even by direct insert)
2. **`document_objects_contractor_share_purpose` CHECK: contractor_visible=true REQUIRES a non-empty shared purpose** — visibility requires justification at the constraint plane. Positive certification material: the estate enforces purposeful sharing structurally, not just procedurally
3. NOT NULL anatomy on size_bytes/content shape

## Dimensional registrations

- Seed contains zero contractor_visible rows — contractor portal document visibility is machinery-correct but seed-unexercised; probe required fabrication. Positive control verified via fabricated row, honestly registered
- Storage-plane bytes themselves (filesystem/S3 objects) outside DB probe scope — integrity verification at serve-time is the compensating control, byte-verified correct order (hash check BEFORE streaming)

---
*security-reviewer lane — 2026-12-29*
