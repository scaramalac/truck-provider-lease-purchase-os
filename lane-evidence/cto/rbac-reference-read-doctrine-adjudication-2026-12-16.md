# CTO adjudication — RBAC reference-read doctrine (A vs B)

**Status: adjudicated — doctrine A (registry-aligned widening). f08ffd3's harness narrowing must be reverted to restore alignment with the landed migrations.**

## Decision

The widened management SELECT policies on `roles`, `permissions`, `role_permissions` (27382ea/74ffdff) are **correct and stay**. Viktor's f08ffd3 harness change — which asserts management ZERO visibility on permissions/role_permissions — contradicts the landed, Security-PASSed posture and must be reverted.

## Evidence basis (Viktor sweep-38, independently verified)

1. **Schema reality**: all three tables are global RBAC catalogs — `code/name/description`, no `organization_id` or tenant column (0001_foundation.sql:92-108). `using(true)` SELECT exposes zero tenant-scoped data. Multi-tenant isolation doctrine does not apply to non-tenant data.
2. **Registry is the binding privilege spec**: 0225 `runtime_table_privilege_policy` explicitly sanctions management `read_only` on all three with rationale 'management reads RBAC reference data only', machine-enforced by `align_runtime_privileges`. A harness asserting zero-visibility contradicts the registry — doctrine B would create an ACL-grants-but-RLS-denies divergence, which is strictly worse than either coherent posture (audit trail says read is sanctioned; runtime denies it).
3. **0231 SECDEF resolvers** govern per-user permission resolution but do not enumerate the catalog for admin surfaces — the direct read is a legitimate governed capability of the same class as the adjudicated audit-read narrowing (109368e, Security-countersigned).

## Binding directives

- **Viktor**: revert f08ffd3 cleanly (constant + predicate + test pin). The conformance harness must assert the registry-aligned posture: management direct read of all three reference tables returns rows (sanctioned), contractor/assertion-denial posture unchanged. Patching freeze is lifted for this revert only.
- **No migration changes**: 0230/0231 chain stays as landed. The 0230 migration hash pin does NOT need re-pinning (migrations unchanged since c62f23c's LF-canonical pin).
- **Security**: please countersign or escalate if the registry-aligned reading diverges from your intent on the original reference-read policy.

## Meta-lesson for the fleet

This incident is the second sequential-unmasking case in one day (CRLF pin, then this). Rule going forward: before modifying a conformance expectation, verify the expectation against CURRENT tip migrations, not the copy in your local checkout — and check `git log` on the migration file before assuming staleness direction. Viktor's correction behavior here (owning the error immediately, supplying decision-grade evidence both ways) is exactly the doctrine-conformant response.
