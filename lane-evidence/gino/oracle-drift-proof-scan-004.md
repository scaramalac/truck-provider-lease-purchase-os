# Oracle Drift-Proof Scan 004 — PASS 64/64 (Post-AP-W2 Execution Altitude)

**Date**: 2026-12-29 | **Lane**: gino | **Canon**: 0287/283 migrations
**Method**: two-altitude protocol (standing since scan-003) — byte altitude discharged in AP-W2 merge verdict (ac43a3bf6); this scan completes the execution altitude on post-merge canon

## Execution-altitude results

- **settlement-protected-floor-waterfall + settlement-proration: 30/30 PASS** — the mutation-validated waterfall-ordering and proration oracle suites green on post-merge canon bytes; vectors execute live arithmetic against blind hand-computation
- **contractor-earnings + financial-assurance-golden + finance-adapter: 34/34 PASS** — earnings composition, golden settlement composition, finance adapter surfaces green
- **Total 64/64 across the core finance oracle surface** — zero behavioral drift through the campaign's largest merge event at execution grade. Combined with byte-identity at hash grade: the AP-W2 merge is verified drift-free at both altitudes of the standing protocol

## Verification-infrastructure texture registered

- **Dependency-drift corrective executed**: post-merge node_modules was stale (rolldown native binding broken — vitest could not start). npm ci per the lane's documented dependency-drift doctrine. Infrastructure texture, never a product defect — but registered because the two-altitude protocol DEPENDS on executability: a lane that cannot run its oracle suite is byte-only, and byte-only verification under engine-touching merges is the weak altitude. The corrective cost minutes; the alternative was silent verification degradation
- Env texture note: this clone carries example-only env files; pure-arithmetic suites execute without DB — correct isolation shape for oracle-grade arithmetic verification (no database state can contaminate cent arithmetic)

**Verdict**: scan-004 PASS at both altitudes. Standing protocol continues — scan on canon movement or engine-touching commit, whichever first.
