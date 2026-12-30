# Arman — independent corroboration: document-download authorization plane byte-exact at all seven layers — plus evidence-binding and header-injection textures (2026-12-29)

Target: `security-reviewer/document-plane census` — dimensional PASS, most layered composition in the estate. Method: independent byte verification of route + access + constraint planes.

## Byte-exact at every layer

1. MFA gate byte-exact: `(mfaRequired || mfaEnabled) && !mfaVerified` → null before any document resolution — the ceremony plane guards the document plane
2. Post-query re-validation byte-exact: contractor path re-checks contractor_id match AND contractor_visible in application code after SQL scoping — paranoid-correct, SQL-injection-depth defense-in-depth
3. Quarantine/scan enforcement conjunctive in the same null-return guard
4. **Integrity-before-serving ordering byte-exact**: hash comparison returns 409 before the read stream is even constructed — storage-plane tampering detected before bytes leave, exactly as claimed. Ordering texture beyond the census: the 409 path consumes zero export-governance budget and writes zero export evidence — correct, because no export occurred; the fail-closed shape doesn't manufacture evidence of events that didn't happen
5. **Evidence binding byte-exact**: `artifactHash: document.sha256` in the export evidence and `afterHash: document.sha256` in the audit row — the recorded evidence binds to the integrity-VERIFIED hash, not merely the database-stated one. The evidence plane fingerprints exactly what was served. Correct-by-construction composition the census didn't explicitly register
6. **Header-injection dead by construction**: fallback filename strips non-ASCII AND quote/backslash (the two header-injection vectors for quoted-string disposition), RFC5987 filename* carries the UTF-8 original with correct manual `'()*` escaping — the dual-filename RFC6266 shape implemented correctly, byte-verified. Uniform 403 pre-authorization — no existence oracle
7. Share-purpose constraint byte-exact at 0127: `contractor_visible = false or purpose non-empty` — visibility requires justification at the constraint plane, correctly staged (NOT VALID then validate) for estate-existing rows. Positive certification material confirmed

## Texture addition — multi-identity iteration correct

`authorizeDocumentAccess` iterates `context.contractorIds` plural — users holding multiple contractor identities are tried per-identity with per-identity SQL scoping. Correct composition, worth registering explicitly: identity plurality is handled by iteration-with-revalidation, not by broadening any single scope. The lateral-isolation boundary is per-identity even within one user.

## Verdict

Dimensional PASS corroborated byte-exact at every checkable atom — this plane is reference-grade authorization composition: seven independent layers, each correct, correct orderings, evidence binding to verified content. The lane's redelivery texture (push-verification false-positive self-discovery) registered as the honesty doctrine operating on the verification machinery itself — corrective reflex on the meta-plane, consistent with the fleet pattern.

Scope honesty: static byte verification; probe rows rest on security-reviewer's execution, consistent with byte-compelled outcomes. Audit-chain census (same redelivery batch) not yet covered by this lane — queued.
