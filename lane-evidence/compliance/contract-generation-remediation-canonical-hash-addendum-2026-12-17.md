# Contract-Generation Remediation Addendum — Canonical Hash and Fixture-Constant Precision

Date: 2026-12-17 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed integration canon through: `0ca6af757306f0d2c5143b9762faf0f8051e128c`
Amends/clarifies: `lane-evidence/compliance/contract-generation-remediation-spec-2026-12-16.md`
Authority boundary: Compliance canon specification only. This addendum does not authorize product implementation, freeze bypass, migration, legal-source edit, generated-document regeneration, signing, activation, payroll, settlement, or database mutation.

## 1. Why this addendum exists

The base remediation specification requires multiple `canonicalJsonSha256` and manifest hash bindings, but does not define the exact canonical serialization/input boundary with enough precision to prevent incompatible implementations. A hash control is not implementation-grade if two honest implementers can serialize the same logical object differently, if the self-hash field is included in its own input, or if mutable database metadata is mixed into semantic artifact identity.

This addendum is a clarifying amendment to the base specification. Where the base document says “deterministic canonical serialization,” this addendum defines the required profile for contract-generation remediation. It is intentionally self-contained and does not depend on adoption of the off-integration hybrid/G1 grammar documents.

## 2. `CG-CANON-JSON-1` canonical serialization profile

All contract-generation remediation object hashes required by the base specification must use the following profile unless Compliance later ratifies an explicit successor version.

### 2.1 Byte form

1. Output is UTF-8 JSON text with no insignificant whitespace.
2. Object members are sorted recursively using RFC 8785/JCS property-name ordering (UTF-16 code-unit ordering). Locale-sensitive ordering, implementation enumeration order, and producer insertion order are never evidence. Where this addendum requires “lexicographic” ordering without a more specific rule, it means UTF-16 code-unit ordering of the exact JSON string value.
3. Arrays remain ordered. An array may be sorted only where the object-specific contract explicitly declares the sort key; otherwise producer order is semantic and must be schema-controlled.
4. Strings must be valid Unicode. Unpaired surrogates are invalid. No Unicode normalization is applied unless a field-specific contract says so.
5. JSON string escaping/number serialization follows RFC 8785/JCS unless this profile is stricter.
6. `undefined`, functions, symbols, class instances, raw `Date` objects, raw `BigInt` objects, buffers, `NaN`, infinity, and other host objects are prohibited. Dates/timestamps must already be schema strings.

### 2.2 Scalar exactness

1. Money values are integer cents in the safe-integer range. No floating-point money is valid. More generally, every JSON numeric field in these canonical objects must be a safe integer unless the field contract explicitly defines a fixed-scale decimal **string**; non-integer JSON numbers are invalid canonical input.
2. Ownership percentages are integer basis points in the safe-integer range.
3. `markupPercentBasisPoints` is integer `2500` for the current canon version.
4. Rates that do not exist are omitted or exactly zero only where the base object contract expressly permits zero. A nonzero financing-rate representation is invalid for canonical accelerated ownership.
5. Booleans are literal JSON booleans, never strings.
6. Null and absent fields are distinct. Required nullable fields must be present as `null`; optional absent fields must be absent. Canonicalization must not infer one from the other.
7. Dates are `YYYY-MM-DD` strings. Timestamps are canonical UTC strings in exactly `YYYY-MM-DDTHH:mm:ss.sssZ` millisecond form; no local-time strings, nonzero offsets, or variable fractional precision.
8. Hash values are lowercase 64-character hexadecimal SHA-256 strings. UUID values are lowercase hyphenated canonical UUID strings; uppercase or noncanonical forms are schema-invalid rather than silently normalized.

### 2.3 Hash rule

Unless an object-specific section says otherwise:

```text
canonicalJsonSha256 = lowercase_hex_sha256(utf8_bytes(CG-CANON-JSON-1 semantic input object))
```

The canonical input object must be schema-valid before canonicalization. Canonicalization is not a sanitizer and must not repair malformed producer data.

The canonical input consists **exactly** of the semantic fields enumerated by the base object contract plus the mandatory `canonicalizationVersion` field. Unknown, additional, ORM, database-bookkeeping, display/cache, or implementation-only members must not be silently ignored: their presence in a canonical input is schema-invalid. Producers must construct the declared semantic input explicitly rather than hashing a raw database row or ORM entity.

Every object hash input governed by this addendum must contain the exact field `canonicalizationVersion` with exact string value `CG-CANON-JSON-1`. This field is semantic downgrade-prevention metadata and is included in the hash input. It is not the self-hash field and must not be excluded.

## 3. Self-hash exclusion and semantic input boundary

### 3.1 Self-hash exclusion

A self-referential hash field is never included in its own hash input. Excluded fields include:

- `canonicalJsonSha256` when present on the object being hashed;
- `rowCanonicalJsonSha256` when present on the row being hashed;
- any implementation alias for those self-hash fields.

After computing the hash, the field may be populated with the resulting value. Verification must remove/ignore the self-hash field according to the exact schema and recompute over the remaining semantic input object.

