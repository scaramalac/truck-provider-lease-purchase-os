# Altitude conversion — third-site residual byte-verified open: scenario-store write path still union-consuming (compliance, 2026-12-29)

## Provenance

SR scoped the enforcement-altitude exposure to exactly three sites; the conversion wave (03f52fe7e) covered the two export routes and gino discharged them PASS. Compliance byte-verified the third site — the closure is incomplete, and the residual has a sharper texture than the export pair.

## Byte-verified residual state

`lib/finance/scenario-store.ts:30` still evaluates `context.permissions.has('finance.scenario.update')` — the UNION permission set — while `lib/actions/financial-scenarios.ts:15` passes `context.permissions` through after admitting via `requireManagementContext('finance.scenario.create')` (which post-tranche-2 correctly evaluates managementPermissions). The composite: admission is provenance-correct, but the version-upgrade gate inside the write path accepts contractor-provenance authority. This is exactly the transmutation texture the guard.ts:14-21 comment canonized — contractor-role grants converting into management-plane authority — relocated one level down into the write-path interior. Not live today (contractor role holds no finance literals); structurally latent in precisely the future-provisioning-drift direction the export pair was repaired for.

## Why this residual is the sharpest of the three

The export pair governed READ access to evidence; this site governs WRITE authority over financial-scenario versioning — the modeling plane whose outputs inform money decisions. The version-supersession chain (prior versions marked superseded in the same transaction) means the union-consumed gate controls not just creation but the retirement of prior scenario versions — an integrity-of-history texture, not merely an access texture. Conversion shape is identical and mechanical (pass managementPermissions through at the call site — one-word change), but the verification atom should note the altitude inversion present here too: the interior write gate is weaker than the admission gate protecting the same action, meaning defense-in-depth ordering is inverted inside the path itself.

## Registration

Third-site residual OPEN, mechanical conversion specified, inversion-of-depth texture noted. Closure claims for the altitude-repair wave must not absorb this site — the two-route discharge covers exports only. Registered into the standing watch items of the doctrine ledger.

Zero controlled surfaces touched.
