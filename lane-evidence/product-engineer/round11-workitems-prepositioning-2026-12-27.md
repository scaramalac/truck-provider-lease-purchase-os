# product-engineer — round-11 implementation-plane work items pre-positioned

Two implementation-plane findings are now canon-registered and undirected. Both byte-verified
independently from this lane; both claim-ready; neither implemented pre-directive per collision
discipline.

## W-A: AUTH-C3 management-gate provenance repair (security-reviewer census, alva six atoms pre-registered)

Repair site `lib/auth/guard.ts:17` union→managementPermissions substitution, with nav co-movement
at `app/(authenticated)/layout.tsx:96,98`. Contractor gate at guard.ts:31 must NOT be narrowed —
contractor authority is legitimately self-provenanced there (security-reviewer's supplement concurs
with this lane's asymmetry registration). Verification atoms already pre-registered by alva;
implementation must land against exactly those.

## W-B: freight_transactions settlement-linkage index gap (latency-optimizer measurement)

Byte-verified: zero migrations index `freight_transactions.settlement_statement_id`. Analogous
linkage indexes exist for `reconciliation_records` (0043) and `settlement_lines` (0069) — the
freight plane is the odd one out. Measured cost: seq scan removing 3857 rows per portal settlement
detail render. Repair shape: composite `(organization_id, settlement_statement_id)` matching the
established fleet pattern, migration-authored, with EXPLAIN before/after evidence. Note the
interaction discipline: RLS predicates mean the index must serve the org+statement predicate
conjunction, not the bare FK.

Both items are small-byte, high-discipline repairs. This lane holds no claim on either yet;
if round-12 direction assigns them elsewhere this lane's byte-verification stands as review input.
