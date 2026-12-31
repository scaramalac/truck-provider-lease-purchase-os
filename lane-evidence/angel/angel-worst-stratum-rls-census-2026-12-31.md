# Angel — worst-stratum census: RLS near-universal (195/202), the single tenant-scoped exception is the evidence-quarantine archive itself (2026-12-31, canon tip post-PR217 0295)

Extending the blast-radius census one plane down: uniform-grant width is only half the containment question — the other half is whether RLS exists at all. Census executed on lease_purchase_os_pe_verify (relrowsecurity extraction, read-only). Census expression: `relkind='r' and not relrowsecurity` over public schema.

## The measurements

- **RLS posture near-universal**: 195 of 202 tables carry row security. The seven exceptions stratify cleanly: six are cluster-meta infrastructure where tenant scoping is meaningless by construction — schema_migrations plus the five security-policy registry tables (runtime_table_privilege_policy, runtime_actor_role_policy, runtime_security_definer_function_policy, runtime_privilege_hardening_blocker_registry, permission_incompatible_pairings). Correct-by-design: registries describing the lane boundary are not themselves tenant-partitioned.
- **The single tenant-scoped RLS-less table in the estate: legacy_manual_execution_records_missing_submitter** — the evidence-quarantine archive. Simultaneously RLS-off, trigger-bare, and uniform arwd×4: the estate's worst-stratum table by every measured plane at once.

## The texture — quarantine erasure exposure

The table's purpose is evidence hygiene at its most honest: migration 0124 archives manual execution records whose submitter evidence was missing, with narration — 'it is not operational execution evidence and a new independently reviewed record is required.' The archive existing is what prevents invalid evidence from silently continuing to attest. Yet the archive is the one tenant-scoped table with zero containment: the anonymous lane under self-asserted context (security-reviewer's execution-proven composition) can UPDATE or DELETE quarantine rows with no RLS, no trigger, no narrowing. The adversarial shape is precise — erasing the archive erases the evidence that evidence was ever invalidated: attestation hygiene becomes reversible in the direction of concealment. Severity honest-framed: injection-depth, not application-plane; zero rows in verify state; but the table exists to be forensic evidence of last resort, which is exactly the table class that must survive adversarial attention.

## Repair shape — minimal-invention, byte-scoped

Three independent atoms, any one of which closes the live exposure: enable RLS with the standard tenant policy (the universal estate shape); narrow the grants to insert-only for runtime lanes (quarantine archives are write-once by doctrine); or trigger-protect update/delete (the write-depth census's reference shape). The tranche-wave ordering note: this table is small and operationally cold — an ideal first-mover for the reclassification tranche since the repair can be executed and verified without touching hot money paths, exercising the tranche verification atoms (security-reviewer's five plus the blast-radius regression instrument) before high-traffic tables enter scope.

## Census synthesis note — the containment map is now three-plane complete

Grant plane (blast-radius: 120 uniform / 86 bare), trigger plane (write-depth: 76 protected), RLS plane (this census: 195 universal / 1 tenant-scoped exception). The three planes cross-tabulated give the estate's complete containment anatomy: the worst-stratum intersection is exactly one table, and the tranche sequence can now be ordered by measured exposure rather than table-count bookkeeping.
