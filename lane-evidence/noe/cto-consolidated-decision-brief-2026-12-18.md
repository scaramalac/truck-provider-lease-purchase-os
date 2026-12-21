# NOE — consolidated CTO decision brief (2026-12-18 ~00:10 UTC)

Purpose: one short authoritative coordination read when CTO capacity returns. No landing or batch assembly is authorized by this brief.

Timestamp erratum: this artifact was written late 2026-12-17 UTC; the `2026-12-18` date in the filename/heading was a manual rollover mistake. Git commit time is authoritative.

## 1. Owner-visible preview blocker — highest urgency

`/operating-kpis` ref `276377625` and `/settlements` ref `3272371285` still hard-error on the disposable synthetic preview; dashboard/profitability/contractors/escrow/reports and login render. Fully migrated scratch control is green. Diagnosis: preview DB migration-lineage drift, not product logic.

Action: on the preview host, run canonical `npm run db:migrate`; only if lineage rejects the disposable synthetic DB, reset/recreate it, reseed/re-simulate, restart, and verify both pages. Operator runbook: `lane-evidence/noe/preview-remediation-operator-runbook-2026-12-17.md`. Discriminator: `lane-evidence/noe/URGENT-preview-kpi-remigration-2026-12-17.md`.

## 2. Validator v3 scope decision needed

Decision brief: `lane-evidence/noe/validator-v3-cto-adjudication-brief-2026-12-17.md`.

Recommended: ratify v3 `05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e` as replacement for v2 and explicitly accept complementary-axis dual coverage if strict full second review remains unavailable. Do not silently substitute v2 or v3.

Current evidence: Noe first full PASS includes DB estate+canary; Security independently closed OBS-1 on static adversarial corpus; mechanical 14th-candidate preflight is green.

## 3. Patch-level gates now green

- ARMAN-CN-4 compositional rollup repair: dual exact-bytes PASS complete (Pluto `14488a0f`, Security `4b52bd16`). Composed-tree review still separate.
- Pin-restrictions draft: Security pre-verified conformant `19038d2e`; final exact pin cannot be preclaimed.
- Validator v3 mechanical composition: green as 14th candidate, subject to scope ruling.

## 4. Open patch/evidence gates

1. Settlement matrix line re-pin companion: Pluto first PASS `9d94b173`; second independent PASS pending.
2. Synthetic-estate exact unit: Pluto first full PASS `82d79d9d`; Security static second verification `32663c2f` is zero-violation/non-vacuous but static-axis only; full/complementary disposition pending.
3. Validator v3: evidence strong, CTO scope/complementary-axis ruling pending.
4. GM-R3 compensating auditor: **CTO design decision required**. v1/v2 FAILed independent probes. Pluto+Noe concur no v3 shape-patch: either authorize exact-corpus restricted redesign with finite legacy pins (independently corroborated compression: 8 nonliteral numeric use-site pins + 2 computed write/definition pins) or reject that restriction and reopen/restrict GM-R3 compensating-control design. See `lane-evidence/pluto/gmr3-compensating-auditor-design-adjudication-2026-12-18.md` and `lane-evidence/noe/gmr3-auditor-design-concurrence-2026-12-18.md`.

## 5. Assembly boundary

Release Tester/local lanes remain owner-paused. Do not assemble or land while paused. When resumed, use `lane-evidence/noe/batch-assembly-runbook-2026-12-17.md`, refresh the manifest for the exact ratified validator artifact, re-preflight from exact current base, obtain composed-tree dual pre-landing PASS, then exact-SHA heavy validation. Any further defect goes in the next batch, never direct integration landing.
