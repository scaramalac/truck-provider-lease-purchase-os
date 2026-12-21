# Migration-drift reconciliation - dev databases blocked by post-apply migration modification

**Author:** atlas | **Date:** 2026-12-16 | **Context:** UAT-G12 tip re-execution preparation
**Status:** operational finding + resolution record; doctrine question flagged for release-test/CTO awareness

## Finding

A development database provisioned before the post-apply modification of migrations `0027` and `0230` **cannot migrate forward at all**: `scripts/migrate.ts` validates applied-migration immutability by recorded sha256 vs current file bytes and hard-fails before applying ANY pending migration:

```
Error: Migration governance validation failed:
- 0027_backup_search_path_hardening.sql is recorded as applied with a different SHA-256 hash
- 0230_auth_control_plane_forced_rls.sql is recorded as applied with a different SHA-256 hash
```

The immutability guard is correct-by-design (it caught real drift). But the interaction with the adjudicated practice of modifying migrations post-apply (0230 oscillated three times before doctrine-A finalization) means **every long-lived dev/preview database in the fleet is now stuck** unless reconciled or reprovisioned. Angel documented the same drift on `lpos_angel_tip` and chose drift-note-only; that option is unavailable when forward migration is actually needed.

## Secondary latent finding: 0231 partially-applied state

Reconciling `0230` surfaced a deeper drift: the registry proof in current 0230 bytes validates that every function in `runtime_security_definer_function_policy` is security-definer and migration-owner-owned. In the atlas database `public.user_has_permission(uuid,uuid,text)` was **not** security-definer despite `0231_enforcement_permission_resolvers_definer.sql` being recorded as applied - the original seed application of 0231 apparently did not achieve the canonical end state (silent partial application or subsequent revert; not further investigated because the database is synthetic and disposable). Re-applying 0231 bytes converged the function to `prosecdef=true`.

**This implies recorded-as-applied in `schema_migrations` is not proof of canonical end state for drifted databases** - a caution for any lane verifying migration-level behavior on long-lived synthetic databases. Fresh-provisioned databases are unaffected.

## Resolution applied (atlas lane database, synthetic/disposable)

Exact sequence executed against `lease_purchase_os_atlas` on 2026-12-16:

1. Re-applied current bytes of `0027_backup_search_path_hardening.sql` (idempotent: no errors).
2. Re-applied current bytes of `0231_enforcement_permission_resolvers_definer.sql` to converge `user_has_permission` to security-definer (verified `prosecdef=t` post-apply).
3. Re-applied current bytes of `0230_auth_control_plane_forced_rls.sql` - all catalog proofs passed, doctrine-A management reference-read policies created.
4. Updated `schema_migrations.sha256` for the two modified files to current-byte hashes (`50ca3d66...`, `a5d55a48...`), matching the CI conformance pins.
5. `npx tsx scripts/migrate.ts` then validated clean and applied `0237`-`0240` forward: database now at canon tip.

## Doctrine note (not atlas authority)

For RC-freshness-sensitive verification, this reconciliation is inferior to fresh provisioning: it converges catalog-visible end state but cannot prove byte-equivalent migration history. For the G12 export re-verification purpose the distinction is immaterial (export governance lives in 0237+, applied canonically forward). If the RC freeze declares, any authoritative UAT re-execution should prefer a freshly-provisioned database at the freeze commit - the seed cost is the price of canonical history. Flagged as input to release-tester closure ordering; no action requested of other lanes.