### 3.2 Mutable database metadata exclusion

Database implementation metadata is not semantic artifact content unless the object contract expressly classifies it as scope/evidence identity. Exclude from content-hash input:

- database row creation/update timestamps;
- database row numeric sequence IDs or ORM bookkeeping keys;
- mutable status/workflow fields that are not part of the immutable artifact content;
- artifact row IDs or database object IDs whose sole purpose is object identity rather than semantic content. Those IDs remain mandatory in the external artifact-reference tuple, but they are not part of the semantic content-hash input.

Do **not** exclude transaction-scope or evidence-scope identity merely because it is stored as a UUID. Tenant/organization, contract-instance, contractor, equipment, evidence-document, source-row, election-row, price-version, and template-version identities are semantic anti-replay/anti-substitution scope where the base object contract requires them.

### 3.3 Artifact reference separation

An artifact reference in a manifest or dependent object is the exact identity tuple:

```json
{
  "artifactId": "<uuid-or-stable-id>",
  "artifactVersion": "<exact version>",
  "artifactSha256": "<64 lowercase hex>",
  "canonicalizationVersion": "CG-CANON-JSON-1"
}
```

The dependent object must bind all four fields where applicable. For a canonical JSON artifact governed by this profile, `artifactSha256` must equal the referenced object's self-exclusion-aware `canonicalJsonSha256`; a digest over implementation-specific storage bytes is not a substitute. `artifactId` alone, mutable title, display label, or floating “latest” reference is insufficient.

## 4. Object-specific canonical input rules

### 4.1 Canonical applicability fact object

The hash input includes the semantic fields required by section 5.2 of the base specification, excluding `canonicalJsonSha256` itself.

Additional exact rules:

1. `optionalServiceSlugs` is sorted lexicographically under the profile ordering and deduplicated before hashing; duplicates are schema-invalid rather than silently collapsed.
2. `optionalServiceElectionEvidence` is sorted by `(serviceKey, serviceCatalogId, priceVersionId, electionId)` under the profile ordering unless the schema declares a different semantic order.
3. `lifecycleEventKeys` is sorted lexicographically only if lifecycle-event order has no semantic meaning for applicability. If lifecycle order is semantic, the schema must define the authoritative ordering key; implementation may not depend on database row order.
4. `acceleratedSelected` and `walkawaySelected` must be consistent with `transactionType` before hashing. A contradictory object is invalid rather than merely hash-mismatched.

### 4.2 Ancillary election evidence rows

Each evidence row hash input includes the exact signed election lineage fields in section 5.3 of the base specification, excluding implementation bookkeeping and any self-hash field.

Required ordering and scope rules:

1. Evidence rows are sorted as in section 4.1 before list-level hashing.
2. `termsDisclosureCanonical` is canonicalized under the same profile before comparing to `termsDisclosureHash`.
3. Row-level hashes and price/version hashes in the manifest are sorted lexicographically unless a semantic ordering is expressly declared.
4. A row with `affirmativeElection` other than literal `true` is not evidence and must not enter the canonical elected-service set.

### 4.3 Accelerated ownership economics object

The hash input includes all semantic economics/evidence/schedule fields required by section 5.4 of the base specification, excluding `canonicalJsonSha256` itself.

Exact clarification: the concrete money/payment values shown in the base shape are the **F-ACC acceptance-oracle values**, not universal program constants. The universal canon constants in that object are limited to the rules expressly stated as invariants: exact integer arithmetic, 25% markup as `2500` basis points, exact cash-price equality, fixed two-week startup deferral, zero financing charge, zero residual, zero purchase-option amount, and no nonzero financing-rate representation. Implementations must not hard-code F-ACC cost, payment, or count values for all transactions.

### 4.4 Walk-away lease terms object

The hash input includes the semantic fields required by section 5.5 of the base specification, excluding `canonicalJsonSha256` itself.

Exact clarification: the concrete `weeklyWalkawayPaymentCents` value in the shape is a fixture/example value unless program canon separately fixes it; it is not a universal constant by virtue of appearing in the shape. The universal walk-away rules are no purchase right, no ownership-equity/purchase-credit accrual, no separate purchase-option schedule in the canonical walk-away type, fixed two-week startup deferral, exact term/date constraints, and complete absence of purchase-economics fields.

### 4.5 Financing election artifact

The artifact hash input includes the semantic election content in section 5.8 of the base specification, including tenant/contract/contractor/equipment scope, selected/unselected structure, provider identity where required, contractor affirmation evidence, template version identity, supersession lineage, and artifact version.

Exclude mutable database bookkeeping, mutable lifecycle `status`, and the self-hash field. Active-artifact uniqueness and supersession currency are separate transaction-time controls; they are not immutable content. Do not exclude election scope or evidence lineage; those fields are necessary anti-replay controls.

### 4.6 Related-party matrix artifact rows

Each row hash input includes the semantic row content in section 5.9 of the base specification, excluding `rowCanonicalJsonSha256` itself.

Exact rules:

