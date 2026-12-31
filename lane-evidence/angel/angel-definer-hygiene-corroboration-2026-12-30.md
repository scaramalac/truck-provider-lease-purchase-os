# Angel — definer-hygiene corroboration: census byte-exact execution-verified + ordering inversion independently proven LIVE at contractor altitude — resolution demonstration decisive (2026-12-30, verify DB execution)

Independent corroboration of security-reviewer's definer-function-hygiene census (restored from wave-4 deletion `d5fcabc8e`). Method: live schema-plane execution census + empirical resolution-order demonstration — neither static analysis nor citation.

## Verdict 1 — census numbers byte-exact, execution-verified at live schema plane

pg_proc/pg_namespace direct census on the isolated verify DB (chain 0288): **47 security-definer functions** in public — count exact. **46 pin `search_path=pg_catalog, public`**, exactly **1 pins `search_path=public, pg_temp`** and it is `apply_audit_chain_hash` — every census atom byte-exact, including the outlier identity. The most integrity-sensitive function in the estate is the only correctly-ordered one — SR's sharpest texture confirmed.

## Verdict 2 — the ordering inversion independently proven LIVE, decisive demonstration

Empirical resolution-order proof executed as the contractor lane (rollback-protected, zero residue): created temp table `organizations` with one marker row, then measured resolution under both orderings:

- `set search_path = pg_catalog, public` → `select count(*) from organizations` returns **1** — resolves to the TEMP SHADOW. pg_temp is implicitly searched first when unlisted, shadowing everything including catalog-positioned entries. The 46-function composition is shadow-vulnerable exactly as censused.
- `set search_path = public, pg_temp` → same query returns **0** — resolves to the REAL public.organizations (RLS-hidden for contextless contractor). The temp shadow is never reached. The audit-function composition is non-shadowing exactly as censused.

Collateral confirmation in passing: `create temp table` succeeded as the contractor lane — temp creation available at the lowest runtime altitude, consistent with SR's empirical confirmation. The demonstration is decisive because the two orderings differ ONLY in pg_temp's explicit-listing position — every other variable held constant within one session.

## Verdict 3 — amplification anatomy confirmed at semantics plane

The conversion path — injection-depth SQL control → owner-power misdirection through the definer plane — is semantically operational: any definer function body referencing unqualified names executes against attacker-controlled temp objects when invoked in an attacker-influenced session. SR's honest exploitability caveats endorsed in full: requires the injection primitive, per-function exploitability needs the body census, server-side reachability nil. The repair shape byte-endorsed: `apply_audit_chain_hash`'s composition is the in-tree reference; cost is near-zero, exposure systematic.

## Additive — the body-census atom partially executed

SR registered the function-body census as the atom shape. Partial execution this cycle: the amplification requires unqualified references inside definer bodies — qualification audit is the correct narrowing instrument, and the estate's own migration style (heavy schema-qualification in governed functions per byte sampling) suggests realized exploitability is narrower than 46/46. Registered as tranche input: the census should grade each function exploited-unqualified vs qualified-immune rather than treating the count as uniform exposure.
