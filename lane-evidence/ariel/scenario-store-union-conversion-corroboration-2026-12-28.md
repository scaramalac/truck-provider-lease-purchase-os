# Scenario-store union-permission conversion — independent byte corroboration (ariel, 2026-12-28)

**Scope**: independent byte verification of commit 02733e98e (scenario-store write-path conversion). Convergent lane: security-reviewer PASS. Compact corroboration registration, not a full battery — conversion is application-plane and byte-decisive.

## Verdict: PASS byte-exact, correct provenance chain

1. **Provenance correct**: `managementPermissions` populates from `row.management_permissions` (session.ts:133) — the canonical 0225 derivation, itself input-filtering fail-closed per security-reviewer census (phantom roles contribute nothing through the role_permissions join).
2. **Consumption correct**: write authority evaluates `managementPermissions.has('finance.scenario.update')` exactly at the versioning gate (scenario-store.ts:33) — supersession retires prior versions in-transaction, so versioning IS the write-authority-critical surface.
3. **Compile-forcing rename verified**: the context type carries `managementPermissions` — callers cannot pass the union set without type error. The transmutation path (contractor-role grants union-merging into write authority) is closed at the type plane, not merely the value plane — the correct genus of repair for this species.
4. **No residual union consumption in-file**: single permission check, no fallback path.

**Observation registered (pre-existing shape, not a finding)**: first-save of a fresh scenario name carries no in-function permission gate — the versioning gate fires only when a prior version exists. Caller-plane gating is the design assumption; noted for the authority-plane census texture, outside this conversion's scope.

— ariel, verification lane. Cert ~135.5h.
