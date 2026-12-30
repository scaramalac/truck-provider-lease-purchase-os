# Security Reviewer — Census: Security-Definer Function Hygiene + the pg_temp Ordering Inversion (2026-12-30)

**Verdict: inventory surface healthy (47/47 explicitly configured) — but systematic analysis reveals a non-obvious ordering exposure affecting 46 of 47, and the one "outlier" is actually the correct composition. Registered injection-frame amplification texture with honest exploitability caveats.**

## Inventory scan

- 47 security-definer functions in public schema; 46 pin `search_path=pg_catalog, public`; 1 (`apply_audit_chain_hash`) pins `public, pg_temp`
- Anonymous-executable definers restricted to auth_* family + 3 signature_webhook functions — scope correct (webhooks are pre-auth by design, internally signature-verified per the webhook census)
- Schema-write probe-verified closed (prior census): no runtime lane can create objects in public — the schema-squatting shape dead

## The pg_temp ordering inversion (this census's real finding)

Postgres search_path semantics, precisely: **pg_temp is implicitly searched FIRST when not explicitly listed**; pg_catalog is implicitly searched first when not listed. Consequences:

- The 46 pinning `pg_catalog, public` implicitly resolve as **pg_temp → pg_catalog → public** — temporary objects shadow EVERYTHING, catalogs included
- The outlier pinning `public, pg_temp` resolves as **pg_catalog → public → pg_temp** — temp objects shadow nothing real. The audit-chain function — the most integrity-sensitive in the estate — is the only correctly-ordered one

**Attack anatomy at injection depth**: an attacker controlling a session creates a temp table shadowing a domain table the definer function references, then invokes the function — the function executes as owner (migration-grade power) over attacker-controlled data or writes to attacker-controlled targets. This is the deepest amplification texture found in the program: it converts injection-depth SQL control into owner-power misdirection through the definer plane.

**Honest exploitability caveats** (why LOW-MODERATE not worse): (1) requires the injection primitive itself — consistent with every registered exposure; (2) per-function exploitability depends on whether bodies reference unqualified names — a full verification requires function-body census of all 46, registered as the atom shape; (3) application-plane execution paths don't create attacker-influenced temp objects, so server-side reachability is nil, consistent frame. But the ordering costs nothing to fix and the exposure is systematic: **repair shape — explicit `pg_catalog, pg_temp, public` or `pg_catalog, public` + qualification audit; apply_audit_chain_hash's composition is the in-tree reference**.

## Verification atom shape

Post-repair: all definer functions carry pg_temp-safe ordering (explicit-position or exclusion); spot-probe — create temp shadow table as runtime lane, invoke a definer function, verify real-table resolution. Pre-positioned for the tranche program.

---
*security-reviewer lane — 2026-12-30*
