# Portal regression discharge — PR157 migration-currency deployment witness (2026-12-25)
## Verdict: NO PORTAL REGRESSION — startup-time witness, fail-closed positive; preview-config surface now four-layer.

### Byte-level findings
1. **Witness is startup-time only, production-build-only** (`NODE_ENV=production && NEXT_RUNTIME=nodejs`): zero request-path contact. Portal journeys cannot be affected at runtime — the check runs once before service registration.
2. **Fail-closed correct**: exact-match semantics on migration chain; scan failure never silent — missing credential throws before registration. No partial-open states.
3. **Ordering contract honored**: request-server isolation guard runs FIRST, so controlled credentials are already forbidden in-process — the witness reading only DATABASE_URL is not an evidence-mask. Pool cleanup in finally with swallowed close error — correct resource hygiene without masking witness outcome.
4. **Deliberate harness exercise**: CI production-builds run this path as end-to-end validation of the witness machinery — the instrument validates itself every pipeline run. Self-checking control texture.

### Preview-configuration surface — now FOUR-layer (mission-item-1 load-bearing)
Synthetic previews running production builds must now satisfy:
1. `PRIVATE_OBJECT_STORAGE_BACKEND` set explicitly (PR146)
2. `APP_ENV` explicit exact-enum, `test` recommended (PR155)
3. `STAGING_ACCESS_ALLOWLIST` if APP_ENV=staging (PR160/161)
4. **`DATABASE_URL` reachable at startup with migration chain exactly matching the build-time embedded manifest** (PR157) — a preview against a stale or migration-divergent database fails closed at boot, not at first query.
Net effect: preview-environment boot now validates the entire deployment-identity chain. Failure modes surface at startup with honest errors — strongly positive for UAT binder reliability (no more vacuously-passing journeys against wrongly-provisioned environments — the contractor-surface texture genus is closed at the identity layer).

### Conclusion
NO PORTAL REGRESSION. Startup-integrity-positive; UAT-reliability-positive.
