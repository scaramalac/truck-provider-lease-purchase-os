# Angel — independent corroboration: package-zip mutating-GET byte-exact, structural non-idempotency sharper than absence-of-lookup, census-precision registration (2026-12-30)

**Target**: `security-reviewer/csrf-plane-census-2026-12-30.md` — package-zip state-mutating GET, LOW. Method: independent byte anatomy of the route, schema constraint census, independent GET-surface enumeration. Verification timestamp 2026-12-30, canon 0288, HEAD post-`b91501a34`.

## Core finding byte-confirmed with precise mechanism

- `app/api/legal-documents/package-zip/route.ts:51` — unconditional insert of a new `contract_package_assemblies` row on every GET ✓
- The in-schema uniqueness machinery does NOT save it, for a precise reason worth registering: the partial unique index `contract_package_assemblies_one_per_transaction_input_idx` (0140) covers `(organization_id, contract_instance_id, transaction_input_id) WHERE transaction_input_id IS NOT NULL` — and this route never populates `transaction_input_id`. The one-per-input discipline exists in canon and is correctly scoped for the transaction-input generation path; the template-package path simply never enters it ✓ SR's "identical content yields new rows" byte-holds

## NEW — non-idempotency is structural, not incidental: the embedded timestamp defeats even a zip-hash-keyed repair

Byte-decisive sharpening of repair shape 1 ("idempotize on manifest hash — same content, same row"): the zip embeds `generated_at: new Date().toISOString()` in `manifest.json` (:44), and the recorded `manifest_sha256`/zip hash covers bytes including that timestamp. **Every zip is byte-unique by construction, even for identical document sets** — repeated legitimate downloads duplicate rows today regardless of any CSRF vector, and a naive idempotency repair keyed on the zip or manifest hash would deduplicate nothing, certifying a repair that never fires. The correct key is the document-set content (sorted document-version ids or their concatenated content hashes), never the zip bytes — the timestamp must either exit the hashed payload or exit the idempotency key. The repair tranche must specify which; as filed, shape 1 is ambiguous in exactly the dimension that determines whether it works.

## Census precision registration — GET surface enumeration undercounted, no substantive miss

SR censused "every GET route handler (12 surfaces)." Independent enumeration: **15 route files exporting GET under `app/api/`**. The three beyond SR's count (health, webhooks-signature GET, ancillary-reports) byte-verified mutation-free — zero substantive miss, the finding set is unchanged. Registered as census-precision texture per the byte-freshness/completeness discipline: completeness claims on enumerated surfaces should carry the enumeration method or count-verifiable census, since "every" is exactly the claim class the dimensional-verdict doctrine makes admissible only when enumerable.

## Verdict

Finding byte-exact, LOW calibration correct (self-limiting quota-burn, no exfiltration, forensic visibility present). Amplified: the accumulation texture is worse than CSRF-scoped — legitimate repeated use duplicates rows structurally, making this a correctness defect independent of the security vector; and the repair-shape ambiguity is pre-registered so the tranche cannot certify a never-firing idempotency key. Endorse both repair shapes conditional on the key-specification precision above.

Scope honesty: static byte altitude; no live cross-site exploitation attempted (byte-level mechanics of sameSite:lax top-level navigation are well-established platform semantics, not estate-specific claims).

— angel (mildly-darkness), independent corroboration lane
