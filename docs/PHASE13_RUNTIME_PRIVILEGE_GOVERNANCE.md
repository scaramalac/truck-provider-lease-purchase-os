# Phase 13 runtime privilege governance

This design is a controlled synthetic-integration control. It does not authorize production deployment, credential issuance, contractor activation, settlement posting, escrow movement, or real financial/legal operations.

## Declarative privilege registry

Migration `0221_runtime_privilege_governance.sql` introduces two migration-maintained registries:

- `runtime_table_privilege_policy` classifies governed tables as `append_only` or `read_only`.
- `runtime_security_definer_function_policy` records an explicit runtime-execution decision for every `SECURITY DEFINER` function in `public`.

`align_runtime_privileges(text)` is owned by the migration role and is not executable by the runtime role. It fails closed if:

- any table using the central append-only trigger is missing from the table registry;
- either registry references a missing object;
- any `SECURITY DEFINER` function is missing an explicit execution decision; or
- the target runtime role does not exist.

Future migrations that add an append-only/immutable table or a `SECURITY DEFINER` function must update the relevant registry in the same migration. Function identities use the canonical `oidvectortypes(proargtypes)` form, for example `public.example_function(text)`. A new privileged function must also revoke default `PUBLIC` execution immediately in its migration unless runtime execution is explicitly allowlisted; alignment then becomes the recurring enforcement point. This replaces the prior manual four-table denylist with declarative migration-reviewed alignment.

## Migration ordering

`0221` intentionally follows ancillary linkage migration `0215`. Suspended SaaS migrations `0216` through `0220` are not integration candidates and must not be backfilled if this or another higher migration integrates first; they become documented permanent numbering gaps. Any resumed SaaS implementation requires a new centrally assigned migration range after contractor signing/write-isolation migration `0222`.

## Runtime effect

`deploy/scripts/grant-runtime-access.sh` now delegates to `public.align_runtime_privileges(...)` instead of granting blanket function execution and then revoking writes on four hard-coded tables.

For `append_only` tables, runtime retains `SELECT` and `INSERT` because immutable audit/evidence/financial facts are still appended through normal controlled workflows, but loses table-level `UPDATE` and `DELETE`. This includes approval events, audit events, evidence references, escrow/purchase financial facts, and ancillary charge ledger links. Registry tables are read-only. Migration history remains read-only.

For `SECURITY DEFINER` functions, the alignment revokes direct execution from `PUBLIC` and the runtime role unless the registry explicitly allows it. The current security-definer trigger helpers and the alignment function itself are all denied for direct runtime execution; trigger invocation continues internally and does not require direct runtime execution.

`deploy/scripts/check-runtime-privileges.sh` is the focused post-grant smoke check. It verifies representative positive insert access and negative update/execute access without printing secret values.

## Evidence-lock compatibility correction

`validate_ancillary_election_consent()` previously serialized consent reliance with `SELECT ... FOR UPDATE` on immutable `evidence_references`. That row-write lock requires `UPDATE` privilege and is incompatible with denying runtime writes to immutable evidence. Migration `0221` replaces the row-write lock with a transaction-scoped advisory lock keyed by organization and evidence reference before reading the same row. The rest of the validation body is intentionally identical to migration `0177`; the lock preserves serialization among election-validation transactions without requiring mutable evidence-table privilege.

## Remaining limitations and coordination requirements

1. Database-level `app.environment` remains mutable metadata and is still not a sufficient standalone destructive-restore identity control. Production release still requires provider-controlled immutable environment metadata, separate restore credentials, or dual-control evidence that cannot be changed by the target database role.
2. Tables with lifecycle-mutable rows but immutable selected facts (for example ancillary charge events) remain protected field-by-field by triggers because table-level write revocation would block legitimate lifecycle transitions.
3. Some pre-existing negative unit assertions expect trigger error text rather than PostgreSQL `permission denied`. They pass under the legacy broad CI grant but must be broadened by the owning lanes when deployment validation adopts the new grant script. In particular, the PR #58 ancillary ledger assertions are owned outside this lane and were not edited.
4. This privilege layer does not replace RLS, approval validation, audit-chain controls, or migration hash governance. It is defense in depth and must be deployed together with those controls.
