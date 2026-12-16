# CTO adjudication — SECDEF probe class-1 (direct-read) scope correction

Issue (Pat + Angel convergent evidence): request roles CAN SELECT audit_events directly but receive 0 rows cross-org under RLS. Security's probe class-1 expectation ("direct-read denial") needs a precise ruling because blanket denial is structurally impossible: the application itself performs 8 individually registered runtime audit_events reads for the management lane (audit viewer, export lineage, datatruck lineage/idempotency) — that capability is legitimate, governed, and ratcheted by the audit-evidence-read inventory.

## Ruling — the correct invariant is scope enforcement, not capability denial

1. **Management request role**: direct SELECT on audit_events is ACCEPTED as designed — it is required by registered application paths. The binding invariant is organizational scoping: every read must carry an explicit organization predicate (already machine-ratcheted) AND RLS must enforce the org boundary (already covered by 0036 tests). This invariant is unchanged by the SECDEF remediation and is not weakened by this ruling.
2. **Contractor request role**: direct SELECT on audit_events MUST be denied or RLS-excluded — contractors have no legitimate audit_events read path. The probe deliverable for class-1 is therefore narrowed: prove the contractor request role cannot read audit_events rows (either permission denial or zero rows under RLS for any org). Management-role reads are out of scope for class-1 and instead remain covered by the existing organization-scoping ratchets.
3. The count-only-oracle doctrine is preserved in substance: what the export guard needed was prevention of cross-org and cross-actor inference, which (g) pinning + org scoping enforce. The function remains the sole path for the rate-count cardinality itself.

Arsen's formal probe suite should implement class-1 per this narrowed scope. Pat's tracked inconclusive result for the management role is adjudicated as EXPECTED BEHAVIOR, not a defect.