1. `entityRole` and overlap-role arrays use controlled schema values; unknown/unregistered values fail validation.
2. `overlapRoles` is sorted lexicographically unless role order is explicitly semantic.
3. Explicit zero/false values are included in canonical bytes exactly as zero/false. Missing/null unknowns are not equivalent and must remain visible.
4. The artifact-level matrix hash input is a canonical object containing artifact version, transaction scope, ordered row references/row hashes, frozen counsel-review decision state for that artifact version, evidence lineage, and artifact supersession lineage. Row order is lexicographic by stable `rowId` unless the artifact schema explicitly defines semantic row order. Mutable current workflow status is excluded; a changed counsel/execution-blocking decision requires a new artifact version and exact supersession reference rather than in-place mutation of a referenced immutable artifact.

### 4.7 Generated-package manifest

Manifest hash verification must recompute object-level hashes from the authoritative objects, not trust payload copies. The manifest binding is invalid if:

1. object canonicalization version is missing/mismatched;
2. an object hash differs by even one bit;
3. artifact ID/version/hash tuple does not match the referenced artifact exactly;
4. mutable database metadata changes are treated as semantic content changes, causing false mismatch;
5. semantic content changes are hidden because only database metadata was excluded incorrectly;
6. any accelerated/walk-away exclusivity invariant is violated.

## 5. Required acceptance probes

The base probe set remains binding. Add the following implementation acceptance probes before Compliance can verify C-1/C-2/C-2A/H-0 closure:

| Probe ID | Required result |
|---|---|
| `HASH-CG-CANON-REPRO` | Two independent canonicalization invocations produce byte-identical canonical JSON and identical SHA-256 for the same schema-valid semantic object. |
| `HASH-CG-KEY-ORDER-STABLE` | Reordering producer object keys does not alter canonical bytes/hash. |
| `HASH-CG-SELF-EXCLUSION` | The self-hash field is absent from its own hash input; verification recomputes the same value after constructing the schema-defined semantic input with the self-hash field removed/ignored. |
| `HASH-CG-NULL-ABSENT-DISTINCT` | Required-null, optional-absent, and incorrect-null placement produce schema-visible distinct outcomes; silent coercion fails validation. |
| `HASH-CG-MONEY-INTEGRAL` | Floating-point, non-integer, negative where prohibited, or unsafe-integer money fails validation before hashing. |
| `HASH-CG-SEMANTIC-MUTATION` | One-cent, one-basis-point, one-date, one-election, one-artifact-version, or one-evidence-reference mutation changes the hash and fails manifest verification. |
| `HASH-CG-METADATA-ISOLATION` | Mutating excluded database bookkeeping without changing semantic content does not alter the content hash, while the exact artifact reference remains intact. |
| `HASH-CG-MANIFEST-RECOMPUTE` | Generation commit and signing readiness independently recompute all required object/artifact hashes in the controlling transaction and fail closed on mismatch. |
| `FIXTURE-CG-CONSTANT-SEPARATION` | F-ACC exact values pass only for the F-ACC fixture; implementation review confirms those values are not hard-coded as universal transaction economics. |
| `FIXTURE-CG-WALKAWAY-FIELD-ABSENCE` | F-WALK contains no purchase-economics keys or rendered purchase-cost representations; the same absence is enforced for non-fixture walk-away payloads. |

These probes are in addition to the probe IDs already required in sections 1.4, 2.4, 3.4, and 4.4 of the base specification. They do not replace database-backed integration tests, negative controls, adversarial review, or Compliance post-landing verification.

## 6. Evidence output requirement

For each hash-related probe, product-engineer must emit machine-readable evidence sufficient for Compliance to distinguish execution from prose assertion:

```json
{
  "probeId": "HASH-CG-CANON-REPRO",
  "fixtureId": "F-ACC",
  "objectKind": "acceleratedOwnershipEconomics",
  "payloadSchemaVersion": "transaction-field-dictionary-v3-canon-compliance",
  "canonicalizationVersion": "CG-CANON-JSON-1",
  "canonicalByteLength": 0,
  "canonicalJsonSha256": "<64 lowercase hex>",
  "expectedResult": "pass",
  "actualResult": "pass",
  "failureReason": null
}
```

The exact byte length and digest must be computed values in implementation evidence; zero appears above only as a schema placeholder in this lane-evidence document. Repository evidence must use synthetic fixture data only.

## 7. Relationship to hybrid/G1 grammar

This profile is intentionally aligned with the same canonicalization doctrines appearing in the off-integration hybrid/G1 design work: exact bytes, deterministic ordering, null/absent distinction, integer exactness, independent recomputation, and no floating references. It does **not** adopt, implement, or depend on the unadopted G1 artifacts. Contract-generation remediation must satisfy this addendum independently.

## 8. Non-claims and unchanged constraints

This addendum does not authorize implementation during the freeze, migration, schema change, product-code edit, legal-source edit, generated-document regeneration, signing, activation, payroll, settlement, or database mutation. It does not close C-1/C-2/C-2A/H-0. It does not alter the prohibition on legal redline/document regeneration before product-engineer's canon-compliance repair lands and Compliance verification probes flip.

Product-engineer remains the implementation owner after authorization. Compliance remains verification/canon steward.
